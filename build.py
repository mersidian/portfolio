"""Put the shared parts into every page, and give css and js links a version.

Run it after you change anything in parts/, css/ or js/:

    python3 build.py

A page marks the place for a part like this: <!-- nav --> ... <!-- /nav -->
What stands between the marks is replaced by parts/nav.html.
"""
import hashlib
import pathlib
import re

# Where the site lives on its host. With your own domain, change this to "/".
SITE = "/portfolio/"

here = pathlib.Path(__file__).parent
parts = {p.stem: p.read_text(encoding="utf-8").strip() for p in (here / "parts").glob("*.html")}


def build(page):
    text = page.read_text(encoding="utf-8")
    section = re.search(r'<body[^>]*\bdata-nav="([^"]+)"', text)

    def fill(match):
        part = parts[match[1]]
        if section and match[1] in ("nav", "footer"):
            current = "page" if section[1] == page.name else "true"
            part = part.replace(f'href="{section[1]}"', f'href="{section[1]}" aria-current="{current}"')
        return f"<!-- {match[1]} -->\n{part}\n<!-- /{match[1]} -->"

    def stamp(match):
        data = (here / match[3]).read_bytes()
        return f'{match[1]}="{match[2]}{match[3]}?v={hashlib.sha256(data).hexdigest()[:8]}"'

    text = re.sub(r"<!-- (\w+) -->.*?<!-- /\1 -->", fill, text, flags=re.S)
    if page.name == "404.html":
        # GitHub shows this page at any wrong address, so its links need the full path.
        ours = r'\b(href|src)="(?:/(?:[\w-]+/)?)?(?=[\w-]+\.html|(?:css|js|fonts|images)/)'
        text = re.sub(ours, rf'\1="{SITE}', text)
    # A changed file gets a new address, so nobody sees an old copy with a new page.
    text = re.sub(rf'\b(href|src)="((?:{SITE})?)((?:css|js)/[^"?]+)(?:\?v=\w+)?"', stamp, text)
    page.write_text(text, encoding="utf-8")


for page in sorted(here.glob("*.html")):
    build(page)
    print("built", page.name)
