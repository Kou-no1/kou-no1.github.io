"""Record real public app operations in fresh browser contexts. Candidate files only."""
import argparse
import hashlib
import json
import os
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
PLAN = ROOT / "guide/_video-plan.json"
VERSIONS = {
    "denki-no-hoshi": ("4601f973d82dda3547ef63e4fce43778a6749ea0", ["index.html", "app.js", "style.css", "lessons.js", "comparison-lab.js"]),
    "uchu-scale": ("71c6b4bfd71a011d995a102a4313c6fa77902f84", ["index.html"]),
    "kazu-no-scale": ("b1bfff35eefc13268aded41a45a68a3ffc34f8fc", ["index.html"]),
}
# Only public, fixed URLs from the reviewed catalog; no login, private profiles or uploads.
def run(*args):
    subprocess.run(args, check=True)

def duration(file):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(file)], text=True).strip())

def action(page, name, target=None):
    sel = '[data-action="' + name + '"]'
    if target is not None:
        sel += '[data-target="' + target + '"]'
    page.locator(sel).first.click()

def denki_setup(page, shot):
    expect(page.locator(".grade-entry").first).to_be_visible(timeout=25000)
    if shot == 2:
        page.locator('.grade-entry[data-course="g3"]').click()
        page.locator('[data-lesson="3-1"]').first.click()
        expect(page.locator("#circuit")).to_be_visible()
        page.locator("#circuit").scroll_into_view_if_needed()
    if shot == 3:
        action(page, "compare-open")
        action(page, "compare-open", "cell-connection")
        expect(page.locator(".cl-pair")).to_be_visible()
        page.locator(".cl-pair").scroll_into_view_if_needed()

def denki_act(page, shot):
    if shot == 1:
        page.locator('.grade-entry[data-course="g3"]').click()
        expect(page.locator('[data-lesson="3-1"]').first).to_be_visible()
        page.wait_for_timeout(800)
        page.locator('[data-lesson="3-1"]').first.click()
        expect(page.locator("#circuit")).to_be_visible()
        page.locator("#circuit").scroll_into_view_if_needed()
    elif shot == 2:
        for terminal in ["b:a", "l:a", "b:b", "l:b"]:
            page.locator('[data-terminal="' + terminal + '"]').click()
            page.wait_for_timeout(600)
        expect(page.locator('[data-wire]').first).to_be_visible()
        # This is the same sequence used by the deployed version's browser regression test.
        assert page.locator('[data-wire]').count() >= 2, "Expected two connections"
    else:
        action(page, "compare-predict", "a")
        page.wait_for_timeout(600)
        action(page, "compare-measure")
        expect(page.locator("#compare-result")).to_be_visible()
        assert page.locator("#compare-result").inner_text().strip(), "Measurement missing"

def uchu_setup(page, shot):
    expect(page.locator('[data-mode="compare"]')).to_be_visible(timeout=25000)
    if shot >= 2:
        page.locator('[data-mode="compare"]').click()
        page.locator("#presets").get_by_role("button", name="地球と月", exact=True).click()
        expect(page.locator("#ratio")).to_contain_text("3.67", timeout=10000)
        page.locator("#compareView").scroll_into_view_if_needed()

def uchu_act(page, shot):
    if shot == 1:
        page.locator('[data-mode="compare"]').click()
        page.locator("#presets").get_by_role("button", name="地球と月", exact=True).click()
        expect(page.locator("#left")).to_have_value("earth")
        expect(page.locator("#right")).to_have_value("moon")
        page.locator("#compareView").scroll_into_view_if_needed()
    elif shot == 2:
        page.locator("#swap").click()
        expect(page.locator("#left")).to_have_value("moon")
        expect(page.locator("#right")).to_have_value("earth")
        page.locator("#compareView").scroll_into_view_if_needed()
    else:
        page.locator("#presets").get_by_role("button", name="地球と木星", exact=True).click()
        expect(page.locator("#right")).to_have_value("jupiter")
        expect(page.locator("#ratio")).to_contain_text("11")
        page.locator("#ratio").scroll_into_view_if_needed()

def kazu_setup(page, shot):
    expect(page.locator("#next")).to_be_visible(timeout=25000)
    if shot >= 2:
        page.locator('[data-category="things"]').click()
        page.locator('[data-object="apple"]').click()
        expect(page.locator("#range")).to_have_value("0")
        if shot == 3:
            page.locator("#next").click()
            page.locator("#next").click()
            expect(page.locator("#decimal")).to_have_text("100")
            page.locator("#next").scroll_into_view_if_needed()

def kazu_act(page, shot):
    if shot == 1:
        page.locator('[data-category="water"]').click()
        expect(page.locator("#waterBar")).to_be_visible()
        page.wait_for_timeout(800)
        page.locator('[data-category="things"]').click()
        page.locator('[data-object="apple"]').click()
        expect(page.locator('[data-object="apple"]')).to_have_attribute("aria-pressed","true")
    elif shot == 2:
        page.locator("#next").click()
        expect(page.locator("#decimal")).to_have_text("10")
        page.wait_for_timeout(900)
        page.locator("#next").click()
        expect(page.locator("#decimal")).to_have_text("100")
    else:
        page.locator('[data-mode="line"]').click()
        expect(page.locator('[data-mode="line"]')).to_have_attribute("aria-pressed","true")
        expect(page.locator("#ratio")).not_to_be_empty()
        page.locator("#ratio").scroll_into_view_if_needed()

HANDLERS = {
    "denki-no-hoshi": (denki_setup, denki_act),
    "uchu-scale": (uchu_setup, uchu_act),
    "kazu-no-scale": (kazu_setup, kazu_act),
}

def verify_version(context, app, url):
    sha, paths = VERSIONS[app]
    hashes = {}
    for path in paths:
        src = f"https://raw.githubusercontent.com/Kou-no1/{app}/{sha}/{path}"
        expected = context.request.get(src, timeout=25000)
        live = context.request.get(url+path, timeout=25000)
        if not expected.ok or not live.ok:
            raise RuntimeError(f"Version check failed: {path} source={expected.status} live={live.status}")
        if not live.url.startswith(url):
            raise RuntimeError(f"Unexpected deployment URL: {live.url}")
        a = hashlib.sha256(expected.body()).hexdigest()
        b = hashlib.sha256(live.body()).hexdigest()
        if a != b:
            raise RuntimeError(f"Published file differs from reviewed commit: {path}")
        hashes[path] = a
    return {"commit":sha, "files":hashes}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--id", required=True, choices=sorted(HANDLERS))
    p.add_argument("--out", type=Path, required=True)
    a=p.parse_args()
    entry=next(x for x in json.loads(PLAN.read_text(encoding="utf-8"))["items"] if x["id"]==a.id)
    url=entry["appUrl"]
    if url != f"https://manabitane.jp/{a.id}/":
        p.error("Unexpected app URL")
    out=a.out.resolve()
    if out.exists() and any(out.iterdir()):
        p.error("Output must be empty")
    out.mkdir(parents=True,exist_ok=True)
    setup, act=HANDLERS[a.id]
    evidence=out/"evidence"
    evidence.mkdir()
    clips=[]
    with tempfile.TemporaryDirectory(prefix="manabitane-real-capture-") as tmp, sync_playwright() as pw:
        temp=Path(tmp)
        browser=pw.chromium.launch(headless=True)
        try:
            with browser.new_context() as verify:
                version=verify_version(verify,a.id,url)
            for shot in range(1,4):
                raw=temp/f"raw-{shot}"
                with browser.new_context(viewport={"width":1280,"height":900},device_scale_factor=1,
                                         record_video_dir=str(raw),record_video_size={"width":1280,"height":900},
                                         reduced_motion="reduce", locale="ja-JP",
                                         service_workers="block", permissions=[]) as context:
                    page=context.new_page()
                    errors=[]
                    page.on("pageerror",lambda err: errors.append(str(err)))
                    response=page.goto(url,wait_until="domcontentloaded",timeout=40000)
                    if not response or not response.ok or not page.url.startswith(url):
                        raise RuntimeError(f"Public navigation failed: {page.url}")
                    page.evaluate("document.fonts.ready")
                    setup(page,shot)
                    page.wait_for_timeout(2200)
                    act(page,shot)
                    # Preserve the app's actual rendered end state; no fabricated screenshots.
                    page.wait_for_timeout(1200)
                    page.screenshot(path=str(evidence/f"{shot:02}.png"))
                    if errors:
                        raise RuntimeError("App JS errors: "+str(errors[:4]))
                    page.wait_for_timeout(6500)
                    recorded=page.video
                src=Path(recorded.path())
                clip=temp/f"{shot:02}.mp4"
                length=duration(src)
                if length<10:
                    raise RuntimeError(f"Recording unexpectedly short: {length}")
                # Keep the last 12 seconds, including action and final-state hold.
                start=max(0,length-12)
                run("ffmpeg","-v","error","-nostdin","-ss",str(start),"-i",str(src),
                    "-t","12","-map","0:v:0","-an","-c:v","libx264","-pix_fmt","yuv420p","-threads","2",str(clip))
                clips.append(clip)
        finally:
            browser.close()
        cmd=["python3",str(ROOT/"guide/tools/prepare-demo.py"),"--plan",str(PLAN),"--id",a.id]
        for clip in clips:
            cmd.extend(["--clip",str(clip)])
        cmd.extend(["--out",str(out/"candidate")])
        run(*cmd)
    metadata={"id":a.id,"public_url":url,"version":version,"status":"recorded_candidate_needs_human_review",
              "checks":["HTTPS response","reviewed source hash match","three scripted real operations","no browser JS exceptions","fresh profile per clip"],
              "still_required":["verify final footage visually including clipping and captions","check every displayed third-party asset attribution","phone/tablet playback","approve before catalog update"]}
    (out/"capture.json").write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(metadata,ensure_ascii=False))

if __name__=="__main__":
    main()
