#!/usr/bin/env python3
"""Bump the host build revision in every place that carries it.

    usage: python3 tools/bump-rev.py REV [--version X.Y.Z]

Updates:
  * version.json   -- rev, date, and (optionally) version; this is the file
                      index.html fetches to detect newer builds
  * cache.appcache -- the "(rev N" comment; the manifest must byte-change on
                      every release or offline clients never re-download
  * index.html     -- the embedded GR_REV constant

Run this FIRST when cutting a release, then commit its output together with
the functional changes of that release. REV must be greater than the current
one.
"""
import datetime
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main():
    args = sys.argv[1:]
    if not args or not args[0].isdigit():
        sys.exit(__doc__)
    rev = int(args[0])
    version = None
    if "--version" in args:
        i = args.index("--version")
        if i + 1 >= len(args):
            sys.exit("--version needs a value")
        version = args[i + 1]

    # version.json
    vpath = ROOT / "version.json"
    data = json.loads(vpath.read_text()) if vpath.exists() else {}
    if rev <= int(data.get("rev", 0)):
        sys.exit("rev must be greater than current (%s)" % data.get("rev"))
    data["rev"] = rev
    if version:
        data["version"] = version
    data["date"] = datetime.date.today().isoformat()
    data.setdefault("notes", "")
    vpath.write_text(json.dumps(data, indent=2) + "\n")

    # cache.appcache comment
    ap = ROOT / "cache.appcache"
    txt = ap.read_text()
    txt2, n = re.subn(r"^(#.*?\(rev )\d+", lambda m: m.group(1) + str(rev),
                      txt, count=1, flags=re.M)
    if n != 1:
        sys.exit("rev comment not found in cache.appcache")
    ap.write_text(txt2)

    # index.html GR_REV
    ih = ROOT / "index.html"
    txt = ih.read_text()
    txt2, n = re.subn(r"var GR_REV = \d+;", "var GR_REV = %d;" % rev, txt, count=1)
    if n != 1:
        sys.exit("GR_REV not found in index.html")
    ih.write_text(txt2)

    print("rev %d -> version.json, cache.appcache, index.html" % rev)


if __name__ == "__main__":
    main()
