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


if __name__ == "__main__":
    main()
