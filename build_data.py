#!/usr/bin/env python3
"""Build data.js (weather + air quality + calendar for 6 days) for the Kindle app.

  python build_data.py --out site/TOKEN/data.js          # real data
  python build_data.py --out data.js --demo              # fake data, no network
"""
import argparse
import datetime as dt
import json
import os
import re
import shutil
import sys

import requests

import render  # reuses fetch_weather / load_events / demo helpers


HEBCAL = ("https://www.hebcal.com/hebcal?v=1&cfg=ics&maj=on&min=on&mod=on&i=on&lg=he&geo=none"
          "&month=x&year=%d")
_NIKUD = re.compile("[\u0591-\u05C7]")


def parse_hebcal(text):
    """Very small ICS reader for Hebcal feeds: yields (date, title) for all-day events."""
    lines = []
    for raw in text.replace("\r\n", "\n").split("\n"):
        if raw[:1] in (" ", "\t") and lines:
            lines[-1] += raw[1:]
        else:
            lines.append(raw)
    out, cur = [], None
    for ln in lines:
        if ln == "BEGIN:VEVENT":
            cur = {}
        elif ln == "END:VEVENT":
            if cur and "date" in cur and "title" in cur:
                out.append((cur["date"], cur["title"]))
            cur = None
        elif cur is not None:
            if ln.startswith("SUMMARY"):
                cur["title"] = _NIKUD.sub("", ln.split(":", 1)[1]).replace("\\,", ",").strip()
            elif ln.startswith("DTSTART"):
                v = ln.split(":", 1)[1].strip()
                if len(v) == 8:
                    cur["date"] = dt.date(int(v[:4]), int(v[4:6]), int(v[6:8]))
    return out


def fetch_holidays(today, days):
    last = today + dt.timedelta(days=days - 1)
    seen, res = set(), []
    for year in sorted({today.year, last.year}):
        try:
            r = requests.get(HEBCAL % year, timeout=30)
            r.raise_for_status()
            for d, title in parse_hebcal(r.text):
                if today <= d <= last and (d, title) not in seen:
                    seen.add((d, title))
                    res.append((d, title))
        except Exception as e:
            print("holidays unavailable:", repr(e), file=sys.stderr)
    return sorted(res)


# Israeli Ministry of Education vacations, school year 5787 (2026-27): (first day, last day, name)
VACATIONS = [
    (dt.date(2026, 12, 6), dt.date(2026, 12, 12), "חופשת חנוכה"),
    (dt.date(2027, 3, 23), dt.date(2027, 3, 24), "חופשת פורים"),
    (dt.date(2027, 4, 13), dt.date(2027, 4, 28), "חופשת פסח"),
    (dt.date(2027, 5, 12), dt.date(2027, 5, 12), "יום העצמאות - אין לימודים"),
    (dt.date(2027, 6, 10), dt.date(2027, 6, 11), "חופשת שבועות"),
    (dt.date(2027, 6, 21), dt.date(2027, 6, 30), "החופש הגדול - חטיבות ותיכון"),
    (dt.date(2027, 7, 1), dt.date(2027, 8, 31), "החופש הגדול"),
]
# Extra single days (school is in session): (date, title)
SPECIAL_DAYS = [
    (dt.date(2027, 5, 11), "יום הזיכרון - לימודים עד 12:00"),
]


def fixed_days(today, days):
    """Christmas, civil New Year and Israeli school vacations inside the window."""
    last = today + dt.timedelta(days=days - 1)
    res = []
    for y in {today.year, last.year}:
        res += [(dt.date(y, 12, 24), "ערב חג המולד"), (dt.date(y, 12, 25), "חג המולד"),
                (dt.date(y, 12, 31), "ערב ראש השנה האזרחית (סילבסטר)"),
                (dt.date(y, 1, 1), "ראש השנה האזרחית")]
    for a, b, name in VACATIONS:
        d = a
        while d <= b:
            res.append((d, name))
            d += dt.timedelta(days=1)
        back = b + dt.timedelta(days=1)
        if name != "החופש הגדול":
            res.append((back, "חוזרים ללימודים"))
    res += SPECIAL_DAYS
    return sorted(x for x in res if today <= x[0] <= last)


def fetch_air_hourly():
    try:
        r = requests.get("https://air-quality-api.open-meteo.com/v1/air-quality", timeout=30, params={
            "latitude": render.LAT, "longitude": render.LON, "timezone": render.TZ.key, "forecast_days": 6,
            "hourly": "european_aqi,pm2_5", "current": "european_aqi,pm2_5"})
        r.raise_for_status()
        return r.json()
    except Exception as e:
        print("air quality unavailable:", e, file=sys.stderr)
        return None


def demo_air(days):
    hourly = {"time": [], "european_aqi": [], "pm2_5": []}
    for d in days:
        for h in range(24):
            hourly["time"].append("%sT%02d:00" % (d, h))
            hourly["european_aqi"].append(25 + (h * 3) % 20)
            hourly["pm2_5"].append(8 + (h % 6))
    return {"current": {"european_aqi": 34, "pm2_5": 11.2}, "hourly": hourly}


def build(now, weather, air, events, holidays=()):
    cur, daily, hourly = weather["current"], weather["daily"], weather["hourly"]
    out_days = []
    for k, date in enumerate(daily["time"][:6]):
        hrs = []
        for h in range(24):
            key = "%sT%02d:00" % (date, h)
            try:
                j = hourly["time"].index(key)
                hrs.append({"h": h, "t": round(hourly["temperature_2m"][j] or 0),
                            "p": hourly["precipitation_probability"][j] or 0})
            except ValueError:
                hrs.append({"h": h, "t": 0, "p": 0})
        aqi = pm25 = None
        if air and air.get("hourly"):
            ah = air["hourly"]
            idx = [i for i, t in enumerate(ah["time"]) if t.startswith(date)]
            vals = [ah["european_aqi"][i] for i in idx if ah["european_aqi"][i] is not None]
            pms = [ah["pm2_5"][i] for i in idx if ah["pm2_5"][i] is not None]
            aqi = round(max(vals)) if vals else None
            pm25 = round(max(pms)) if pms else None
        if k == 0 and air and air.get("current") and air["current"].get("european_aqi") is not None:
            aqi = round(air["current"]["european_aqi"])
        out_days.append({
            "date": date,
            "code": daily["weather_code"][k],
            "tmax": round(daily["temperature_2m_max"][k]),
            "tmin": round(daily["temperature_2m_min"][k]),
            "rain": daily["precipitation_probability_max"][k] or 0,
            "uv": round(daily["uv_index_max"][k] or 0),
            "sunrise": daily["sunrise"][k][-5:],
            "sunset": daily["sunset"][k][-5:],
            "aqi": aqi, "pm25": pm25,
            "hourly": hrs,
            "events": [],
        })
    by_date = {d["date"]: d for d in out_days}
    for day, title in holidays:
        d = by_date.get(day.isoformat())
        if d:
            d["events"].append({"allday": True, "time": "", "title": title, "holiday": True})
    for day, all_day, start, title in events:
        d = by_date.get(day.isoformat())
        if d:
            d["events"].append({"allday": bool(all_day), "time": "" if all_day else start.strftime("%H:%M"),
                                "title": title})
    return {
        "generated": now.strftime("%Y-%m-%dT%H:%M"),
        "city": render.CITY,
        "now": {"temp": round(cur["temperature_2m"]), "feels": round(cur["apparent_temperature"]),
                "hum": round(cur["relative_humidity_2m"]), "wind": round(cur["wind_speed_10m"]),
                "code": cur["weather_code"]},
        "days": out_days,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="data.js")
    ap.add_argument("--demo", action="store_true")
    args = ap.parse_args()

    now = dt.datetime.now(render.TZ)
    cal = {"status": "ok", "count": 0}
    if args.demo:
        weather, _ = render.demo_weather(now)
        air = demo_air(weather["daily"]["time"])
        events = render.sort_events(render.demo_events(now.date()))
        holidays = [(now.date() + dt.timedelta(days=1), "חנוכה: ח' נרות")]
    else:
        weather, _ = render.fetch_weather()
        air = fetch_air_hourly()
        events = []
        holidays = fetch_holidays(now.date(), 6) if os.environ.get("HOLIDAYS", "1") != "0" else []
        holidays = sorted(holidays + fixed_days(now.date(), 6))
        sources = os.environ.get("CALENDAR_ICS_URL", "").split()
        if sources:
            try:
                events = render.sort_events(render.load_events(sources, now.date(), 6))
                cal = {"status": "ok", "count": len(events)}
            except Exception as e:
                print("calendar error:", repr(e), file=sys.stderr)
                cal = {"status": "error", "msg": repr(e)[:90]}
        else:
            cal = {"status": "none"}

    data = build(now, weather, air, events, holidays)
    data["calendar"] = cal
    print("calendar:", cal)
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        f.write("window.DASH = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("wrote", args.out)
    # publish the Kindle app code next to data.js so the app can self-update
    here = os.path.dirname(os.path.abspath(__file__))
    for name in ("app.js", "app.css", "math.js", "math.css", "hp.js", "hp.css", "world.js", "world.css"):
        src = os.path.join(here, name)
        if os.path.exists(src):
            shutil.copy(src, os.path.join(os.path.dirname(os.path.abspath(args.out)), name))
            print("published", name)


if __name__ == "__main__":
    main()
