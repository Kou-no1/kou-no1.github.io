"""Generate the static GitHub Pages directories from the reviewed material catalog."""

import json
if __package__:
    from . import unit_pages
else:
    import unit_pages
import re
from datetime import date
from html import escape
from pathlib import Path
from string import Template
from urllib.parse import unquote, urlsplit


PORTAL = Path(__file__).resolve().parent
SUBJECT_STYLES = {
    "算数": ("math", "±"),
    "社会": ("map", "◎"),
    "理科": ("science", "✳"),
    "体育": ("sport", "∿"),
}
AUDIENCES = ("家庭", "授業", "先生")
GRADE_NUMBERS = range(1, 7)
STUDENT_STAGES = {
    "early": "ようじ",
    "lower": "小学1・2年",
    "middle": "小学3・4年",
    "upper": "小学5・6年",
    "junior": "中学生",
    "senior": "高校生",
}
NEWS_LIMIT = 4
BROWSER_FIELDS = (
    "id", "name", "description", "subjects", "grades", "gradeScope", "gradeLabel",
    "subjectGrades", "audiences", "appUrl", "guideUrl", "images", "aliases",
    "units", "purposes", "keywords", "mediaTypes",
    "quickOrder", "quickLabel", "seasonalFeature", "recommended",
)


def url(value):
    parts = urlsplit(value)
    if parts.scheme == "https" and parts.netloc:
        return escape(value, quote=True)
    if value.startswith("/") and not value.startswith("//"):
        return escape(value, quote=True)
    raise ValueError(f"Expected an absolute HTTPS URL or a site path: {value!r}")


def published_items(catalog):
    items = [
        item for item in catalog["items"]
        if item["status"] == "published" and item["review"] == "eligible"
    ]
    seen = set()
    for item in items:
        material_id = item["id"]
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", material_id) or material_id in seen:
            raise ValueError(f"Invalid or duplicate published material ID: {material_id!r}")
        seen.add(material_id)
        for field in ("publishedOn", "updatedOn"):
            if item.get(field):
                date.fromisoformat(item[field])
    return items


def demo_asset(value, extensions):
    prefix = "/portal/assets/demos/"
    if not isinstance(value, str) or not value.startswith(prefix) or "?" in value or "#" in value:
        raise ValueError(f"Expected a local demo asset under {prefix}: {value!r}")
    relative = unquote(value[len(prefix):])
    if (any(part in ("", ".", "..") for part in relative.split("/"))
            or "\\" in relative or any(ord(char) < 32 for char in relative)):
        raise ValueError(f"Invalid demo asset path: {value!r}")
    base = PORTAL / "assets" / "demos"
    file = (base / relative).resolve()
    if not file.is_relative_to(base) or file.suffix.lower() not in extensions or not file.is_file():
        raise ValueError(f"Missing or unsupported demo asset: {value!r}")
    return value


def checked_demo(demo):
    if not isinstance(demo, dict) or set(demo) - {"src", "poster", "label"}:
        raise ValueError("A demo must contain src, label and optionally poster")
    label = demo.get("label")
    if not isinstance(label, str) or not label.strip() or any(ord(ch) < 32 for ch in label):
        raise ValueError("A demo needs a nonempty, single-line accessible label")
    result = {
        "src": demo_asset(demo.get("src"), {".mp4", ".webm", ".m4v", ".ogv", ".ogg", ".mov"}),
        "label": label.strip(),
    }
    if "poster" in demo:
        result["poster"] = demo_asset(demo["poster"], {".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg"})
    return result


def demo_app_url(value):
    parts = urlsplit(value) if isinstance(value, str) else None
    if (not parts or not value.startswith("https://") or not parts.hostname
            or parts.username is not None or parts.password is not None
            or "\\" in value or any(c.isspace() or ord(c) < 32 for c in value)):
        raise ValueError(f"Expected a card's absolute HTTPS launch URL: {value!r}")
    return value


def collect_demos(catalog, items):
    demos = {}
    official_urls = {item["appUrl"] for item in catalog["items"]}
    for item in items:
        if item.get("demo") is not None:
            app_url = demo_app_url(item["appUrl"])
            if app_url in demos:
                raise ValueError(f"Multiple demos for {app_url}")
            demos[app_url] = checked_demo(item["demo"])
    teacher_only = catalog.get("teacherDemos", [])
    if not isinstance(teacher_only, list):
        raise ValueError("teacherDemos must be a list")
    for entry in teacher_only:
        if not isinstance(entry, dict) or set(entry) != {"appUrl", "demo"}:
            raise ValueError("Each teacherDemos entry needs appUrl and demo")
        app_url = demo_app_url(entry["appUrl"])
        if app_url in official_urls or app_url in demos:
            raise ValueError(f"Configure a single demo per app, on its catalog item when present: {app_url!r}")
        demos[app_url] = checked_demo(entry["demo"])
    return demos


def browser_item(item):
    data = {key: item[key] for key in BROWSER_FIELDS if key in item}
    data["grades"] = list(GRADE_NUMBERS) if item.get("gradeScope") == "all" else item.get("grades") or []
    if item.get("student"):
        data["student"] = {"stages": item["student"]["stages"]}
    return data


def has_unspecified_grade(item):
    if not item["grades"]:
        return True
    by_subject = item.get("subjectGrades")
    return by_subject is not None and any(not by_subject.get(subject) for subject in item["subjects"])


def tone(item):
    return SUBJECT_STYLES.get(item["subjects"][0], ("other", ""))[0]


def image_tag(image, width, *, lazy=False, decorative=True, css=""):
    alt = "" if decorative else escape(image["alt"])
    loading = ' loading="lazy"' if lazy else ""
    class_attr = f' class="{css}"' if css else ""
    return f'<img{class_attr} src="{url(image["path"])}" alt="{alt}" width="{width}" height="{width}"{loading}>'


def launch_link(item):
    return f'<a class="launch" data-launch="{item["id"]}" href="{url(item["appUrl"])}" aria-label="{escape(item["name"])}のアプリを開く">アプリを開く</a>'


def guide_link(item):
    if not item.get("guideUrl"):
        return ""
    return f'<a class="how" href="{url(item["guideUrl"])}" aria-label="{escape(item["name"])}の使い方を見る">使い方を見る</a>'


def quick_link(item):
    icon = image_tag(item["images"][0], 36)
    label = escape(item.get("quickLabel") or item["name"])
    return (f'<a class="quick-book" data-tone="{tone(item)}" data-launch="{item["id"]}" '
            f'href="{url(item["appUrl"])}" aria-label="{escape(item["name"])}のアプリを開く">'
            f'{icon}<span>{label}</span></a>')


def feature(item, seasonal):
    config = item.get("seasonalFeature") if seasonal else None
    heading = f'{escape(config["name"])}のおすすめ' if config else "おすすめの教材"
    desc = escape(config["description"] if config else item["description"])
    if config:
        months = config["months"]
        if not months or any(type(month) is not int or not 1 <= month <= 12 for month in months):
            raise ValueError(f'Invalid seasonal months for {item["id"]}')
        months_attr = ",".join(str(month) for month in months)
        attributes = f'data-season-id="{item["id"]}" data-months="{months_attr}" hidden'
        art = config.get("art")
    else:
        attributes = "data-season-fallback"
        art = None
    if art:
        illustration = (f'<img class="winter-art" src="{url(art["path"])}" '
                        f'alt="{escape(art["alt"])}" width="1200" height="800">')
    else:
        illustration = image_tag(item["images"][0], 192, css="winter-art feature-icon")
    return f'''      <article class="featured winter" {attributes}>
        <div class="feature-content"><p class="season">{heading}</p><h2>{escape(item["name"])}</h2>
          <p>{desc}</p><div class="primary-actions">{launch_link(item)}{guide_link(item)}</div>
        </div>{illustration}
      </article>'''


def demo_player(demo):
    poster = f' poster="{url(demo["poster"])}"' if "poster" in demo else ""
    return (f'<figure class="card-demo"><figcaption>操作デモ</figcaption>'
            f'<video controls muted playsinline preload="none" src="{url(demo["src"])}"{poster} '
            f'aria-label="{escape(demo["label"])}">動画を再生できません。</video></figure>')


def card(item, *, in_catalog, demo=None):
    name = escape(item["name"])
    material_id = item["id"]
    subject = escape("・".join(item["subjects"]))
    grades = escape(item["gradeLabel"])
    audiences = escape("・".join(item["audiences"]) + "向け")
    attr = f' data-material-id="{material_id}"' if in_catalog else ""
    icon = image_tag(item["images"][0], 64, lazy=True)
    legacy = ""
    if item.get("legacyGuideUrl"):
        legacy = f'<a class="legacy" href="{url(item["legacyGuideUrl"])}">これまでの計算記録で続ける方へ</a>'
    content = f'''        <div class="card-top">{icon}<button type="button" class="favorite-button" data-enhance data-favorite="{material_id}" aria-pressed="false" aria-label="{name}をお気に入りに登録"><i class="bookmark" aria-hidden="true"></i><span data-favorite-label>お気に入り</span></button></div>
        <div class="card-meta"><span>{subject}</span><span>{grades}</span></div><h3>{name}</h3><p class="card-description">{escape(item["description"])}</p>
        <p class="audience">{audiences}</p><div class="card-actions">{launch_link(item)}{guide_link(item)}</div>{legacy}'''
    demo_class = ""
    if in_catalog:
        content = f'''<div class="result-info">
          <div class="result-title">{icon}<h3>{name}</h3></div>
          <div class="card-meta"><span>{grades}</span><span>{subject}</span></div>
          <div class="card-actions">{launch_link(item)}{guide_link(item)}</div>{legacy}
          <p class="card-description">{escape(item["description"])}</p>
          <div class="card-top"><span class="audience">{audiences}</span><button type="button" class="favorite-button" data-enhance data-favorite="{material_id}" aria-pressed="false" aria-label="{name}をお気に入りに登録"><i class="bookmark" aria-hidden="true"></i><span data-favorite-label>お気に入り</span></button></div>
        </div>'''
    if demo:
        demo_class = " has-demo"
        content = f'<div class="card-main">{content.strip()}</div>{demo_player(demo)}'
    return f'''      <article class="material-card{demo_class}" data-tone="{tone(item)}"{attr}>
{content}
      </article>'''


def event_date(item):
    # PDF道具箱の初回掲載は告知対象外。後日の更新は通常どおり掲載する。
    if item["id"] == "pdf" and item.get("publishedOn") == "2026-12-21" and not item.get("updatedOn"):
        return ""
    return max(item.get("updatedOn") or "", item.get("publishedOn") or "")


def dated_news(items):
    return sorted((item for item in items if event_date(item)), key=event_date, reverse=True)


def render_news_rows(dated):
    rows = []
    for item in dated:
        latest = event_date(item)
        label = "更新" if latest == item.get("updatedOn") else "公開"
        change = item.get("changeSummary")
        summary = f"<p>{escape(change)}</p>" if change else ""
        rows.append(f'''      <li class="update-entry"><div class="update-date"><time datetime="{latest}">{latest.replace("-", ".")}</time><span>{label}</span></div>
        <div class="update-copy"><h3>{escape(item["name"])}</h3>{summary}</div>
        <div class="update-actions">{launch_link(item)}{guide_link(item)}</div></li>''')
    return "\n".join(rows)


def news_rows(items):
    return render_news_rows(dated_news(items)[:NEWS_LIMIT]) or "<li>新着・更新情報は準備中です。</li>"


def news_archive(items):
    more = dated_news(items)[NEWS_LIMIT:]
    if not more:
        return ""
    return f'''    <details class="update-archive"><summary>さらに{len(more)}件の更新情報を見る</summary>
      <ul class="update-list">
{render_news_rows(more)}
      </ul>
    </details>'''


def options(values):
    return "".join(f'<option value="{escape(str(value))}">{escape(label)}</option>' for value, label in values)


def search_data(items):
    units = json.loads((PORTAL / "_units.json").read_text(encoding="utf-8"))["units"]
    synonyms = json.loads((PORTAL / "_synonyms.json").read_text(encoding="utf-8"))
    known = {unit["id"] for unit in units}
    if len(known) != len(units):
        raise ValueError("Duplicate unit ID")
    for item in items:
        seen = set()
        for link in item["units"]:
            key = link["unitId"]
            if key not in known or key in seen:
                raise ValueError(f'{item["id"]}: invalid or duplicate unit {key}')
            seen.add(key)
            extra = link.get("extraLinks", [])
            if not isinstance(extra, list) or any(
                not isinstance(x, dict) or set(x) != {"label", "url"}
                or not isinstance(x["label"], str) or not x["label"].strip()
                for x in extra
            ):
                raise ValueError(f'{item["id"]}: invalid extra links')
            for value in ([link["url"]] if "url" in link else []) + [x["url"] for x in extra]:
                if not isinstance(value, str) or not value.startswith("https://") or not urlsplit(value).hostname or re.search(r"\s", value):
                    raise ValueError(f'{item["id"]}: invalid HTTPS unit URL')
    return {"items": items, "units": units, "synonyms": synonyms}


def unit_output(items):
    units = json.loads((PORTAL / "_units.json").read_text(encoding="utf-8"))["units"]
    pages = json.loads((PORTAL / "_unit-pages.json").read_text(encoding="utf-8"))
    return unit_pages.generate(units, items, pages)


def homepage_and_manifest(items, demos, output=None):
    if output is None:
        output = unit_output(items)
    quick = sorted((i for i in items if i.get("quickOrder") is not None), key=lambda i: i["quickOrder"])
    seasonal = sorted((i for i in items if i.get("seasonalFeature")), key=lambda i: i["seasonalFeature"]["priority"])
    recommended = [i for i in items if i["recommended"]]
    fallback = next((i for i in recommended if not i["seasonalFeature"]), next(iter(items), None))
    subjects = list(dict.fromkeys(s for item in items for s in item["subjects"]))
    subjects.sort(key=lambda s: list(SUBJECT_STYLES).index(s) if s in SUBJECT_STYLES else len(SUBJECT_STYLES))
    shortcut_links = []
    for subject in subjects:
        css, symbol = SUBJECT_STYLES.get(subject, ("other", "•"))
        label = escape(subject)
        shortcut_links.append(f'<button type="button" data-shortcut="subject" data-value="{label}" aria-pressed="false"><b class="topic {css}" aria-hidden="true">{symbol}</b>{label}</button>')
    browser_items = [browser_item(item) for item in items]
    grades = [(n, f"小学{n}年") for n in GRADE_NUMBERS]
    grade_links = [f'<button type="button" data-shortcut="grade" data-value="{n}" aria-label="小{n}の教材" aria-pressed="false">小{n}</button>' for n in GRADE_NUMBERS]
    if any(has_unspecified_grade(item) for item in browser_items):
        grades.append(("unspecified", "学年指定なし"))
        grade_links.append('<button type="button" data-shortcut="grade" data-value="unspecified" aria-pressed="false">学年指定なし</button>')
    # Script-data serialization must preserve Japanese text and escape HTML end tags.
    payload = json.dumps(search_data(browser_items), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    quick_links = "\n".join(quick_link(i) for i in quick[:3])
    quick_shelf = f'<nav class="quick-launches" aria-label="主要な教材をすぐに開く">{quick_links}</nav>' if quick else ""
    default_panel = (feature(fallback, False) if fallback else
                     '<article class="featured winter" data-season-fallback><div class="feature-content"><h2>教材の使い方</h2>'
                     '<p>家庭での学び方を、保護者向けの教材案内で紹介しています。</p><a class="how" href="https://manabitane.jp/guide/">教材案内を見る</a></div></article>')
    template = Template((PORTAL / "_home.html").read_text(encoding="utf-8"))
    homepage = template.substitute(
        units_link='<a class="how" href="/units/">単元一覧から探す</a>' if len(output) > 1 else "",
        quick_shelf=quick_shelf,
        seasonal_features="\n".join(feature(i, True) for i in seasonal),
        seasonal_fallback=default_panel,
        subject_shortcuts="\n".join(shortcut_links), grade_shortcuts="\n".join(grade_links),
        recommended_cards="\n".join(card(i, in_catalog=False, demo=demos.get(i["appUrl"])) for i in recommended) or "<p>おすすめの教材は準備中です。</p>",
        update_rows=news_rows(items), update_archive=news_archive(items), all_cards="\n".join(card(i, in_catalog=True, demo=demos.get(i["appUrl"])) for i in items),
        subject_options=options((s, s) for s in subjects), grade_options=options(grades),
        audience_options=options((a, a + "向け") for a in AUDIENCES),
        total=len(items), public_json=payload,
        empty_text=("条件に合う教材がありません。キーワードや絞り込み条件を変えてみてください。"
                    if items else "掲載する教材を準備しています。"),
    )
    manifest = {"items": [{"appUrl": app_url, "demo": demo} for app_url, demo in demos.items()]}
    return homepage, manifest


def build_pages(catalog):
    items = published_items(catalog)
    return homepage_and_manifest(items, collect_demos(catalog, items))


def student_metadata(item):
    student = item["student"]
    fields = {"stages", "description", "uses", "stageUrls"}
    if not isinstance(student, dict) or set(student) - fields:
        raise ValueError(f'{item["id"]}: invalid student metadata')
    stages = student.get("stages")
    if (not isinstance(stages, list) or not stages
            or any(not isinstance(s, str) or s not in STUDENT_STAGES for s in stages)
            or len(set(stages)) != len(stages)):
        raise ValueError(f'{item["id"]}: expected unique, known student stages')
    description = student.get("description")
    if not isinstance(description, str) or not description.strip():
        raise ValueError(f'{item["id"]}: missing student description')
    for field in ("uses", "stageUrls"):
        values = student.get(field, {})
        if (not isinstance(values, dict) or set(values) - set(stages)
                or any(not isinstance(v, str) or not v.strip() for v in values.values())):
            raise ValueError(f'{item["id"]}: invalid student.{field}')
    uses = student.get("uses", {})
    if any(s in stages and s not in uses for s in ("junior", "senior")):
        raise ValueError(f'{item["id"]}: describe each teen stage’s intended use')
    for target in student.get("stageUrls", {}).values():
        demo_app_url(target)  # The same public HTTPS requirement as an app launch.
    return student


def student_card(item, demo):
    student = student_metadata(item)
    material_id = item["id"]
    name = escape(item["name"])
    stages = [stage for stage in STUDENT_STAGES if stage in student["stages"]]
    subjects = escape(" ".join(item["subjects"]))
    tags = "".join(f"<li>{STUDENT_STAGES[stage]}</li>" for stage in stages)
    notes = []
    for stage in stages:
        label = STUDENT_STAGES[stage]
        note = student.get("uses", {}).get(stage)
        target = student.get("stageUrls", {}).get(stage)
        if note or target:
            parts = [f"<strong>{label}</strong>"]
            if note:
                parts.append(f'<span>{escape(note)}</span>')
            if target:
                parts.append(f'<a class="stage-launch" data-stage-launch="{stage}" data-launch="{material_id}" '
                             f'href="{url(target)}" aria-label="{name}の{label}向けを開く">{label}向けを開く</a>')
            notes.append(f'<li data-stage-note="{stage}">{" ".join(parts)}</li>')
    uses = f'<ul class="student-uses" aria-label="学齢別の使い方">{"".join(notes)}</ul>' if notes else ""
    aliases = escape(" ".join(item.get("aliases", [])))
    icon = image_tag(item["images"][0], 58, lazy=True)
    return f'''<article class="student-card{" has-demo" if demo else ""}" data-tone="{tone(item)}"
        data-student-id="{material_id}" data-stages="{" ".join(stages)}" data-subjects="{subjects}" data-aliases="{aliases}">
      <div class="student-card-main">
        <div class="student-card-heading">{icon}<div><p class="student-subject">{escape("・".join(item["subjects"]))}</p><h3>{name}</h3></div></div>
        <p class="student-description">{escape(student["description"])}</p>
        <ul class="student-stages" aria-label="対象"> {tags}</ul>{uses}
        <div class="card-actions">{launch_link(item)}{guide_link(item)}</div>
      </div>{demo_player(demo) if demo else ""}
    </article>'''


def build_student_page(items, demos):
    learners = [item for item in items if item.get("student") is not None]
    switches = {"all": "すべて", **STUDENT_STAGES}
    stage_options = "\n".join(
        f'<button type="button" data-stage-filter="{stage}" aria-pressed="{str(stage == "all").lower()}">{label}</button>'
        for stage, label in switches.items()
    )
    first_launch = ""
    if learners:
        first = learners[0]
        name = escape(first["name"])
        first_launch = (f'<a class="hero-launch" data-launch="{first["id"]}" href="{url(first["appUrl"])}" '
                        f'aria-label="{name}のアプリを開く">{image_tag(first["images"][0], 40)}<span>{name}</span></a>')
    subjects = dict.fromkeys(s for item in learners for s in item["subjects"])
    template = Template((PORTAL / "_learn.html").read_text(encoding="utf-8"))
    return template.substitute(
        stage_options=stage_options, subject_options=options((s, s) for s in subjects),
        student_cards="\n".join(student_card(i, demos.get(i["appUrl"])) for i in learners),
        student_total=len(learners), first_launch=first_launch,
    )


def generate(catalog):
    return build_pages(catalog)[0]


if __name__ == "__main__":
    data = json.loads((PORTAL / "_catalog.json").read_text(encoding="utf-8"))
    items = published_items(data)
    demos = collect_demos(data, items)
    output = unit_output(items)
    homepage, manifest = homepage_and_manifest(items, demos, output)
    unit_pages.write(PORTAL.parent, output)
    student_page = build_student_page(items, demos)
    (PORTAL.parent / "index.html").write_text(homepage, encoding="utf-8")
    (PORTAL / "demo-media.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    student_directory = PORTAL.parent / "learn"
    student_directory.mkdir(exist_ok=True)
    (student_directory / "index.html").write_text(student_page, encoding="utf-8")
