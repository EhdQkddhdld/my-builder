"""Targeted style-thumbnail regression on real HTTP and browser IndexedDB."""
import argparse
import base64
import functools
import json
import shutil
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument("html", type=Path)
args = parser.parse_args()
html = args.html.resolve()
server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(SimpleHTTPRequestHandler, directory=str(html.parent)))
threading.Thread(target=server.serve_forever, daemon=True).start()
origin = f"http://127.0.0.1:{server.server_port}"
styles = [{"id": f"qa_style_{letter}", "name": f"QA Style {letter.upper()}", "pos": "landscape", "neg": "", "dotMode": False, "skin": ""} for letter in "abc"]
seed = """if (!localStorage.getItem('nai_art_styles_v2')) localStorage.setItem('nai_art_styles_v2', """ + json.dumps(json.dumps(styles)) + ");"
# Neutral one-pixel test fixture; no user images or NAI requests.
png = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l1sAAAAASUVORK5CYII=")

def run(browser, width, height):
    context = browser.new_context(viewport={"width": width, "height": height})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/") else route.abort())
    page.add_init_script(seed)
    page.set_default_timeout(7000)
    def enter():
        page.goto(origin + "/" + html.name, wait_until="domcontentloaded")
        page.locator('#rd-v30-home button[data-space=builder]').click()
        page.locator('.mb-flow-start button').click()
        expect(page.locator('#group-style [data-art-id="qa_style_a"]')).to_be_visible()
        assert page.evaluate("document.activeElement.id") == "rd-v30-back", "detail focus"
    def chip(letter):
        return page.locator(f'#group-style [data-art-id="qa_style_{letter}"]')
    def active(letter):
        expect(chip(letter)).to_have_class(__import__("re").compile(r"\bactive\b"))
    def cover(letter):
        expect(chip(letter).locator("img.r25-cover")).to_have_count(1)
        page.wait_for_function("(id)=>{const i=document.querySelector('#group-style [data-art-id='+id+'] img.r25-cover');return i&&i.complete&&i.naturalWidth>0}", arg=f"qa_style_{letter}")
    def sheet(letter):
        chip(letter).click(delay=650)
        expect(page.locator("#rd-sh-title")).to_contain_text("QA Style " + letter.upper())
        expect(page.locator(".mb-style-cover-controls")).to_be_visible()
        expect(page.locator(".mb-style-cover-controls button").first).to_be_enabled()
        active(letter)
    def close():
        assert page.evaluate("window.rdHandleBack()") is True
        expect(page.locator("#rd-sheet")).to_be_hidden()
        page.wait_for_timeout(950)  # Existing post-long-press native-click suppression window.
    def rows():
        return page.evaluate("""async()=> (await cardThumbs.list()).map(r=>r.key).sort()""")
    try:
        enter()
        expect(page.locator("#group-style .chip.active[data-art-id]")).to_have_count(0)
        sheet("a")  # No active style.
        page.locator(".mb-style-cover-controls input[type=file]").set_input_files({"name":"neutral.png","mimeType":"image/png","buffer":png})
        expect(page.locator(".mb-style-cover-controls [role=status]")).to_have_text("대표 이미지 등록됨")
        cover("a")
        assert "style/qa_style_a" in rows()
        close()
        chip("b").click()
        active("b")
        cover("a")
        sheet("a")  # Another style active; long press must target A, not B.
        expect(page.locator(".mb-style-cover-controls [role=status]")).to_have_text("대표 이미지 등록됨")
        page.locator("#rd-sh-acts [data-proxy=art-save]").click()
        cover("a")
        close()
        sheet("b")
        page.locator("#rd-sh-acts [data-proxy=art-delete]").click()
        page.locator("#rd-v28-dialog-ok").click()
        expect(chip("b")).to_have_count(0)
        cover("a")
        if page.evaluate("window.rdSheet.isOpen()"):
            close()
        assert "style/qa_style_a" in rows()
        page.reload(wait_until="domcontentloaded")
        # Boot route is normally home; enter via UI rather than resetting state.
        home = page.locator('#rd-v30-home button[data-space=builder]')
        home.click()
        page.locator('.mb-flow-start button').click()
        cover("a")
        assert "style/qa_style_a" in rows()
        assert not errors, errors
        print(f"PASS {width}x{height}: actual IndexedDB persistence, long press (none/other), save/delete repaint, Back/focus", flush=True)
    except Exception:
        print(f"FAIL {width}x{height}: errors={errors}; active={page.evaluate('document.activeElement.id')}", flush=True)
        raise
    finally:
        context.close()

try:
    with sync_playwright() as p:
        executable = shutil.which("google-chrome") or shutil.which("chromium")
        browser = p.chromium.launch(executable_path=executable, headless=True, args=["--no-sandbox"])
        try:
            for width, height in [(476,660),(933,612)]:
                run(browser,width,height)
        finally:
            browser.close()
finally:
    server.shutdown()
