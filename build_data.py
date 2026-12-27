#!/usr/bin/env python3
"""Build data.js (weather + air quality + calendar for 6 days) for the Kindle app.

  python build_data.py --out site/TOKEN/data.js          # real data
  python build_data.py --out data.js --demo              # fake data, no network
"""
import argparse
import datetime as dt
import json
import os
import sys

import requests

import render  # reuses fetch_weather / load_events / demo helpers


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


def build(now, weather, air, events):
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
    else:
        weather, _ = render.fetch_weather()
        air = fetch_air_hourly()
        events = []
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

    data = build(now, weather, air, events)
    data["calendar"] = cal
    print("calendar:", cal)
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        f.write("window.DASH = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("wrote", args.out)


if __name__ == "__main__":
    main()
