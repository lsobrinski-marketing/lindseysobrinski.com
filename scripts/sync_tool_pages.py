#!/usr/bin/env python3
"""Sync the shared site nav and the results CTA into the standalone tool pages.

The tool pages have no front matter, so Jekyll copies them through untouched
and they cannot use {% include %}. The source of truth is:
  _includes/tool-sitenav.html  (between <!-- site-nav ... --> and <!-- /site-nav -->)
  _includes/tool-cta.html      (between <!-- tool-cta --> and <!-- /tool-cta -->)
Edit those, then run:  python3 scripts/sync_tool_pages.py
Idempotent. ai-visibility-check.html renders its CTA inside the report in JS,
so it gets the nav only.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAV = (ROOT / "_includes/tool-sitenav.html").read_text().strip()
CTA = (ROOT / "_includes/tool-cta.html").read_text().strip()
PAGES = ["ai-visibility-check", "geo", "scorecard", "prompt-map", "crawl-budget",
         "roas", "geo-holdout-planner", "cohort-payback", "churn-decomposition"]

# Results CTA points to the guide that matches the tool's lane.
GUIDES = {
    "seo": ("/blog/ai-visibility/", "AI visibility guide"),
    "paid": ("/blog/incrementality/", "incrementality guide"),
}
LANE = {"roas": "paid", "geo-holdout-planner": "paid", "cohort-payback": "paid",
        "churn-decomposition": "paid"}  # everything else is "seo"

nav_block = re.compile(r"<!-- site-nav:.*?<!-- /site-nav -->", re.S)
old_inline_nav = re.compile(r'<nav style="[^"]*">.*?</nav>', re.S)
cta_block = re.compile(r"<!-- tool-cta -->.*?<!-- /tool-cta -->", re.S)

for name in PAGES:
    p = ROOT / f"{name}.html"
    s = p.read_text()
    if nav_block.search(s):
        s = nav_block.sub(lambda m: NAV, s, count=1)
    elif old_inline_nav.search(s):
        s = old_inline_nav.sub(lambda m: NAV, s, count=1)
    else:
        s = re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + "\n" + NAV, s, count=1)
    if name != "ai-visibility-check":
        url, label = GUIDES[LANE.get(name, "seo")]
        cta = CTA.replace("{GUIDE_URL}", url).replace("{GUIDE_NAME}", label)
        if cta_block.search(s):
            s = cta_block.sub(lambda m: cta, s, count=1)
        else:
            s = s.replace("</body>", cta + "\n</body>", 1)
    p.write_text(s)
    print("synced", name)
