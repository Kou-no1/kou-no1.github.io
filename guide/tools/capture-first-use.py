"""Record real public app operations in fresh browser contexts. Candidate files only."""
import argparse
import hashlib
import json
import os
import subprocess
import tempfile
import time
from pathlib import Path
from urllib.parse import urlsplit, urljoin, quote

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
PLAN = ROOT / "guide/_video-plan-first-use.json"
VERSIONS = {
    "denki-no-hoshi": ("4601f973d82dda3547ef63e4fce43778a6749ea0", ["index.html", "app.js", "style.css", "lessons.js", "comparison-lab.js"]),
    "uchu-scale": ("71c6b4bfd71a011d995a102a4313c6fa77902f84", ["index.html"]),
    "kazu-no-scale": ("b1bfff35eefc13268aded41a45a68a3ffc34f8fc", ["index.html"]),
    "keisan-flash": ("4b2833c6d5fff8225132a176873c56029d30900f", ["index.html"]),
    "kazu-no-tane": ("753f1a9956f07e428e67df9809c6839ee39872da", ["index.html", "app.js", "engine.js", "style.css", "storage.js"]),
    "junbi-no-tane": ("289bc20eca9154e4065f8f518534e4c054200c22", ["index.html", "phases.css"]),
    "moji-no-tane": ("48f73cb80a457256d26f1113839ef2d255e3f737", ["index.html", "app.js", "core.js", "data.js", "plus.js", "style.css"]),
    "kazoekata": ("037f088a1dd87ebf16726edb408ec089eeb807e2", ["index.html", "app.js", "data.js", "questions.js", "illustrations.js", "style.css"]),
    "kotoba-no-tatsujin": ("c31b66c94cc3ee1b952bdd00c2a4ca5a5e6d742c", ["public/sw.js", "public/manifest.webmanifest", "public/illustrations/catalog.json"]),
    "english-station": ("03dffc8499ef79e85ddcf95cb0fa1c9c7b19c77d", ["index.html", "station.css", "sw.js"]),
    "kansatsu-garden": ("951364230632c435d30747ebee2b29da14f1238d", ["index.html", "garden.js", "virtual.js", "field-study.js", "observations.js", "species.js", "garden.css"]),
    "dokusho-no-tane": ("7f10560c4aaed60836f678314bd1ece6903cc369", ["index.html", "reading-tools.js", "reading-guide.js"]),
    "form-no-tane": ("a0903e865d2c7c2e2413b2b66938a7080b5a3f79", ["index.html", "app.js", "video-compare.js", "style.css"]),
    "ijin-episode": ("c102a3eeef31b5619a5ea39b81e3fcb5a565a368", ["index.html"]),
    "manabi-no-mebae": ("a539bf0c4258e44f33e7a9f49d16bfdd6fae98e7", ["index.html", "app.js", "core.js", "catalog.js", "docs/catalog.json", "sw.js", "apps/kazu-no-tane/index.html", "apps/kazu-no-tane/app.js", "apps/kazu-no-tane/portal-bridge.js"]),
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
    guided_click(page.locator(sel).first)

def denki_setup(page, shot):
    expect(page.locator(".grade-entry").first).to_be_visible(timeout=25000)
    if shot == 2:
        guided_click(page.locator('.grade-entry[data-course="g3"]'))
        guided_click(page.locator('[data-lesson="3-1"]').first)
        expect(page.locator("#circuit")).to_be_visible()
        page.locator("#circuit").scroll_into_view_if_needed()
    if shot == 3:
        action(page, "compare-open")
        action(page, "compare-open", "cell-connection")
        expect(page.locator(".cl-pair")).to_be_visible()
        page.locator(".cl-pair").scroll_into_view_if_needed()

def denki_act(page, shot):
    if shot == 1:
        guided_click(page.locator('.grade-entry[data-course="g3"]'))
        expect(page.locator('[data-lesson="3-1"]').first).to_be_visible()
        page.wait_for_timeout(800)
        guided_click(page.locator('[data-lesson="3-1"]').first)
        expect(page.locator("#circuit")).to_be_visible()
        page.locator("#circuit").scroll_into_view_if_needed()
    elif shot == 2:
        for terminal in ["b:a", "l:a", "b:b", "l:b"]:
            guided_click(page.locator('[data-terminal="' + terminal + '"]'))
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
        guided_click(page.locator('[data-mode="compare"]'))
        guided_click(page.locator("#presets").get_by_role("button", name="地球と月", exact=True))
        expect(page.locator("#ratio")).to_contain_text("3.67", timeout=10000)
        page.locator("#compareView").scroll_into_view_if_needed()

def uchu_act(page, shot):
    if shot == 1:
        guided_click(page.locator('[data-mode="compare"]'))
        guided_click(page.locator("#presets").get_by_role("button", name="地球と月", exact=True))
        expect(page.locator("#left")).to_have_value("earth")
        expect(page.locator("#right")).to_have_value("moon")
        page.locator("#compareView").scroll_into_view_if_needed()
    elif shot == 2:
        guided_click(page.locator("#swap"))
        expect(page.locator("#left")).to_have_value("moon")
        expect(page.locator("#right")).to_have_value("earth")
        page.locator("#compareView").scroll_into_view_if_needed()
    else:
        guided_click(page.locator("#presets").get_by_role("button", name="地球と木星", exact=True))
        expect(page.locator("#right")).to_have_value("jupiter")
        expect(page.locator("#ratio")).to_contain_text("11")
        page.locator("#ratio").scroll_into_view_if_needed()

def kazu_setup(page, shot):
    expect(page.locator("#next")).to_be_visible(timeout=25000)
    if shot >= 2:
        guided_click(page.locator('[data-category="things"]'))
        guided_click(page.locator('[data-object="apple"]'))
        expect(page.locator("#range")).to_have_value("0")
        if shot == 3:
            guided_click(page.locator("#next"))
            guided_click(page.locator("#next"))
            expect(page.locator("#decimal")).to_have_text("100")
            page.locator("#next").scroll_into_view_if_needed()

def kazu_act(page, shot):
    if shot == 1:
        guided_click(page.locator('[data-category="water"]'))
        expect(page.locator("#waterBar")).to_be_visible()
        page.wait_for_timeout(800)
        guided_click(page.locator('[data-category="things"]'))
        guided_click(page.locator('[data-object="apple"]'))
        expect(page.locator('[data-object="apple"]')).to_have_attribute("aria-pressed","true")
    elif shot == 2:
        guided_click(page.locator("#next"))
        expect(page.locator("#decimal")).to_have_text("10")
        page.wait_for_timeout(900)
        guided_click(page.locator("#next"))
        expect(page.locator("#decimal")).to_have_text("100")
    else:
        guided_click(page.locator('[data-mode="line"]'))
        expect(page.locator('[data-mode="line"]')).to_have_attribute("aria-pressed","true")
        expect(page.locator("#ratio")).not_to_be_empty()
        page.locator("#ratio").scroll_into_view_if_needed()

def flash_ready(page):
    guided_click(page.locator('[data-action="op"][data-value="add"]'))
    guided_click(page.locator('.level-button[data-action="level"]').first)
    expect(page.locator("body")).to_have_attribute("data-screen","ready")
    guided_click(page.locator("details.settings summary"))
    page.locator('input[name="mode"][value="manual"]').check()
    page.locator('input[name="count"][value="5"]').check()
    guided_click(page.locator("details.settings summary"))

def flash_setup(page, shot):
    expect(page.locator('[data-action="op"][data-value="add"]')).to_be_visible(timeout=25000)
    if shot >= 2:
        flash_ready(page)
        guided_click(page.locator('[data-action="start"]'))
        expect(page.locator(".equation")).to_be_visible()
    if shot == 3:
        for _ in range(8):
            guided_click(page.locator('[data-action="advance"]'))
        expect(page.locator("body")).to_have_attribute("data-screen","play")

def flash_act(page, shot):
    if shot == 1:
        flash_ready(page)
        expect(page.locator(".ready-preview")).to_be_visible()
    elif shot == 2:
        guided_click(page.locator('[data-action="advance"]'))
        expect(page.locator(".solution")).not_to_be_empty()
        page.wait_for_timeout(800)
        guided_click(page.locator('[data-action="advance"]'))
        expect(page.locator(".play-meta")).to_contain_text("2 / 5")
    else:
        guided_click(page.locator('[data-action="advance"]'))
        page.wait_for_timeout(700)
        guided_click(page.locator('[data-action="advance"]'))
        expect(page.locator(".result")).to_be_visible()
        expect(page.locator(".result-number")).to_contain_text("5")

def count_open(page):
    guided_click(page.locator('.tile[data-act="open"][data-val="count"]'))
    expect(page.locator('.objbutton[data-act="mark"]').first).to_be_visible()

def count_mark(page, slow=False):
    count=page.locator('.objbutton[data-act="mark"]').count()
    assert 1 <= count <= 30, "unexpected counting exercise"
    for _ in range(count):
        guided_click(page.locator('.objbutton[data-act="mark"]:not([disabled])').first)
        if slow:
            page.wait_for_timeout(350)
    expect(page.locator('.count-tools')).to_contain_text(str(count)+"こ")
    expect(page.locator('[data-act="answer"][data-val="'+str(count)+'"]')).to_be_visible()
    return count

def tane_setup(page, shot):
    expect(page.locator('.tile[data-act="open"][data-val="count"]')).to_be_visible(timeout=25000)
    if shot >= 2:
        count_open(page)
    if shot == 3:
        count_mark(page)

def tane_act(page, shot):
    if shot == 1:
        count_open(page)
        expect(page.locator(".objects")).to_be_visible()
    elif shot == 2:
        count_mark(page, True)
    else:
        count=page.locator('.objbutton[data-act="mark"]').count()
        guided_click(page.locator('[data-act="answer"][data-val="'+str(count)+'"]'))
        expect(page.locator(".feedback")).to_contain_text("できたね")
        page.locator(".feedback").scroll_into_view_if_needed()
        page.wait_for_timeout(2700)
        guided_click(page.locator('[data-act="next"]').first)
        expect(page.locator('.objbutton[data-act="mark"]').first).to_be_visible()

def junbi_setup(page, shot):
    expect(page.locator('.tile [data-act="start"]').first).to_be_visible(timeout=25000)
    if shot >= 2:
        guided_click(page.locator('.tile [data-act="start"]').first)
        expect(page.locator(".setup-list")).to_be_visible()
    if shot == 3:
        guided_click(page.locator('[data-act="setup-start"]'))
        expect(page.locator(".runmain")).to_be_visible()

def junbi_act(page, shot):
    if shot == 1:
        guided_click(page.locator('.tile [data-act="start"]').first)
        expect(page.locator(".setup-list")).to_be_visible()
    elif shot == 2:
        expect(page.locator(".setup-row").first).to_be_visible()
        before=page.locator(".setup-row .setup-task strong").all_text_contents()
        assert len(before)>1, "sample list needs two steps"
        guided_click(page.locator('[data-act="setup-down"]:not([disabled])').first)
        after=page.locator(".setup-row .setup-task strong").all_text_contents()
        assert before[0]==after[1] and before[1]==after[0], "order did not change"
        page.wait_for_timeout(1000)
        guided_click(page.locator('[data-act="setup-start"]'))
        expect(page.locator(".runmain")).to_be_visible()
    else:
        old=page.locator(".progress").inner_text()
        if page.locator(".task-start.primary").count():
            guided_click(page.locator(".task-start.primary"))
        for step in page.locator('[data-act="step-check"][aria-pressed="false"]').all():
            if step.is_visible() and step.is_enabled():
                guided_click(step)
        guided_click(page.locator('[data-act="done"]:not([disabled])'))
        expect(page.locator(".progress")).not_to_have_text(old)
        expect(page.locator(".progress")).to_contain_text("1 /")

def moji_click(page, action, value=None):
    selector='button[data-action="'+action+'"]'
    if value is not None:
        selector+='[data-value="'+value+'"]'
    guided_click(page.locator(selector).first)

def moji_open(page, letter=False):
    moji_click(page,"catalog","hira") if letter else moji_click(page,"pen")
    if letter:
        moji_click(page,"letter","あ")
    else:
        moji_click(page,"penStart","_p0")
    expect(page.locator("#drawBoard")).to_be_visible()
    page.locator("#drawBoard").scroll_into_view_if_needed()

def moji_trace(page):
    board=page.locator("#drawBoard")
    board.scroll_into_view_if_needed()
    paths=page.evaluate("""()=>[...document.querySelectorAll('#drawBoard [data-model]')].map(el=>{const l=el.getTotalLength();return Array.from({length:40},(_,i)=>{const p=el.getPointAtLength(l*i/39);const q=new DOMPoint(p.x,p.y).matrixTransform(el.getScreenCTM());return {x:q.x,y:q.y}})})""")
    assert len(paths)>0
    for points in paths:
        page.mouse.move(points[0]["x"],points[0]["y"])
        page.mouse.down()
        for point in points[1:]:
            page.mouse.move(point["x"],point["y"])
            page.wait_for_timeout(12)
        page.mouse.up()
    expect(page.locator("#userInk path")).to_have_count(len(paths))
    moji_click(page,"check")
    expect(page.locator(".result.pass")).to_be_visible()
    page.locator(".result.pass").scroll_into_view_if_needed()

def moji_setup(page, shot):
    expect(page.locator('body[data-screen="home"]')).to_be_visible(timeout=25000)
    if shot >= 2:
        moji_open(page,letter=shot==3)

def moji_act(page, shot):
    if shot==1:
        moji_open(page)
        expect(page.locator(".practice-title h1")).to_contain_text("よこの")
    else:
        moji_trace(page)

def kazoekata_setup(page, shot):
    expect(page.locator(".action-card").first).to_be_visible(timeout=25000)
    if shot==2:
        guided_click(page.locator('.action-card[href="#compare"]'))
        expect(page.locator(".scene-theme-card").first).to_be_visible()
        page.goto("https://manabitane.jp/kazoekata/#scene/0")
        expect(page.locator("#sceneReveal")).to_be_visible()
    elif shot==3:
        guided_click(page.locator('.action-card[href="#quiz"]'))
        guided_click(page.locator('.level-action[data-start="1"]'))
        expect(page.locator(".choice").first).to_be_visible()

def kazoekata_act(page, shot):
    if shot==1:
        guided_click(page.locator('.action-card[href="#reading"]'))
        guided_click(page.locator('.lab-number[data-lab-number="3"]'))
        expect(page.locator(".lab-reading")).to_have_text("さんぼん")
        page.locator(".lab-result").scroll_into_view_if_needed()
    elif shot==2:
        guided_click(page.locator("#sceneReveal"))
        expect(page.locator(".scene-reading")).to_contain_text("いっぴき")
        page.locator(".scene-reading").scroll_into_view_if_needed()
        page.wait_for_timeout(2500)
        guided_click(page.locator('.scene-choice[data-scene-index="2"]'))
        guided_click(page.locator("#sceneReveal"))
        expect(page.locator(".scene-reading")).to_contain_text("ひときれ")
        page.locator("#sceneAnswer").scroll_into_view_if_needed()
    else:
        check_quiz_answer(page)
        expect(page.locator("#next")).to_be_visible()
        page.locator("#next").scroll_into_view_if_needed()
        page.wait_for_timeout(900)
        guided_click(page.locator("#next"))
        expect(page.locator(".progressrow")).to_contain_text("2 / 10")

def kotoba_dictionary(page):
    guided_click(page.locator('header nav a[href="#/dictionary"]'))
    expect(page.locator('main h1')).to_contain_text("ことば図鑑")
    page.locator(".entry-link").first.wait_for(state="visible")

def kotoba_setup(page, shot):
    expect(page.locator("footer")).to_contain_text("0.9.23",timeout=25000)
    expect(page.locator("#startup")).to_have_count(0)
    if shot==2:
        kotoba_dictionary(page)
    elif shot==3:
        guided_click(page.locator('header nav a[href="#/quiz"]'))
        guided_click(page.get_by_role("button",name="すべてのことば",exact=False))
        guided_click(page.get_by_role("button",name="すべてのレベル",exact=False))
        guided_click(page.get_by_role("button",name="意味から言葉を選ぶ",exact=False))
        guided_click(page.get_by_role("button",name="5問",exact=False))
        expect(page.locator(".quiz-option").first).to_be_visible()

def kotoba_act(page, shot):
    if shot==1:
        kotoba_dictionary(page)
        expect(page.locator(".illustrated-list")).to_be_visible()
        page.locator(".entry-link").first.scroll_into_view_if_needed()
    elif shot==2:
        guided_click(page.locator(".entry-link").first)
        expect(page.locator(".dictionary-heading")).to_be_visible()
        expect(page.locator(".meaning")).not_to_be_empty()
        expect(page.locator(".example")).not_to_be_empty()
        page.locator(".meaning").scroll_into_view_if_needed()
        page.wait_for_timeout(700)
        guided_click(page.locator(".easy-button"))
        expect(page.locator(".easy-button")).to_have_attribute("aria-pressed","true")
        page.locator(".example").scroll_into_view_if_needed()
    else:
        guided_click(page.locator(".quiz-option").first)
        expect(page.locator(".quiz-feedback")).to_be_visible()
        page.locator(".quiz-feedback").scroll_into_view_if_needed()

def english_vocab(page):
    guided_click(page.locator("#grade-34"))
    expect(page.locator("#grade-34")).to_have_attribute("aria-pressed","true")
    guided_click(page.locator('.nav-button[data-view="vocab"]'))
    expect(page.locator("#view-vocab")).to_have_class("view active")
    guided_click(page.locator('[data-vocab-mode="flash"]'))
    expect(page.locator(".view.active .flash-card")).to_be_visible()

def english_setup(page, shot):
    expect(page.locator("#grade-34")).to_be_visible(timeout=25000)
    if shot>=2:
        english_vocab(page)
    if shot==3:
        guided_click(page.locator(".view.active [data-vocab-reveal]"))
        expect(page.locator(".view.active .word-en")).not_to_be_empty()

def english_act(page, shot):
    if shot==1:
        english_vocab(page)
    elif shot==2:
        guided_click(page.locator(".view.active [data-vocab-reveal]"))
        expect(page.locator(".view.active .word-en")).not_to_be_empty()
        expect(page.locator(".view.active [data-vocab-known]")).to_be_visible()
        page.locator(".view.active .flash-card").scroll_into_view_if_needed()
    else:
        guided_click(page.locator(".view.active [data-vocab-known]"))
        expect(page.locator('.view.active [data-feedback="main"]')).not_to_be_empty()
        page.wait_for_timeout(1100)
        guided_click(page.locator(".view.active [data-vocab-next]"))
        expect(page.locator(".view.active [data-vocab-reveal]")).to_be_visible()

def garden_book(page):
    guided_click(page.locator('.main-nav a[data-page="book"]'))
    expect(page.locator(".gv-book-card").first).to_be_visible()

def garden_setup(page, shot):
    expect(page.locator(".main-nav")).to_be_visible(timeout=25000)
    if shot==2:
        garden_book(page)
    if shot==3:
        guided_click(page.locator('.main-nav a[data-page="notebook"]'))
        guided_click(page.locator('[data-ob="record"]').first)
        expect(page.locator("#garden-dialog[open] .ob-form")).to_be_visible()

def garden_act(page, shot):
    if shot==1:
        garden_book(page)
        page.locator(".gv-book-card").first.scroll_into_view_if_needed()
    elif shot==2:
        guided_click(page.locator(".gv-book-card").first)
        expect(page.locator("#garden-dialog[open] .gv-learn-block")).to_be_visible()
        expect(page.locator(".gv-look-block")).not_to_be_empty()
        page.locator(".gv-look-block").scroll_into_view_if_needed()
    else:
        form=page.locator("#garden-dialog[open] .ob-form")
        form.locator('[name="nickname"]').fill("かんさつ例（見本）")
        form.locator('[name="height"]').fill("12")
        form.locator('[name="leaves"]').fill("4")
        form.locator('[name="note"]').fill("見本：葉が4枚になったよ。")
        page.wait_for_timeout(700)
        guided_click(form.locator('[type="submit"]'))
        expect(page.locator(".ob-entry-text")).to_contain_text("見本：葉が4枚になったよ。")
        expect(page.locator(".ob-readout")).to_contain_text("12")
        page.locator(".ob-entry-text").scroll_into_view_if_needed()

BOOK_TITLE="ほしの森（見本）"
BOOK_NOTE="見本：森の動物のお話が楽しかった。"

def reading_open(page):
    guided_click(page.locator("#addBook"))
    expect(page.locator("#overlay.open #bookForm")).to_be_visible()
    page.locator('#bookForm [name="title"]').fill(BOOK_TITLE)
    page.locator('#bookForm [name="pages"]').fill("32")

def reading_save(page):
    page.locator('#bookForm [name="note"]').fill(BOOK_NOTE)
    guided_click(page.locator('#bookForm [type="submit"]'))
    expect(page.locator("#overlay")).not_to_have_class("overlay open")
    guided_click(page.locator('button[data-tab="shelf"]'))
    expect(page.locator(".record").filter(has_text=BOOK_TITLE)).to_be_visible()

def reading_setup(page, shot):
    expect(page.locator("#addBook")).to_be_visible(timeout=25000)
    if shot>=2:
        reading_open(page)
    if shot==3:
        reading_save(page)

def reading_act(page, shot):
    if shot==1:
        reading_open(page)
    elif shot==2:
        reading_save(page)
        expect(page.locator(".spine").filter(has_text=BOOK_TITLE)).to_be_visible()
        page.locator(".record").filter(has_text=BOOK_TITLE).scroll_into_view_if_needed()
    else:
        expect(page.locator(".spine").filter(has_text=BOOK_TITLE)).to_be_visible()
        guided_click(page.locator('button[data-tab="calendar"]'))
        expect(page.locator(".calendar .day.marked")).to_have_count(1)
        page.locator(".calendar").scroll_into_view_if_needed()

def make_motion_sample(path, speed):
    # Local synthetic illustration of a moving block; no persons or original footage.
    run("ffmpeg","-v","error","-nostdin","-f","lavfi","-i","color=c=0xF2F5E8:s=480x270:r=24:d=10",
        "-f","lavfi","-i","color=c=0x2D8078:s=56x56:r=24:d=10",
        "-filter_complex",f"[0:v][1:v]overlay=x='20+mod({speed}*t,360)':y='95+35*sin(2*t)':shortest=1",
        "-an","-c:v","libvpx","-b:v","220k","-pix_fmt","yuv420p","-threads","2",str(path))

def form_open(page):
    guided_click(page.locator("#videoCompareLaunch"))
    expect(page.locator("#videoCompare")).to_be_visible()

def form_load(page):
    with tempfile.TemporaryDirectory(prefix="synthetic-motion-") as tmp:
        for suffix,speed in [("A",55),("B",38)]:
            path=Path(tmp)/f"見本-{suffix}.webm"
            make_motion_sample(path,speed)
            page.locator("#vcFile"+suffix).set_input_files(str(path))
            expect(page.locator("#vcName"+suffix)).to_have_text(path.name,timeout=20000)
        expect(page.locator("#vcPlay")).to_be_enabled()
        assert page.locator("#vcVideoA").evaluate("v=>v.duration")>=5
        assert page.locator("#vcVideoB").evaluate("v=>v.duration")>=5

def form_setup(page,shot):
    expect(page.locator("#videoCompareLaunch")).to_be_visible(timeout=25000)
    if shot>=2:
        form_open(page)
    if shot==3:
        form_load(page)

def form_act(page,shot):
    if shot==1:
        form_open(page)
    elif shot==2:
        form_load(page)
        page.locator(".vc-pair").evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
    else:
        guided_click(page.locator("#vcPlay"))
        # Return to the actual video pair immediately after starting playback.
        page.locator(".vc-pair").evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
        page.wait_for_function("document.querySelector('#vcVideoA').currentTime>0.8 && document.querySelector('#vcVideoB').currentTime>0.8",timeout=12000)
        page.wait_for_timeout(1600)
        assert page.locator("#vcScreenA").evaluate("el=>{const r=el.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight+1}")
        assert page.locator("#vcScreenB").evaluate("el=>{const r=el.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight+1}")
        guided_click(page.locator("#vcPause"))
        expect(page.locator("#vcState")).to_contain_text("とめた")
        before=page.locator("#vcSeek").input_value()
        guided_click(page.locator("#vcNext"))
        assert float(page.locator("#vcSeek").input_value())>float(before)
        page.locator(".vc-pair").evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
        page.wait_for_timeout(1900)


def ijin_find(page):
    page.locator("#search-input").fill("紫式部")
    expect(page.locator('.person-card[data-id="053"]')).to_be_visible()
    expect(page.locator(".person-card")).to_have_count(1)

def ijin_detail(page):
    guided_click(page.locator('.person-card[data-id="053"]'))
    expect(page.locator("#detail")).to_be_visible()
    expect(page.locator("#detail .portrait-label")).to_contain_text("想像図")
    expect(page.locator("#detail .episode-body").first).not_to_be_empty()

def ijin_setup(page,shot):
    expect(page.locator("#search-input")).to_be_visible(timeout=25000)
    if shot>=2:
        ijin_find(page)
    if shot==3:
        ijin_detail(page)

def ijin_act(page,shot):
    if shot==1:
        ijin_find(page)
        page.locator('.person-card[data-id="053"]').scroll_into_view_if_needed()
    elif shot==2:
        ijin_detail(page)
        page.locator("#detail .episode-title").first.scroll_into_view_if_needed()
    else:
        guided_click(page.locator('#detail [data-size="large"]'))
        expect(page.locator('#detail [data-size="large"]')).to_have_class("is-active")
        assert page.evaluate("document.documentElement.style.getPropertyValue('--fs-body')")=="22px"
        page.locator("#detail .episode-body").first.scroll_into_view_if_needed()

def mebae_open_count(page):
    guided_click(page.locator('.module-card[data-val="kazu"]'))
    expect(page.locator(".module-head h1")).to_have_text("かずのたね")
    guided_click(page.locator('[data-act="launch"][data-val="kazu.count"]'))
    expect(page.locator(".portal-return")).to_be_visible()
    expect(page.locator('.objbutton[data-act="mark"]').first).to_be_visible()

def mebae_setup(page,shot):
    expect(page.locator(".module-card").first).to_be_visible(timeout=25000)
    expect(page.locator(".module-card")).to_have_count(8)
    if shot>=2:
        mebae_open_count(page)

def mebae_act(page,shot):
    if shot==1:
        mebae_open_count(page)
        page.locator(".objects").scroll_into_view_if_needed()
    elif shot==2:
        count=count_mark(page,True)
        guided_click(page.locator('[data-act="answer"][data-val="'+str(count)+'"]'))
        expect(page.locator(".feedback")).to_contain_text("できたね")
        page.locator(".feedback").evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        assert page.locator(".feedback").evaluate("el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1}")
        page.wait_for_timeout(2600)
    else:
        guided_click(page.locator(".portal-return"))
        expect(page.locator(".module-card")).to_have_count(8)
        guided_click(page.locator('[data-act="nav"][data-val="family"]'))
        expect(page.locator(".real-card").first).to_be_visible()
        page.locator(".real-card").first.scroll_into_view_if_needed()

def mebae_acceptance(browser,url,out):
    # Earlier custom deployment verification stopped at service worker control.
    # Recheck equivalent full route and offline coverage on the public HTTPS site,
    # without changing that repository or using any existing records.
    with browser.new_context(viewport={"width":390,"height":844},has_touch=True,service_workers="allow",locale="ja-JP") as ctx:
        cat=ctx.request.get(url+"docs/catalog.json",timeout=30000)
        assert cat.ok
        modules=cat.json()["modules"]
        assert len(modules)==8 and sum(len(m["activities"]) for m in modules)==69
        page=ctx.new_page()
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.goto(url,wait_until="load",timeout=40000)
        expect(page.locator(".module-card")).to_have_count(8)
        def snapshot(p):
            return p.evaluate("""async()=>({url:location.href,secure:isSecureContext,
              controller:navigator.serviceWorker.controller?.scriptURL||null,
              registrations:(await navigator.serviceWorker.getRegistrations()).map(r=>({scope:r.scope,active:r.active?.scriptURL,state:r.active?.state,installing:r.installing?.state,waiting:r.waiting?.state})),
              caches:await Promise.all((await caches.keys()).map(async name=>({name,entries:(await (await caches.open(name)).keys()).length})))})""")
        def active_worker(p,scope,timeout=120):
            # Await async browser queries in Python. An unresolved Promise is truthy
            # in a polling predicate and must not be mistaken for an active worker.
            deadline=time.monotonic()+timeout
            while time.monotonic()<deadline:
                state=snapshot(p)
                if any(r["scope"]==scope and r.get("state")=="activated" and r.get("active") for r in state["registrations"]):
                    print("ACTIVATED "+json.dumps(state,ensure_ascii=False),flush=True)
                    return state
                p.wait_for_timeout(500)
            state=snapshot(p)
            print("ACTIVATION TIMEOUT "+json.dumps(state,ensure_ascii=False),flush=True)
            if scope==url:
                worker=ctx.request.get(url+"sw.js",timeout=25000)
                import re
                files=json.loads(re.search(r"const FILES=(\[.*?\]);",worker.text()).group(1))
                failures=[]
                for path in files:
                    try:
                        resp=ctx.request.get(urljoin(url,path),timeout=10000)
                        if not resp.ok:
                            failures.append([path,resp.status])
                    except Exception as e:
                        failures.append([path,str(e)[:200]])
                print("CACHE ASSET ERRORS "+json.dumps(failures,ensure_ascii=False),flush=True)
            raise RuntimeError("Service worker did not activate: "+scope)
        active_worker(page,url)
        print("BEFORE RELOAD "+json.dumps(snapshot(page),ensure_ascii=False),flush=True)
        fresh=ctx.new_page()
        fresh.on("pageerror",lambda e: errors.append(str(e)))
        fresh.goto(url,wait_until="load",timeout=40000)
        print("FRESH NAVIGATION "+json.dumps(snapshot(fresh),ensure_ascii=False),flush=True)
        page.close()
        page=fresh
        page.wait_for_function("!!navigator.serviceWorker.controller",timeout=30000)
        assert page.evaluate("navigator.serviceWorker.controller.scriptURL")==url+"sw.js", "unexpected controller"
        print("CONTROLLED "+json.dumps(snapshot(page),ensure_ascii=False),flush=True)
        def check(m,a):
            response=page.goto(urljoin(url,m["launchPath"])+"?activity="+quote(a["route"]),wait_until="domcontentloaded",timeout=25000)
            assert response and response.ok,(m["id"],a["route"])
            expect(page.locator(".portal-return")).to_be_visible(timeout=15000)
            assert m["name"] in page.title(),m["id"]
            expr={"kazu":"mode","measure":"mode","shape":"cfg.kind"}.get(m["id"],"window.MebaeApp.getState().meta?.id")
            assert page.evaluate(expr)==a["route"],(m["id"],a["route"],page.evaluate(expr))
            guided_click(page.locator(".portal-return"))
            expect(page.locator(".module-card")).to_have_count(8)
        try:
            ctx.set_offline(True)
            for m in modules:
                check(m,m["activities"][0])
            ctx.set_offline(False)
            for m in modules:
                for a in m["activities"]:
                    check(m,a)
            for m in modules:
                scope=urljoin(url,m["launchPath"].rsplit("/",1)[0]+"/")
                active_worker(page,scope)
            ctx.set_offline(True)
            for m in modules:
                check(m,m["activities"][0])
            assert not errors,errors
        finally:
            ctx.set_offline(False)
        result={"status":"pass","url":url,"online_activity_routes":69,"portal_cache_offline_launches":8,"child_cache_offline_launches":8,"js_errors":0,"physical_devices":"not tested"}
        (out/"mebae-public-acceptance.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        print(json.dumps(result,ensure_ascii=False),flush=True)

HANDLERS = {
    "denki-no-hoshi": (denki_setup, denki_act),
    "uchu-scale": (uchu_setup, uchu_act),
    "kazu-no-scale": (kazu_setup, kazu_act),
    "keisan-flash": (flash_setup, flash_act),
    "kazu-no-tane": (tane_setup, tane_act),
    "junbi-no-tane": (junbi_setup, junbi_act),
    "moji-no-tane": (moji_setup, moji_act),
    "kazoekata": (kazoekata_setup, kazoekata_act),
    "kotoba-no-tatsujin": (kotoba_setup, kotoba_act),
    "english-station": (english_setup, english_act),
    "kansatsu-garden": (garden_setup, garden_act),
    "dokusho-no-tane": (reading_setup, reading_act),
    "form-no-tane": (form_setup, form_act),
    "ijin-episode": (ijin_setup, ijin_act),
    "manabi-no-mebae": (mebae_setup, mebae_act),
}

def verify_version(context, app, url):
    pinned, paths = VERSIONS[app]
    # Compare the live release to reviewed source commits. Never claim the latest
    # source is deployed merely because it exists. A mismatch blocks recording.
    live_hashes = {}
    for path in paths:
        response = context.request.get(url + path.removeprefix("public/"), timeout=25000)
        if not response.ok or not response.url.startswith(url):
            raise RuntimeError(f"Live release file unavailable: {path}")
        live_hashes[path] = hashlib.sha256(response.body()).hexdigest()
    candidates = [pinned]
    try:
        recent = context.request.get(f"https://api.github.com/repos/Kou-no1/{app}/commits?per_page=12", timeout=25000)
        if recent.ok:
            candidates.extend(row["sha"] for row in recent.json() if isinstance(row, dict) and "sha" in row)
    except Exception as exc:
        print("Recent source lookup unavailable:", exc, flush=True)
    for sha in dict.fromkeys(candidates):
        for path, actual in live_hashes.items():
            expected = context.request.get(f"https://raw.githubusercontent.com/Kou-no1/{app}/{sha}/{path}", timeout=25000)
            if not expected.ok or hashlib.sha256(expected.body()).hexdigest() != actual:
                break
        else:
            return {"commit":sha,"files":live_hashes,"scope":"selected runtime files matched to actual public HTTPS release"}
    raise RuntimeError("No reviewed source commit matches the live release; do not use old selectors or publish a guessed video")


CLICK_INDICATOR = """
(() => {
  window.__guideCaptureActive = false;
  let marker = null, target = null, timer = null, frame = null;
  function clear() {
    if (timer !== null) clearTimeout(timer);
    if (frame !== null) cancelAnimationFrame(frame);
    marker?.remove(); marker = null; target = null; timer = null; frame = null;
  }
  window.__guideClear = clear;
  window.__guideMark = function(el, x, y) {
    if (!window.__guideCaptureActive || !document.body) return;
    clear();
    target = el;
    const bounds = el.getBoundingClientRect();
    const start = {x:bounds.left, y:bounds.top, w:bounds.width, h:bounds.height};
    x = x ?? (bounds.left+bounds.width/2);
    y = y ?? (bounds.top+bounds.height/2);
    marker = document.createElement('div');
    marker.setAttribute('aria-hidden','true');
    Object.assign(marker.style, {
      position:'fixed', left:(x-22)+'px', top:(y-22)+'px',
      width:'44px', height:'44px', border:'4px solid #f6b900',
      borderRadius:'50%', boxShadow:'0 0 0 2px #10171a,0 0 0 5px rgba(255,255,255,.9)',
      background:'transparent', zIndex:'2147483647', pointerEvents:'none', boxSizing:'border-box'
    });
    document.body.appendChild(marker);
    const watch = () => {
      if (!target?.isConnected) return clear();
      const b=target.getBoundingClientRect();
      if (Math.abs(b.left-start.x)>4 || Math.abs(b.top-start.y)>4 ||
          Math.abs(b.width-start.w)>4 || Math.abs(b.height-start.h)>4) return clear();
      frame=requestAnimationFrame(watch);
    };
    frame=requestAnimationFrame(watch);
    timer=setTimeout(clear,1250);
  };
  // Drawing actions also use real pointer events. Only a single indicator
  // survives, and it disappears on scroll, navigation or changed geometry.
  window.addEventListener('pointerdown',e=>{
    if (window.__guideCaptureActive && e.isTrusted && e.target instanceof Element)
      window.__guideMark(e.target,e.clientX,e.clientY);
  },true);
  window.addEventListener('scroll',clear,true);
  window.addEventListener('hashchange',clear);
  window.addEventListener('pagehide',clear);
})();
"""


def guided_click(locator):
    locator.scroll_into_view_if_needed()
    # Place an off-screen control into the middle of the viewport before
    # marking it, instead of leaving an old marker on a scrolled screen.
    active=locator.evaluate("""el=>{
        if (!window.__guideCaptureActive) return false;
        const r=el.getBoundingClientRect();
        if(r.top<24 || r.bottom>innerHeight-24 || r.left<8 || r.right>innerWidth-8)
            el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
        return true;
    }""")
    if active:
        locator.evaluate("el=>window.__guideMark(el)")
        locator.page.wait_for_timeout(650)
    locator.click()


def activate(page):
    page.evaluate("window.__guideClear?.(); window.__guideCaptureActive=true")


def settle(page):
    page.evaluate("window.__guideClear?.()")


def check_quiz_answer(page):
    # Use the public app's question pool to choose a correct example;
    # never pre-fill, replace or manipulate the visible quiz state.
    index=page.evaluate("""()=>{
      const s=JSON.parse(localStorage.getItem('kazoekata-session-v2'));
      const q=s.questions[s.index];
      const source=Object.values(window.QUESTION_POOLS).flat().find(x=>x.id===q.id);
      if(!source || !q.choices.includes(source.correct)) throw Error('Unmatched public question');
      return q.choices.indexOf(source.correct);
    }""")
    guided_click(page.locator('.choice').nth(index))
    expect(page.locator('.choice.correct')).to_be_visible()
    expect(page.locator('.progressrow')).to_contain_text("正解 1")
    page.wait_for_timeout(2300)


CONTINUOUS={"junbi-no-tane","kazu-no-tane","english-station","uchu-scale","keisan-flash","kazu-no-scale","dokusho-no-tane","form-no-tane","ijin-episode","manabi-no-mebae"}


def continuous_act(page, app, shot):
    if app=="keisan-flash":
        if shot==1:
            flash_ready(page)
            expect(page.locator(".ready-preview")).to_be_visible()
        elif shot==2:
            guided_click(page.locator('[data-action="start"]'))
            expect(page.locator(".equation")).to_be_visible()
            page.wait_for_timeout(1000)
            guided_click(page.locator('[data-action="advance"]'))
            expect(page.locator(".solution")).not_to_be_empty()
            page.wait_for_timeout(2600)
            guided_click(page.locator('[data-action="advance"]'))
            expect(page.locator(".play-meta")).to_contain_text("2 / 5")
        else:
            for n in range(4):
                guided_click(page.locator('[data-action="advance"]'))
                expect(page.locator(".solution")).not_to_be_empty()
                page.wait_for_timeout(650)
                guided_click(page.locator('[data-action="advance"]'))
            expect(page.locator(".result")).to_be_visible()
            expect(page.locator(".result-number")).to_contain_text("5")
        return
    HANDLERS[app][1](page,shot)


def trim_recording(source, clip, start, length):
    if not 2 <= length <= 25:
        raise RuntimeError(f"Action clip duration outside 2–25s: {length}")
    run("ffmpeg","-v","error","-nostdin","-ss",str(start),"-i",str(source),
        "-t",str(length),"-map","0:v:0","-an","-c:v","libx264","-pix_fmt","yuv420p","-threads","2",str(clip))


def record_continuous(browser, app, url, temp, evidence):
    """Same browser and question from start to finish; no jump between exercises."""
    ranges=[]
    clips=[]
    viewport={"width":1440,"height":810} if app in {"form-no-tane","manabi-no-mebae"} else {"width":1120,"height":630}
    with browser.new_context(viewport=viewport,device_scale_factor=1,
                             record_video_dir=str(temp/"continuous"),record_video_size=viewport,
                             reduced_motion="reduce",locale="ja-JP",service_workers="block",permissions=[]) as context:
        context.add_init_script(CLICK_INDICATOR)
        page=context.new_page()
        errors=[]
        page.on("pageerror",lambda err: errors.append(str(err)))
        response=page.goto(url,wait_until="domcontentloaded",timeout=40000)
        if not response or not response.ok or not page.url.startswith(url):
            raise RuntimeError(f"Public navigation failed: {page.url}")
        page.evaluate("document.fonts.ready")
        HANDLERS[app][0](page,1)
        activate(page)
        for shot in range(1,4):
            start=time.monotonic()
            page.wait_for_timeout(1250)
            continuous_act(page,app,shot)
            page.wait_for_timeout(1300)
            settle(page)
            page.screenshot(path=str(evidence/f"{shot:02}.png"))
            page.wait_for_timeout(2200)
            ranges.append((start,time.monotonic()))
        if errors: raise RuntimeError("App JS errors: "+str(errors[:4]))
        record_stop=time.monotonic()
        recorded=page.video
    source=Path(recorded.path())
    total=duration(source)
    for n,(start,end) in enumerate(ranges,1):
        clip=temp/f"{n:02}.mp4"
        trim_recording(source,clip,max(0,total-(record_stop-start)),end-start)
        clips.append(clip)
    return clips

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--id", required=True, choices=sorted(HANDLERS))
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--plan", type=Path, default=PLAN)
    p.add_argument("--editor", type=Path, default=ROOT/"guide/tools/prepare-first-use-demo.py")
    a=p.parse_args()
    entry=next(x for x in json.loads(a.plan.read_text(encoding="utf-8"))["items"] if x["id"]==a.id)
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
            if a.id=="manabi-no-mebae":
                mebae_acceptance(browser,url,out)
            if a.id in CONTINUOUS:
                clips=record_continuous(browser,a.id,url,temp,evidence)
            else:
                for shot in range(1,4):
                    raw=temp/f"raw-{shot}"
                    with browser.new_context(viewport={"width":1120,"height":630},device_scale_factor=1,
                                             record_video_dir=str(raw),record_video_size={"width":1120,"height":630},
                                             reduced_motion="reduce", locale="ja-JP",
                                             service_workers="block", permissions=[]) as context:
                        context.add_init_script(CLICK_INDICATOR)
                        page=context.new_page()
                        errors=[]
                        page.on("pageerror",lambda err: errors.append(str(err)))
                        response=page.goto(url,wait_until="domcontentloaded",timeout=40000)
                        if not response or not response.ok or not page.url.startswith(url):
                            raise RuntimeError(f"Public navigation failed: {page.url}")
                        page.evaluate("document.fonts.ready")
                        setup(page,shot)
                        activate(page)
                        page.wait_for_timeout(1800)
                        action_at=time.monotonic()
                        act(page,shot)
                        # Preserve the app's actual rendered end state; no fabricated screenshots.
                        page.wait_for_timeout(1600)
                        settle(page)
                        page.screenshot(path=str(evidence/f"{shot:02}.png"))
                        if errors:
                            raise RuntimeError("App JS errors: "+str(errors[:4]))
                        page.wait_for_timeout(4000)
                        record_stop=time.monotonic()
                        recorded=page.video
                    src=Path(recorded.path())
                    clip=temp/f"{shot:02}.mp4"
                    length=duration(src)
                    if length<6:
                        raise RuntimeError(f"Recording unexpectedly short: {length}")
                    # Keep the full action and a short preceding hold; never cut the first click.
                    start=max(0,length-(record_stop-action_at)-1.8)
                    clip_length=length-start
                    if clip_length>25:
                        raise RuntimeError(f"Action clip too long: {clip_length}; split and review")
                    run("ffmpeg","-v","error","-nostdin","-ss",str(start),"-i",str(src),
                        "-t",str(clip_length),"-map","0:v:0","-an","-c:v","libx264","-pix_fmt","yuv420p","-threads","2",str(clip))
                    clips.append(clip)
        finally:
            browser.close()
        cmd=["python3",str(a.editor),"--plan",str(a.plan),"--id",a.id]
        for clip in clips:
            cmd.extend(["--clip",str(clip)])
        cmd.extend(["--out",str(out/"candidate")])
        run(*cmd)
    metadata={"id":a.id,"public_url":url,"version":version,"status":"recorded_candidate_needs_human_review",
              "checks":["HTTPS response","reviewed source hash match","three scripted real operations","no browser JS exceptions","fresh isolated profile; continuous exercise where required","single position-bound marker enabled only during the recorded action"],
              "still_required":["verify final footage visually including clipping and captions","check every displayed third-party asset attribution","phone/tablet playback","approve before catalog update"]}
    (out/"capture.json").write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(metadata,ensure_ascii=False))

if __name__=="__main__":
    main()
