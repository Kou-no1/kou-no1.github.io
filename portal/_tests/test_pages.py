"""Run with python -m unittest discover -s portal/_tests."""
import json
from html.parser import HTMLParser
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

from portal import build, unit_pages as pages


def read(file):
    return json.loads((build.PORTAL / file).read_text(encoding="utf-8"))


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        if tag in ("a", "link"):
            self.links.append(dict(attrs)["href"])


class Generation(unittest.TestCase):
    def setUp(self):
        self.units = read("_units.json")["units"]
        self.items = read("_catalog.json")["items"]
        self.drafts = read("_unit-pages.json")

    def check_files(self, root, output):
        pages.write(root, output)
        actual = {"/" + f.parent.relative_to(root).as_posix() + "/" for f in (root / "units").rglob("index.html")}
        self.assertEqual(set(output), actual)
        xml = ET.parse(root / "sitemap-units.xml")
        locs = [e.text for e in xml.findall(".//{*}loc")]
        self.assertCountEqual(locs, [pages.BASE + path for path in actual] if len(actual) > 1 else [])
        for path, html in output.items():
            self.assertIn(f'rel="canonical" href="{pages.BASE}{path}"', html)
            data = json.loads(html.split('application/ld+json">')[1].split("</script>")[0])
            self.assertEqual(data["itemListElement"][-1]["item"], pages.BASE + path)
            parser = Links()
            parser.feed(html)
            for href in parser.links:
                link = urlsplit(href)
                if link.path.startswith("/units/"):
                    self.assertIn(link.path, actual)
                elif not link.netloc:
                    self.assertTrue((build.PORTAL.parent / (link.path.strip("/") or "index.html")).is_file(), href)
                else:
                    self.assertEqual(link.scheme, "https")

    def test_drafts(self):
        candidate = pages.candidates(self.units, self.items)
        for page in self.drafts:
            rows = candidate[page["unitId"]]
            for _, item, _ in rows:
                self.assertTrue(page["materialNotes"][item["id"]].strip())
        published = build.published_items({"items": self.items})
        current = build.unit_output(published)
        self.assertEqual('href="/units/"' in Path("index.html").read_text(), len(current) > 1)
        self.assertEqual(set(current) - {"/units/"}, {
            f'/units/{pages.DISCIPLINES[u["subject"]]}/{u["grade"]}/{u["slug"]}/'
            for u in self.units if any(p["approved"] is True and p["unitId"] == u["id"] for p in self.drafts)})
        with TemporaryDirectory() as tmp:
            self.check_files(Path(tmp), current)
            self.check_files(Path(tmp), pages.generate(self.units, self.items, [dict(p, approved=True) for p in self.drafts]))
            self.check_files(Path(tmp), pages.generate(self.units, self.items, []))

    def test_conditions(self):
        math = next(u for u in self.units if u["subject"] == "算数")
        key = math["id"]
        def item(name, coverage, status="published", review="eligible"):
            return dict(id=name, name=name, status=status, review=review, appUrl="https://example.org/",
                        units=[dict(unitId=key, coverage=coverage)])
        rows = [item("one","part"), item("excluded","core","draft"), item("pending","core",review="pending"), item("other","related")]
        page = dict(unitId=key, intro="テスト", materialNotes={i:i for i in ("one","two","primary")}, approved=True)
        def render(items, flag=True):
            return pages.generate([math], items, [dict(page, approved=flag)])
        self.assertEqual(len(render(rows)), 1)
        self.assertEqual(len(render(rows+[item("two","part")])), 2)
        core = item("primary","core")
        self.assertEqual(len(render([core])), 2)
        self.assertEqual(len(render([core], False)), 1)
        self.assertEqual(len(render([core], "true")), 1)
        path = f'/units/math/{math["grade"]}/{math["slug"]}/'
        html = render(rows+[core])[path]
        self.assertLess(html.index("<h2>primary"), html.index("<h2>one"))
        for name in ("excluded", "pending", "other"):
            self.assertNotIn(name, html)
        self.assertIn("Sitemap: https://manabitane.jp/sitemap-units.xml", Path("robots.txt").read_text())

    def test_direct_links(self):
        from copy import deepcopy
        from collections import Counter
        counts = Counter()
        approved = [dict(p, approved=True) for p in self.drafts]
        output = pages.generate(self.units, self.items, approved)
        for item in self.items:
            for link in item["units"]:
                if "url" not in link:
                    continue
                counts[item["id"]] += 1
                unit = next(u for u in self.units if u["id"] == link["unitId"])
                path = f'/units/{pages.DISCIPLINES[unit["subject"]]}/{unit["grade"]}/{unit["slug"]}/'
                html = output[path]
                self.assertIn('href="' + pages.esc(link["url"]) + '"', html)
                self.assertIn("アプリを開く", html)  # other materials retain the normal entry
                for extra in link.get("extraLinks", []):
                    self.assertIn('href="' + pages.esc(extra["url"]) + '"', html)
                    self.assertIn(">" + extra["label"] + "</a>", html)
        self.assertEqual(counts, {"detective-science": 13, "inochi-no-monosashi": 1, "karada-daibouken": 1, "rika-lab": 3})
        unpublished = [dict(p, approved=False) for p in self.drafts]
        self.assertEqual(set(pages.generate(self.units, self.items, unpublished)), {"/units/"})
        current = pages.generate(self.units, self.items, self.drafts)
        self.assertEqual(len(current), 1 + sum(p["approved"] is True for p in self.drafts))
        for label in ("発芽の実験", "呼吸の実験", "成長の実験", "血液の通り道"):
            self.assertIn(">" + label + "</a>", "".join(output.values()))
        items = deepcopy(self.items)
        link = next(u for i in items if i["id"] == "detective-science" for u in i["units"] if u.get("extraLinks"))
        for invalid in ("http://example.org/", "javascript:alert(1)", "https://"):
            link["extraLinks"][0]["url"] = invalid
            with self.assertRaises(ValueError):
                build.search_data(items)
