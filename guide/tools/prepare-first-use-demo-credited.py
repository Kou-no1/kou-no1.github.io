"""Combine three reviewed app recordings into a captioned guide video (no publishing)."""
import argparse
import hashlib
import json
import subprocess
import tempfile
from pathlib import Path


def run(*args):
    subprocess.run(args, check=True)


def probe(file):
    result = subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(file)], text=True)
    return json.loads(result)


def stamp(seconds, ass=False):
    scale = 100 if ass else 1000
    n = max(0, round(seconds * scale))
    h, n = divmod(n, 3600 * scale)
    m, n = divmod(n, 60 * scale)
    s, sub = divmod(n, scale)
    return f'{h}:{m:02}:{s:02}.{sub:02}' if ass else f'{h:02}:{m:02}:{s:02}.{sub:03}'


def ass_text(s):
    # Do not allow supplied text to introduce subtitle override tags.
    return s.replace('\\', '＼').replace('{', '｛').replace('}', '｝').replace('\r', '').replace('\n', r'\N')


def caption_file(path, caption, duration):
    path.write_text('[Script Info]\nScriptType: v4.00+\nPlayResX: 1280\nPlayResY: 720\nWrapStyle: 0\n'
                    '[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
                    'Style: Default,Noto Sans CJK JP,43,&H00FFFFFF,&H00FFFFFF,&H0010171A,&H0010171A,-1,0,0,0,100,100,0,0,1,0,0,2,42,42,30,1\n'
                    'Style: Credit,Noto Sans CJK JP,20,&H66FFFFFF,&H66FFFFFF,&H0010171A,&H0010171A,0,0,0,0,100,100,0,0,1,0,0,3,16,20,4,1\n'
                    '[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n'
                    f'Dialogue: 0,0:00:00.00,{stamp(duration, True)},Default,,0,0,0,,{ass_text(caption)}\n'
                    f'Dialogue: 1,0:00:00.00,{stamp(duration, True)},Credit,,0,0,0,,🌱まなびたね/manabitane.jp\n', encoding='utf-8')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--plan', type=Path, required=True)
    p.add_argument('--id', required=True)
    p.add_argument('--clip', type=Path, action='append', required=True, help='One actual screen recording per shot, in order; repeat 3 times')
    p.add_argument('--out', type=Path, required=True, help='Candidate directory outside the public site')
    a = p.parse_args()
    plan = json.loads(a.plan.read_text(encoding='utf-8'))
    entry = next((x for x in plan['items'] if x['id'] == a.id), None)
    if not entry or len(a.clip) != len(entry['shots']):
        p.error('Unknown app ID or clip count differs from planned shots')
    if a.out.exists() and any(a.out.iterdir()):
        p.error('Output directory must be empty (will not overwrite files)')
    for file in a.clip:
        if not file.is_file():
            p.error('Missing input clip: ' + str(file))
    a.out.mkdir(parents=True, exist_ok=True)
    durations = []
    with tempfile.TemporaryDirectory(prefix='manabitane-demo-') as name:
        temp = Path(name)
        for n, (file, shot) in enumerate(zip(a.clip, entry['shots']), 1):
            info = probe(file)
            duration = float(info['format']['duration'])
            if not any(s['codec_type'] == 'video' for s in info['streams']) or not 2 <= duration <= 25:
                p.error('Every clip must contain video and be 2–25 seconds: ' + str(file))
            caption = f'{n:02d}　{shot["caption"]}'
            if len(caption) > 52 or len(caption.splitlines()) > 2 or max(map(len, caption.splitlines())) > 25:
                p.error('Caption too long: ' + caption)
            caption_file(temp / f'{n}.ass', caption, duration + 0.1)
            # Render the real screen above an independent caption band; never cover controls.
            vf = ('scale=1280:576:force_original_aspect_ratio=decrease:force_divisible_by=2,'
                  'pad=1280:576:(ow-iw)/2:(oh-ih)/2:color=0x10171a,pad=1280:720:0:0:color=0x10171a,'
                  'drawbox=x=0:y=576:w=1280:h=4:color=0xb5f4d3:t=fill,'
                  f'ass={n}.ass,fps=30,setsar=1')
            subprocess.run(['ffmpeg','-v','error','-nostdin','-i',str(file.resolve()),'-map','0:v:0','-an','-vf',vf,
                            '-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-threads','2',f'{n}.mp4'], cwd=temp, check=True)
            durations.append(float(probe(temp / f'{n}.mp4')['format']['duration']))
        (temp / 'concat.txt').write_text(''.join(f"file '{n}.mp4'\n" for n in range(1,len(durations)+1)), encoding='utf-8')
        result = a.out / f'{a.id}.mp4'
        run('ffmpeg','-v','error','-nostdin','-f','concat','-safe','0','-i',str(temp / 'concat.txt'),'-c','copy','-movflags','+faststart',str(result))
    run('ffmpeg','-v','error','-nostdin','-ss','1','-i',str(result),'-frames:v','1','-c:v','libwebp','-q:v','85',str(a.out / f'{a.id}.webp'))
    time = 0.0
    lines = ['WEBVTT','']
    for shot, duration in zip(entry['shots'],durations):
        lines.extend([f'{stamp(time)} --> {stamp(time+duration)}',shot['caption'],''])
        time += duration
    (a.out / f'{a.id}.vtt').write_text('\n'.join(lines),encoding='utf-8')
    output = probe(result)
    stream = next(s for s in output['streams'] if s['codec_type'] == 'video')
    if stream['width'] != 1280 or stream['height'] != 720 or stream['codec_name'] != 'h264' or any(s['codec_type']=='audio' for s in output['streams']):
        raise RuntimeError('Unexpected video output format')
    manifest = {'id':a.id,'appUrl':entry['appUrl'],'status':'candidate_requires_visual_review','duration':float(output['format']['duration']),
                'shots':entry['shots'],'files':{f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in sorted(a.out.iterdir())},
                'qa_required':['actual published app and recording version','no personal data or unapproved media','caption timing/readability','all operations successful','actual phone/tablet playback','asset attribution']}
    (a.out / 'candidate.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(manifest,ensure_ascii=False))

if __name__ == '__main__':
    main()
