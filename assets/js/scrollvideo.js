/**
 * Video Scroll Control - WordPress Compatible
 * Version: 2.0.0
 * Fixed: DOM ready, error handling, memory leaks, race conditions
 */

(function () {
  "use strict";

  /* CHẠY SAU KHI LOAD TRANG 1 GIÂY */
  function delayedStart() {
    setTimeout(() => {
      init();
    }, 3000);
  }

  /* ============================================================================
     TOÀN BỘ CODE GỐC BÊN TRONG HÀM init()
  ============================================================================ */

  const CONFIG = {
    SEGMENT_DURATION: 4.0,
    SCROLL_LOCK_MS: 200,
    TOUCH_SWIPE_THRESHOLD: 30,
    AUTO_ADVANCE: false,
    BACKWARD_RATE: 1.0,
    PRECISION_EPSILON: 0.0005,
    FALLBACK_EPSILON: 0.02,
    VIDEO_SELECTOR: ".video-background",
    DEBOUNCE_MS: 50,
    TARGET_SECTION_SELECTOR: ".section_home_1",
    NO_SCROLL_CLASS: "no_scroll_down",
  };

  let video = null;
  let targetSection = null;
  let src = null;
  let duration = 0;
  let segmentCount = 0;
  let currentSegment = 0;
  let isPlayingSegment = false;
  let scrollLocked = false;
  let initialized = false;
  let cleanupFunctions = [];
  let _rvfcId = null;
  let _reverseRAF = null;
  let _reverseCancelled = false;
  let currentBlobURL = null;

  function once(el, event, fn, opts) {
    if (!el) return null;
    const onceFn = function () {
      el.removeEventListener(event, onceFn);
      fn.apply(this, arguments);
    };
    el.addEventListener(event, onceFn, opts);
    return onceFn;
  }

  function momentaryLock(ms = CONFIG.SCROLL_LOCK_MS) {
    scrollLocked = true;
    setTimeout(() => (scrollLocked = false), ms);
  }

  function segmentBounds(i) {
    const start = Math.min(duration, i * CONFIG.SEGMENT_DURATION);
    const end = Math.min(duration, (i + 1) * CONFIG.SEGMENT_DURATION);
    console.log(`Segment ${i}: start = ${start}, end = ${end}`);

    return { start, end };
  }

  function cancelRVFCLoop() {
    try {
      if (_rvfcId && video && video.cancelVideoFrameCallback) {
        video.cancelVideoFrameCallback(_rvfcId);
      }
    } catch (e) {}
    _rvfcId = null;
  }

  function cancelReversePlayback() {
    _reverseCancelled = true;
    if (_reverseRAF) cancelAnimationFrame(_reverseRAF);
    _reverseRAF = null;
    _reverseCancelled = false;
  }

  function cleanupBlobURL() {
    if (currentBlobURL && currentBlobURL.startsWith("blob:")) {
      try {
        URL.revokeObjectURL(currentBlobURL);
      } catch (e) {}
      currentBlobURL = null;
    }
  }

  function updateSectionClass() {
    if (!targetSection) return;
    const isLastSegmentComplete = currentSegment >= segmentCount;
    if (isLastSegmentComplete) {
      targetSection.classList.remove(CONFIG.NO_SCROLL_CLASS);
    } else {
      targetSection.classList.add(CONFIG.NO_SCROLL_CLASS);
    }
  }

  function debounce(func, wait) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  }

  function setupIOSUnlock() {
    if (!video) return;
    once(
        document.documentElement,
        "touchstart",
        () => {
          video
              .play()
              .then(() => video.pause())
              .catch(() => {});
        },
        { passive: true }
    );
  }

  function setupMetadata() {
    if (!video) return;

    once(video, "loadedmetadata", () => {
      duration = video.duration;
      console.log("Video Duration: ", duration); // Thêm log để kiểm tra duration
      if (duration > 0) {
        segmentCount = Math.ceil(duration / CONFIG.SEGMENT_DURATION);
        console.log("Segment Count: ", segmentCount); // Thêm log để kiểm tra segmentCount
        currentSegment = 0;
        video.pause();
        video.currentTime = 0;
      }
    });

    if (video.readyState >= 1 && video.duration > 0) {
      duration = video.duration;
      console.log("Video Duration (Ready State): ", duration); // Kiểm tra lại khi video đã sẵn sàng
      segmentCount = Math.ceil(duration / CONFIG.SEGMENT_DURATION);
      video.pause();
      video.currentTime = 0;
    }
  }
  function playSegmentForward(index) {
    if (!video || isPlayingSegment || index < 0 || index >= segmentCount)
      return false;

    isPlayingSegment = true;
    momentaryLock();
    cancelReversePlayback();
    cancelRVFCLoop();

    const { start, end } = segmentBounds(index);
    console.log(`Playing forward segment ${index}: start = ${start}, end = ${end}`);

    try {
      video.currentTime = Math.max(0, Math.min(start, duration - 0.001));
    } catch (e) {
      isPlayingSegment = false;
      return false;
    }

    function finalizeForward() {
      try {
        video.pause();
        video.currentTime = end;
      } catch (e) {}

      isPlayingSegment = false;
      if (currentSegment === index)
        currentSegment = Math.min(segmentCount - 1, currentSegment + 1);

      updateSectionClass();
    }

    if (typeof video.requestVideoFrameCallback === "function") {
      video.play().catch(() => {});
      function rvfc(now, metadata) {
        const t = metadata?.mediaTime ?? video.currentTime;
        console.log(`Video currentTime: ${t}, end - PRECISION_EPSILON = ${end - CONFIG.PRECISION_EPSILON}`);

        if (t >= end - CONFIG.PRECISION_EPSILON) {
          finalizeForward();
          return;
        }
        _rvfcId = video.requestVideoFrameCallback(rvfc);
      }
      _rvfcId = video.requestVideoFrameCallback(rvfc);
      return true;
    }

    return true;
  }

  function playSegmentBackward(index) {
    if (!video || isPlayingSegment || index < 0 || index >= segmentCount)
      return false;

    isPlayingSegment = true;
    momentaryLock();
    cancelRVFCLoop();
    cancelReversePlayback();

    const { start, end } = segmentBounds(index);

    try {
      video.pause();
      video.currentTime = end - 0.001;
    } catch (e) {
      isPlayingSegment = false;
      return false;
    }

    let lastTS = null;
    function step(ts) {
      if (!video) return;

      if (!lastTS) lastTS = ts;
      const dt = (ts - lastTS) / 1000;
      lastTS = ts;

      const next = video.currentTime - dt * CONFIG.BACKWARD_RATE;

      if (next <= start) {
        video.pause();
        video.currentTime = start;
        isPlayingSegment = false;
        currentSegment = index;
        updateSectionClass();
        return;
      }

      video.currentTime = next;
      _reverseRAF = requestAnimationFrame(step);
    }

    _reverseRAF = requestAnimationFrame(step);
    return true;
  }

  const handleWheel = debounce((e) => {
    if (!video || scrollLocked || isPlayingSegment) return;
    if (e.deltaY > 0) playSegmentForward(currentSegment);
    else {
      const prev = Math.max(0, currentSegment - 1);
      playSegmentBackward(prev);
      currentSegment = prev;
    }
  }, CONFIG.DEBOUNCE_MS);

  let touchStartY = null;
  function handleTouchStart(e) {
    if (e.touches?.[0]) touchStartY = e.touches[0].clientY;
  }

  const handleTouchEnd = debounce((e) => {
    if (!touchStartY) return;
    const endY = e.changedTouches?.[0]?.clientY ?? touchStartY;
    const dy = touchStartY - endY;
    touchStartY = null;

    if (Math.abs(dy) < CONFIG.TOUCH_SWIPE_THRESHOLD) return;
    if (scrollLocked || isPlayingSegment) return;

    if (dy > 0) playSegmentForward(currentSegment);
    else {
      const prev = Math.max(0, currentSegment - 1);
      playSegmentBackward(prev);
      currentSegment = prev;
    }
  }, CONFIG.DEBOUNCE_MS);

  const handleKeyDown = debounce((e) => {
    if (scrollLocked || isPlayingSegment) return;
    if (e.key === "ArrowDown" || e.key === "ArrowRight")
      playSegmentForward(currentSegment);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      const prev = Math.max(0, currentSegment - 1);
      playSegmentBackward(prev);
      currentSegment = prev;
    }
  }, CONFIG.DEBOUNCE_MS);

  function loadBlobSourceIfNeeded() {
    if (!video || !window.fetch || !src || src.startsWith("blob:")) return;

    fetch(src)
        .then((r) => r.blob())
        .then((blob) => {
          cleanupBlobURL();
          const blobURL = URL.createObjectURL(blob);
          currentBlobURL = blobURL;

          const t = video.currentTime;
          video.src = blobURL;

          video.addEventListener("loadedmetadata", function restore() {
            video.removeEventListener("loadedmetadata", restore);
            duration = video.duration;

            if (duration > 0) {
              segmentCount = Math.ceil(duration / CONFIG.SEGMENT_DURATION);
              video.currentTime = Math.min(duration, t + 0.01);
              video.pause();
            }
          });
        });
  }

  function attachEventListeners() {
    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("keydown", handleKeyDown, { passive: true });

    cleanupFunctions.push(() => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("keydown", handleKeyDown);
    });
  }

  function cleanup() {
    cancelRVFCLoop();
    cancelReversePlayback();
    cleanupBlobURL();
    cleanupFunctions.forEach((fn) => fn());
    cleanupFunctions = [];
    initialized = false;
  }

  function init() {
    if (initialized) return;

    video = document.querySelector(CONFIG.VIDEO_SELECTOR);
    if (!video) return;

    targetSection = document.querySelector(CONFIG.TARGET_SECTION_SELECTOR);
    if (targetSection)
      targetSection.classList.add(CONFIG.NO_SCROLL_CLASS);

    src = video.currentSrc || video.src;

    setupIOSUnlock();
    setupMetadata();
    attachEventListeners();

    setTimeout(loadBlobSourceIfNeeded, 800);

    initialized = true;

    window.addEventListener("beforeunload", cleanup);
    cleanupFunctions.push(() =>
        window.removeEventListener("beforeunload", cleanup)
    );
  }

  /* ============================================================================
     START (DOM READY → DELAY 1s)
  ============================================================================ */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", delayedStart);
  } else {
    delayedStart();
  }
})();
