jQuery(document).ready(function ($) {
  // const videoControl = initScrollVideo({ selector: "#scrollVideo", segmentDuration: 2, blobLoad: false });
  // var videoCtrl = window.setupSegmentedVideoController({
  //     videoSelector: "#scrollVideo",     // selector của bạn
  //     segmentDuration: 3.0,
  //     initListeners: true,
  //     autoAdvance: false,
  //     backwardRate: 1.0
  // });
});

// function initScrollVideo(options = {}) {
//     const cfg = {
//         selector: options.selector || "#scrollVideo",
//         segmentDuration: typeof options.segmentDuration === "number" ? options.segmentDuration : 2.0,
//         scrollLockMs: typeof options.scrollLockMs === "number" ? options.scrollLockMs : 200,
//         swipeThreshold: typeof options.swipeThreshold === "number" ? options.swipeThreshold : 30,
//         autoAdvance: !!options.autoAdvance,
//         blobLoad: !!options.blobLoad,
//         backwardRate: typeof options.backwardRate === "number" ? options.backwardRate : 1.0,
//         precisionEpsilon: typeof options.precisionEpsilon === "number" ? options.precisionEpsilon : 0.0005,
//         fallbackEpsilon: typeof options.fallbackEpsilon === "number" ? options.fallbackEpsilon : 0.02
//     };
//
//     // Resolve element
//     const video =
//         typeof cfg.selector === "string"
//             ? document.querySelector(cfg.selector)
//             : cfg.selector instanceof Element
//                 ? cfg.selector
//                 : null;
//
//     if (!video) {
//         console.warn("initScrollVideo: video element not found for selector:", cfg.selector);
//         return null;
//     }
//
//     // Ensure playback-friendly attributes
//     try {
//         video.setAttribute("playsinline", "");
//         video.setAttribute("webkit-playsinline", "");
//         video.setAttribute("muted", "muted");
//         video.setAttribute("preload", "auto");
//     } catch (e) {}
//
//     // Internal state
//     let src = video.currentSrc || video.src || "";
//     let duration = 0;
//     let segmentCount = 0;
//     let currentSegment = 0;
//     let isPlayingSegment = false;
//     let scrollLocked = false;
//
//     // RVFC / reverse rAF handles
//     let _rvfcId = null;
//     let _reverseRAF = null;
//     let _reverseCancelled = false;
//     let _blobUrl = null;
//
//     // Helpers
//     const once = (el, event, fn, opts) => {
//         const onceFn = function () {
//             el.removeEventListener(event, onceFn, opts);
//             fn.apply(this, arguments);
//         };
//         el.addEventListener(event, onceFn, opts);
//         return onceFn;
//     };
//     const momentaryLock = (ms = cfg.scrollLockMs) => {
//         scrollLocked = true;
//         setTimeout(() => (scrollLocked = false), ms);
//     };
//     const segmentBounds = i => {
//         const start = Math.min(duration, i * cfg.segmentDuration);
//         const end = Math.min(duration, (i + 1) * cfg.segmentDuration);
//         return { start, end };
//     };
//     const cancelRVFCLoop = () => {
//         try {
//             if (_rvfcId && video.cancelVideoFrameCallback) {
//                 video.cancelVideoFrameCallback(_rvfcId);
//             }
//         } catch (e) {}
//         _rvfcId = null;
//     };
//     const cancelReversePlayback = () => {
//         _reverseCancelled = true;
//         if (_reverseRAF) cancelAnimationFrame(_reverseRAF);
//         _reverseRAF = null;
//         _reverseCancelled = false;
//     };
//
//     // iOS unlock on first touch
//     once(document.documentElement, "touchstart", () => {
//         video.play().then(() => video.pause()).catch(() => {});
//     });
//
//     // When metadata loaded, compute segments
//     once(video, "loadedmetadata", () => {
//         duration = video.duration || 0;
//         segmentCount = Math.max(1, Math.ceil(duration / cfg.segmentDuration));
//         currentSegment = 0;
//         video.currentTime = 0;
//         video.pause();
//     });
//
//     // Core: play forward (with rvfc preferred)
//     function playSegmentForward(index) {
//         if (isPlayingSegment || index < 0 || index >= segmentCount) return false;
//         isPlayingSegment = true;
//         momentaryLock();
//         cancelReversePlayback();
//         cancelRVFCLoop();
//
//         const { start, end } = segmentBounds(index);
//         video.currentTime = Math.max(0, Math.min(start, duration - 0.001));
//
//         function finalizeForward() {
//             try { video.pause(); } catch (e) {}
//             video.currentTime = Math.min(end, duration);
//             isPlayingSegment = false;
//             if (currentSegment === index) currentSegment = Math.min(segmentCount - 1, currentSegment + 1);
//             cancelRVFCLoop();
//             if (cfg.autoAdvance && currentSegment < segmentCount && !isPlayingSegment) {
//                 setTimeout(() => playSegmentForward(currentSegment), 50);
//             }
//         }
//
//         if (typeof video.requestVideoFrameCallback === "function") {
//             video.play().catch(() => {});
//             function rvfc(now, metadata) {
//                 const t = metadata?.mediaTime ?? video.currentTime;
//                 if (t >= end - cfg.precisionEpsilon || video.ended) {
//                     finalizeForward();
//                     return;
//                 }
//                 _rvfcId = video.requestVideoFrameCallback(rvfc);
//             }
//             _rvfcId = video.requestVideoFrameCallback(rvfc);
//             const onEnded = () => { video.removeEventListener("ended", onEnded); finalizeForward(); };
//             video.addEventListener("ended", onEnded);
//             return true;
//         }
//
//         // fallback: timeupdate + rAF safe clamp
//         function onTimeUpdate() {
//             if (video.currentTime >= end - cfg.fallbackEpsilon || video.ended) {
//                 video.removeEventListener("timeupdate", onTimeUpdate);
//                 try { video.pause(); } catch (e) {}
//                 video.currentTime = Math.min(end, duration);
//                 requestAnimationFrame(() =>
//                     requestAnimationFrame(() => {
//                         isPlayingSegment = false;
//                         if (currentSegment === index) currentSegment = Math.min(segmentCount - 1, currentSegment + 1);
//                         if (cfg.autoAdvance && currentSegment < segmentCount && !isPlayingSegment) {
//                             setTimeout(() => playSegmentForward(currentSegment), 50);
//                         }
//                     })
//                 );
//             }
//         }
//
//         video.addEventListener("timeupdate", onTimeUpdate);
//         video.play().catch(() => {
//             video.removeEventListener("timeupdate", onTimeUpdate);
//             // manual rAF forward fallback
//             const total = Math.max(0.001, end - start);
//             const t0 = performance.now();
//             function step(now) {
//                 const p = Math.min(1, (now - t0) / (total * 1000));
//                 video.currentTime = start + p * (end - start);
//                 if (p < 1) requestAnimationFrame(step);
//                 else {
//                     requestAnimationFrame(() => {
//                         try { video.pause(); } catch (e) {}
//                         video.currentTime = Math.min(end, duration);
//                         isPlayingSegment = false;
//                     });
//                 }
//             }
//             requestAnimationFrame(step);
//         });
//
//         return true;
//     }
//
//     // Core: play backward (manual rAF decrement)
//     function playSegmentBackward(index) {
//         if (isPlayingSegment || index < 0 || index >= segmentCount) return false;
//         isPlayingSegment = true;
//         momentaryLock();
//         cancelRVFCLoop();
//         cancelReversePlayback();
//
//         const { start, end } = segmentBounds(index);
//         try { video.pause(); } catch (e) {}
//         video.currentTime = Math.max(start, end - 0.001);
//
//         let lastTS = null;
//         _reverseCancelled = false;
//
//         function step(ts) {
//             if (_reverseCancelled) {
//                 isPlayingSegment = false;
//                 _reverseRAF = null;
//                 return;
//             }
//             if (!lastTS) lastTS = ts;
//             const dt = (ts - lastTS) / 1000;
//             lastTS = ts;
//             const next = video.currentTime - dt * cfg.backwardRate;
//             if (next <= start + cfg.precisionEpsilon) {
//                 try { video.pause(); } catch (e) {}
//                 video.currentTime = start;
//                 requestAnimationFrame(() => {
//                     isPlayingSegment = false;
//                     currentSegment = Math.max(0, index);
//                 });
//                 _reverseRAF = null;
//                 return;
//             }
//             video.currentTime = next;
//             _reverseRAF = requestAnimationFrame(step);
//         }
//
//         _reverseRAF = requestAnimationFrame(step);
//         return true;
//     }
//
//     // Input handlers
//     function handleWheel(e) {
//         if (scrollLocked || isPlayingSegment) return;
//         if (e.deltaY > 0) {
//             playSegmentForward(currentSegment);
//         } else {
//             const prev = Math.max(0, currentSegment - 1);
//             playSegmentBackward(prev);
//             currentSegment = prev;
//         }
//     }
//
//     let touchStartY = null;
//     function handleTouchStart(e) {
//         if (!e.touches?.[0]) return;
//         touchStartY = e.touches[0].clientY;
//     }
//     function handleTouchEnd(e) {
//         if (touchStartY === null) return;
//         const endY = e.changedTouches?.[0]?.clientY ?? touchStartY;
//         const dy = touchStartY - endY;
//         touchStartY = null;
//         if (Math.abs(dy) < cfg.swipeThreshold) return;
//         if (scrollLocked || isPlayingSegment) return;
//         if (dy > 0) playSegmentForward(currentSegment);
//         else {
//             const prev = Math.max(0, currentSegment - 1);
//             playSegmentBackward(prev);
//             currentSegment = prev;
//         }
//     }
//     function handleKeyDown(e) {
//         if (scrollLocked || isPlayingSegment) return;
//         if (e.key === "ArrowDown" || e.key === "ArrowRight") {
//             playSegmentForward(currentSegment);
//         } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
//             const prev = Math.max(0, currentSegment - 1);
//             playSegmentBackward(prev);
//             currentSegment = prev;
//         } else if (e.code === "Space") {
//             if (video.paused) video.play().catch(()=>{});
//             else video.pause();
//             e.preventDefault();
//         }
//     }
//
//     // Optional blob-loading (to reduce browser frame-drop on some engines)
//     async function loadBlobIfNeeded() {
//         if (!cfg.blobLoad || !window.fetch || !src || src.startsWith("blob:")) return;
//         try {
//             const res = await fetch(src);
//             const blob = await res.blob();
//             _blobUrl = URL.createObjectURL(blob);
//             const t = video.currentTime || 0;
//             video.src = _blobUrl;
//             // wait for new metadata
//             await new Promise(resolve => {
//                 const onMeta = () => { video.removeEventListener("loadedmetadata", onMeta); resolve(); };
//                 video.addEventListener("loadedmetadata", onMeta);
//             });
//             duration = video.duration || duration;
//             segmentCount = Math.max(1, Math.ceil(duration / cfg.segmentDuration));
//             video.currentTime = Math.min(duration, t + 0.01);
//             video.pause();
//         } catch (err) {
//             console.warn("initScrollVideo: blob load failed", err);
//         }
//     }
//
//     // Attach listeners
//     window.addEventListener("wheel", handleWheel, { passive: true });
//     window.addEventListener("touchstart", handleTouchStart, { passive: true });
//     window.addEventListener("touchend", handleTouchEnd, { passive: true });
//     window.addEventListener("keydown", handleKeyDown, { passive: true });
//
//     // Optionally start blob load after a short delay
//     if (cfg.blobLoad) setTimeout(() => loadBlobIfNeeded(), 400);
//
//     // Public API
//     const api = {
//         playForward: i => playSegmentForward(typeof i === "number" ? i : currentSegment),
//         playBackward: i => playSegmentBackward(typeof i === "number" ? i : Math.max(0, currentSegment - 1)),
//         setIndex: i => { currentSegment = Math.max(0, Math.min(Math.floor(i), Math.max(0, segmentCount - 1))); },
//         next: () => { playSegmentForward(currentSegment); },
//         prev: () => { const prev = Math.max(0, currentSegment - 1); playSegmentBackward(prev); currentSegment = prev; },
//         info: () => ({ currentSegment, segmentCount, duration, isPlayingSegment }),
//         destroy: () => {
//             // remove listeners
//             window.removeEventListener("wheel", handleWheel, { passive: true });
//             window.removeEventListener("touchstart", handleTouchStart, { passive: true });
//             window.removeEventListener("touchend", handleTouchEnd, { passive: true });
//             window.removeEventListener("keydown", handleKeyDown, { passive: true });
//             cancelRVFCLoop();
//             cancelReversePlayback();
//             // revoke blob url if we created one
//             if (_blobUrl) {
//                 try { URL.revokeObjectURL(_blobUrl); } catch (e) {}
//                 _blobUrl = null;
//             }
//         }
//     };
//
//     return api;
// }

function setupSegmentedVideoController(opts) {
  opts = opts || {};

  // defaults (giữ logic & tên tương đương với code gốc)
  var cfg = {
    videoSelector: opts.videoSelector || ".video-background",
    segmentDuration:
      typeof opts.segmentDuration === "number" ? opts.segmentDuration : 3.0,
    scrollLockMs:
      typeof opts.scrollLockMs === "number" ? opts.scrollLockMs : 200,
    touchSwipeThreshold:
      typeof opts.touchSwipeThreshold === "number"
        ? opts.touchSwipeThreshold
        : 30,
    autoAdvance: !!opts.autoAdvance,
    backwardRate:
      typeof opts.backwardRate === "number" ? opts.backwardRate : 1.0,
    precisionEpsilon:
      typeof opts.precisionEpsilon === "number"
        ? opts.precisionEpsilon
        : 0.0005,
    fallbackEpsilon:
      typeof opts.fallbackEpsilon === "number" ? opts.fallbackEpsilon : 0.02,
    initListeners:
      typeof opts.initListeners === "boolean" ? opts.initListeners : true,
    loadBlobIfNeeded:
      typeof opts.loadBlobIfNeeded === "boolean" ? opts.loadBlobIfNeeded : true,
    iosTouchUnlock:
      typeof opts.iosTouchUnlock === "boolean" ? opts.iosTouchUnlock : true,
  };

  var video = document.querySelector(cfg.videoSelector);
  if (!video || !(video instanceof HTMLMediaElement)) {
    console.warn(
      "setupSegmentedVideoController: video element not found or not a media element for selector:",
      cfg.videoSelector
    );
    return null;
  }

  // STATE
  var duration = 0;
  var segmentCount = 0;
  var currentSegment = 0;
  var isPlayingSegment = false;
  var scrollLocked = false;

  // rvfc / reverse rAF tracking
  var _rvfcId = null;
  var _reverseRAF = null;
  var _reverseCancelled = false;

  var touchStartY = null;
  var src = video.currentSrc || video.src || "";

  // track listeners for destroy()
  var _listeners = [];

  // small helper to add/remove
  function addListener(el, ev, fn, opts) {
    try {
      el.addEventListener(ev, fn, opts || false);
      _listeners.push({ el: el, ev: ev, fn: fn, opts: opts || false });
    } catch (e) {}
  }
  function removeAllListeners() {
    _listeners.forEach(function (l) {
      try {
        l.el.removeEventListener(l.ev, l.fn, l.opts);
      } catch (e) {}
    });
    _listeners = [];
  }

  function once(el, ev, fn, opts) {
    var wrapper = function wrapper() {
      try {
        el.removeEventListener(ev, wrapper, opts || false);
      } catch (e) {}
      fn.apply(this, arguments);
    };
    try {
      el.addEventListener(ev, wrapper, opts || false);
    } catch (e) {}
    _listeners.push({ el: el, ev: ev, fn: wrapper, opts: opts || false });
    return wrapper;
  }

  function momentaryLock(ms) {
    ms = typeof ms === "number" ? ms : cfg.scrollLockMs;
    scrollLocked = true;
    setTimeout(function () {
      scrollLocked = false;
    }, ms);
  }

  function segmentBounds(i) {
    var start = Math.min(duration, i * cfg.segmentDuration);
    var end = Math.min(duration, (i + 1) * cfg.segmentDuration);
    return { start: start, end: end };
  }

  function cancelRVFCLoop() {
    try {
      if (_rvfcId && typeof video.cancelVideoFrameCallback === "function") {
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

  // iOS unlock (one-time)
  function iosUnlock() {
    if (!cfg.iosTouchUnlock) return;
    once(
      document.documentElement,
      "touchstart",
      function () {
        video
          .play()
          .then(function () {
            video.pause();
          })
          .catch(function () {});
      },
      { passive: true }
    );
  }

  // metadata ready
  function onLoadedMetadata() {
    duration = video.duration || 0;
    segmentCount = Math.max(1, Math.ceil(duration / cfg.segmentDuration));
    currentSegment = 0;
    try {
      video.currentTime = 0;
    } catch (e) {}
    try {
      video.pause();
    } catch (e) {}
  }

  /* PLAY FORWARD */
  function playSegmentForward(index) {
    if (isPlayingSegment || index < 0 || index >= segmentCount) return false;

    isPlayingSegment = true;
    momentaryLock();
    cancelReversePlayback();
    cancelRVFCLoop();

    var bounds = segmentBounds(index);
    var start = bounds.start;
    var end = bounds.end;

    try {
      video.currentTime = Math.max(0, Math.min(start, duration - 0.001));
    } catch (e) {}

    function finalizeForward() {
      try {
        video.pause();
      } catch (e) {}
      try {
        video.currentTime = Math.min(end, duration);
      } catch (e) {}
      isPlayingSegment = false;
      if (currentSegment === index)
        currentSegment = Math.min(segmentCount - 1, currentSegment + 1);
      cancelRVFCLoop();

      if (
        cfg.autoAdvance &&
        currentSegment < segmentCount &&
        !isPlayingSegment
      ) {
        setTimeout(function () {
          playSegmentForward(currentSegment);
        }, 50);
      }
    }

    if (typeof video.requestVideoFrameCallback === "function") {
      video.play().catch(function () {});

      function rvfc(now, metadata) {
        var t =
          metadata && typeof metadata.mediaTime !== "undefined"
            ? metadata.mediaTime
            : video.currentTime;
        if (t >= end - cfg.precisionEpsilon || video.ended) {
          finalizeForward();
          return;
        }
        _rvfcId = video.requestVideoFrameCallback(rvfc);
      }

      _rvfcId = video.requestVideoFrameCallback(rvfc);

      var onEnded = function onEnded() {
        try {
          video.removeEventListener("ended", onEnded);
        } catch (e) {}
        finalizeForward();
      };
      addListener(video, "ended", onEnded);

      return true;
    }

    // fallback: timeupdate + double rAF
    function onTimeUpdate() {
      if (video.currentTime >= end - cfg.fallbackEpsilon || video.ended) {
        try {
          video.removeEventListener("timeupdate", onTimeUpdate);
        } catch (e) {}
        try {
          video.pause();
        } catch (e) {}
        try {
          video.currentTime = Math.min(end, duration);
        } catch (e) {}

        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            isPlayingSegment = false;
            if (currentSegment === index)
              currentSegment = Math.min(segmentCount - 1, currentSegment + 1);
            if (
              cfg.autoAdvance &&
              currentSegment < segmentCount &&
              !isPlayingSegment
            ) {
              setTimeout(function () {
                playSegmentForward(currentSegment);
              }, 50);
            }
          });
        });
      }
    }

    addListener(video, "timeupdate", onTimeUpdate);
    video.play().catch(function (err) {
      try {
        video.removeEventListener("timeupdate", onTimeUpdate);
      } catch (e) {}
      manualForwardFallback();
    });

    // manual rAF fallback
    function manualForwardFallback() {
      var total = Math.max(0.001, end - start);
      var t0 = performance.now();
      function step(now) {
        var p = Math.min(1, (now - t0) / (total * 1000));
        try {
          video.currentTime = start + p * (end - start);
        } catch (e) {}
        if (p < 1) requestAnimationFrame(step);
        else {
          requestAnimationFrame(function () {
            try {
              video.pause();
            } catch (e) {}
            try {
              video.currentTime = Math.min(end, duration);
            } catch (e) {}
            isPlayingSegment = false;
            if (currentSegment === index)
              currentSegment = Math.min(segmentCount - 1, currentSegment + 1);
          });
        }
      }
      requestAnimationFrame(step);
    }

    return true;
  }

  /* PLAY BACKWARD */
  function playSegmentBackward(index) {
    if (isPlayingSegment || index < 0 || index >= segmentCount) return false;

    isPlayingSegment = true;
    momentaryLock();
    cancelRVFCLoop();
    cancelReversePlayback();

    var bounds = segmentBounds(index);
    var start = bounds.start;
    var end = bounds.end;

    try {
      video.pause();
    } catch (e) {}
    try {
      video.currentTime = Math.max(start, end - 0.001);
    } catch (e) {}

    var lastTS = null;
    _reverseCancelled = false;

    function step(ts) {
      if (_reverseCancelled) {
        isPlayingSegment = false;
        _reverseRAF = null;
        return;
      }
      if (!lastTS) lastTS = ts;
      var dt = (ts - lastTS) / 1000;
      lastTS = ts;

      var next = video.currentTime - dt * cfg.backwardRate;

      if (next <= start + cfg.precisionEpsilon) {
        try {
          video.pause();
        } catch (e) {}
        try {
          video.currentTime = start;
        } catch (e) {}

        requestAnimationFrame(function () {
          isPlayingSegment = false;
          currentSegment = Math.max(0, index);
        });

        _reverseRAF = null;
        return;
      }

      try {
        video.currentTime = next;
      } catch (e) {}
      _reverseRAF = requestAnimationFrame(step);
    }

    _reverseRAF = requestAnimationFrame(step);
    return true;
  }

  /* INPUT HANDLERS */
  function handleWheel(e) {
    if (scrollLocked || isPlayingSegment) return;
    if (e.deltaY > 0) {
      playSegmentForward(currentSegment);
    } else {
      var prev = Math.max(0, currentSegment - 1);
      playSegmentBackward(prev);
      currentSegment = prev;
    }
  }

  function handleTouchStart(e) {
    if (!e.touches || !e.touches[0]) return;
    touchStartY = e.touches[0].clientY;
  }

  function handleTouchEnd(e) {
    if (touchStartY === null) return;
    var endY =
      e.changedTouches &&
      e.changedTouches[0] &&
      typeof e.changedTouches[0].clientY !== "undefined"
        ? e.changedTouches[0].clientY
        : touchStartY;
    var dy = touchStartY - endY;
    touchStartY = null;

    if (Math.abs(dy) < cfg.touchSwipeThreshold) return;
    if (scrollLocked || isPlayingSegment) return;

    if (dy > 0) {
      playSegmentForward(currentSegment);
    } else {
      var prev = Math.max(0, currentSegment - 1);
      playSegmentBackward(prev);
      currentSegment = prev;
    }
  }

  function handleKeyDown(e) {
    if (scrollLocked || isPlayingSegment) return;

    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      playSegmentForward(currentSegment);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      var prev = Math.max(0, currentSegment - 1);
      playSegmentBackward(prev);
      currentSegment = prev;
    } else if (e.code === "Space") {
      if (video.paused) video.play().catch(function () {});
      else video.pause();
      e.preventDefault && e.preventDefault();
    }
  }

  /* OPTIONAL BLOB LOADING */
  function loadBlobSourceIfNeeded() {
    if (!cfg.loadBlobIfNeeded) return;
    if (!window.fetch || !src || src.indexOf("blob:") === 0) return;

    fetch(src)
      .then(function (r) {
        return r.blob();
      })
      .then(function (blob) {
        var blobURL = URL.createObjectURL(blob);
        var t = video.currentTime;

        video.src = blobURL;
        function restore() {
          try {
            video.removeEventListener("loadedmetadata", restore);
          } catch (e) {}
          duration = video.duration || duration;
          segmentCount = Math.ceil(duration / cfg.segmentDuration);
          try {
            video.currentTime = Math.min(duration, t + 0.01);
          } catch (e) {}
          try {
            video.pause();
          } catch (e) {}
        }
        addListener(video, "loadedmetadata", restore);
      })
      .catch(function (err) {
        console.warn("Blob load failed:", err);
      });
  }

  /* PUBLIC API */
  function init() {
    addListener(video, "loadedmetadata", onLoadedMetadata);
    iosUnlock();

    if (video.readyState >= 1) {
      onLoadedMetadata();
    }

    if (cfg.initListeners) {
      addListener(window, "wheel", handleWheel, { passive: true });
      addListener(window, "touchstart", handleTouchStart, { passive: true });
      addListener(window, "touchend", handleTouchEnd, { passive: true });
      addListener(window, "keydown", handleKeyDown, { passive: true });
    }

    setTimeout(loadBlobSourceIfNeeded, 800);
  }

  function playForward(index) {
    return playSegmentForward(
      typeof index === "number" ? index : currentSegment
    );
  }
  function playBackward(index) {
    return playSegmentBackward(
      typeof index === "number" ? index : Math.max(0, currentSegment - 1)
    );
  }
  function next() {
    return playForward(currentSegment);
  }
  function prev() {
    var prevIdx = Math.max(0, currentSegment - 1);
    return playBackward(prevIdx);
  }

  function goTo(index) {
    if (typeof index !== "number" || index < 0 || index >= segmentCount)
      return false;
    currentSegment = index;
    var b = segmentBounds(index);
    try {
      video.pause();
    } catch (e) {}
    try {
      video.currentTime = b.start;
    } catch (e) {}
    return true;
  }

  function setSegmentDuration(s) {
    var v = Number(s);
    if (!isNaN(v) && v > 0) {
      cfg.segmentDuration = v;
      segmentCount = Math.max(1, Math.ceil(duration / cfg.segmentDuration));
    }
  }

  function info() {
    return {
      currentSegment: currentSegment,
      segmentCount: segmentCount,
      duration: duration,
      isPlayingSegment: isPlayingSegment,
      config: JSON.parse(JSON.stringify(cfg)),
    };
  }

  function destroy() {
    cancelRVFCLoop();
    cancelReversePlayback();
    removeAllListeners();
  }

  var api = {
    init: init,
    playForward: playForward,
    playBackward: playBackward,
    next: next,
    prev: prev,
    goTo: goTo,
    setSegmentDuration: setSegmentDuration,
    info: info,
    destroy: destroy,
    _cancelRVFCLoop: cancelRVFCLoop,
    _cancelReversePlayback: cancelReversePlayback,
  };

  // auto-init unless explicitly disabled
  if (cfg.initListeners) init();

  return api;
}

// expose globally so bạn có thể gọi trong theme JS
window.setupSegmentedVideoController = setupSegmentedVideoController;
