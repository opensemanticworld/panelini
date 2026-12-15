"""Root test configuration + opt-in docs-media recording.

Auto-marks tests whose module imports ``playwright`` with the ``ui`` marker, and
disables Panelini background images session-wide (skips the ~530 KB base64 CSS).

Docs media: a test opts in with ``@pytest.mark.media(role, capture, ...)``. In a
normal run the marker is inert. Run with ``--record-media`` to record each marked
test as a Playwright video and convert it (in ``pytest_sessionfinish``, after the
video is flushed) to a small animated WebP / GIF, a screenshot, or an MP4, written
to ``docs/_static/media/<area>/<slug>/<role>.<ext>``.

``width`` and ``quality`` on the marker are the size budget: both default to what
they defaulted to before they existed, so nothing already recorded changes, and a
``quality`` on a screenshot writes it as a lossy WebP rather than a PNG.
"""

from __future__ import annotations

import contextlib
import subprocess
import tempfile
import time
from pathlib import Path

import pytest

from panelini.testing import CURSOR_INIT_JS, assemble_animation, disable_panelini_backgrounds

disable_panelini_backgrounds()

REPO_ROOT = Path(__file__).resolve().parents[1]
DOCS_MEDIA = REPO_ROOT / "docs" / "_static" / "media"
TARGET_FPS = 12
TAIL_HOLD_MS = 1500  # hold the final state so recordings don't end abruptly


def pytest_collection_modifyitems(items):
    seen_modules = {}
    for item in items:
        mod = item.module
        if mod not in seen_modules:
            seen_modules[mod] = any(
                getattr(val, "__module__", "").startswith("playwright") for val in vars(mod).values()
            )
        if seen_modules[mod]:
            item.add_marker(pytest.mark.ui)
            # Browser tests are timing-sensitive on loaded runners: retry, but only these.
            item.add_marker(pytest.mark.flaky(reruns=2, reruns_delay=1))


# --------------------------------------------------------------------------- #
# Docs-media recording
# --------------------------------------------------------------------------- #


def pytest_addoption(parser):
    group = parser.getgroup("panelini-media")
    group.addoption("--record-media", action="store_true", help="Record docs media from @pytest.mark.media tests.")
    group.addoption("--keep-video", action="store_true", help="Keep the raw Playwright .webm (gitignored).")
    group.addoption(
        "--media-format",
        choices=["webp", "gif"],
        default="webp",
        help="Animation output format (default: webp).",
    )


def pytest_configure(config):
    config.addinivalue_line(
        "markers",
        "media(role, capture='gif', name=None, viewport=None, width=None, quality=None): "
        "record docs media. capture is 'gif'|'video'|'screenshot' with optional timing: "
        "'@S' from S to end, '@S:E' a range, '@:E' up to E; screenshot takes the frame "
        "nearest S. width caps the output width, quality is the lossy setting and turns "
        "a screenshot into a WebP.",
    )
    config._media_jobs = []
    if config.getoption("--record-media"):
        config._media_video_dir = Path(tempfile.mkdtemp(prefix="panelini_media_"))


def _marker_viewport(item):
    m = item.get_closest_marker("media")
    vp = m.kwargs.get("viewport") if m else None
    w, h = vp or (1280, 720)
    return {"width": int(w), "height": int(h)}


def _media_test_dir(request):
    """A per-test directory that collects every video recorded during the test.

    One test can open more than one browser context: pytest-playwright's ``page``
    fixture opens one, and the shared-server UI tests open their own via
    ``browser.new_context()``. Both are pointed here, and the one with real content
    (the largest file) is the clip; the throwaway blank context is ignored.
    """
    safe = "".join(c if c.isalnum() or c in "._-" else "_" for c in request.node.nodeid)
    out = Path(request.config._media_video_dir) / safe
    out.mkdir(parents=True, exist_ok=True)
    return out


def _install_glide(default_steps: int = 28, step_delay: float = 0.014):
    """Record-mode only: make the pointer glide smoothly across ANY page.

    Patches the Playwright ``Mouse`` and ``Locator`` classes - not one page's mouse -
    so the shared-server UI tests, which drive their own ``browser.new_context()`` page,
    also get smooth pointer motion. The move is interpolated with real sleeps between
    sub-steps: a single stepped ``move`` completes too fast to leave intermediate video
    frames, so a drag would teleport; the timed interpolation is what the recording
    captures as a smooth drag. Returns a callable that restores the patches.
    """
    from playwright.sync_api import Locator, Mouse

    pos = {"x": 640.0, "y": 360.0}
    orig_move, orig_click = Mouse.move, Mouse.click

    def move(self, x, y, *, steps=None):
        n = max(1, steps or default_steps)
        x0, y0 = pos["x"], pos["y"]
        for i in range(1, n + 1):
            orig_move(self, x0 + (x - x0) * i / n, y0 + (y - y0) * i / n, steps=1)
            time.sleep(step_delay)
        pos["x"], pos["y"] = float(x), float(y)

    def click(self, x, y, **kw):
        move(self, x, y)
        return orig_click(self, x, y, **kw)

    Mouse.move, Mouse.click = move, click

    loc_click, loc_hover = Locator.click, Locator.hover

    def _preglide(locator):
        try:
            box = locator.bounding_box()
        except Exception:
            box = None
        if box:
            locator.page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)

    def lclick(self, **kw):
        _preglide(self)
        return loc_click(self, **kw)

    def lhover(self, **kw):
        _preglide(self)
        return loc_hover(self, **kw)

    Locator.click = lclick
    Locator.hover = lhover

    def restore():
        Mouse.move, Mouse.click = orig_move, orig_click
        Locator.click = loc_click
        Locator.hover = loc_hover

    return restore


@pytest.fixture
def browser_context_args(browser_context_args, request):
    args = dict(browser_context_args)
    if request.config.getoption("--record-media") and request.node.get_closest_marker("media"):
        vp = _marker_viewport(request.node)
        args["viewport"] = vp
        args["record_video_dir"] = str(_media_test_dir(request))
        # Match the viewport so the video keeps full resolution (Playwright
        # otherwise scales the video down to fit 800x800).
        args["record_video_size"] = vp
    return args


@pytest.fixture(autouse=True)
def _media_record(request):
    record = request.config.getoption("--record-media")
    media_markers = list(request.node.iter_markers("media"))
    if not record or not media_markers:
        yield
        return
    captures = [(m.args[1] if len(m.args) > 1 else m.kwargs.get("capture", "gif")) for m in media_markers]
    animate = any(not c.startswith("screenshot") for c in captures)

    from playwright.sync_api import Browser

    test_dir = _media_test_dir(request)
    vp = _marker_viewport(request.node)

    # Shared-server UI tests open their own context with ``browser.new_context()``,
    # which bypasses the ``browser_context_args`` video wiring above and would record
    # nothing. Patch new_context so any context opened during the test also records
    # into this test's directory (and shows the cursor for animations).
    orig_new_context = Browser.new_context

    def _recording_new_context(self, **kwargs):
        kwargs.setdefault("record_video_dir", str(test_dir))
        kwargs.setdefault("record_video_size", vp)
        kwargs.setdefault("viewport", vp)
        ctx = orig_new_context(self, **kwargs)
        if animate:
            with contextlib.suppress(Exception):
                ctx.add_init_script(CURSOR_INIT_JS)
        return ctx

    Browser.new_context = _recording_new_context

    page = request.getfixturevalue("page")

    restore_glide = None
    if animate:
        # Cursor + glide only for animations; keep screenshots cursor-free.
        page.add_init_script(CURSOR_INIT_JS)
        restore_glide = _install_glide()
    try:
        yield
    finally:
        if restore_glide:
            restore_glide()
        Browser.new_context = orig_new_context
    # The final-state hold is synthesized in _emit_job (see the animation branch): a
    # wait_for_timeout here would hold the page fixture's page, but the shared-server
    # tests have already navigated their own page to about:blank by now.

    # Videos finalise when their context closes (during fixture teardown, which runs
    # before this point). Pick the largest .webm in the test dir: the throwaway page
    # fixture context that navigated nowhere leaves a near-empty file.
    with contextlib.suppress(Exception):
        page.context.close()  # flush the page fixture's own video before we scan
    videos = sorted(test_dir.glob("*.webm"), key=lambda p: p.stat().st_size, reverse=True)
    video_path = str(videos[0]) if videos else None
    if not video_path:
        return
    markers = [
        {
            "role": (m.args[0] if m.args else m.kwargs.get("role", "overview")),
            "capture": (m.args[1] if len(m.args) > 1 else m.kwargs.get("capture", "gif")),
            "name": m.kwargs.get("name"),
            "width": m.kwargs.get("width"),
            "quality": m.kwargs.get("quality"),
        }
        for m in request.node.iter_markers("media")
    ]
    request.config._media_jobs.append({"video": video_path, "path": str(request.node.path), "markers": markers})


def pytest_sessionfinish(session, exitstatus):
    jobs = getattr(session.config, "_media_jobs", [])
    if not jobs:
        return
    fmt = session.config.getoption("--media-format")
    keep_video = session.config.getoption("--keep-video")
    for job in jobs:
        _emit_job(job, fmt=fmt, keep_video=keep_video)


# --- media helpers --------------------------------------------------------- #


def _sec(raw: str) -> float | None:
    raw = raw.strip().rstrip("s")
    if not raw or raw == "end":
        return None
    return float(raw)


def _is_blank(frame, floor: float = 0.005) -> bool:
    """True if the frame carries almost no ink (a pre-load / partial-render page).

    Uses an absolute non-white pixel count, not a comparison to other frames, so
    it robustly drops leading blank and half-painted frames without guessing about
    content that legitimately grows later in a clip. A rendered dashboard has well
    over ``floor`` of the canvas inked; a blank or barely-painting load frame does
    not.
    """
    from PIL import Image, ImageChops

    grey = Image.fromarray(frame).convert("L")
    ink = ImageChops.invert(grey).point(lambda p: 255 if p > 24 else 0).histogram()[255]
    w, h = grey.size
    return ink < floor * w * h


def _parse_capture(spec: str) -> tuple[str, float | None, float | None]:
    """Parse ``kind[@timing]`` into ``(kind, start, end)`` seconds (None = open).

    Timing forms: ``@S:E`` a range, ``@S:`` from S to the end, ``@:E`` up to E,
    and a bare ``@S`` from S to the end. A single instant is only meaningful for a
    screenshot, which resolves to the frame nearest ``start`` regardless of ``end``;
    a bare ``@S`` never collapses an animation to one frame.
    """
    kind, _, timing = spec.partition("@")
    start = end = None
    if timing:
        a, _, b = timing.partition(":")
        start, end = _sec(a), _sec(b)
    return kind or "gif", start, end


def _media_target(test_path: str, role: str, name: str | None, kind: str, fmt: str, lossy: bool = False) -> Path:
    parts = Path(test_path).resolve().parts
    rel = parts[parts.index("tests") + 1 :]
    area = rel[1] if rel and rel[0] == "panels" else (rel[0] if rel else "misc")
    module = Path(test_path).stem
    module_slug = module[5:] if module.startswith("test_") else module
    # An explicit ``name=`` always wins, whatever the role: one module can record media
    # for several examples (the AI chat ones share a module), and tying the override to
    # ``feature`` silently produced module-named files for the overview clip.
    slug = name or module_slug
    # A still is a PNG unless a ``quality`` asked for a lossy one. The frames come out
    # of a lossy video, so a dense page arrives carrying compression noise in every
    # flat area, and a PNG has to store that noise exactly: measured at 733 kB for a
    # 1400x800 treegrid against 51 kB for the same frame as a WebP.
    ext = {"screenshot": "webp" if lossy else "png", "video": "mp4"}.get(kind, "gif" if fmt == "gif" else "webp")
    return DOCS_MEDIA / area / f"{slug}_{role}.{ext}"


def _transcode(video: str, out: Path, start: float | None, end: float | None) -> None:
    import imageio_ffmpeg

    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-i", video]
    if start is not None:
        cmd += ["-ss", str(start)]
    if end is not None:
        cmd += ["-to", str(end)]
    cmd += ["-an", "-c:v", "libx264", "-crf", "30", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True, capture_output=True)  # noqa: S603 - fixed argv, bundled ffmpeg


def _emit_job(job: dict, *, fmt: str, keep_video: bool) -> None:
    import os

    from PIL import Image

    video = job["video"]
    if not video or not os.path.exists(video):
        print(f"[media] no video for {job['path']}")
        return

    import imageio

    reader = imageio.get_reader(video)
    src_fps = reader.get_meta_data().get("fps") or 25
    # imageio's bundled stub declares Reader.__iter__ -> Array instead of
    # Iterator[Array], so it fails the Iterable protocol check even though
    # Reader is iterable at runtime (this is how imageio.get_reader() is
    # documented to be used).
    frames = [(i / src_fps, fr) for i, fr in enumerate(reader)]  # ty: ignore[invalid-argument-type]
    reader.close()

    for m in job["markers"]:
        kind, start, end = _parse_capture(m["capture"])
        width, quality = m.get("width"), m.get("quality")
        target = _media_target(job["path"], m["role"], m["name"], kind, fmt, lossy=quality is not None)
        window = [(t, fr) for (t, fr) in frames if (start is None or t >= start) and (end is None or t <= end)]
        window = window or frames
        if kind == "screenshot":
            _, fr = min(window, key=lambda tf: abs(tf[0] - start)) if start is not None else window[-1]
            target.parent.mkdir(parents=True, exist_ok=True)
            still = Image.fromarray(fr).convert("RGB")
            if width and still.width > width:
                still = still.resize((width, round(still.height * width / still.width)), Image.Resampling.LANCZOS)
            still.save(target, **({"quality": quality, "method": 6} if quality is not None else {}))
        elif kind == "video":
            _transcode(video, target, start, end)
        else:  # animation (gif/webp)
            seq = window
            while len(seq) > 1 and _is_blank(seq[0][1]):  # drop pre-load blank lead
                seq = seq[1:]
            while len(seq) > 1 and _is_blank(seq[-1][1]):  # drop teardown blank tail
                seq = seq[:-1]
            step = max(1, round(src_fps / TARGET_FPS))
            imgs = [Image.fromarray(fr).convert("RGB") for _, fr in seq[::step]]
            if imgs:
                # Hold the final state. assemble_animation merges identical trailing
                # frames into one, extending its duration (capped at max_frame_ms), so
                # appending copies of the last frame yields a clean end-hold even for
                # shared-server tests that navigate their page to about:blank at teardown.
                hold = max(1, round(TAIL_HOLD_MS / (1000 / TARGET_FPS)))
                imgs.extend([imgs[-1]] * hold)
            sized = {k: v for k, v in (("width", width), ("quality", quality)) if v is not None}
            assemble_animation(imgs, target, duration_ms=round(1000 / TARGET_FPS), fmt=fmt, **sized)
        size_kb = target.stat().st_size / 1024 if target.exists() else 0
        print(f"[media] {target.relative_to(REPO_ROOT)} ({size_kb:.0f} kB)")

    if keep_video:
        parts = Path(job["path"]).resolve().parts
        rel = parts[parts.index("tests") + 1 :]
        area = rel[1] if rel and rel[0] == "panels" else (rel[0] if rel else "misc")
        dest = DOCS_MEDIA / "_videos" / f"{area}_{Path(job['path']).stem}.webm"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(Path(video).read_bytes())
