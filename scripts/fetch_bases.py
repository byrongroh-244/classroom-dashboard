#!/usr/bin/env python3
"""Collect each resort's reported base depth and save it to snow-bases.json.

Runs on GitHub (see .github/workflows/snow-bases.yml) a few times a day.
If a resort can't be read, its last good value is kept and marked "stale",
so the dashboard never loses a number just because one site hiccuped.
"""
import json, re, sys, datetime, urllib.request, pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / "snow-bases.json"
UA = "Mozilla/5.0 (compatible; HawksClassroomDashboard/1.0; +https://byrongroh-244.github.io/classroom-dashboard/)"

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/json;q=0.9,*/*;q=0.8"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")

def num(s):
    return round(float(s)) if s not in (None, "") else None

def bridger(html):
    # "Settled Base Depth" block → Alpine (mid-mountain) value, e.g. ...Alpine</span>...tabular-nums">30″
    i = html.find("Settled Base Depth")
    if i < 0: raise ValueError("no 'Settled Base Depth' section")
    m = re.search(r"Alpine</span>.*?tabular-nums[^>]*>\s*([\d.]+)\s*(?:″|&#8243;|&Prime;|\")", html[i:i + 4000], re.S)
    if not m: raise ValueError("no Alpine value")
    return {"inches": num(m.group(1)), "label": "Settled base (Alpine)"}

def bigsky(text):
    j = json.loads(text)
    loc = j["currentConditions"]["resortLocations"]["location"]
    loc = loc[0] if isinstance(loc, list) else loc
    return {"inches": num(loc["base"]["inches"]), "label": "Base depth", "reported": (j.get("updated") or "")[:10]}

def showdown(text):
    f = json.loads(text)["fields"]
    return {"inches": num(f["base"]["stringValue"]), "label": "Base depth", "reported": f.get("date", {}).get("stringValue", "")}

def discovery(html):
    m = re.search(r'figures inch">\s*([\d.]+)\s*</div>\s*<span>\s*BASE DEPTH', html, re.I)
    if not m: raise ValueError("no BASE DEPTH figure")
    return {"inches": num(m.group(1)), "label": "Base depth"}

RESORTS = {
    "Bridger Bowl": ("https://bridgerbowl.com/weather/live", bridger),
    "Big Sky": ("https://www.bigskyresort.com/api/reportpal?resortName=bs&useReportPal=true", bigsky),
    "Showdown": ("https://firestore.googleapis.com/v1/projects/showdown-task/databases/(default)/documents/snowreport/current?key=AIzaSyCD6TSjPNneD0iGt99aBdjirOHh0OAStdA", showdown),
    "Discovery": ("https://www.skidiscovery.com/", discovery),
}

SOURCE = {"Showdown": "showdownmontana.com", "Big Sky": "bigskyresort.com", "Discovery": "skidiscovery.com"}

def main():
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
    try: old = json.loads(OUT.read_text())
    except Exception: old = {"resorts": {}}
    olds = old.get("resorts", {})
    res = {}
    for name, (url, parse) in RESORTS.items():
        prev = olds.get(name)
        try:
            v = parse(get(url))
            if v["inches"] is None or not (0 <= v["inches"] <= 400): raise ValueError(f"odd value {v['inches']}")
            same = prev and prev.get("inches") == v["inches"] and not prev.get("stale")
            v.update(source=SOURCE.get(name, url.split("/")[2]), stale=False, since=prev["since"] if same else now)
            res[name] = v
            print(f"ok    {name}: {v['inches']}in")
        except Exception as e:
            if prev: res[name] = {**prev, "stale": True}
            print(f"FAIL  {name}: {e}", file=sys.stderr)
    key = lambda d: {k: (v.get("inches"), v.get("stale")) for k, v in d.items()}
    if key(res) == key(olds) and OUT.exists():
        print("no change"); return            # nothing new: leave the file alone (no commit)
    OUT.write_text(json.dumps({"updated": now, "resorts": res}, indent=2) + "\n")

if __name__ == "__main__":
    main()
