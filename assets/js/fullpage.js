// jQuery(function () {
//   // =====================================================
//   // --- Config / state
//   // =====================================================
//   const FP_DEBUG = false; // set true để xem log debug
//   // Set to 'top' to align top of last section to top of viewport
//   // Set to 'bottom' to align bottom of last fp-section-small with bottom of viewport
//   const LAST_AUTO_ALIGN = 'bottom'; // 'top' | 'bottom'
//   function isFullpageEnabledByCSS() {
//     const v = getComputedStyle(document.body)
//         .getPropertyValue("--fp-enabled")
//         .trim();
//     return v === "1";
//   }
//   let _fpCssState = isFullpageEnabledByCSS();
//   const $wrapper = jQuery("#fp-wrapper");
//   if ($wrapper.length === 0) {
//     jQuery("body").removeClass("fullpage-active");
//     return;
//   }
//
//   let $sections = $wrapper.find(".fp-section");
//   let currentIndex = 0;
//   let lastIndex = $sections.length - 1;
//
//   let lockedNativeScroll = true;
//   let isAnimating = false;
//   let allowNativeBelow = false;
//
//   const TRANS_DUR = 2000;
//   const TRANS_EASE = "cubic-bezier(.16,1,.3,1)";
//   const TRANS_PROP = "transform";
//
//   // Minimum time a section must remain visible after a transition completes (ms)
//   const MIN_DISPLAY_MS = 0; // 1.3 seconds
//
//   // debounce / lock to ensure a single move per animation window
//   const MOVE_DEBOUNCE = 80; // used for preventing reentry before animation kick-off
//   let lastMoveAt = 0; // timestamp when last transition completes (we'll enforce MIN_DISPLAY_MS after completion)
//
//   const BG_FADE_DURATION = 1800;
//   const BG_FADE_DELAY = 0;
//
//   const SCROLL_CLASS_DURATION = 220;
//   let scrollClassTimer = null;
//
//   let _transitionRunId = 0;
//   let _activeFallbackTimer = null;
//
//   // NEW: lock any further input (wheel/touch/keys) while a move is in-flight + MIN_DISPLAY_MS
//   let inputLocked = false;
//
//   // -----------------------------------------------------
//   // Global block/unblock helper (reuses main.js blockScroll/unblockScroll if present)
//   // -----------------------------------------------------
//   let _globalBlockCount = 0;
//   function _callBlockScroll() {
//     try {
//       if (typeof blockScroll === 'function') {
//         blockScroll();
//         return;
//       }
//     } catch (e) { /* ignore */ }
//
//     // fallback local block if blockScroll not available
//     jQuery(document).on("wheel._fpblock mousewheel._fpblock touchmove._fpblock", function(e) {
//       e.preventDefault();
//       e.stopPropagation();
//     });
//     try {
//       if (typeof scrollKeys !== 'undefined') {
//         jQuery(document).on("keydown._fpblock", function(e) {
//           if (scrollKeys[e.keyCode]) { e.preventDefault(); return false; }
//         });
//       } else {
//         jQuery(document).on("keydown._fpblock", function(e) {
//           const keys = {32:1,33:1,34:1,35:1,36:1,37:1,38:1,39:1,40:1};
//           if (keys[e.keyCode]) { e.preventDefault(); return false; }
//         });
//       }
//     } catch (err) {
//       // ignore
//     }
//     jQuery("body").css("overflow", "hidden");
//   }
//   function _callUnblockScroll() {
//     try {
//       if (typeof unblockScroll === 'function') {
//         unblockScroll();
//         return;
//       }
//     } catch (e) { /* ignore */ }
//
//     jQuery(document).off("._fpblock");
//     jQuery("body").css("overflow", "");
//   }
//
//   function blockGlobalScrollForSection($section) {
//     _globalBlockCount++;
//     if (_globalBlockCount === 1) {
//       _callBlockScroll();
//       if (FP_DEBUG) console.log("[blockGlobalScrollForSection] applied global block");
//     } else {
//       if (FP_DEBUG) console.log("[blockGlobalScrollForSection] incremented block count", _globalBlockCount);
//     }
//   }
//
//   function unblockGlobalScrollForSection() {
//     _globalBlockCount = Math.max(0, _globalBlockCount - 1);
//     if (_globalBlockCount === 0) {
//       _callUnblockScroll();
//       if (FP_DEBUG) console.log("[unblockGlobalScrollForSection] global block released");
//     } else {
//       if (FP_DEBUG) console.log("[unblockGlobalScrollForSection] remaining block count", _globalBlockCount);
//     }
//   }
//
//   // Wheel/trackpad gesture coalescing (uses these variables)
//   let wheelInProgress = false;
//   let processedWheelGesture = false;
//   let wheelIdleTimer = null;
//   const WHEEL_IDLE_MS = 140;
//
//   $wrapper.css({
//     "will-change": "transform",
//     "backface-visibility": "hidden",
//     transform: "translateZ(0)",
//   });
//
//   // =====================================================
//   // --- Helpers
//   // =====================================================
//   function refreshSections() {
//     $sections = $wrapper.find(".fp-section");
//     lastIndex = Math.max(0, $sections.length - 1);
//   }
//
//   // Return the top offset of the section relative to the wrapper
//   function getSectionOffsetTop(idxOrEl) {
//     refreshSections();
//     let el;
//     if (typeof idxOrEl === "number") {
//       const $el = $sections.eq(idxOrEl);
//       if (!$el || $el.length === 0) return 0;
//       el = $el.get(0);
//     } else {
//       const $el = jQuery(idxOrEl);
//       if (!$el || $el.length === 0) return 0;
//       el = $el.get(0);
//     }
//
//     const wrapperDom = $wrapper.get(0);
//     // Preferred: offsetTop if wrapper is offsetParent
//     if (el.offsetParent === wrapperDom) {
//       return el.offsetTop;
//     } else {
//       // Fallback: compute from bounding rects (works even if transforms / different offsetParent)
//       const elRect = el.getBoundingClientRect();
//       const wrapRect = wrapperDom.getBoundingClientRect();
//       // wrapperDom.scrollTop included to be safe if wrapper is scrollable
//       return Math.round(elRect.top - wrapRect.top + wrapperDom.scrollTop);
//     }
//   }
//
//   // Return pixel height of a section element (useful for bottom alignment)
//   function getSectionPixelHeight(idxOrEl) {
//     let $el;
//     if (typeof idxOrEl === "number") $el = $sections.eq(idxOrEl);
//     else $el = jQuery(idxOrEl);
//
//     if (!$el || $el.length === 0) return 0;
//     const dom = $el.get(0);
//
//     // Prefer scrollHeight (actual content height)
//     let h = dom.scrollHeight || 0;
//     if (!h || h <= 0) {
//       const rect = dom.getBoundingClientRect();
//       h = rect && rect.height ? rect.height : 0;
//     }
//     if (!h || h <= 0) {
//       const cs = window.getComputedStyle(dom);
//       h = cs ? parseFloat(cs.height) || 0 : 0;
//     }
//     return Math.max(0, Math.round(h));
//   }
//
//   // Compute the target translateY (positive down; we use negative)
//   // We return the absolute positive offset (distance from wrapper top to section top),
//   // caller will negate it (yPx = -offset).
//   function computeTargetOffsetForIndex(index) {
//     refreshSections();
//     if (index < 0) index = 0;
//     if (index >= $sections.length) index = $sections.length - 1;
//
//     const offsetTop = getSectionOffsetTop(index);
//
//     // If target is lastIndex and is fp-section-small and config demands bottom alignment,
//     // compute offset such that bottom of section aligns with bottom of viewport.
//     if (
//         index === lastIndex &&
//         $sections.eq(index).hasClass("fp-section-small") &&
//         LAST_AUTO_ALIGN === "bottom"
//     ) {
//       const sectionH = getSectionPixelHeight(index);
//       const viewportH = window.innerHeight || document.documentElement.clientHeight;
//       const desiredTopInViewport = Math.max(0, viewportH - sectionH);
//       const adjustedOffset = Math.max(0, offsetTop - desiredTopInViewport);
//       if (FP_DEBUG) {
//         console.log(
//             "[computeTargetOffsetForIndex] lastIndex bottom-align:",
//             "index", index,
//             "offsetTop", offsetTop,
//             "sectionH", sectionH,
//             "viewportH", viewportH,
//             "desiredTopInViewport", desiredTopInViewport,
//             "adjustedOffset", adjustedOffset
//         );
//       }
//       return adjustedOffset;
//     }
//
//     if (FP_DEBUG) {
//       console.log("[computeTargetOffsetForIndex] top-align:", "index", index, "offsetTop", offsetTop);
//     }
//     return offsetTop;
//   }
//
//   // =====================================================
//   // --- BG fill
//   // =====================================================
//   function initBgFillOpacity() {
//     refreshSections();
//     $sections.each(function (index) {
//       const $section = jQuery(this);
//       const $bg = $section.find(".bg_fill_section");
//       if ($bg.length > 0 && $section.hasClass("section_fade")) {
//         $bg.css({
//           opacity: index === currentIndex ? "1" : "0.5",
//           transition: `opacity ${BG_FADE_DURATION}ms ease-out`,
//         });
//       }
//     });
//   }
//
//   function animateBgFill(index) {
//     refreshSections();
//     $sections.filter(".section_fade").each(function () {
//       const $bg = jQuery(this).find(".bg_fill_section");
//       if ($bg.length > 0) $bg.css("opacity", "0.5");
//     });
//     const $currentSection = $sections.eq(index);
//     if ($currentSection && $currentSection.hasClass("section_fade")) {
//       const $activeBg = $currentSection.find(".bg_fill_section");
//       if ($activeBg.length > 0) {
//         requestAnimationFrame(() => {
//           setTimeout(() => {
//             $activeBg.css("opacity", "1");
//           }, BG_FADE_DELAY);
//         });
//       }
//     }
//   }
//
//   // =====================================================
//   // --- Class helpers
//   // =====================================================
//   function clearWillClassesImmediate() {
//     $sections.removeClass(
//         "will-go-up will-go-down will-enter-from-top will-enter-from-bottom"
//     );
//   }
//   function clearWillClassesDelayed(delay = 0) {
//     if (delay <= 0) {
//       clearWillClassesImmediate();
//       return;
//     }
//     setTimeout(clearWillClassesImmediate, delay);
//   }
//   function setWillClasses(dir, targetIndex) {
//     clearWillClassesImmediate();
//     const $curr = $sections.eq(currentIndex);
//     const $target = $sections.eq(targetIndex);
//     if (dir === "down") {
//       $curr.addClass("will-go-up");
//       $target.addClass("will-enter-from-bottom");
//     } else if (dir === "up") {
//       $curr.addClass("will-go-down");
//       $target.addClass("will-enter-from-top");
//     }
//   }
//   function clearScrollClassesImmediate() {
//     if (scrollClassTimer) {
//       clearTimeout(scrollClassTimer);
//       scrollClassTimer = null;
//     }
//     $sections.removeClass("scrolling-up scrolling-down");
//   }
//   function clearScrollClassesDelayed(delay = SCROLL_CLASS_DURATION) {
//     if (scrollClassTimer) clearTimeout(scrollClassTimer);
//     scrollClassTimer = setTimeout(() => {
//       $sections.removeClass("scrolling-up scrolling-down");
//       scrollClassTimer = null;
//     }, delay);
//   }
//   function addTempScrollClass(dir) {
//     if (!lockedNativeScroll) return;
//     if (scrollClassTimer) {
//       clearTimeout(scrollClassTimer);
//       scrollClassTimer = null;
//     }
//     const cls = dir === "up" ? "scrolling-up" : "scrolling-down";
//     const $curr = $sections.eq(currentIndex);
//     $curr.addClass(cls);
//     scrollClassTimer = setTimeout(() => {
//       $curr.removeClass(cls);
//       scrollClassTimer = null;
//     }, SCROLL_CLASS_DURATION);
//   }
//
//   // =====================================================
//   // --- setActive
//   // =====================================================
//   function setActive(index) {
//     refreshSections();
//     if (index < 0) index = 0;
//     if (index > lastIndex) index = lastIndex;
//     $sections.removeClass("active");
//     const $target = $sections.eq(index);
//     if ($target.length === 0) {
//       console.warn("[setActive] target section không tìm thấy cho index", index);
//     } else {
//       $target.addClass("active");
//     }
//     currentIndex = index;
//     clearWillClassesImmediate();
//     clearScrollClassesDelayed(0);
//   }
//
//   // =====================================================
//   // --- translateTo
//   // =====================================================
//   function translateTo(index, animate = true) {
//     refreshSections();
//
//     _transitionRunId++;
//     const runId = _transitionRunId;
//     $wrapper.off("transitionend.fpTranslate");
//     if (_activeFallbackTimer) {
//       clearTimeout(_activeFallbackTimer);
//       _activeFallbackTimer = null;
//     }
//
//     const targetOffset = computeTargetOffsetForIndex(index);
//     const yPx = -targetOffset;
//     const newTransform = `translate3d(0, ${yPx}px, 0)`;
//
//     if (FP_DEBUG) {
//       console.log("[translateTo] requested index", index, "targetOffset", targetOffset, "yPx", yPx, "animate", animate);
//     }
//
//     // Helper to finalize move: set active, timestamps, unlock input after MIN_DISPLAY_MS
//     function finalizeMoveAfterCompletion(finalIndex) {
//       // mark completion time so next move must wait MIN_DISPLAY_MS
//       lastMoveAt = Date.now();
//       // ensure active is set (in some branches it may already be set)
//       setActive(finalIndex);
//       // schedule unlocking of inputs only after MIN_DISPLAY_MS so each section shows long enough
//       setTimeout(() => {
//         inputLocked = false;
//         if (FP_DEBUG) console.log("[finalizeMoveAfterCompletion] inputUnlocked for index", finalIndex);
//         // Note: global block is released by activeObserver when the new section becomes 'active'
//       }, MIN_DISPLAY_MS);
//     }
//
//     if (!animate) {
//       // instant reposition: still treat as a "move" for locking/timing semantics
//       $wrapper.css("transition", "none");
//       requestAnimationFrame(() => {
//         isAnimating = true;
//         $wrapper.css("transform", newTransform);
//         requestAnimationFrame(() => {
//           // restore transition (so future transitions animate)
//           $wrapper.css("transition", `transform ${TRANS_DUR}ms ${TRANS_EASE}`);
//         });
//         setTimeout(() => {
//           // only finalize if this run is still current
//           if (runId !== _transitionRunId) return;
//           isAnimating = false;
//           finalizeMoveAfterCompletion(index);
//         }, 40);
//       });
//       return;
//     }
//
//     // mark animating and begin transition
//     isAnimating = true;
//     $wrapper.css("transition", `transform ${TRANS_DUR}ms ${TRANS_EASE}`);
//     requestAnimationFrame(() => {
//       $wrapper.css("transform", newTransform);
//     });
//
//     $wrapper.on("transitionend.fpTranslate", function handler(ev) {
//       if (ev && ev.propertyName && ev.propertyName !== TRANS_PROP) return;
//       if (runId !== _transitionRunId) {
//         $wrapper.off("transitionend.fpTranslate", handler);
//         return;
//       }
//       $wrapper.off("transitionend.fpTranslate", handler);
//       if (_activeFallbackTimer) {
//         clearTimeout(_activeFallbackTimer);
//         _activeFallbackTimer = null;
//       }
//       isAnimating = false;
//       finalizeMoveAfterCompletion(index);
//     });
//
//     _activeFallbackTimer = setTimeout(() => {
//       if (runId !== _transitionRunId) return;
//       const style = window.getComputedStyle($wrapper.get(0));
//       const matrix = style.transform || style.webkitTransform || style.mozTransform;
//       let derivedIndex = index;
//       if (matrix && matrix !== "none") {
//         const vals = matrix.match(/matrix.*\((.+)\)/);
//         if (vals && vals[1]) {
//           const parts = vals[1].split(",").map((s) => s.trim());
//           let ty = 0;
//           if (parts.length === 6) ty = parseFloat(parts[5]);
//           else if (parts.length === 16) ty = parseFloat(parts[13]);
//           if (!Number.isNaN(ty)) {
//             const absY = Math.abs(ty);
//             derivedIndex = 0;
//             for (let i = 0; i < $sections.length; i++) {
//               const secTop = getSectionOffsetTop(i);
//               const nextTop = i + 1 < $sections.length ? getSectionOffsetTop(i + 1) : secTop + 999999;
//               if (absY >= secTop && absY < nextTop) {
//                 derivedIndex = i;
//                 break;
//               }
//               if (i === $sections.length - 1) derivedIndex = $sections.length - 1;
//             }
//           }
//         }
//       }
//       console.warn(
//           "[translateTo] fallback triggered. Derived:",
//           derivedIndex,
//           "requested:",
//           index
//       );
//       isAnimating = false;
//       _activeFallbackTimer = null;
//       finalizeMoveAfterCompletion(derivedIndex);
//     }, TRANS_DUR + 300);
//   }
//
//   // =====================================================
//   // --- Move controls
//   // =====================================================
//   function canMoveDownFromCurrent() {
//     const $curr = $sections.eq(currentIndex);
//     if ($curr.hasClass("section_special") && $curr.hasClass("no_scroll_down"))
//       return false;
//     return true;
//   }
//   function canMoveUp() {
//     const $curr = $sections.eq(currentIndex);
//     if ($curr.hasClass("section_special") && $curr.hasClass("no_scroll_up"))
//       return false;
//     return true;
//   }
//
//   function moveTo(index, triggerDir) {
//     refreshSections();
//     // NEW: block if input is locked or currently animating
//     if (inputLocked) {
//       if (FP_DEBUG) console.log("[moveTo] blocked: inputLocked");
//       return;
//     }
//     if (isAnimating) {
//       if (FP_DEBUG) console.log("[moveTo] blocked: isAnimating");
//       return;
//     }
//     // prevent starting a move if a previous transition hasn't completed AND MIN_DISPLAY_MS hasn't elapsed
//     if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) {
//       if (FP_DEBUG) console.log("[moveTo] blocked: MIN_DISPLAY_MS not elapsed");
//       return;
//     }
//     // also prevent reentry very early (before transition kick-off)
//     if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) {
//       if (FP_DEBUG) console.log("[moveTo] blocked: MOVE_DEBOUNCE active");
//       return;
//     }
//
//     if (index < 0) return;
//     if (index > lastIndex) {
//       if (currentIndex === lastIndex && allowNativeBelow) releaseToNative();
//       return;
//     }
//
//     // Accept this move: lock any further input immediately.
//     inputLocked = true;
//     if (FP_DEBUG) console.log("[moveTo] inputLocked set true for move to", index);
//
//     // --- BLOCK GLOBAL SCROLL for upcoming section
//     const $target = $sections.eq(index);
//     blockGlobalScrollForSection($target);
//
//     if (index > currentIndex) {
//       if (!canMoveDownFromCurrent()) {
//         inputLocked = false; // restore if we early-exit
//         // also undo the block we just applied
//         unblockGlobalScrollForSection();
//         return;
//       }
//       const dir = triggerDir || "down";
//       setWillClasses(dir, index);
//       addTempScrollClass("down");
//       animateBgFill(index);
//       translateTo(index, true);
//       return;
//     }
//     if (index < currentIndex) {
//       if (!canMoveUp()) {
//         inputLocked = false; // restore if early-exit
//         unblockGlobalScrollForSection();
//         return;
//       }
//       const dir = triggerDir || "up";
//       setWillClasses(dir, index);
//       addTempScrollClass("up");
//       animateBgFill(index);
//       translateTo(index, true);
//       const $targetSec = $sections.eq(index);
//       if ($targetSec.length > 0 && $targetSec.hasClass("section_special") && !$targetSec.hasClass("animation-complete")) {
//         $targetSec.addClass("no_scroll_up");
//       }
//       return;
//     }
//     // if index === currentIndex, just unlock (no-op)
//     inputLocked = false;
//     // if we had incremented block count, undo it
//     unblockGlobalScrollForSection();
//   }
//
//   function nextSection() { moveTo(currentIndex + 1, "down"); }
//   function prevSection() { moveTo(currentIndex - 1, "up"); }
//
//   // Buttons (jQuery) - ensure no-op while animating
//   jQuery("#nextBtn").off("click.fp").on("click.fp", function () { if (!lockedNativeScroll || isAnimating || inputLocked) return; nextSection(); });
//   jQuery("#prevBtn").off("click.fp").on("click.fp", function () { if (!lockedNativeScroll || isAnimating || inputLocked) return; prevSection(); });
//
//   // -----------------------------------------------------
//   // Wheel / touch / keyboard handlers (improved)
//   // - wheel uses passive:false to allow preventDefault
//   // - wheel gestures are coalesced: multiple wheel events per gesture -> single section move
//   // - all handlers check isAnimating and MIN_DISPLAY_MS
//   // -----------------------------------------------------
//   function resetWheelGesture() {
//     wheelInProgress = false;
//     processedWheelGesture = false;
//     if (wheelIdleTimer) {
//       clearTimeout(wheelIdleTimer);
//       wheelIdleTimer = null;
//     }
//     if (FP_DEBUG) console.log("[resetWheelGesture] wheel gesture cleared");
//   }
//
//   function onWheelHandler(e) {
//     if (!isFullpageEnabledByCSS()) return;
//
//     if (!lockedNativeScroll) return;
//
//     // if input already locked or animating, prevent default and exit
//     if (inputLocked || isAnimating) {
//       if (e && e.preventDefault) e.preventDefault();
//       return;
//     }
//
//     // enforce minimum display time after last completed transition
//     if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) {
//       if (e && e.preventDefault) e.preventDefault();
//       return;
//     }
//
//     // small threshold guard
//     const delta = (e.deltaY !== undefined) ? e.deltaY : (e.originalEvent && e.originalEvent.deltaY) || 0;
//     if (Math.abs(delta) < 1) return;
//
//     // Prevent native scrolling while handling
//     if (e && e.preventDefault) e.preventDefault();
//
//     // timestamp debounce (kick-off guard)
//     if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) return;
//
//     // Mark that a wheel gesture is in progress; reset idle timer
//     wheelInProgress = true;
//     if (wheelIdleTimer) clearTimeout(wheelIdleTimer);
//     wheelIdleTimer = setTimeout(() => {
//       resetWheelGesture();
//     }, WHEEL_IDLE_MS);
//
//     // If we've already processed a move for this gesture, ignore further wheel events
//     if (processedWheelGesture) {
//       if (FP_DEBUG) console.log("[onWheelHandler] already processed this wheel gesture, ignoring");
//       return;
//     }
//
//     // Accept only single directional action per gesture
//     if (delta > 0) {
//       if (!canMoveDownFromCurrent()) return;
//       if (currentIndex === lastIndex && allowNativeBelow) { return; }
//       processedWheelGesture = true;
//       nextSection();
//     } else if (delta < 0) {
//       processedWheelGesture = true;
//       prevSection();
//     }
//   }
//   // Attach raw wheel listener
//   if (window.addEventListener) {
//     window.addEventListener("wheel", onWheelHandler, { passive: false });
//   } else {
//     // fallback for old browsers
//     jQuery(window).on("wheel", onWheelHandler);
//   }
//
//   // touch handlers
//   let touchStartY = null;
//   if (window.addEventListener) {
//     window.addEventListener("touchstart", function (e) {
//       if (!isFullpageEnabledByCSS()) return;
//       if (!lockedNativeScroll) return;
//       if (inputLocked) return;
//       if (isAnimating) return;
//       // if recent completion is too recent, ignore starting a new interaction
//       if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) return;
//       touchStartY = e.touches && e.touches[0] ? e.touches[0].clientY : null;
//     }, { passive: true });
//
//     window.addEventListener("touchend", function (e) {
//       if (!isFullpageEnabledByCSS()) return;
//       if (!lockedNativeScroll || touchStartY === null) { touchStartY = null; return; }
//       if (inputLocked) { touchStartY = null; return; }
//       if (isAnimating) { touchStartY = null; return; }
//
//       // enforce MIN_DISPLAY_MS after last completion
//       if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) { touchStartY = null; return; }
//
//       const changed = e.changedTouches && e.changedTouches[0];
//       const endY = (changed && changed.clientY) || touchStartY;
//       const diff = touchStartY - endY;
//
//       // debounce by timestamp
//       if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) { touchStartY = null; return; }
//
//       if (Math.abs(diff) > 40) {
//         if (diff > 0) nextSection(); else prevSection();
//       }
//       touchStartY = null;
//     }, { passive: true });
//   } else {
//     // jQuery fallback (older envs)
//     jQuery(window).on("touchstart", function (e) { if (!lockedNativeScroll) return; if (inputLocked) return; if (isAnimating) return; if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) return; touchStartY = e.originalEvent.touches[0].clientY; });
//     jQuery(window).on("touchend", function (e) {
//       if (!lockedNativeScroll || touchStartY === null) { touchStartY = null; return; }
//       if (inputLocked) { touchStartY = null; return; }
//       if (isAnimating) { touchStartY = null; return; }
//       const changed = e.originalEvent.changedTouches && e.originalEvent.changedTouches[0];
//       const endY = (changed && changed.clientY) || touchStartY;
//       const diff = touchStartY - endY;
//       if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) { touchStartY = null; return; }
//       if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) { touchStartY = null; return; }
//       if (Math.abs(diff) > 40) { if (diff > 0) nextSection(); else prevSection(); }
//       touchStartY = null;
//     });
//   }
//
//   // keyboard
//   if (window.addEventListener) {
//     window.addEventListener("keydown", function (e) {
//       if (!isFullpageEnabledByCSS()) return;
//       if (!lockedNativeScroll || isAnimating || inputLocked) return;
//       if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) return;
//       if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) return;
//       if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); nextSection(); }
//       if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); prevSection(); }
//     });
//   } else {
//     jQuery(window).on("keydown", function (e) { if (!lockedNativeScroll || isAnimating || inputLocked) return; if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) return; if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) return; if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); nextSection(); } if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); prevSection(); } });
//   }
//
//   function releaseToNative() {
//     jQuery("body").removeClass("fullpage-active");
//     lockedNativeScroll = false;
//     clearWillClassesImmediate();
//     clearScrollClassesImmediate();
//     // if returning to native scrolling, ensure input lock is cleared
//     inputLocked = false;
//     // clear any wheel gesture state and release any global block
//     resetWheelGesture();
//     // If global block was still held, release it
//     while (_globalBlockCount > 0) {
//       unblockGlobalScrollForSection();
//     }
//   }
//
//   jQuery(window).on("scroll", function () {
//     if (!isFullpageEnabledByCSS()) return;
//     if (!lockedNativeScroll) {
//       const st = document.scrollingElement.scrollTop || window.pageYOffset || 0;
//       if (st === 0) {
//         lockedNativeScroll = true;
//         jQuery("body").addClass("fullpage-active");
//         translateTo(lastIndex, false);
//         setActive(lastIndex);
//         // record completion time when returning to fullpage from native
//         lastMoveAt = Date.now();
//         // ensure inputs are unlocked after MIN_DISPLAY_MS
//         setTimeout(() => { inputLocked = false; resetWheelGesture(); }, MIN_DISPLAY_MS);
//       }
//     }
//   });
//
//   // section_special helpers
//   window.markSpecialComplete = function (indexOrEl) {
//     let $s = typeof indexOrEl === "number" ? $sections.eq(indexOrEl) : jQuery(indexOrEl);
//     $s.addClass("animation-complete");
//     $s.removeClass("no_scroll_down");
//     $s.addClass("no_scroll_up");
//   };
//   window.markSpecialReverseComplete = function (indexOrEl) {
//     let $s = typeof indexOrEl === "number" ? $sections.eq(indexOrEl) : jQuery(indexOrEl);
//     $s.addClass("animation-reverse-complete");
//     $s.removeClass("no_scroll_up");
//     $s.addClass("no_scroll_down");
//     $s.removeClass("animation-complete");
//   };
//   window.resetSpecial = function (indexOrEl) {
//     let $s = typeof indexOrEl === "number" ? $sections.eq(indexOrEl) : jQuery(indexOrEl);
//     $s.removeClass("animation-complete animation-reverse-complete no_scroll_up");
//     $s.addClass("no_scroll_down");
//   };
//
//   const observer = new MutationObserver(function (mutationsList) {
//     for (const m of mutationsList) {
//       if (m.type !== "attributes" || m.attributeName !== "class") continue;
//       const $t = jQuery(m.target);
//       if (!$t.hasClass("section_special")) continue;
//       if ($t.hasClass("animation-complete")) {
//         $t.removeClass("no_scroll_down");
//         $t.addClass("no_scroll_up");
//       }
//       if ($t.hasClass("animation-reverse-complete")) {
//         $t.removeClass("no_scroll_up");
//         $t.addClass("no_scroll_down");
//         $t.removeClass("animation-complete");
//       }
//     }
//   });
//
//   refreshSections();
//   $sections.filter(".section_special").each(function () {
//     observer.observe(this, { attributes: true, attributeFilter: ["class"] });
//   });
//
//   jQuery(".simulate-forward").on("click", function () {
//     const $sec = jQuery(this).closest(".section_special");
//     $sec.addClass("anim-running-forward no_scroll_up");
//     setTimeout(() => { $sec.addClass("animation-complete"); $sec.removeClass("anim-running-forward"); }, 800);
//   });
//   jQuery(".simulate-reverse").on("click", function () {
//     const $sec = jQuery(this).closest(".section_special");
//     $sec.addClass("anim-running-reverse");
//     setTimeout(() => { $sec.addClass("animation-reverse-complete"); $sec.removeClass("anim-running-reverse animation-complete"); }, 800);
//   });
//   jQuery(".simulate-reset").on("click", function () {
//     const $sec = jQuery(this).closest(".section_special");
//     resetSpecial($sec);
//   });
//
//   jQuery(window).on("resize", function () {
//     const enabled = isFullpageEnabledByCSS();
//
//     if (enabled !== _fpCssState) {
//       _fpCssState = enabled;
//
//       if (enabled) {
//         initFullpage();
//       } else {
//         lockedNativeScroll = false;
//         inputLocked = false;
//         jQuery("body").removeClass("fullpage-active");
//
//         while (_globalBlockCount > 0) {
//           unblockGlobalScrollForSection();
//         }
//
//         $wrapper.css({
//           transform: "none",
//           transition: "none"
//         });
//       }
//     }
//
//     if (enabled) {
//       translateTo(currentIndex, false);
//       animateBgFill(currentIndex);
//     }
//   });
//
//
//   // -----------------------------------------------------
//   // Observer to detect when a section becomes 'active' and release global block
//   // -----------------------------------------------------
//   const activeObserver = new MutationObserver(function (mutationsList) {
//     for (const m of mutationsList) {
//       if (m.type !== "attributes" || m.attributeName !== "class") continue;
//       const target = m.target;
//       const $t = jQuery(target);
//       if ($t.hasClass("fp-section") && $t.hasClass("active")) {
//         if (FP_DEBUG) console.log("[activeObserver] section became active:", target);
//         // release one global block token (matching earlier blockGlobalScrollForSection call)
//         unblockGlobalScrollForSection();
//       }
//     }
//   });
//   // observe all sections for class changes
//   refreshSections();
//   $sections.each(function () {
//     activeObserver.observe(this, { attributes: true, attributeFilter: ["class"] });
//   });
//
//   function initFullpage() {
//     jQuery("body").addClass("fullpage-active");
//     lockedNativeScroll = true;
//     refreshSections();
//     const hash = window.location.hash;
//     if (hash) {
//       const targetSection = jQuery(hash);
//       if (targetSection.length) {
//         const targetIndex = $sections.index(targetSection);
//         translateTo(targetIndex, false);
//         setActive(targetIndex);
//       }
//     }
//     $sections.filter(".section_special").each(function () {
//       const $s = jQuery(this);
//       if (!$s.hasClass("animation-complete")) $s.addClass("no_scroll_down");
//     });
//     initBgFillOpacity();
//     translateTo(currentIndex, false);
//     setActive(currentIndex);
//     // initial completion time to prevent immediate re-scroll
//     lastMoveAt = Date.now();
//     // ensure initial inputLocked cleared after MIN_DISPLAY_MS
//     setTimeout(() => { inputLocked = false; resetWheelGesture(); }, MIN_DISPLAY_MS);
//   }
//   if (isFullpageEnabledByCSS()) {
//     initFullpage();
//   } else {
//     // đảm bảo tablet/mobile không bị lock
//     lockedNativeScroll = false;
//     inputLocked = false;
//     jQuery("body").removeClass("fullpage-active");
//
//     while (_globalBlockCount > 0) {
//       unblockGlobalScrollForSection();
//     }
//
//     $wrapper.css({
//       transform: "none",
//       transition: "none"
//     });
//   }
//
//   window._fp = { getCurrentIndex: () => currentIndex, getLastIndex: () => lastIndex, refreshSections, setActive, moveTo, translateTo };
//   setActive(0);
// });
//
//

jQuery(function () {
    // =====================================================
    // --- Config / state
    // =====================================================
    const FP_DEBUG = false; // set true để xem log debug
    // Set to 'top' to align top of last section to top of viewport
    // Set to 'bottom' to align bottom of last fp-section-small with bottom of viewport
    const LAST_AUTO_ALIGN = 'bottom'; // 'top' | 'bottom'
    const MOBILE_BREAKPOINT = 768;

    function isMobileMode() {
        return window.innerWidth <= MOBILE_BREAKPOINT;
    }
    let isMobile = isMobileMode();

    function updateDeviceMode() {
        isMobile = isMobileMode();
    }

    function enableMobileMode() {
        hardLockScroll = false;
        if (FP_DEBUG) console.log("[FP] enableMobileMode");

        // Tắt fullpage
        lockedNativeScroll = false;
        inputLocked = false;
        isAnimating = false;

        // Gỡ block scroll nếu còn
        while (_globalBlockCount > 0) {
            unblockGlobalScrollForSection();
        }

        // Reset transform
        $wrapper.css({
            transition: "none",
            transform: "none",
            willChange: "auto"
        });

        // Gỡ class fullpage
        jQuery("body").removeClass("fullpage-active");

        // Cleanup class animation
        clearWillClassesImmediate();
        clearScrollClassesImmediate();
    }

    const $wrapper = jQuery("#fp-wrapper");
    if ($wrapper.length === 0) {
        jQuery("body").removeClass("fullpage-active");
        return;
    }

    let $sections = $wrapper.find(".fp-section");
    let currentIndex = 0;
    let lastIndex = $sections.length - 1;

    let lockedNativeScroll = true;
    let isAnimating = false;
    let allowNativeBelow = false;

    const TRANS_DUR = 2000;
    const TRANS_EASE = "cubic-bezier(.16,1,.3,1)";
    const TRANS_PROP = "transform";

    // Minimum time a section must remain visible after a transition completes (ms)
    const MIN_DISPLAY_MS = 0; // 1.3 seconds

    // debounce / lock to ensure a single move per animation window
    const MOVE_DEBOUNCE = 80; // used for preventing reentry before animation kick-off
    let lastMoveAt = 0; // timestamp when last transition completes (we'll enforce MIN_DISPLAY_MS after completion)

    const BG_FADE_DURATION = 1800;
    const BG_FADE_DELAY = 0;

    const SCROLL_CLASS_DURATION = 220;
    let scrollClassTimer = null;

    let _transitionRunId = 0;
    let _activeFallbackTimer = null;

    // NEW: lock any further input (wheel/touch/keys) while a move is in-flight + MIN_DISPLAY_MS
    let inputLocked = false;
    let hardLockScroll = false;

    // -----------------------------------------------------
    // Global block/unblock helper (reuses main.js blockScroll/unblockScroll if present)
    // -----------------------------------------------------
    let _globalBlockCount = 0;
    function _callBlockScroll() {
        try {
            if (typeof blockScroll === 'function') {
                blockScroll();
                return;
            }
        } catch (e) { /* ignore */ }

        // fallback local block if blockScroll not available
        jQuery(document).on("wheel._fpblock mousewheel._fpblock touchmove._fpblock", function(e) {
            e.preventDefault();
            e.stopPropagation();
        });
        try {
            if (typeof scrollKeys !== 'undefined') {
                jQuery(document).on("keydown._fpblock", function(e) {
                    if (scrollKeys[e.keyCode]) { e.preventDefault(); return false; }
                });
            } else {
                jQuery(document).on("keydown._fpblock", function(e) {
                    const keys = {32:1,33:1,34:1,35:1,36:1,37:1,38:1,39:1,40:1};
                    if (keys[e.keyCode]) { e.preventDefault(); return false; }
                });
            }
        } catch (err) {
            // ignore
        }
        jQuery("body").css("overflow", "hidden");
    }
    function _callUnblockScroll() {
        try {
            if (typeof unblockScroll === 'function') {
                unblockScroll();
                return;
            }
        } catch (e) { /* ignore */ }

        jQuery(document).off("._fpblock");
        jQuery("body").css("overflow", "");
    }

    function enableDesktopMode() {
        if (FP_DEBUG) console.log("[FP] enableDesktopMode");

        lockedNativeScroll = true;
        inputLocked = false;

        jQuery("body").addClass("fullpage-active");

        $wrapper.css({
            willChange: "transform",
            transition: `transform ${TRANS_DUR}ms ${TRANS_EASE}`
        });

        refreshSections();
        translateTo(currentIndex, false);
        setActive(currentIndex);
    }


    function blockGlobalScrollForSection($section) {
        _globalBlockCount++;
        if (_globalBlockCount === 1) {
            _callBlockScroll();
            if (FP_DEBUG) console.log("[blockGlobalScrollForSection] applied global block");
        } else {
            if (FP_DEBUG) console.log("[blockGlobalScrollForSection] incremented block count", _globalBlockCount);
        }
    }

    function unblockGlobalScrollForSection() {
        _globalBlockCount = Math.max(0, _globalBlockCount - 1);
        if (_globalBlockCount === 0) {
            _callUnblockScroll();
            if (FP_DEBUG) console.log("[unblockGlobalScrollForSection] global block released");
        } else {
            if (FP_DEBUG) console.log("[unblockGlobalScrollForSection] remaining block count", _globalBlockCount);
        }
    }

    // Wheel/trackpad gesture coalescing (uses these variables)
    let wheelInProgress = false;
    let processedWheelGesture = false;
    let wheelIdleTimer = null;
    const WHEEL_IDLE_MS = 140;

    $wrapper.css({
        "will-change": "transform",
        "backface-visibility": "hidden",
        transform: "translateZ(0)",
    });

    // =====================================================
    // --- Helpers
    // =====================================================
    function refreshSections() {
        $sections = $wrapper.find(".fp-section");
        lastIndex = Math.max(0, $sections.length - 1);
    }

    // Return the top offset of the section relative to the wrapper
    function getSectionOffsetTop(idxOrEl) {
        refreshSections();
        let el;
        if (typeof idxOrEl === "number") {
            const $el = $sections.eq(idxOrEl);
            if (!$el || $el.length === 0) return 0;
            el = $el.get(0);
        } else {
            const $el = jQuery(idxOrEl);
            if (!$el || $el.length === 0) return 0;
            el = $el.get(0);
        }

        const wrapperDom = $wrapper.get(0);
        // Preferred: offsetTop if wrapper is offsetParent
        if (el.offsetParent === wrapperDom) {
            return el.offsetTop;
        } else {
            // Fallback: compute from bounding rects (works even if transforms / different offsetParent)
            const elRect = el.getBoundingClientRect();
            const wrapRect = wrapperDom.getBoundingClientRect();
            // wrapperDom.scrollTop included to be safe if wrapper is scrollable
            return Math.round(elRect.top - wrapRect.top + wrapperDom.scrollTop);
        }
    }

    // Return pixel height of a section element (useful for bottom alignment)
    function getSectionPixelHeight(idxOrEl) {
        let $el;
        if (typeof idxOrEl === "number") $el = $sections.eq(idxOrEl);
        else $el = jQuery(idxOrEl);

        if (!$el || $el.length === 0) return 0;
        const dom = $el.get(0);

        // Prefer scrollHeight (actual content height)
        let h = dom.scrollHeight || 0;
        if (!h || h <= 0) {
            const rect = dom.getBoundingClientRect();
            h = rect && rect.height ? rect.height : 0;
        }
        if (!h || h <= 0) {
            const cs = window.getComputedStyle(dom);
            h = cs ? parseFloat(cs.height) || 0 : 0;
        }
        return Math.max(0, Math.round(h));
    }

    // Compute the target translateY (positive down; we use negative)
    // We return the absolute positive offset (distance from wrapper top to section top),
    // caller will negate it (yPx = -offset).
    function computeTargetOffsetForIndex(index) {
        refreshSections();
        if (index < 0) index = 0;
        if (index >= $sections.length) index = $sections.length - 1;

        const offsetTop = getSectionOffsetTop(index);

        // If target is lastIndex and is fp-section-small and config demands bottom alignment,
        // compute offset such that bottom of section aligns with bottom of viewport.
        if (
            index === lastIndex &&
            $sections.eq(index).hasClass("fp-section-small") &&
            LAST_AUTO_ALIGN === "bottom"
        ) {
            const sectionH = getSectionPixelHeight(index);
            const viewportH = window.innerHeight || document.documentElement.clientHeight;
            const desiredTopInViewport = Math.max(0, viewportH - sectionH);
            const adjustedOffset = Math.max(0, offsetTop - desiredTopInViewport);
            if (FP_DEBUG) {
                console.log(
                    "[computeTargetOffsetForIndex] lastIndex bottom-align:",
                    "index", index,
                    "offsetTop", offsetTop,
                    "sectionH", sectionH,
                    "viewportH", viewportH,
                    "desiredTopInViewport", desiredTopInViewport,
                    "adjustedOffset", adjustedOffset
                );
            }
            return adjustedOffset;
        }

        if (FP_DEBUG) {
            console.log("[computeTargetOffsetForIndex] top-align:", "index", index, "offsetTop", offsetTop);
        }
        return offsetTop;
    }

    // =====================================================
    // --- BG fill
    // =====================================================
    function initBgFillOpacity() {
        refreshSections();
        $sections.each(function (index) {
            const $section = jQuery(this);
            const $bg = $section.find(".bg_fill_section");
            if ($bg.length > 0 && $section.hasClass("section_fade")) {
                $bg.css({
                    opacity: index === currentIndex ? "1" : "0.5",
                    transition: `opacity ${BG_FADE_DURATION}ms ease-out`,
                });
            }
        });
    }

    function animateBgFill(index) {
        refreshSections();
        $sections.filter(".section_fade").each(function () {
            const $bg = jQuery(this).find(".bg_fill_section");
            if ($bg.length > 0) $bg.css("opacity", "0.5");
        });
        const $currentSection = $sections.eq(index);
        if ($currentSection && $currentSection.hasClass("section_fade")) {
            const $activeBg = $currentSection.find(".bg_fill_section");
            if ($activeBg.length > 0) {
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        $activeBg.css("opacity", "1");
                    }, BG_FADE_DELAY);
                });
            }
        }
    }

    // =====================================================
    // --- Class helpers
    // =====================================================
    function clearWillClassesImmediate() {
        $sections.removeClass(
            "will-go-up will-go-down will-enter-from-top will-enter-from-bottom"
        );
    }
    function clearWillClassesDelayed(delay = 0) {
        if (delay <= 0) {
            clearWillClassesImmediate();
            return;
        }
        setTimeout(clearWillClassesImmediate, delay);
    }
    function setWillClasses(dir, targetIndex) {
        clearWillClassesImmediate();
        const $curr = $sections.eq(currentIndex);
        const $target = $sections.eq(targetIndex);
        if (dir === "down") {
            $curr.addClass("will-go-up");
            $target.addClass("will-enter-from-bottom");
        } else if (dir === "up") {
            $curr.addClass("will-go-down");
            $target.addClass("will-enter-from-top");
        }
    }
    function clearScrollClassesImmediate() {
        if (scrollClassTimer) {
            clearTimeout(scrollClassTimer);
            scrollClassTimer = null;
        }
        $sections.removeClass("scrolling-up scrolling-down");
    }
    function clearScrollClassesDelayed(delay = SCROLL_CLASS_DURATION) {
        if (scrollClassTimer) clearTimeout(scrollClassTimer);
        scrollClassTimer = setTimeout(() => {
            $sections.removeClass("scrolling-up scrolling-down");
            scrollClassTimer = null;
        }, delay);
    }
    function addTempScrollClass(dir) {
        if (!lockedNativeScroll) return;
        if (scrollClassTimer) {
            clearTimeout(scrollClassTimer);
            scrollClassTimer = null;
        }
        const cls = dir === "up" ? "scrolling-up" : "scrolling-down";
        const $curr = $sections.eq(currentIndex);
        $curr.addClass(cls);
        scrollClassTimer = setTimeout(() => {
            $curr.removeClass(cls);
            scrollClassTimer = null;
        }, SCROLL_CLASS_DURATION);
    }

    // =====================================================
    // --- setActive
    // =====================================================
    function setActive(index) {
        refreshSections();
        if (index < 0) index = 0;
        if (index > lastIndex) index = lastIndex;
        $sections.removeClass("active");
        const $target = $sections.eq(index);
        if ($target.length === 0) {
            console.warn("[setActive] target section không tìm thấy cho index", index);
        } else {
            $target.addClass("active");
        }
        currentIndex = index;
        clearWillClassesImmediate();
        clearScrollClassesDelayed(0);
    }

    // =====================================================
    // --- translateTo
    // =====================================================
    function translateTo(index, animate = true) {
        if (isMobile) {
            refreshSections();
            setActive(index);
            return;
        }
        refreshSections();

        _transitionRunId++;
        const runId = _transitionRunId;
        $wrapper.off("transitionend.fpTranslate");
        if (_activeFallbackTimer) {
            clearTimeout(_activeFallbackTimer);
            _activeFallbackTimer = null;
        }

        const targetOffset = computeTargetOffsetForIndex(index);
        const yPx = -targetOffset;
        const newTransform = `translate3d(0, ${yPx}px, 0)`;

        if (FP_DEBUG) {
            console.log("[translateTo] requested index", index, "targetOffset", targetOffset, "yPx", yPx, "animate", animate);
        }

        // Helper to finalize move: set active, timestamps, unlock input after MIN_DISPLAY_MS
        function finalizeMoveAfterCompletion(finalIndex) {
            // mark completion time so next move must wait MIN_DISPLAY_MS
            lastMoveAt = Date.now();
            // ensure active is set (in some branches it may already be set)
            setActive(finalIndex);
            // ✅ UNLOCK DIRECTION
            moveDirection = null;
            // schedule unlocking of inputs only after MIN_DISPLAY_MS so each section shows long enough
            inputLocked = false;
            hardLockScroll = false;

            resetWheelGesture();

            if (FP_DEBUG) {
                console.log("[finalizeMoveAfterCompletion] UNLOCK at index", finalIndex);
            }
        }

        if (!animate) {
            // instant reposition: still treat as a "move" for locking/timing semantics
            $wrapper.css("transition", "none");
            requestAnimationFrame(() => {
                isAnimating = true;
                $wrapper.css("transform", newTransform);
                requestAnimationFrame(() => {
                    // restore transition (so future transitions animate)
                    $wrapper.css("transition", `transform ${TRANS_DUR}ms ${TRANS_EASE}`);
                });
                setTimeout(() => {
                    // only finalize if this run is still current
                    if (runId !== _transitionRunId) return;
                    isAnimating = false;
                    finalizeMoveAfterCompletion(index);
                }, 40);
            });
            return;
        }

        // mark animating and begin transition
        isAnimating = true;
        $wrapper.css("transition", `transform ${TRANS_DUR}ms ${TRANS_EASE}`);
        requestAnimationFrame(() => {
            $wrapper.css("transform", newTransform);
        });

        $wrapper.on("transitionend.fpTranslate", function handler(ev) {
            if (ev && ev.propertyName && ev.propertyName !== TRANS_PROP) return;
            if (runId !== _transitionRunId) {
                $wrapper.off("transitionend.fpTranslate", handler);
                return;
            }
            $wrapper.off("transitionend.fpTranslate", handler);
            if (_activeFallbackTimer) {
                clearTimeout(_activeFallbackTimer);
                _activeFallbackTimer = null;
            }
            isAnimating = false;
            finalizeMoveAfterCompletion(index);
        });

        _activeFallbackTimer = setTimeout(() => {
            if (runId !== _transitionRunId) return;
            const style = window.getComputedStyle($wrapper.get(0));
            const matrix = style.transform || style.webkitTransform || style.mozTransform;
            let derivedIndex = index;
            if (matrix && matrix !== "none") {
                const vals = matrix.match(/matrix.*\((.+)\)/);
                if (vals && vals[1]) {
                    const parts = vals[1].split(",").map((s) => s.trim());
                    let ty = 0;
                    if (parts.length === 6) ty = parseFloat(parts[5]);
                    else if (parts.length === 16) ty = parseFloat(parts[13]);
                    if (!Number.isNaN(ty)) {
                        const absY = Math.abs(ty);
                        derivedIndex = 0;
                        for (let i = 0; i < $sections.length; i++) {
                            const secTop = getSectionOffsetTop(i);
                            const nextTop = i + 1 < $sections.length ? getSectionOffsetTop(i + 1) : secTop + 999999;
                            if (absY >= secTop && absY < nextTop) {
                                derivedIndex = i;
                                break;
                            }
                            if (i === $sections.length - 1) derivedIndex = $sections.length - 1;
                        }
                    }
                }
            }
            console.warn(
                "[translateTo] fallback triggered. Derived:",
                derivedIndex,
                "requested:",
                index
            );
            isAnimating = false;
            _activeFallbackTimer = null;
            finalizeMoveAfterCompletion(derivedIndex);
        }, TRANS_DUR + 300);
    }

    // =====================================================
    // --- Move controls
    // =====================================================
    function canMoveDownFromCurrent() {
        const $curr = $sections.eq(currentIndex);
        if ($curr.hasClass("section_special") && $curr.hasClass("no_scroll_down"))
            return false;
        return true;
    }
    function canMoveUp() {
        const $curr = $sections.eq(currentIndex);
        if ($curr.hasClass("section_special") && $curr.hasClass("no_scroll_up"))
            return false;
        return true;
    }

    function moveTo(index, triggerDir) {
        if (isMobile) return;
        refreshSections();
        // 🔒 HARD BLOCK
        if (hardLockScroll) {
            if (FP_DEBUG) console.log("[moveTo] blocked: hardLockScroll");
            return;
        }
        // NEW: block if input is locked or currently animating
        if (inputLocked) {
            if (FP_DEBUG) console.log("[moveTo] blocked: inputLocked");
            return;
        }
        if (isAnimating) {
            if (FP_DEBUG) console.log("[moveTo] blocked: isAnimating");
            return;
        }
        // prevent starting a move if a previous transition hasn't completed AND MIN_DISPLAY_MS hasn't elapsed
        if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) {
            if (FP_DEBUG) console.log("[moveTo] blocked: MIN_DISPLAY_MS not elapsed");
            return;
        }
        // also prevent reentry very early (before transition kick-off)
        if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) {
            if (FP_DEBUG) console.log("[moveTo] blocked: MOVE_DEBOUNCE active");
            return;
        }

        if (index < 0) return;
        if (index > lastIndex) {
            if (currentIndex === lastIndex && allowNativeBelow) releaseToNative();
            return;
        }

        // Accept this move: lock any further input immediately.
        inputLocked = true;
        hardLockScroll = true;
        moveDirection = index > currentIndex ? 'down' : 'up';
        if (FP_DEBUG) console.log("[moveTo] inputLocked set true for move to", index);

        // --- BLOCK GLOBAL SCROLL for upcoming section
        const $target = $sections.eq(index);
        blockGlobalScrollForSection($target);

        if (index > currentIndex) {
            if (!canMoveDownFromCurrent()) {
                inputLocked = false; // restore if we early-exit
                // also undo the block we just applied
                unblockGlobalScrollForSection();
                return;
            }
            const dir = triggerDir || "down";
            setWillClasses(dir, index);
            addTempScrollClass("down");
            animateBgFill(index);
            translateTo(index, true);
            return;
        }
        if (index < currentIndex) {
            if (!canMoveUp()) {
                inputLocked = false; // restore if early-exit
                unblockGlobalScrollForSection();
                return;
            }
            const dir = triggerDir || "up";
            setWillClasses(dir, index);
            addTempScrollClass("up");
            animateBgFill(index);
            translateTo(index, true);
            const $targetSec = $sections.eq(index);
            if ($targetSec.length > 0 && $targetSec.hasClass("section_special") && !$targetSec.hasClass("animation-complete")) {
                $targetSec.addClass("no_scroll_up");
            }
            return;
        }
        // if index === currentIndex, just unlock (no-op)
        inputLocked = false;
        // if we had incremented block count, undo it
        unblockGlobalScrollForSection();
    }

    function nextSection() {
        if (isAnimating || inputLocked) return;
        moveTo(currentIndex + 1, "down");
    }
    function prevSection() {
        if (isAnimating || inputLocked) return;
        moveTo(currentIndex - 1, "up");
    }
    // Buttons (jQuery) - ensure no-op while animating
    jQuery("#nextBtn").off("click.fp").on("click.fp", function () { if (!lockedNativeScroll || isAnimating || inputLocked) return; nextSection(); });
    jQuery("#prevBtn").off("click.fp").on("click.fp", function () { if (!lockedNativeScroll || isAnimating || inputLocked) return; prevSection(); });

    // -----------------------------------------------------
    // Wheel / touch / keyboard handlers (improved)
    // - wheel uses passive:false to allow preventDefault
    // - wheel gestures are coalesced: multiple wheel events per gesture -> single section move
    // - all handlers check isAnimating and MIN_DISPLAY_MS
    // -----------------------------------------------------
    function resetWheelGesture() {
        wheelInProgress = false;
        processedWheelGesture = false;
        if (wheelIdleTimer) {
            clearTimeout(wheelIdleTimer);
            wheelIdleTimer = null;
        }
        if (FP_DEBUG) console.log("[resetWheelGesture] wheel gesture cleared");
    }

    function onWheelHandler(e) {
        if (isMobile) return;
        if (!lockedNativeScroll) return;
        if (isAnimating || inputLocked || hardLockScroll) {
            e.preventDefault();
            return;
        }
        // if input already locked or animating, prevent default and exit
        if (inputLocked || isAnimating) {
            if (e && e.preventDefault) e.preventDefault();
            return;
        }

        // enforce minimum display time after last completed transition
        if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) {
            if (e && e.preventDefault) e.preventDefault();
            return;
        }

        // small threshold guard
        const delta = (e.deltaY !== undefined) ? e.deltaY : (e.originalEvent && e.originalEvent.deltaY) || 0;
        if (Math.abs(delta) < 1) return;

        // Prevent native scrolling while handling
        if (e && e.preventDefault) e.preventDefault();

        // timestamp debounce (kick-off guard)
        if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) return;

        // Mark that a wheel gesture is in progress; reset idle timer
        wheelInProgress = true;
        if (wheelIdleTimer) clearTimeout(wheelIdleTimer);
        wheelIdleTimer = setTimeout(() => {
            resetWheelGesture();
        }, WHEEL_IDLE_MS);

        // If we've already processed a move for this gesture, ignore further wheel events
        if (processedWheelGesture) {
            if (FP_DEBUG) console.log("[onWheelHandler] already processed this wheel gesture, ignoring");
            return;
        }
        // 🚫 Block reverse direction while moving
        if (moveDirection) {
            if (
                (moveDirection === 'down' && delta < 0) ||
                (moveDirection === 'up' && delta > 0)
            ) {
                e.preventDefault();
                if (FP_DEBUG) console.log('[wheel] blocked reverse direction');
                return;
            }
        }

        // Accept only single directional action per gesture
        if (delta > 0) {
            if (!canMoveDownFromCurrent()) return;
            if (currentIndex === lastIndex && allowNativeBelow) { return; }
            processedWheelGesture = true;
            nextSection();
        } else if (delta < 0) {
            processedWheelGesture = true;
            prevSection();
        }
    }
    // Attach raw wheel listener
    if (window.addEventListener) {
        window.addEventListener("wheel", onWheelHandler, { passive: false });
    } else {
        // fallback for old browsers
        jQuery(window).on("wheel", onWheelHandler);
    }

    // touch handlers
    let touchStartY = null;
    if (window.addEventListener) {
        window.addEventListener("touchstart", function (e) {
            if (hardLockScroll) return;
            if (!lockedNativeScroll) return;
            if (inputLocked) return;
            if (isAnimating) return;
            // if recent completion is too recent, ignore starting a new interaction
            if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) return;
            touchStartY = e.touches && e.touches[0] ? e.touches[0].clientY : null;
        }, { passive: true });

        window.addEventListener("touchend", function (e) {
            if (hardLockScroll) {
                touchStartY = null;
                return;
            }
            if (!lockedNativeScroll || touchStartY === null) { touchStartY = null; return; }
            if (inputLocked) { touchStartY = null; return; }
            if (isAnimating) { touchStartY = null; return; }

            // enforce MIN_DISPLAY_MS after last completion
            if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) { touchStartY = null; return; }

            const changed = e.changedTouches && e.changedTouches[0];
            const endY = (changed && changed.clientY) || touchStartY;
            const diff = touchStartY - endY;

            // debounce by timestamp
            if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) { touchStartY = null; return; }

            if (Math.abs(diff) > 40) {
                if (diff > 0) nextSection(); else prevSection();
            }
            touchStartY = null;
        }, { passive: true });
    } else {
        // jQuery fallback (older envs)
        jQuery(window).on("touchstart", function (e) { if (!lockedNativeScroll) return; if (inputLocked) return; if (isAnimating) return; if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) return; touchStartY = e.originalEvent.touches[0].clientY; });
        jQuery(window).on("touchend", function (e) {
            if (!lockedNativeScroll || touchStartY === null) { touchStartY = null; return; }
            if (inputLocked) { touchStartY = null; return; }
            if (isAnimating) { touchStartY = null; return; }
            const changed = e.originalEvent.changedTouches && e.originalEvent.changedTouches[0];
            const endY = (changed && changed.clientY) || touchStartY;
            const diff = touchStartY - endY;
            if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) { touchStartY = null; return; }
            if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) { touchStartY = null; return; }
            if (Math.abs(diff) > 40) { if (diff > 0) nextSection(); else prevSection(); }
            touchStartY = null;
        });
    }

    // keyboard
    if (window.addEventListener) {
        window.addEventListener("keydown", function (e) {
            if (hardLockScroll || isAnimating) return;
            if (isMobile) return;
            if (!lockedNativeScroll || isAnimating || inputLocked) return;
            if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) return;
            if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) return;
            if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); nextSection(); }
            if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); prevSection(); }
        });
    } else {
        jQuery(window).on("keydown", function (e) { if (!lockedNativeScroll || isAnimating || inputLocked) return; if (lastMoveAt > 0 && (Date.now() - lastMoveAt) < MIN_DISPLAY_MS) return; if (Date.now() - lastMoveAt < MOVE_DEBOUNCE) return; if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); nextSection(); } if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); prevSection(); } });
    }

    function releaseToNative() {
        hardLockScroll = false;
        inputLocked = false;
        let moveDirection = null; // 'up' | 'down'
        if (isMobile) return;
        jQuery("body").removeClass("fullpage-active");
        lockedNativeScroll = false;
        clearWillClassesImmediate();
        clearScrollClassesImmediate();
        // if returning to native scrolling, ensure input lock is cleared
        inputLocked = false;
        // clear any wheel gesture state and release any global block
        resetWheelGesture();
        // If global block was still held, release it
        while (_globalBlockCount > 0) {
            unblockGlobalScrollForSection();
        }
    }

    jQuery(window).on("scroll", function () {
        if (isMobile) return;
        if (!lockedNativeScroll) {
            const st = document.scrollingElement.scrollTop || window.pageYOffset || 0;
            if (st === 0) {
                lockedNativeScroll = true;
                jQuery("body").addClass("fullpage-active");
                translateTo(lastIndex, false);
                setActive(lastIndex);
                // record completion time when returning to fullpage from native
                lastMoveAt = Date.now();
                // ensure inputs are unlocked after MIN_DISPLAY_MS
                setTimeout(() => { inputLocked = false; resetWheelGesture(); }, MIN_DISPLAY_MS);
            }
        }
    });

    // section_special helpers
    window.markSpecialComplete = function (indexOrEl) {
        let $s = typeof indexOrEl === "number" ? $sections.eq(indexOrEl) : jQuery(indexOrEl);
        $s.addClass("animation-complete");
        $s.removeClass("no_scroll_down");
        $s.addClass("no_scroll_up");
    };
    window.markSpecialReverseComplete = function (indexOrEl) {
        let $s = typeof indexOrEl === "number" ? $sections.eq(indexOrEl) : jQuery(indexOrEl);
        $s.addClass("animation-reverse-complete");
        $s.removeClass("no_scroll_up");
        $s.addClass("no_scroll_down");
        $s.removeClass("animation-complete");
    };
    window.resetSpecial = function (indexOrEl) {
        let $s = typeof indexOrEl === "number" ? $sections.eq(indexOrEl) : jQuery(indexOrEl);
        $s.removeClass("animation-complete animation-reverse-complete no_scroll_up");
        $s.addClass("no_scroll_down");
    };

    const observer = new MutationObserver(function (mutationsList) {
        for (const m of mutationsList) {
            if (m.type !== "attributes" || m.attributeName !== "class") continue;
            const $t = jQuery(m.target);
            if (!$t.hasClass("section_special")) continue;
            if ($t.hasClass("animation-complete")) {
                $t.removeClass("no_scroll_down");
                $t.addClass("no_scroll_up");
            }
            if ($t.hasClass("animation-reverse-complete")) {
                $t.removeClass("no_scroll_up");
                $t.addClass("no_scroll_down");
                $t.removeClass("animation-complete");
            }
        }
    });

    refreshSections();
    $sections.filter(".section_special").each(function () {
        observer.observe(this, { attributes: true, attributeFilter: ["class"] });
    });

    jQuery(".simulate-forward").on("click", function () {
        const $sec = jQuery(this).closest(".section_special");
        $sec.addClass("anim-running-forward no_scroll_up");
        setTimeout(() => { $sec.addClass("animation-complete"); $sec.removeClass("anim-running-forward"); }, 800);
    });
    jQuery(".simulate-reverse").on("click", function () {
        const $sec = jQuery(this).closest(".section_special");
        $sec.addClass("anim-running-reverse");
        setTimeout(() => { $sec.addClass("animation-reverse-complete"); $sec.removeClass("anim-running-reverse animation-complete"); }, 800);
    });
    jQuery(".simulate-reset").on("click", function () {
        const $sec = jQuery(this).closest(".section_special");
        resetSpecial($sec);
    });

    jQuery(window).on("resize", function () {
        const wasMobile = isMobile;
        updateDeviceMode();

        // Desktop ➜ Mobile
        if (isMobile && !wasMobile) {
            enableMobileMode();
            return;
        }

        // Mobile ➜ Desktop
        if (!isMobile && wasMobile) {
            enableDesktopMode();
            return;
        }

        // Desktop resize bình thường
        if (!isMobile) {
            translateTo(currentIndex, false);
            animateBgFill(currentIndex);
        }
    });


    // -----------------------------------------------------
    // Observer to detect when a section becomes 'active' and release global block
    // -----------------------------------------------------
    const activeObserver = new MutationObserver(function (mutationsList) {
        for (const m of mutationsList) {
            if (m.type !== "attributes" || m.attributeName !== "class") continue;
            const target = m.target;
            const $t = jQuery(target);
            if ($t.hasClass("fp-section") && $t.hasClass("active")) {
                if (FP_DEBUG) console.log("[activeObserver] section became active:", target);
                // release one global block token (matching earlier blockGlobalScrollForSection call)
                unblockGlobalScrollForSection();
            }
        }
    });
    // observe all sections for class changes
    refreshSections();
    $sections.each(function () {
        activeObserver.observe(this, { attributes: true, attributeFilter: ["class"] });
    });

    function initFullpage() {
        updateDeviceMode();
        refreshSections();

        // =====================
        // MOBILE MODE
        // =====================
        if (isMobile) {
            if (FP_DEBUG) console.log("[FP] init mobile mode");
            let mobileSectionObserver = null;

            function initMobileActiveObserver() {
                if (!('IntersectionObserver' in window)) return;

                if (mobileSectionObserver) {
                    mobileSectionObserver.disconnect();
                }

                mobileSectionObserver = new IntersectionObserver(
                    (entries) => {
                        entries.forEach(entry => {
                            if (entry.isIntersecting) {
                                jQuery(entry.target).addClass('active');

                                currentIndex = $sections.index(entry.target);
                            } else {
                                jQuery(entry.target).removeClass('active');
                            }
                            
                        });
                    },
                    {
                        root: null,      // viewport
                        threshold: 0     // chỉ cần chạm viewport
                    }
                );

                $sections.each(function () {
                    mobileSectionObserver.observe(this);
                });
            }


            // KHÔNG fullpage
            lockedNativeScroll = false;
            inputLocked = false;

            // Gỡ block scroll nếu còn
            while (_globalBlockCount > 0) {
                unblockGlobalScrollForSection();
            }

            // Reset transform
            if (!isMobile) {
                $wrapper.css({
                    willChange: "transform",
                    backfaceVisibility: "hidden",
                    transform: "translateZ(0)"
                });
            }


            jQuery("body").removeClass("fullpage-active");

            // Active section theo hash (chỉ set class, KHÔNG translate)
            const hash = window.location.hash;
            if (hash) {
                const targetSection = jQuery(hash);
                if (targetSection.length) {
                    const targetIndex = $sections.index(targetSection);
                    setActive(targetIndex);
                }
            }

            // Không ép animation special
            clearWillClassesImmediate();
            clearScrollClassesImmediate();
            initMobileActiveObserver();

            return;
        }

        // =====================
        // DESKTOP MODE (GIỮ NGUYÊN LOGIC CŨ)
        // =====================
        if (FP_DEBUG) console.log("[FP] init desktop fullpage");

        jQuery("body").addClass("fullpage-active");
        lockedNativeScroll = true;

        const hash = window.location.hash;
        if (hash) {
            const targetSection = jQuery(hash);
            if (targetSection.length) {
                const targetIndex = $sections.index(targetSection);
                translateTo(targetIndex, false);
                setActive(targetIndex);
            }
        }

        $sections.filter(".section_special").each(function () {
            const $s = jQuery(this);
            if (!$s.hasClass("animation-complete")) {
                $s.addClass("no_scroll_down");
            }
        });

        initBgFillOpacity();
        translateTo(currentIndex, false);
        setActive(currentIndex);

        // initial completion time to prevent immediate re-scroll
        lastMoveAt = Date.now();

        // ensure initial inputLocked cleared after MIN_DISPLAY_MS
        setTimeout(() => {
            inputLocked = false;
            resetWheelGesture();
        }, MIN_DISPLAY_MS);
    }

    initFullpage();

    window._fp = { getCurrentIndex: () => currentIndex, getLastIndex: () => lastIndex, refreshSections, setActive, moveTo, translateTo };
    setActive(0);
});


//
// jQuery(function () {
//     // =====================================================
//     // --- Config / state (GIỮ NGUYÊN)
//     // =====================================================
//     const FP_DEBUG = false;
//     const LAST_AUTO_ALIGN = 'bottom';
//
//     const MOBILE_BREAKPOINT = 768;
//
//     function isMobileMode() {
//         return window.innerWidth <= MOBILE_BREAKPOINT;
//     }
//
//     const $wrapper = jQuery("#fp-wrapper");
//     if ($wrapper.length === 0) {
//         jQuery("body").removeClass("fullpage-active");
//         return;
//     }
//
//     let $sections = $wrapper.find(".fp-section");
//     let currentIndex = 0;
//     let lastIndex = $sections.length - 1;
//
//     let lockedNativeScroll = true;
//     let isAnimating = false;
//     let allowNativeBelow = false;
//
//     const TRANS_DUR = 2000;
//     const TRANS_EASE = "cubic-bezier(.16,1,.3,1)";
//     const TRANS_PROP = "transform";
//
//     const MIN_DISPLAY_MS = 0;
//     const MOVE_DEBOUNCE = 80;
//     let lastMoveAt = 0;
//
//     const BG_FADE_DURATION = 1800;
//     const BG_FADE_DELAY = 0;
//
//     const SCROLL_CLASS_DURATION = 220;
//     let scrollClassTimer = null;
//
//     let _transitionRunId = 0;
//     let _activeFallbackTimer = null;
//
//     let inputLocked = false;
//
//     // =====================================================
//     // --- Global scroll block (GIỮ NGUYÊN)
//     // =====================================================
//     let _globalBlockCount = 0;
//
//     function _callBlockScroll() {
//         jQuery(document).on("wheel._fpblock mousewheel._fpblock touchmove._fpblock", function (e) {
//             e.preventDefault();
//             e.stopPropagation();
//         });
//         jQuery("body").css("overflow", "hidden");
//     }
//
//     function _callUnblockScroll() {
//         jQuery(document).off("._fpblock");
//         jQuery("body").css("overflow", "");
//     }
//
//     function blockGlobalScrollForSection() {
//         _globalBlockCount++;
//         if (_globalBlockCount === 1) _callBlockScroll();
//     }
//
//     function unblockGlobalScrollForSection() {
//         _globalBlockCount = Math.max(0, _globalBlockCount - 1);
//         if (_globalBlockCount === 0) _callUnblockScroll();
//     }
//
//     // =====================================================
//     // --- Helpers
//     // =====================================================
//     function refreshSections() {
//         $sections = $wrapper.find(".fp-section");
//         lastIndex = Math.max(0, $sections.length - 1);
//     }
//
//     function getSectionPixelHeight(idx) {
//         const el = $sections.eq(idx).get(0);
//         if (!el) return 0;
//         return Math.max(el.scrollHeight, el.getBoundingClientRect().height);
//     }
//
//     function getSectionOffsetTop(idx) {
//         const el = $sections.eq(idx).get(0);
//         if (!el) return 0;
//         return el.offsetTop;
//     }
//
//     // =====================================================
//     // --- MOBILE: kiểm tra scroll nội bộ section
//     // =====================================================
//     function canScrollDownInsideSection($sec) {
//         const el = $sec.get(0);
//         return el.scrollTop + el.clientHeight < el.scrollHeight - 2;
//     }
//
//     function canScrollUpInsideSection($sec) {
//         const el = $sec.get(0);
//         return el.scrollTop > 2;
//     }
//
//     // =====================================================
//     // --- OFFSET COMPUTE
//     // =====================================================
//     function computeTargetOffsetForIndex(index) {
//         refreshSections();
//         index = Math.max(0, Math.min(index, lastIndex));
//
//         // ===== MOBILE MODE =====
//         if (isMobileMode()) {
//             let offset = 0;
//             for (let i = 0; i < index; i++) {
//                 offset += getSectionPixelHeight(i);
//             }
//             if (FP_DEBUG) console.log("[MOBILE OFFSET]", index, offset);
//             return offset;
//         }
//
//         // ===== DESKTOP MODE (GIỮ NGUYÊN FILE GỐC) =====
//         const offsetTop = getSectionOffsetTop(index);
//
//         if (
//             index === lastIndex &&
//             $sections.eq(index).hasClass("fp-section-small") &&
//             LAST_AUTO_ALIGN === "bottom"
//         ) {
//             const sectionH = getSectionPixelHeight(index);
//             const viewportH = window.innerHeight;
//             return Math.max(0, offsetTop - Math.max(0, viewportH - sectionH));
//         }
//
//         return offsetTop;
//     }
//
//     // =====================================================
//     // --- setActive (GIỮ NGUYÊN)
//     // =====================================================
//     function setActive(index) {
//         refreshSections();
//         index = Math.max(0, Math.min(index, lastIndex));
//         $sections.removeClass("active");
//         $sections.eq(index).addClass("active");
//         currentIndex = index;
//     }
//
//     // =====================================================
//     // --- translateTo (GIỮ NGUYÊN, chỉ reset scrollTop ở mobile)
//     // =====================================================
//     function translateTo(index, animate = true) {
//         refreshSections();
//         const y = -computeTargetOffsetForIndex(index);
//
//         isAnimating = true;
//         inputLocked = true;
//
//         $wrapper.css("transition", animate ? `transform ${TRANS_DUR}ms ${TRANS_EASE}` : "none");
//         $wrapper.css("transform", `translate3d(0, ${y}px, 0)`);
//
//         setTimeout(() => {
//             isAnimating = false;
//             inputLocked = false;
//             setActive(index);
//
//             // MOBILE: reset scrollTop
//             if (isMobileMode()) {
//                 const el = $sections.eq(index).get(0);
//                 if (el) el.scrollTop = 0;
//             }
//         }, animate ? TRANS_DUR : 50);
//     }
//
//     // =====================================================
//     // --- Move helpers
//     // =====================================================
//     function moveTo(index) {
//         if (inputLocked || isAnimating) return;
//         if (index < 0 || index > lastIndex) return;
//         blockGlobalScrollForSection();
//         translateTo(index, true);
//     }
//
//     function nextSection() { moveTo(currentIndex + 1); }
//     function prevSection() { moveTo(currentIndex - 1); }
//     // =====================================================
//     // --- Wheel handler (PC giữ nguyên – MOBILE có boundary)
//     // =====================================================
//     function onWheelHandler(e) {
//         if (!lockedNativeScroll) return;
//
//         const delta = e.deltaY || (e.originalEvent && e.originalEvent.deltaY) || 0;
//         if (Math.abs(delta) < 1) return;
//
//         const $curr = $sections.eq(currentIndex);
//
//         // ===== MOBILE MODE =====
//         if (isMobileMode()) {
//             if (delta > 0) {
//                 // scroll down
//                 if (canScrollDownInsideSection($curr)) return;
//                 e.preventDefault();
//                 nextSection();
//                 return;
//             }
//             if (delta < 0) {
//                 // scroll up
//                 if (canScrollUpInsideSection($curr)) return;
//                 e.preventDefault();
//                 prevSection();
//                 return;
//             }
//             return;
//         }
//
//         // ===== DESKTOP MODE (GIỮ NGUYÊN) =====
//         if (inputLocked || isAnimating) {
//             e.preventDefault();
//             return;
//         }
//
//         e.preventDefault();
//         if (delta > 0) nextSection();
//         else prevSection();
//     }
//
//     window.addEventListener("wheel", onWheelHandler, { passive: false });
//
//     // =====================================================
//     // --- TOUCH HANDLERS (MOBILE)
//     // =====================================================
//     let touchStartY = null;
//
//     window.addEventListener("touchstart", function (e) {
//         if (!lockedNativeScroll) return;
//         if (inputLocked || isAnimating) return;
//
//         touchStartY = e.touches && e.touches[0]
//             ? e.touches[0].clientY
//             : null;
//     }, { passive: true });
//
//     window.addEventListener("touchend", function (e) {
//         if (!lockedNativeScroll || touchStartY === null) return;
//         if (inputLocked || isAnimating) return;
//
//         const endY = e.changedTouches && e.changedTouches[0]
//             ? e.changedTouches[0].clientY
//             : touchStartY;
//
//         const diff = touchStartY - endY;
//         const $curr = $sections.eq(currentIndex);
//
//         if (Math.abs(diff) > 40) {
//             if (diff > 0) {
//                 // swipe up
//                 if (isMobileMode()) {
//                     if (!canScrollDownInsideSection($curr)) nextSection();
//                 } else {
//                     nextSection();
//                 }
//             } else {
//                 // swipe down
//                 if (isMobileMode()) {
//                     if (!canScrollUpInsideSection($curr)) prevSection();
//                 } else {
//                     prevSection();
//                 }
//             }
//         }
//         touchStartY = null;
//     }, { passive: true });
//
//     // =====================================================
//     // --- KEYBOARD (PC giữ nguyên)
//     // =====================================================
//     window.addEventListener("keydown", function (e) {
//         if (!lockedNativeScroll || inputLocked || isAnimating) return;
//
//         if (e.key === "ArrowDown" || e.key === "PageDown") {
//             e.preventDefault();
//             nextSection();
//         }
//         if (e.key === "ArrowUp" || e.key === "PageUp") {
//             e.preventDefault();
//             prevSection();
//         }
//     });
//
//     // =====================================================
//     // --- ACTIVE OBSERVER (GIỮ NGUYÊN)
//     // =====================================================
//     const activeObserver = new MutationObserver(function (mutations) {
//         for (const m of mutations) {
//             if (m.type !== "attributes" || m.attributeName !== "class") continue;
//             const $t = jQuery(m.target);
//             if ($t.hasClass("fp-section") && $t.hasClass("active")) {
//                 unblockGlobalScrollForSection();
//             }
//         }
//     });
//
//     refreshSections();
//     $sections.each(function () {
//         activeObserver.observe(this, { attributes: true, attributeFilter: ["class"] });
//     });
//
//     // =====================================================
//     // --- INIT FULLPAGE (GIỮ NGUYÊN)
//     // =====================================================
//     function initFullpage() {
//         jQuery("body").addClass("fullpage-active");
//         lockedNativeScroll = true;
//         refreshSections();
//
//         const hash = window.location.hash;
//         if (hash) {
//             const $target = jQuery(hash);
//             if ($target.length) {
//                 const idx = $sections.index($target);
//                 translateTo(idx, false);
//                 setActive(idx);
//             }
//         }
//
//         translateTo(currentIndex, false);
//         setActive(currentIndex);
//         lastMoveAt = Date.now();
//         inputLocked = false;
//     }
//
//     initFullpage();
//
//     // =====================================================
//     // --- EXPOSE API
//     // =====================================================
//     window._fp = {
//         getCurrentIndex: () => currentIndex,
//         getLastIndex: () => lastIndex,
//         refreshSections,
//         setActive,
//         moveTo,
//         translateTo
//     };
// });


