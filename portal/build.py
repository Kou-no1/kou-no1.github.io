"""Generate the static GitHub Pages homepage from the reviewed material catalog."""

import json
import re
from datetime import date
from html import escape
from pathlib import Path
from string import Template
from urllib.parse import urlsplit


PORTAL = Path(__file__).resolve().parent
SUBJECT_STYLES = {
    "算数": ("math", "±"),
    "社会": ("map", "◎"),
    "理科": ("science", "✳"),
    "体育": ("sport", "∿"),
}
AUDIENCES = ("家庭", "授業", "先生")
BROWSER_FIELDS = (
    "id", "name", "description", "subjects", "grades", "gradeScope", "gradeLabel",
    "subjectGrades", "audiences", "appUrl", "guideUrl", "images", "aliases",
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


def card(item, *, in_catalog):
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
    return f'''      <article class="material-card" data-tone="{tone(item)}"{attr}>
        <div class="card-top">{icon}<button type="button" class="favorite-button" data-enhance data-favorite="{material_id}" aria-pressed="false" aria-label="{name}をお気に入りに登録"><i class="bookmark" aria-hidden="true"></i><span data-favorite-label>お気に入り</span></button></div>
        <div class="card-meta"><span>{subject}</span><span>{grades}</span></div><h3>{name}</h3><p class="card-description">{escape(item["description"])}</p>
        <p class="audience">{audiences}</p><div class="card-actions">{launch_link(item)}{guide_link(item)}</div>{legacy}
      </article>'''


def news_rows(items):
    def event_date(item):
        return max(item.get("updatedOn") or "", item.get("publishedOn") or "")
    rows = []
    for item in sorted(items, key=event_date, reverse=True):
        latest = event_date(item)
        if not latest:
            continue
        label = "更新" if latest == item.get("updatedOn") else "公開"
        rows.append(f'''      <li class="update-entry"><div class="update-date"><time datetime="{latest}">{latest.replace("-", ".")}</time><span>{label}</span></div>
        <div class="update-copy"><h3>{escape(item["name"])}</h3><p>{escape(item["changeSummary"])}</p></div>
        <div class="update-actions">{launch_link(item)}{guide_link(item)}</div></li>''')
    return "\n".join(rows) or "<li>新着・更新情報は準備中です。</li>"


def options(values):
    return "".join(f'<option value="{escape(str(value))}">{escape(label)}</option>' for value, label in values)


def generate(catalog):
    items = published_items(catalog)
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
    grades = [(n, f"小学{n}年") for n in range(1, 7)]
    grade_links = [f'<button type="button" data-shortcut="grade" data-value="{n}" aria-label="小{n}の教材" aria-pressed="false">小{n}</button>' for n, _ in grades]
    browser_items = [{k: i[k] for k in BROWSER_FIELDS if k in i} for i in items]
    # Script-data serialization must preserve Japanese text and escape HTML end tags.
    payload = json.dumps({"items": browser_items}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    quick_links = "\n".join(quick_link(i) for i in quick[:3])
    quick_shelf = f'<nav class="quick-launches" aria-label="主要な教材をすぐに開く">{quick_links}</nav>' if quick else ""
    default_panel = (feature(fallback, False) if fallback else
                     '<article class="featured winter" data-season-fallback><div class="feature-content"><h2>教材の使い方</h2>'
                     '<p>家庭での学び方を、保護者向けの教材案内で紹介しています。</p><a class="how" href="https://manabitane.jp/guide/">教材案内を見る</a></div></article>')
    template = Template((PORTAL / "_home.html").read_text(encoding="utf-8"))
    return template.substitute(
        quick_shelf=quick_shelf,
        seasonal_features="\n".join(feature(i, True) for i in seasonal),
        seasonal_fallback=default_panel,
        subject_shortcuts="\n".join(shortcut_links), grade_shortcuts="\n".join(grade_links),
        recommended_cards="\n".join(card(i, in_catalog=False) for i in recommended) or "<p>おすすめの教材は準備中です。</p>",
        update_rows=news_rows(items), all_cards="\n".join(card(i, in_catalog=True) for i in items),
        subject_options=options((s, s) for s in subjects), grade_options=options(grades),
        audience_options=options((a, a + "向け") for a in AUDIENCES),
        total=len(items), public_json=payload,
        empty_text=("条件に合う教材がありません。キーワードや絞り込み条件を変えてみてください。"
                    if items else "掲載する教材を準備しています。"),
    )


if __name__ == "__main__":
    data = json.loads((PORTAL / "_catalog.json").read_text(encoding="utf-8"))
    (PORTAL.parent / "index.html").write_text(generate(data), encoding="utf-8")
