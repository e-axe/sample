"""Check the share card in an Ideal0-Re site directory before delivery."""

import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit


class SocialHead(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.in_head = False
        self.tags = {}
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        if tag == "head":
            self.in_head = True
        if not self.in_head or tag != "meta":
            return
        attrs = dict(attrs)
        for attribute, prefix in (("property", "og:"), ("name", "twitter:")):
            key = attrs.get(attribute, "")
            if key.startswith(prefix):
                self.tags.setdefault(key, []).append(attrs.get("content", ""))

    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False

    def require(self, key):
        values = self.tags.get(key, [])
        if len(values) != 1 or not values[0].strip():
            raise ValueError(f"{key} must appear exactly once with content in <head>")
        return values[0]


def check(site, base_url):
    head = SocialHead((site / "index.html").read_text(encoding="utf-8"))
    if head.require("og:url") != base_url:
        raise ValueError(f"og:url must match {base_url}")
    if head.require("twitter:card") != "summary_large_image":
        raise ValueError("twitter:card must be summary_large_image")
    for key in ("title", "description", "image", "image:alt"):
        if head.require(f"twitter:{key}") != head.require(f"og:{key}"):
            raise ValueError(f"twitter:{key} and og:{key} must match")

    image_url = urlsplit(head.require("twitter:image"))
    expected = urlsplit(base_url + "assets/share.jpg")
    if image_url._replace(query="") != expected:
        raise ValueError(f"Share image URL must point to {expected.geturl()}")
    if head.require("og:image:type") != "image/jpeg":
        raise ValueError("og:image:type must be image/jpeg")

    image = (site / "assets/share.jpg").read_bytes()
    if not image.startswith(b"\xff\xd8\xff") or len(image) >= 5_000_000:
        raise ValueError("assets/share.jpg must be a JPEG under 5 MB")
    return int(head.require("og:image:width")), int(head.require("og:image:height"))


if __name__ == "__main__":
    site_dir, site_url = sys.argv[1:]
    try:
        width, height = check(Path(site_dir), site_url)
        if not (300 <= width <= 4096 and 157 <= height <= 4096 and width > height):
            raise ValueError("Share image metadata must describe a landscape image")
    except (OSError, ValueError) as error:
        sys.exit(str(error))
    print("Ideal0-Re share card metadata OK")
