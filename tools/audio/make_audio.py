"""ساخت صدای صفحه‌های یک یا چند مورد با Gemini TTS، از متن شنیداری <نام>.txt همین پوشه.

  node tools/audio/extract.mjs 01-micromanager                      اول متن را از صفحه بیرون بکشید
  python tools/audio/make_audio.py 01-micromanager                  بخش‌های تازه یا تغییرکرده
  python tools/audio/make_audio.py 01-micromanager --redo s-co      ساخت دوبارهٔ یک بخش

خروجی: assets/audio/<نام>/<کلید>.mp3 و فهرست assets/audio/list.js که پخش‌کنندهٔ صفحه آن را می‌خواند.
نسخهٔ اصلی wav در private/audio می‌ماند که در گیت نمی‌آید. کلید از متغیر GEMINI_API_KEY خوانده می‌شود.
سهمیهٔ رایگان: ۱۰ درخواست در روز؛ هر روز همان دستور را دوباره اجرا کنید تا بخش‌های مانده ساخته شود.
برای mp3 برنامهٔ freaccmd (fre:ac) لازم است. فقط برای متن عمومی: در نسخهٔ رایگان، گوگل از متن استفاده می‌کند.
"""
import argparse, base64, hashlib, json, os, re, shutil, subprocess, sys, threading, time
import urllib.error, urllib.request, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

URL = "https://generativelanguage.googleapis.com/v1beta/interactions"
MODEL = "gemini-3.8-flash-tts"
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WAV, MP3 = ROOT / "private" / "audio", ROOT / "assets" / "audio"
stop = threading.Event()  # سهمیهٔ روز تمام شد یا خطای بی‌بازگشت


def api_key():
    key = os.environ.get("GEMINI_API_KEY")
    if not key and sys.platform == "win32":
        import winreg
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
                key = winreg.QueryValueEx(k, "GEMINI_API_KEY")[0]
        except OSError:
            pass
    if not key:
        sys.exit("GEMINI_API_KEY is not set.")
    return key.strip()


def synthesize(text, voice, key):
    body = {
        "model": MODEL,
        "input": [{"type": "user_input", "content": [{"type": "text", "text": text}]}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": voice}]},
    }
    req = urllib.request.Request(URL, json.dumps(body).encode(), {
        "x-goog-api-key": key, "Content-Type": "application/json"})
    for attempt in range(6):
        if stop.is_set():
            raise RuntimeError("stopped")
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                data = json.load(r)
            audio = [c["data"] for s in data.get("steps", []) if s.get("type") == "model_output"
                     for c in s.get("content", []) if c.get("type") == "audio"]
            if audio:
                return base64.b64decode(audio[-1])
            err = "no audio: " + json.dumps(data)[:300]
        except urllib.error.HTTPError as e:
            err = f"HTTP {e.code}: " + e.read().decode("utf-8", "replace")
            if re.search(r"per.?day|daily", err, re.I) or e.code in (400, 401, 403, 404):
                stop.set()
                raise RuntimeError(err[:900])
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            err = str(e)
        wait = re.search(r"retry in ([\d.]+)s", err)
        time.sleep(min(90, float(wait[1]) + 2) if wait else 30)
    raise RuntimeError(err[:900])


def seconds(wav):
    with wave.open(str(wav)) as w:
        return w.getnframes() / w.getframerate()


def pages(case):
    raw = (HERE / f"{case}.txt").read_text(encoding="utf-8")
    return [(k, t.strip()) for k, t in re.findall(r"^# (\S+)\n([\s\S]*?)(?=^# |\Z)", raw, flags=re.M)]


def build(case, key, text, voice, redo, api):
    wav, mark, mp3 = WAV / case / f"{key}.wav", WAV / case / f"{key}.sha", MP3 / case / f"{key}.mp3"
    digest = hashlib.sha256(f"{MODEL}|{voice}|{text}".encode()).hexdigest()
    if redo or not (wav.exists() and mark.exists() and mark.read_text() == digest):
        wav.parent.mkdir(parents=True, exist_ok=True)
        wav.write_bytes(synthesize(text, voice, api))
        mark.write_text(digest)
        mp3.unlink(missing_ok=True)
    if not mp3.exists():
        mp3.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run([shutil.which("freaccmd"), "-e", "lame", "-m", "CBR", "-b", "48", "-o", str(mp3), str(wav)],
                       check=True, capture_output=True)
    sec = seconds(wav)
    print(f"{case} {key}: {sec:.0f} s, {len(text.split()) / sec * 60:.0f} words/min", flush=True)


def write_list():
    out = {}
    for txt in sorted(HERE.glob("*.txt")):
        case, found = txt.stem, {}
        for key, _ in pages(case):
            mp3, wav = MP3 / case / f"{key}.mp3", WAV / case / f"{key}.wav"
            if mp3.exists() and wav.exists():
                found[key] = [round(seconds(wav)), hashlib.sha256(mp3.read_bytes()).hexdigest()[:8]]
        if found:
            out[case[:2]] = {"dir": case, "pages": found}
    js = ("// ساختهٔ tools/audio/make_audio.py؛ دستی عوض نشود. هر صفحه: [ثانیه، نسخه]\nwindow.AUDIO = "
          + json.dumps(out, ensure_ascii=False) + ";\n")
    (MP3 / "list.js").write_text(js, encoding="utf-8", newline="\n")
    ver = hashlib.sha256(js.encode()).hexdigest()[:8]  # تا مرورگر فهرست کهنه را نگه ندارد
    for f in (ROOT / "cases").glob("*.html"):
        old = f.read_bytes()
        new = re.sub(rb"audio/list\.js\?v=\w+", b"audio/list.js?v=" + ver.encode(), old)
        if new != old:
            f.write_bytes(new)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser()
    p.add_argument("cases", nargs="+")
    p.add_argument("--voice", default="Kore")
    p.add_argument("--redo", nargs="*", default=[], help="کلید بخش‌ها")
    a = p.parse_args()
    if not shutil.which("freaccmd"):
        sys.exit("freaccmd not found.")
    api = api_key()
    jobs = [(c, k, t) for c in a.cases for k, t in pages(c)]
    jobs.sort(key=lambda j: j[1].startswith("s-lens"))  # چهار نگاه آخر؛ اگر سهمیه تمام شود، صفحه‌های اصلی آماده‌اند
    failed = []

    def run(j):
        try:
            build(j[0], j[1], j[2], a.voice, j[1] in a.redo, api)
        except Exception as e:
            failed.append(j[:2])
            if str(e) != "stopped":
                print(f"FAILED {j[0]} {j[1]}: {e}", flush=True)

    with ThreadPoolExecutor(3) as pool:
        list(pool.map(run, jobs))
    write_list()
    print(f"done {len(jobs) - len(failed)} of {len(jobs)}; missing: {[' '.join(f) for f in failed]}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
