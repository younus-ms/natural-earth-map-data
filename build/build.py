#!/usr/bin/env python3
"""Assemble the single-file app from the snapshot, the shell and the scripts.

    python3 build/build.py
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def main():
    snap = open(os.path.join(ROOT, "data", "snapshot.json"), encoding="utf-8").read()
    shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
    appjs = open(os.path.join(HERE, "app.js"), encoding="utf-8").read()
    anadir = os.path.join(HERE, "ana")
    files = sorted(f for f in os.listdir(anadir) if f.endswith(".js"))
    anajs = "\n".join(open(os.path.join(anadir, f), encoding="utf-8").read() for f in files)
    assert "/*__ANALYSES__*/" in appjs
    appjs = appjs.replace("/*__ANALYSES__*/", anajs)
    html = shell.replace("/*__DATA__*/", snap).replace("/*__APPJS__*/", appjs)
    out = os.path.join(ROOT, "app", "Natural-Earth.html")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w", encoding="utf-8").write(html)
    print("analyses files:", len(files))
    print("app/Natural-Earth.html:", os.path.getsize(out), "bytes")


if __name__ == "__main__":
    main()
