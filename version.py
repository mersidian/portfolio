"""Give every css and js link in the pages a version made from the file itself."""
import hashlib, pathlib, re

here = pathlib.Path(__file__).parent


def stamp(m):
    data = (here / m[2]).read_bytes()
    return f'{m[1]}="{m[2]}?v={hashlib.sha256(data).hexdigest()[:8]}"'


for page in here.glob("*.html"):
    old = page.read_text(encoding="utf-8")
    new = re.sub(r'(href|src)="((?:css|js)/[^"?]+)(?:\?v=\w+)?"', stamp, old)
    page.write_text(new, encoding="utf-8")
