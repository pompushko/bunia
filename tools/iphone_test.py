#!/usr/bin/env python3
"""Прогон игры на подключённом iPhone: собрать Debug, установить, запустить в тестовом режиме,
собрать логи (FPS, ошибки JS) и скриншот.

  python3 tools/iphone_test.py                                  # автопилот 40 с, классика, случайные квартиры
  python3 tools/iphone_test.py --hash "test&season=ny&seed=1001&mode=owners&auto&fps" --seconds 60
  python3 tools/iphone_test.py --no-build --seconds 20          # без пересборки
  python3 tools/iphone_test.py --plain                          # обычный запуск без тестового режима (проверить меню и сохранение)

Тестовый режим (#test) не читает и не пишет сохранение игрока и ничего не шлёт в Game Center.
Нужны Xcode, подключённый и доверенный iPhone с режимом разработчика. Код выхода 1 — ошибки JS или сборки.
Скриншоты — в ../phone/ (вне репозитория) или --shots <папка>.
"""
import argparse
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import threading
import time

root = pathlib.Path(__file__).resolve().parent.parent
BUNDLE = "com.pupa.bunia"

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("--hash", default="test&season=none&mode=classic&auto&fps")
ap.add_argument("--seconds", type=int, default=40)
ap.add_argument("--device", help="UDID; по умолчанию первый подключённый iPhone")
ap.add_argument("--no-build", action="store_true")
ap.add_argument("--plain", action="store_true", help="запуск без -BuniaHash")
ap.add_argument("--shots", default=str(root.parent / "phone"))
ap.add_argument("--derived", default=str(root.parent / "dd-dev"))
a = ap.parse_args()


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


dev = a.device
if not dev:
    with tempfile.NamedTemporaryFile(suffix=".json") as f:
        run(["xcrun", "devicectl", "list", "devices", "-j", f.name])
        data = json.load(open(f.name))
    for d in data.get("result", {}).get("devices", []):
        hw = d.get("hardwareProperties", {})
        if hw.get("platform") == "iOS" and hw.get("reality") == "physical" and \
                d.get("connectionProperties", {}).get("tunnelState") in ("connected", "available"):
            dev = hw.get("udid")
            print("iPhone:", d.get("deviceProperties", {}).get("name"), dev)
            break
if not dev:
    sys.exit("Не нашёл подключённый iPhone (xcrun devicectl list devices)")

app = pathlib.Path(a.derived) / "Build/Products/Debug-iphoneos/Bunia.app"
if not a.no_build:
    r = run(["python3", str(root / "tools/build.py")])
    print(r.stdout.strip())
    r = run(["xcodebuild", "-project", str(root / "Bunia.xcodeproj"), "-scheme", "Bunia", "-configuration", "Debug",
             "-destination", f"id={dev}", "-derivedDataPath", a.derived, "-allowProvisioningUpdates", "build"])
    if "** BUILD SUCCEEDED **" not in r.stdout:
        print("\n".join(l for l in r.stdout.splitlines() if "error" in l)[-3000:])
        sys.exit("Сборка не удалась")
    print("Сборка: OK")
    r = run(["xcrun", "devicectl", "device", "install", "app", "--device", dev, str(app)])
    if r.returncode:
        sys.exit("Установка не удалась: " + r.stderr[-500:])
    print("Установлено")

shots = pathlib.Path(a.shots)
shots.mkdir(parents=True, exist_ok=True)
stamp = time.strftime("%H%M%S")


def shoot(name):
    out = shots / f"{stamp}-{name}.png"
    run(["xcrun", "devicectl", "device", "capture", "screenshot", "--device", dev, "--destination", str(out)])
    print("Скриншот:", out)


timers = [threading.Timer(t, shoot, [f"{int(t)}s"]) for t in (5, max(6, a.seconds - 3))]
for t in timers:
    t.start()
cmd = ["xcrun", "devicectl", "device", "process", "launch", "--device", dev, "--terminate-existing", "--console", BUNDLE]
if not a.plain:
    cmd += ["-BuniaHash", a.hash]
try:
    r = run(cmd, timeout=a.seconds)
    out = r.stdout + r.stderr
except subprocess.TimeoutExpired as e:
    out = (e.stdout or b"").decode() + (e.stderr or b"").decode() if isinstance(e.stdout, bytes) else (e.stdout or "") + (e.stderr or "")
for t in timers:
    t.join()
run(["xcrun", "devicectl", "device", "process", "launch", "--device", dev, "--terminate-existing", BUNDLE])  # оставить игру открытой в обычном режиме

lines = [l for l in out.splitlines() if "[bunia]" in l]
for l in lines:
    print(l)
fps = [float(m.group(1)) for l in lines if (m := re.search(r"FPS avg ([\d.]+)", l))]
errs = [l for l in lines if "JS ERROR" in l]
if fps:
    print(f"FPS: мин {min(fps):.1f}, среднее {sum(fps) / len(fps):.1f} по {len(fps)} замерам")
print("Ошибки JS:", len(errs) or "нет")
sys.exit(1 if errs else 0)
