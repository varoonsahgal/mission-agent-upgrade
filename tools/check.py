#!/usr/bin/env python3
"""Sanity checks for the site's HTML pages (run from anywhere).

- tag balance for the block tags the pages use
- local href/src targets exist, and #anchors exist on the target page
- per-mission sum of core step-min chips vs the lab timer
- leak words that must never appear on the public site
Usage: python3 tools/check.py [file.html ...]   (default: every page)
"""
import os, re, sys, glob
from html.parser import HTMLParser

# Leak words live outside the repo (one per line) so the list itself never ships:
# ~/.claude/courseware/banned-names.txt, or LEAK_WORDS="a,b,c" in the environment.
def _leak_pattern():
    words = []
    lst = os.path.expanduser("~/.claude/courseware/banned-names.txt")
    if os.path.exists(lst):
        words += [l.strip() for l in open(lst, encoding="utf-8") if l.strip() and not l.startswith("#")]
    words += [w.strip() for w in os.environ.get("LEAK_WORDS", "").split(",") if w.strip()]
    return re.compile(r"(?i)\b(" + "|".join(re.escape(w) for w in words) + r")\b") if words else None
LEAK = _leak_pattern()

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
CHECK = {"div", "section", "ol", "ul", "li", "p", "table", "tr", "td", "th", "thead", "tbody", "figure", "figcaption",
         "details", "summary", "pre", "code", "span", "a", "strong", "em", "h1", "h2", "h3", "h4", "label", "blockquote", "nav", "header", "footer", "main", "article", "aside"}
OPTIONAL_END = {"li", "p", "tr", "td", "th", "thead", "tbody"}


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.errors, self.ids, self.refs = [], [], set(), []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        cls = (a.get("class") or "").split()
        if tag == "li" and "step" in cls:  # main.js gives lab steps ids step-01, step-02, ...
            self.nstep = getattr(self, "nstep", 0) + 1
            self.ids.add("step-%02d" % self.nstep)
        if "bigpic" in cls or (tag == "body" and a.get("data-mission")):
            self.ids.update(("bigpic", "route"))  # main.js adds the big-picture map and the lab route map
        for k in ("href", "src"):
            if a.get(k):
                self.refs.append((k, a[k], self.getpos()[0]))
        if tag in CHECK and tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))

    def handle_endtag(self, tag):
        if tag not in CHECK:
            return
        while self.stack and self.stack[-1][0] != tag and self.stack[-1][0] in OPTIONAL_END:
            self.stack.pop()
        if self.stack and self.stack[-1][0] == tag:
            self.stack.pop()
        else:
            self.errors.append("line %d: unexpected </%s> (open: %s)" % (self.getpos()[0], tag, self.stack[-1] if self.stack else None))


def parse(path):
    p = P()
    p.feed(open(path, encoding="utf-8").read())
    left = [t for t in p.stack if t[0] not in OPTIONAL_END]
    if left:
        p.errors.append("unclosed: %s" % left[:5])
    return p


def main(files):
    problems = 0
    cache = {}
    for f in files:
        f = os.path.abspath(f)
        p = cache.setdefault(f, parse(f))
        for e in p.errors:
            print(os.path.relpath(f, ROOT), e); problems += 1
        for k, ref, line in p.refs:
            if re.match(r"^(https?:|mailto:|data:|javascript:)", ref):
                continue
            path, _, anchor = ref.partition("#")
            path = path.split("?")[0]
            target = os.path.normpath(os.path.join(os.path.dirname(f), path)) if path else f
            if os.path.isdir(target):
                target = os.path.join(target, "index.html")
            if not os.path.exists(target):
                print(os.path.relpath(f, ROOT), "line", line, "missing", ref); problems += 1; continue
            if anchor and target.endswith(".html"):
                tp = cache.setdefault(target, parse(target))
                if anchor not in tp.ids:
                    print(os.path.relpath(f, ROOT), "line", line, "missing anchor", ref); problems += 1
        txt = open(f, encoding="utf-8").read()
        for w in LEAK.findall(txt) if LEAK else []:
            print(os.path.relpath(f, ROOT), "LEAK WORD", w); problems += 1
        if re.search(r"/missions/m\d\d\.html$", f):
            timer = re.search(r'class="timer"><div class="t">(\d+):00', txt)
            chips = re.findall(r'class="step-min">(\d+) min', txt)
            print("%s: timer %s, core chips %s = %d" % (os.path.basename(f), timer.group(1) if timer else "?", "+".join(chips), sum(map(int, chips))))
    print("problems:", problems)
    return problems


if __name__ == "__main__":
    fs = sys.argv[1:] or sorted(glob.glob(os.path.join(ROOT, "*.html")) + glob.glob(os.path.join(ROOT, "missions", "*.html")))
    sys.exit(1 if main(fs) else 0)
