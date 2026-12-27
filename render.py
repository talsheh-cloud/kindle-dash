#!/usr/bin/env python3
"""Kindle dashboard: weather (Open-Meteo) + calendar (ICS) -> 1236x1648 grayscale PNG.

Usage:
  python render.py --out dashboard.png            # real data
  python render.py --out demo.png --demo          # fake data, no network

Environment variables (all optional):
  CALENDAR_ICS_URL   one or more ICS URLs / file paths (whitespace separated)
  LAT, LON, CITY     default: Haifa
  TZ_NAME            default: Asia/Jerusalem
  FONT_REGULAR / FONT_BOLD   paths to a Hebrew-capable TTF
"""
import argparse
import datetime as dt
import glob
import os
import re
import sys
from zoneinfo import ZoneInfo

import requests
from PIL import Image, ImageDraw, ImageFont

LAT = float(os.environ.get("LAT", "32.794"))
LON = float(os.environ.get("LON", "34.9896"))
CITY = os.environ.get("CITY", "חיפה")
TZ = ZoneInfo(os.environ.get("TZ_NAME", "Asia/Jerusalem"))

W, H = 1236, 1648  # Kindle Paperwhite 11th gen, portrait
M = 60
L, R = M, W - M

GRAY = 110
LIGHT = 170

WEEKDAY_LONG = ["יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "יום שישי", "שבת", "יום ראשון"]
WEEKDAY_SHORT = ["יום ב'", "יום ג'", "יום ד'", "יום ה'", "יום ו'", "שבת", "יום א'"]
MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט",
          "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"]

# --------------------------------------------------------------------------
# Hebrew / bidi
# --------------------------------------------------------------------------
try:
    from bidi.algorithm import get_display as _bidi
except ImportError:
    try:
        from bidi import get_display as _bidi
    except ImportError:
        _bidi = None

_HEB = re.compile(r"[\u0590-\u05FF]")
_LTR = re.compile(r"[A-Za-z0-9][A-Za-z0-9:.,%°/'+\-]*")
_MIRROR = str.maketrans("()[]<>", ")(][><")


def _fallback_bidi(s):
    """Tiny visual-order conversion, only used when python-bidi is missing."""
    if not _HEB.search(s):
        return s
    tokens, pos = [], 0
    for m in _LTR.finditer(s):
        if m.start() > pos:
            tokens.append(("r", s[pos:m.start()]))
        tokens.append(("l", m.group()))
        pos = m.end()
    if pos < len(s):
        tokens.append(("r", s[pos:]))
    out = []
    for kind, t in reversed(tokens):
        out.append(t if kind == "l" else t[::-1].translate(_MIRROR))
    return "".join(out)


def heb(s):
    s = str(s)
    return _bidi(s) if _bidi else _fallback_bidi(s)


# --------------------------------------------------------------------------
# Fonts / text
# --------------------------------------------------------------------------
_font_cache = {}


def _find_font(bold):
    env = os.environ.get("FONT_BOLD" if bold else "FONT_REGULAR")
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    cands = [env] if env else []
    cands += ["/usr/share/fonts/truetype/dejavu/" + name]
    cands += glob.glob("/usr/share/fonts/**/" + name, recursive=True)
    cands += ["/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold
              else "/System/Library/Fonts/Supplemental/Arial.ttf",
              "/Library/Fonts/Arial Unicode.ttf"]
    for c in cands:
        if c and os.path.exists(c):
            return c
    sys.exit("No Hebrew-capable font found. Install fonts-dejavu-core or set FONT_REGULAR/FONT_BOLD.")


def font(size, bold=False):
    key = (size, bold)
    if key not in _font_cache:
        # BASIC layout: we do the bidi reordering ourselves, so PIL must not do it again.
        _font_cache[key] = ImageFont.truetype(_find_font(bold), size, layout_engine=ImageFont.Layout.BASIC)
    return _font_cache[key]


def text(d, xy, s, size, bold=False, anchor="ra", fill=0):
    d.text(xy, heb(s), font=font(size, bold), fill=fill, anchor=anchor)


def fit(s, size, bold, max_w):
    f = font(size, bold)
    s = str(s)
    if f.getlength(heb(s)) <= max_w:
        return s
    while s and f.getlength(heb(s + "…")) > max_w:
        s = s[:-1]
    return s.rstrip() + "…"


def hline(d, y):
    d.line([(L, y), (R, y)], fill=LIGHT, width=3)


# --------------------------------------------------------------------------
# Weather icons
# --------------------------------------------------------------------------
def _cloud(d, x, y, s, w=5):
    parts = [(-0.55 * s, 0.15 * s, 0.42 * s), (-0.1 * s, -0.15 * s, 0.55 * s), (0.5 * s, 0.1 * s, 0.45 * s)]
    for grow, color in ((w, 0), (0, 255)):
        for dx, dy, r in parts:
            d.ellipse([x + dx - r - grow, y + dy - r - grow, x + dx + r + grow, y + dy + r + grow], fill=color)
        d.rectangle([x - 0.55 * s, y + 0.1 * s, x + 0.5 * s, y + 0.57 * s + grow], fill=color)


def _sun(d, x, y, r, lw=6):
    import math
    for i in range(8):
        a = i * math.pi / 4
        d.line([x + math.cos(a) * r * 1.4, y + math.sin(a) * r * 1.4,
                x + math.cos(a) * r * 1.9, y + math.sin(a) * r * 1.9], fill=0, width=lw)
    d.ellipse([x - r, y - r, x + r, y + r], fill=255, outline=0, width=lw)


def icon(d, kind, x, y, s):
    """Draw a weather icon centred on (x, y), roughly 2*s wide."""
    lw = max(3, int(s / 22))
    if kind == "clear":
        _sun(d, x, y, s * 0.42, lw)
    elif kind == "partly":
        _sun(d, x - s * 0.3, y - s * 0.3, s * 0.33, lw)
        _cloud(d, x + s * 0.1, y + s * 0.15, s * 0.8, lw)
    elif kind == "cloud":
        _cloud(d, x, y, s * 0.95, lw)
    elif kind == "fog":
        for i, (dy, half) in enumerate(((-0.45, 0.8), (-0.1, 0.95), (0.25, 0.7), (0.6, 0.85))):
            d.line([x - half * s * 0.8, y + dy * s, x + half * s * 0.8, y + dy * s], fill=0, width=lw + 2)
    elif kind == "rain":
        _cloud(d, x, y - s * 0.2, s * 0.9, lw)
        for i in (-0.4, 0.0, 0.4):
            d.line([x + i * s, y + s * 0.5, x + i * s - s * 0.12, y + s * 0.85], fill=0, width=lw + 1)
    elif kind == "snow":
        _cloud(d, x, y - s * 0.2, s * 0.9, lw)
        for i, dy in ((-0.4, 0.55), (0.0, 0.8), (0.4, 0.55)):
            r = max(3, int(s * 0.07))
            d.ellipse([x + i * s - r, y + dy * s - r, x + i * s + r, y + dy * s + r], fill=0)
    elif kind == "storm":
        _cloud(d, x, y - s * 0.25, s * 0.9, lw)
        pts = [(0.08, 0.3), (-0.22, 0.72), (0.0, 0.72), (-0.12, 1.1), (0.26, 0.6), (0.04, 0.6)]
        d.polygon([(x + px * s, y + py * s * 0.9) for px, py in pts], fill=0)


def wmo(code):
    if code == 0:
        return "clear", "בהיר"
    if code == 1:
        return "clear", "בהיר ברובו"
    if code == 2:
        return "partly", "מעונן חלקית"
    if code == 3:
        return "cloud", "מעונן"
    if code in (45, 48):
        return "fog", "ערפל"
    if code in (51, 53, 55, 56, 57):
        return "rain", "טפטוף"
    if code in (65, 67, 82):
        return "rain", "גשם חזק"
    if code in (61, 63, 66, 80, 81):
        return "rain", "גשם"
    if code in (71, 73, 75, 77, 85, 86):
        return "snow", "שלג"
    if code in (95, 96, 99):
        return "storm", "סופת רעמים"
    return "cloud", "מעונן"


def aqi_label(aqi):
    if aqi is None:
        return "—"
    for limit, name in ((20, "טוב מאוד"), (40, "טוב"), (60, "בינוני"), (80, "גרוע"), (100, "גרוע מאוד")):
        if aqi <= limit:
            return name
    return "מסוכן"


# --------------------------------------------------------------------------
# Data
# --------------------------------------------------------------------------
def fetch_weather():
    w = requests.get("https://api.open-meteo.com/v1/forecast", timeout=30, params={
        "latitude": LAT, "longitude": LON, "timezone": TZ.key, "forecast_days": 6, "wind_speed_unit": "kmh",
        "current": "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",
        "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,"
                 "sunrise,sunset,uv_index_max",
        "hourly": "temperature_2m,precipitation_probability",
    })
    w.raise_for_status()
    data = w.json()
    aq = None
    try:
        a = requests.get("https://air-quality-api.open-meteo.com/v1/air-quality", timeout=30, params={
            "latitude": LAT, "longitude": LON, "timezone": TZ.key, "current": "european_aqi,us_aqi,pm2_5",
        })
        a.raise_for_status()
        cur = a.json().get("current", {})
        aq = {"aqi": cur.get("european_aqi") if cur.get("european_aqi") is not None else cur.get("us_aqi"),
              "pm25": cur.get("pm2_5")}
    except Exception as e:  # air quality is optional
        print("air quality unavailable:", e, file=sys.stderr)
    return data, aq


def demo_weather(now):
    base = now.replace(minute=0, second=0, microsecond=0, hour=0)
    hours = [(base + dt.timedelta(hours=i)).strftime("%Y-%m-%dT%H:00") for i in range(24 * 6)]
    temps = [16 + 6 * (1 - abs(((i % 24) - 14) / 14)) for i in range(24 * 6)]
    rain = [max(0, min(100, int(((i * 37) % 90) - 25))) for i in range(24 * 6)]
    days = [(base + dt.timedelta(days=i)).strftime("%Y-%m-%d") for i in range(6)]
    data = {
        "current": {"temperature_2m": 19.4, "apparent_temperature": 18.1, "relative_humidity_2m": 68,
                    "weather_code": 2, "wind_speed_10m": 14.2},
        "daily": {"time": days, "weather_code": [2, 61, 63, 3, 0, 95],
                  "temperature_2m_max": [21, 19, 18, 20, 23, 17], "temperature_2m_min": [13, 12, 11, 12, 14, 11],
                  "precipitation_probability_max": [20, 70, 85, 30, 5, 90],
                  "sunrise": [d + "T06:29" for d in days], "sunset": [d + "T16:42" for d in days],
                  "uv_index_max": [3.2, 2, 1.5, 3, 4, 1]},
        "hourly": {"time": hours, "temperature_2m": temps, "precipitation_probability": rain},
    }
    return data, {"aqi": 34, "pm25": 11.2}


def demo_events(today):
    t = lambda d, h, m: dt.datetime.combine(today + dt.timedelta(days=d), dt.time(h, m), tzinfo=TZ)
    ev = [(today, True, None, "יום הולדת של דנה"),
          (today, False, t(0, 9, 30), "סטנדאפ צוות"),
          (today, False, t(0, 13, 0), "ארוחת צהריים עם יוסי"),
          (today + dt.timedelta(days=1), False, t(1, 10, 0), "רופא שיניים"),
          (today + dt.timedelta(days=1), False, t(1, 17, 30), "אימון"),
          (today + dt.timedelta(days=3), False, t(3, 8, 0), "Review of the quarterly plan with the whole team"),
          (today + dt.timedelta(days=4), True, None, "חופשה")]
    return ev


def load_events(sources, start_day, days):
    import icalendar
    import recurring_ical_events
    start = dt.datetime.combine(start_day, dt.time.min, tzinfo=TZ)
    end = start + dt.timedelta(days=days)
    last_day = start_day + dt.timedelta(days=days - 1)
    out = []
    for src in sources:
        raw = requests.get(src, timeout=30).content if src.startswith("http") else open(src, "rb").read()
        cal = icalendar.Calendar.from_ical(raw)
        for ev in recurring_ical_events.of(cal).between(start, end):
            if str(ev.get("STATUS", "")).upper() == "CANCELLED":
                continue
            title = str(ev.get("SUMMARY", "")) or "(ללא כותרת)"
            s = ev["DTSTART"].dt
            e = ev["DTEND"].dt if ev.get("DTEND") else None
            if isinstance(s, dt.datetime):
                s = s.astimezone(TZ) if s.tzinfo else s.replace(tzinfo=TZ)
                out.append((s.date(), False, s, title))
            else:
                last = (e - dt.timedelta(days=1)) if e else s
                d = max(s, start_day)
                while d <= min(last, last_day):
                    out.append((d, True, None, title))
                    d += dt.timedelta(days=1)
    return out


def sort_events(events):
    floor = dt.datetime.min.replace(tzinfo=TZ)
    return sorted(events, key=lambda t: (t[0], not t[1], t[2] or floor, t[3]))


# --------------------------------------------------------------------------
# Rendering
# --------------------------------------------------------------------------
def render(now, weather, aq, events, calendar_note=None):
    img = Image.new("L", (W, H), 255)
    d = ImageDraw.Draw(img)
    cur, daily, hourly = weather["current"], weather["daily"], weather["hourly"]

    # header
    text(d, (R, 38), WEEKDAY_LONG[now.weekday()], 84, True)
    text(d, (R, 132), f"{now.day} ב{MONTHS[now.month - 1]} {now.year}", 42, False, fill=GRAY)
    text(d, (L, 48), CITY, 56, True, "la")
    text(d, (L, 120), f"עודכן {now:%H:%M}", 30, False, "la", GRAY)
    hline(d, 190)

    # current conditions
    kind, desc = wmo(cur["weather_code"])
    text(d, (R, 190), f"{round(cur['temperature_2m'])}°", 180, True)
    text(d, (R, 392), f"{desc}  |  מרגיש כמו {round(cur['apparent_temperature'])}°", 44)
    icon(d, kind, L + 200, 295, 135)

    # stats
    pp_today = daily["precipitation_probability_max"][0]
    stats = [("סיכוי לגשם", f"{pp_today}%"), ("לחות", f"{round(cur['relative_humidity_2m'])}%"),
             ("רוח", f"{round(cur['wind_speed_10m'])} km/h"), ("UV", f"{round(daily['uv_index_max'][0])}")]
    cw = (R - L) / 4
    for i, (label, value) in enumerate(stats):
        cx = R - cw * (i + 0.5)
        text(d, (cx, 466), value, 48, True, "ma")
        text(d, (cx, 528), label, 28, False, "ma", GRAY)
    hline(d, 580)

    # air quality + sun
    aqi = aq["aqi"] if aq else None
    aqi_txt = f"איכות אוויר: {aqi_label(aqi)}" + (f" ({round(aqi)})" if aqi is not None else "")
    text(d, (R, 600), aqi_txt, 36)
    text(d, (L, 600), f"זריחה {daily['sunrise'][0][-5:]}   שקיעה {daily['sunset'][0][-5:]}", 36, False, "la")
    hline(d, 656)

    # hourly rain chart (next 24h)
    text(d, (R, 668), "סיכוי לגשם (%) וטמפרטורה – 24 השעות הקרובות", 30, True)
    key = now.strftime("%Y-%m-%dT%H:00")
    idx = hourly["time"].index(key) if key in hourly["time"] else 0
    base_y, max_h = 812, 100
    pitch = (R - L) / 24
    for i in range(24):
        j = idx + i
        if j >= len(hourly["time"]):
            break
        pp = hourly["precipitation_probability"][j] or 0
        x0 = L + i * pitch + pitch * 0.15
        hbar = max(3, int(max_h * pp / 100))
        d.rectangle([x0, base_y - hbar, x0 + pitch * 0.7, base_y], fill=40 if pp >= 50 else 110)
        if i % 3 == 0:
            hh = int(hourly["time"][j][11:13])
            cx = x0 + pitch * 0.35
            text(d, (cx, 826), f"{hh:02d}:00", 24, False, "ma", GRAY)
            text(d, (cx, 858), f"{round(hourly['temperature_2m'][j])}°", 30, True, "ma")
            if pp:
                text(d, (cx, base_y - hbar - 30), f"{pp}", 22, False, "ma", GRAY)
    d.line([(L, base_y + 2), (R, base_y + 2)], fill=0, width=2)
    hline(d, 912)

    # 5-day forecast
    cw = (R - L) / 5
    for i in range(5):
        k = i + 1
        day = dt.datetime.strptime(daily["time"][k], "%Y-%m-%d")
        cx = R - cw * (i + 0.5)
        fk, _ = wmo(daily["weather_code"][k])
        text(d, (cx, 930), WEEKDAY_SHORT[day.weekday()], 34, True, "ma")
        icon(d, fk, cx, 1030, 46)
        text(d, (cx, 1085), f"{round(daily['temperature_2m_max'][k])}° / {round(daily['temperature_2m_min'][k])}°",
             32, True, "ma")
        text(d, (cx, 1131), f"גשם {daily['precipitation_probability_max'][k]}%", 28, False, "ma", GRAY)
        if i:
            d.line([(cx + cw / 2, 935), (cx + cw / 2, 1165)], fill=LIGHT, width=2)
    hline(d, 1182)

    # calendar
    text(d, (R, 1196), "לוח שנה", 38, True)
    y, bottom = 1258, 1630
    if calendar_note:
        text(d, (R, y), calendar_note, 34, False, fill=GRAY)
    else:
        today = now.date()
        by_day = {}
        for ev in events:
            by_day.setdefault(ev[0], []).append(ev)
        if not by_day:
            text(d, (R, y), "אין אירועים בשבוע הקרוב", 34, False, fill=GRAY)
        total = sum(len(v) for v in by_day.values())
        shown = 0
        for day in sorted(by_day):
            if y + 52 + 46 > bottom:
                break
            delta = (day - today).days
            label = "היום" if delta == 0 else "מחר" if delta == 1 else \
                f"{WEEKDAY_SHORT[day.weekday()]}  {day.day}/{day.month}"
            text(d, (R, y), label, 32, True)
            d.line([(L, y + 40), (R - 10 - font(32, True).getlength(heb(label)), y + 40)], fill=LIGHT, width=2)
            y += 52
            for _, all_day, start, title in by_day[day]:
                if y + 44 > bottom:
                    break
                text(d, (R, y), "כל היום" if all_day else f"{start:%H:%M}", 32, True)
                text(d, (R - 170, y), fit(title, 32, False, R - 170 - L), 32)
                y += 46
                shown += 1
            y += 10
        if shown < total:
            text(d, (L, bottom - 10), f"+{total - shown} נוספים", 28, False, "ld", GRAY)
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="dashboard.png")
    ap.add_argument("--demo", action="store_true", help="use fake data (no network)")
    args = ap.parse_args()

    now = dt.datetime.now(TZ)
    if args.demo:
        weather, aq = demo_weather(now)
        events, note = sort_events(demo_events(now.date())), None
    else:
        weather, aq = fetch_weather()
        sources = os.environ.get("CALENDAR_ICS_URL", "").split()
        events, note = [], None
        if sources:
            try:
                events = sort_events(load_events(sources, now.date(), 7))
            except Exception as e:
                print("calendar error:", e, file=sys.stderr)
                note = "שגיאה בטעינת לוח השנה"
        else:
            note = "לא הוגדר לוח שנה"

    img = render(now, weather, aq, events, note)
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    img.save(args.out, optimize=True)
    print("wrote", args.out, img.size)


if __name__ == "__main__":
    main()
