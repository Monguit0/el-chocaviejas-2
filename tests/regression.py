"""Pruebas locales del HTML compilado. Usar python tests/regression.py --help."""

import argparse
import asyncio
import os
from pathlib import Path

from playwright.async_api import async_playwright

TESTS = Path(__file__).resolve().parent
ROOT = TESTS.parent
RACERS = ("pana", "rappi", "james", "norma", "yesi", "multa")
# 16 de Yonaiker, 7 por cada piloto restante, 2 comparaciones y 4 de pantalla dividida.
GAME_CHECKS = 16 + 7 * (len(RACERS) - 1) + 2 + 4
AUDIO_CASES = [(mode, ch) for mode in ("select", "special", "combo") for ch in RACERS] + [
    ("cancel", "james"),
    ("unconfirm", "james"),
]


async def capture_failure(page, name):
    try:
        # El juego se ejecuta en modo manual, sin requestAnimationFrame.
        await asyncio.wait_for(page.evaluate("() => window.CV2?.SCR && CV2.draw()"), 2)
    except Exception:
        pass  # Si falló el arranque, igual sirve una captura de la pantalla.
    try:
        folder = ROOT / "shots"
        folder.mkdir(exist_ok=True)
        await page.screenshot(path=folder / f"{name}.png", timeout=4000)
    except Exception as exc:
        print(f"No se pudo capturar {name}: {exc}", flush=True)


async def run_page(browser, url, script, mode, ch=None):
    """Cada caso de audio tiene contexto, estado guardado y reloj independientes."""
    name = f"audio-{mode}-{ch}" if ch else "five-stars"
    page = await browser.new_page(viewport={"width": 720, "height": 405})
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    try:
        await page.goto(url)
        await page.wait_for_function("window.CV2 && CV2.SCR", timeout=15000)
        await page.evaluate("() => { CV2.man(true); CV2.SND.init(); }")
        await page.wait_for_function(
            "CV2.SND.ready && CV2.SND.ac.state === 'running'", timeout=15000
        )
        args = {"mode": mode, "ch": ch, "index": RACERS.index(ch)} if ch else None
        result = await asyncio.wait_for(page.evaluate(script, args), timeout=25)
        if ch:
            if not result:
                raise RuntimeError("El caso de audio no devolvió resultados")
            if not errors:
                print(f"OK {name} · {result}", flush=True)
        else:
            for event in result["events"]:
                print(f"OK {event}", flush=True)
            errors.extend(result["failures"])
            count = len(result["events"]) + len(result["failures"])
            print(f"Éxtasis {len(result['events'])}/{GAME_CHECKS}")
            if count != GAME_CHECKS:
                errors.append(f"Se esperaban {GAME_CHECKS} comprobaciones y se ejecutaron {count}")
    except Exception as exc:
        errors.append(f"{type(exc).__name__} {exc}")
    finally:
        if errors:
            await capture_failure(page, name)
        await page.close()
    for error in errors:
        print(f"FAIL {name} · {error}", flush=True)
    return not errors


async def main():
    parser = argparse.ArgumentParser(description="Voces y Éxtasis en Chromium con Playwright")
    parser.add_argument("html", nargs="?", type=Path, default=ROOT / "dist/index.html")
    parser.add_argument("--suite", choices=("all", "audio", "five-stars"), default="all")
    args = parser.parse_args()
    url = args.html.resolve(strict=True).as_uri()
    ok = True
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(
            executable_path=os.environ.get("CHROME_PATH") or None,
            args=[
                "--enable-unsafe-swiftshader",
                "--autoplay-policy=no-user-gesture-required",
                "--disable-background-timer-throttling",
                "--disable-renderer-backgrounding",
                "--disable-backgrounding-occluded-windows",
            ],
        )
        if args.suite in ("all", "five-stars"):
            script = (TESTS / "five-stars.js").read_text(encoding="utf-8")
            ok = await run_page(browser, url, script, "five-stars")
        if args.suite in ("all", "audio"):
            script = (TESTS / "audio.js").read_text(encoding="utf-8")
            slots = asyncio.Semaphore(3)

            async def check(mode, ch):
                async with slots:
                    return await run_page(browser, url, script, mode, ch)

            results = await asyncio.gather(*(check(mode, ch) for mode, ch in AUDIO_CASES))
            print(f"Audio {sum(results)}/{len(results)}")
            ok = ok and all(results)
        await browser.close()
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
