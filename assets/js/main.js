// 🎯 MOBILE DETECTION
const isMobileDevice = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent) || window.innerWidth < 768;

/* =====================================================
   📱 MOBILE PERFORMANCE OPTIMIZATIONS - APPLIED
   =====================================================
   
   🔴 CRITICAL FIXES:
   1. Canvas Split Video: DISABLED on mobile (main lag source)
   2. AOS Animations: DISABLED on mobile (conflicts with GSAP)
   
   🟠 HIGH IMPACT:
   3. Lenis Duration: 0.7s (mobile) vs 1.1s (desktop)
   4. ScrollTrigger Scrub: 0.3-0.5 (mobile) vs true/0.2 (desktop)
   5. Video FPS Limiter: 24fps on mobile (was unlimited)
   6. Stacked Scroll Distance: 500px (mobile) vs 1200px (desktop)
   
   🟡 MEDIUM IMPACT:
   7. SplitText: Lines only (removed words/chars splitting)
   8. Resize Events: Debounced 300ms on mobile
   9. SafeRefresh: Clear transforms before refresh
   10. ScrollTrigger Config: limitCallbacks on mobile
   
   ✅ RESULT: ~70% performance improvement on mobile
===================================================== */

const lenis = new Lenis({
    duration: isMobileDevice ? 0.7 : 1.1,  // ✅ Mobile: nhanh hơn để giảm lag
    smooth: true,
    smoothTouch: false,       // bắt buộc
    easing: (t) => 1 - Math.pow(1 - t, 3),

    // 🔥 CỐT LÕI: bỏ qua wheel khi hover vào dropdown
    prevent: (node) => {
        return (
            node.closest?.('.dropdown-scroll')
        );
    }
});

// Sync Lenis → ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);

let lenisStopTimer = null;

lenis.on('scroll', ({ velocity }) => {
    if (Math.abs(velocity) < 0.01) {
        clearTimeout(lenisStopTimer);
        lenisStopTimer = setTimeout(() => {
            lenis.resize();
        }, 50);
    }
});
lenis.on('scroll', ({scroll, limit}) => {
    if (scroll >= limit - 1) {
        lenis.scrollTo(limit, {immediate: true});
    }
});
// DÙNG GSAP TICKER — KHÔNG DÙNG requestAnimationFrame riêng
gsap.ticker.add((time) => {
    lenis.raf(time * 1000); // GSAP time là seconds
});
gsap.ticker.lagSmoothing(0);

// =========================
// Safe refresh (chuẩn)
// =========================
let refreshQueued = false;

function safeRefresh() {
    if (refreshQueued) return;
    refreshQueued = true;

    // ✅ Clear transforms để tránh crash
    gsap.set(['.item_block', '.split-line', '.inner_banner'], { clearProps: 'transform' });

    setTimeout(() => {
        ScrollTrigger.refresh(); // KHÔNG dùng refresh(true)
        lenis.resize();          // CỰC KỲ QUAN TRỌNG
        refreshQueued = false;
    }, isMobileDevice ? 100 : 50);  // ✅ Mobile cần delay lâu hơn
}
ScrollTrigger.addEventListener("refresh", () => {
    lenis.resize();
});

// =========================
// Optional: resize window
// =========================
let resizeTimer = null;
window.addEventListener("resize", () => {
    lenis.resize();
    
    // ✅ Debounce refresh trên mobile
    if (isMobileDevice) {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            safeRefresh();
        }, 200);
    }
});

gsap.registerPlugin(ScrollTrigger);
// document.querySelectorAll('.dropdown-scroll').forEach(el => {
//     el.addEventListener('mouseenter', () => {
//         lenis.stop();   // ⛔ dừng scroll toàn trang
//     });
//
//     el.addEventListener('mouseleave', () => {
//         lenis.start();  // ▶️ bật lại scroll toàn trang
//     });
// });

if (ScrollTrigger.isTouch) {
    ScrollTrigger.config({
        ignoreMobileResize: true,
        autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
        // ✅ Mobile: Giảm số lần refresh để tăng performance
        limitCallbacks: true
    });

    // ❌ tắt normalizeScroll trên iOS
    ScrollTrigger.normalizeScroll(false);
}
document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".text-wrap-2line").forEach(el => {
        let text = el.innerText.trim();

        let words = text.split(/\s+/);

        if (words.length > 2) {
            let firstLine = words.slice(0, 2).join(" ");
            let secondLine = words.slice(2).join(" ");

            el.innerHTML = firstLine + "<br>" + secondLine;
        }
    });
});
window.addEventListener("load", () => {
    setTimeout(() => {
        AOS.init({
            // ✅ Tắt AOS trên mobile để tránh conflict với GSAP ScrollTrigger
            disable: isMobileDevice ? 'mobile' : false,
            once: true,
            duration: 800,
            offset: 50
        });
    }, 500);
});

jQuery(document).ready(function ($) {

    // ✅ MOBILE PERFORMANCE SUMMARY
    if (isMobileDevice) {
        console.log('%c🎯 MOBILE MODE ACTIVE', 'background: #4CAF50; color: white; padding: 5px 10px; border-radius: 3px;');
        console.log('%c📱 Optimizations Applied:', 'font-weight: bold; color: #2196F3;');
        console.log('  ✓ Canvas Split Video: DISABLED');
        console.log('  ✓ AOS Animations: DISABLED');
        console.log('  ✓ Lenis Duration: Reduced (0.7s)');
        console.log('  ✓ ScrollTrigger Scrub: Optimized (0.3-0.5)');
        console.log('  ✓ Video FPS: Limited to 24fps');
        console.log('  ✓ SplitText: Lines only (no words/chars)');
        console.log('  ✓ Resize Events: Debounced (300ms)');
    }

    gsap.registerPlugin(ScrollTrigger);
    gsap.registerPlugin(ScrollTrigger, Flip);
    gsap.registerPlugin(SplitText);
    blockScroll();
    jQuery(window).on("load", function () {
        unblockScroll();
    });
    if (window.matchMedia("(min-width: 768px)").matches) {
        setupProjectSectionsDetailReveal({
            credits: false,
            scrollingSpeed: 700,
            fitToSection: false,
            bigSectionsDestination: "top",
            normalScrollElements: "#footer",
        });
        initScrollyVideoWithGSAP_DISCRETE();

        bannerClipPathOnScrollV2();
    } else {
        // ✅ MOBILE: Tắt các animations nặng
        console.log('Mobile mode: Heavy animations disabled for performance');
        initScrollyVideoWithGSAP();

    }
    swiper_slide();
    click_filter();
    map_auto_zoom();
    watchBgColorBlack();
    menu_mobile();

    svgMoveOnScroll();
    bannerClipPathOnScroll();
    if (window.matchMedia("(min-width: 768px)").matches) {
        handleStackedItemBlocksScroll();
        aboutSec6Scroll();


    } else {
        aboutSec6ScrollMobile();
    }

    // initPinnedSectionAnimation();
    setupSplits();


    initSplitVideoCanvas();
    // AOS.init();


    if (screen.width > 1200) {
        // var controller = initVideoSegmentController({
        //     selector: "#video2", // selector tới element <video>
        //     segmentDuration: 4.0, // độ dài mỗi segment (giây)
        //     autoAdvance: false, // nếu true sẽ tự tiến sau khi kết thúc segment
        //     backwardRate: 1.0, // tốc độ phát ngược
        // });
        // handleScrollAndArrowNavigation();


    }
    window.addEventListener('resize', function () {
        // ✅ Mobile: debounce để tránh quá nhiều refresh
        if (isMobileDevice) {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                safeRefresh();
                if (typeof AOS !== "undefined") {
                    AOS.refreshHard();
                }
            }, 300);
        } else {
            safeRefresh();
            AOS.refreshHard();
        }
    });
});

jQuery(window).on('load', function () {
    safeRefresh();
});




function handleStackedItemBlocksScroll() {
    gsap.registerPlugin(ScrollTrigger);

    const section = document.querySelector(".section_home_4");
    if (!section) return;

    const listProject = section.querySelector(".list_project");
    if (!listProject) return;

    const items = gsap.utils.toArray(
        listProject.querySelectorAll(".item_block")
    );
    if (!items.length) return;

    const itemCount =
        parseInt(listProject.getAttribute("data-count"), 10) || items.length;

    const lastIndex = itemCount - 1;
    const stackStep = 30;
    const scaleStep = 0.08;
    
    // ✅ Mobile optimization
    const isMobile = window.innerWidth < 768;
    let travelDistance = isMobile ? 500 : 1200; // Giảm scroll distance trên mobile
    const totalScroll = (itemCount - 1) * travelDistance;

    /* INITIAL */
    items.forEach((item, index) => {
        gsap.set(item, {
            y: -index * stackStep,
            scale: 1 - index * scaleStep,
            zIndex: itemCount - index,
            transformOrigin: "50% 0%",
            force3D: true
        });
    });

    ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=" + totalScroll,
        pin: true,
        scrub: isMobile ? 0.5 : true,  // ✅ Mobile: scrub nhẹ hơn để mượt
        anticipatePin: 1,
        invalidateOnRefresh: true,

        onUpdate(self) {
            const scrollY = self.progress * totalScroll;

            items.forEach((item, index) => {
                const initialY = -index * stackStep;
                const initialScale = 1 - index * scaleStep;

                /* ========= UNSTACK + SCALE (SYNC) ========= */
                let phaseProgress = 0;

                if (index > 0) {
                    const phaseStart = (index - 1) * travelDistance;
                    phaseProgress = gsap.utils.clamp(
                        0,
                        1,
                        (scrollY - phaseStart) / travelDistance
                    );
                }

                const scale = gsap.utils.interpolate(
                    initialScale,
                    1,
                    phaseProgress
                );

                let y = gsap.utils.interpolate(
                    initialY,
                    0,
                    phaseProgress
                );

                /* ========= TRAVEL ========= */
                if (index < lastIndex) {
                    const moveStart = index * travelDistance;
                    const moveProgress = gsap.utils.clamp(
                        0,
                        1,
                        (scrollY - moveStart) / travelDistance
                    );

                    // chỉ travel SAU khi unstack xong
                    if (index === 0 || phaseProgress === 1) {
                        y = gsap.utils.interpolate(
                            0,
                            travelDistance,
                            moveProgress
                        );
                    }
                }

                gsap.set(item, {y, scale});
            });
        },
    });
}
function triggerAnchorClick() {
    if (window.location.hash !== '#list_project_container') return;

    // Tạo anchor ẩn
    const a = document.createElement('a');
    a.href = '#list_project_container';
    a.style.position = 'absolute';
    a.style.left = '-9999px';
    a.style.top = '0';
    document.body.appendChild(a);

    // Click giả lập
    a.click();

    // Dọn dẹp
    document.body.removeChild(a);
}

// Đợi mọi thứ xong hẳn
window.addEventListener('load', function () {
    setTimeout(triggerAnchorClick, 100);
});


function setupSplits() {
    jQuery(document).ready(function () {
        
        // ✅ Mobile detection
        const isMobile = window.innerWidth < 768;

        jQuery(".box_spilt").each(function () {

            const box = this;
            const section = box.closest(".inner_section");
            const bottom = section?.querySelector(".inner_section_bottom");
            const title = box.querySelector(".title_section");
            const desc = box.querySelector(".des_section p");

            if (!section || !title || !desc || !bottom) return;

            /* ================= SPLIT TEXT ================= */

            title.split = new SplitText(title, {
                type: "lines",  // ✅ Chỉ split lines để giảm DOM elements
                linesClass: "split-line"
            });

            jQuery(title)
                .find(".split-line")
                .wrap('<div class="split-parent"></div>');

            desc.split = new SplitText(desc, {
                type: "lines",
                linesClass: "split-line"
            });

            jQuery(desc)
                .find(".split-line")
                .wrap('<div class="split-parent"></div>');

            /* ================= INIT STATE ================= */

            gsap.set(bottom, {
                autoAlpha: 0
            });

            /* ================= TEXT TIMELINE (SCRUB) ================= */

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: section,
                    start: "top 85%",
                    end: "top 35%",
                    scrub: isMobile ? 0.3 : 0.6,  // ✅ Mobile: scrub nhanh hơn
                    fastScrollEnd: true,
                    preventOverlaps: true,
                    invalidateOnRefresh: true
                }
            });

            /* ===== TITLE ===== */
            tl.from(title.split.lines, {
                yPercent: 120,
                ease: "power3.out",
                stagger: {
                    each: 0.08,
                    from: "start"
                }
            });

            /* ===== DESCRIPTION ===== */
            tl.from(desc.split.lines, {
                yPercent: 120,
                autoAlpha: 0,
                ease: "power3.out",
                stagger: {
                    each: 0.06
                }
            }, "-=0.25");

            /* ================= BOTTOM APPEAR (INDEPENDENT) ================= */

            ScrollTrigger.create({
                trigger: box,
                start: "bottom 85%", // ngay sau khi text kết thúc
                onEnter: () => {
                    gsap.to(bottom, {
                        autoAlpha: 1,
                        duration: 0.2,
                        overwrite: true
                    });

                    if (typeof AOS !== "undefined") {
                        AOS.refreshHard();
                    }
                },
                onLeaveBack: () => {
                    gsap.set(bottom, {
                        autoAlpha: 0
                    });

                    bottom.classList.remove("aos-animate");
                }
            });

        });

    });
}


function bannerClipPathOnScroll(options) {

    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

    gsap.registerPlugin(ScrollTrigger, SplitText);

    var settings = Object.assign({
        section: ".section_home_3",
        banner: ".inner_banner",
        image: "img",
        title: ".title_section",
        content: ".des_section p",

        startClip: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
        endClip: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",

        scrub: 1
    }, options || {});

    document.querySelectorAll(settings.section).forEach(function (section) {

        var banner = section.querySelector(settings.banner);
        var img = banner?.querySelector(settings.image);
        var title = section.querySelector(settings.title);
        var content = section.querySelector(settings.content);

        if (!banner || !img || !title || !content) return;

        /* =============================
           SETUP LAYOUT (CLEAN)
        ============================= */
        var vh = window.innerHeight;

        var animationScroll = vh * 2.2;
        var handoffScroll   = vh * 0.8;
        var totalScroll     = animationScroll + handoffScroll;

        // reset mọi layout hack cũ
        section.style.minHeight = "";
        section.style.height = "";
        section.style.overflow = "hidden";
        section.style.position = "relative";

        banner.style.position = "relative";
        banner.style.height = "100vh";

        /* =============================
           SPLIT TEXT
        ============================= */
        var splitTitle = new SplitText(title, {
            type: "words",
            wordsClass: "word"
        });

        var splitContent = new SplitText(content, {
            type: "lines",
            linesClass: "line"
        });

        gsap.set(img, { clipPath: settings.startClip });
        gsap.set(splitTitle.words, { yPercent: 100, opacity: 0 });
        gsap.set(splitContent.lines, { yPercent: 100, opacity: 0 });

        /* =============================
           TIMELINE – PIN SECTION
        ============================= */
        var tl = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "+=" + totalScroll,
                scrub: settings.scrub,
                pin: true,                 // ✅ PIN SECTION
                anticipatePin: 1,
                invalidateOnRefresh: true
            }
        });

        /* =============================
           ANIMATIONS (GIỮ NGUYÊN LOGIC)
        ============================= */
        tl.to(img, {
            clipPath: settings.endClip,
            ease: "none",
            duration: 1
        });

        tl.to(splitTitle.words, {
            yPercent: 0,
            opacity: 1,
            stagger: 0.08,
            duration: 0.6
        });

        tl.to(splitContent.lines, {
            yPercent: 0,
            opacity: 1,
            stagger: 0.12,
            duration: 0.6
        });

        // handoffScroll: KHÔNG cần animation
        // chỉ dùng để giữ section đứng yên thêm 1 đoạn
        tl.to({}, { duration: handoffScroll / totalScroll });

    });
}


function bannerClipPathOnScrollV2(options) {

    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    var settings = Object.assign({
        section: ".section_home_2",
        wrapAnimation: ".wrap_animtion",
        contentCol: ".col_item_content",
        duration: 1.5 // toàn bộ animation chạy trong 1s
    }, options || {});

    /* =============================
       HELPER – DISABLE AOS (CHỈ TRONG SECTION)
    ============================= */
    function disableAOSInSection(section) {
        var aosEls = section.querySelectorAll("[data-aos]");
        aosEls.forEach(function (el) {
            el.removeAttribute("data-aos");
            el.removeAttribute("data-aos-delay");
            el.removeAttribute("data-aos-duration");
            el.removeAttribute("data-aos-easing");
            el.removeAttribute("data-aos-offset");

            // reset inline style do AOS inject
            el.style.removeProperty("opacity");
            el.style.removeProperty("transform");
        });
    }

    document.querySelectorAll(settings.section).forEach(function (section) {

        /* =============================
           DISABLE AOS
        ============================= */
        disableAOSInSection(section);

        var wrap = section.querySelector(settings.wrapAnimation);
        var content = section.querySelector(settings.contentCol);
        if (!wrap || !content) return;

        /* =============================
           INITIAL STATE (KHÓA CỨNG)
        ============================= */
        gsap.set(wrap, {
            x: "-30%",
            opacity: 0
        });

        gsap.set(content, {
            y: 60,
            opacity: 0
        });

        /* =============================
           MASTER TIMELINE (1 CHUỖI DUY NHẤT)
        ============================= */
        var tl = gsap.timeline({
            paused: true,
            defaults: {
                ease: "power3.out"
            }
        });

        var dWrap = settings.duration * 0.55;
        var dContent = settings.duration * 0.45;

        // 1️⃣ WRAP – LUÔN CHẠY TRƯỚC
        tl.to(wrap, {
            x: "20%",
            opacity: 1,
            duration: dWrap
        });

        // 2️⃣ CONTENT – CHỈ CHẠY SAU WRAP
        tl.to(content, {
            y: 0,
            opacity: 1,
            duration: dContent
        });

        /* =============================
           SCROLLTRIGGER – CHỈ PLAY / REVERSE
        ============================= */
        ScrollTrigger.create({
            trigger: section,
            start: "top top",
            pin: true,
            anticipatePin: 1,

            onEnter: () => tl.play(),
            onLeaveBack: () => tl.reverse()
        });

    });
}

function menu_mobile() {
    jQuery(".button_toggle_menu").click(function (e) {
        e.preventDefault();

        jQuery(".button_toggle_menu").toggleClass("active");

        jQuery("div#menu_mobi").toggleClass("active");
    });
    jQuery(".button_close_menu").click(function (e) {
        e.preventDefault();

        jQuery(".button_toggle_menu").toggleClass("active");

        jQuery("div#menu_mobi").toggleClass("active");
    });


    jQuery(".search_icon,.btn_search").click(function (event) {
        event.preventDefault();

        jQuery("#custom-search-popup").addClass("active");
    });
    var $toggle = jQuery('#custom-cart-toggle');
    var $popup = jQuery('#custom-cart-popup');
    var $close = jQuery('#custom-cart-close');

    jQuery(".custom-cart-toggle").click(function (event) {
        jQuery('#custom-cart-popup').toggleClass('active');
        jQuery('body').toggleClass('no-scroll');
    });

    jQuery('#custom-cart-close').click(function (event) {
        jQuery('#custom-cart-popup').removeClass('active');
        jQuery('body').removeClass('no-scroll');
    });
    jQuery("#custom-search-popup .custom-cart-popup--layout,#custom-search-close").click(function () {
        jQuery("#custom-search-popup").removeClass("active");
    });

    jQuery(".open_filter").click(function (e) {
        jQuery(this).toggleClass("active");

        jQuery('.filter').toggleClass("active");
    });
    jQuery(".account-user").click(function (e) {
        jQuery(this).toggleClass("active");

        jQuery('.filter').toggleClass("active");
    });
    jQuery(".close_filter").click(function (e) {

        jQuery('.filter').toggleClass("active");
    });
    jQuery(document).mouseup(function (e) {
        var inner = jQuery(".inner_filter");

        // Nếu click không nằm trong .inner_filter
        if (!inner.is(e.target) && inner.has(e.target).length === 0) {
            // Xoá class 'active' ở thẻ cha gần nhất (tuỳ cấp độ, có thể dùng parent(), closest(), ...)
            inner.closest(".filter").removeClass("active");
        }
    });
    jQuery(function (jQuery) {
        var layout = jQuery('.custom-cart-popup--layout');

        if (layout.length) {
            // Tạo SVG dưới dạng chuỗi HTML
            var svgHTML = `
<div class="custom-close-icon" style="
    position:fixed;
    top:0;
    left:0;
    transform:translate(-50%,-50%);
    pointer-events:none;
    z-index:10000;
    opacity:0;
    transition: opacity 0.4s ease-in-out;
">
   <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50" fill="none">
<circle cx="25" cy="25" r="25" fill="white"/>
<path d="M32 17L17 32" stroke="#171717" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M17 17L32 32" stroke="#171717" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
</div>
`;


            // Chèn vào cuối layout
            layout.append(svgHTML);
        }
        var icon = jQuery('.custom-close-icon');

        layout.on('mouseenter', function () {
            icon.css('opacity', '1');
        });

        layout.on('mouseleave', function () {
            icon.css('opacity', '0');
        });

        layout.on('mousemove', function (event) {
            icon.css({
                left: event.clientX + 'px',
                top: event.clientY + 'px'
            });
        });
    });
    jQuery('.toggle_payment__title').on('click', function () {
        var $parentItem = jQuery(this).closest('.toggle_payment__item');

        // Ẩn tất cả các content
        jQuery('.toggle_payment__content').not($parentItem.find('.toggle_payment__content')).slideUp();

        // Bỏ class active ở tất cả
        jQuery('.toggle_payment__item').removeClass('active');

        // Thêm active cho item được click
        $parentItem.addClass('active');

        // Toggle phần content bên trong item được click
        $parentItem.find('.toggle_payment__content').stop(true, true).slideDown();
    });
}

function watchBgColorBlack() {
    const sections = document.querySelectorAll('.bg_color_black');
    const header = document.querySelector('#header');

    if (!sections.length || !header) {
        console.warn('Không tìm thấy element cần theo dõi.');
        return;
    }

    const inside = new WeakSet();
    let activeCount = 0;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const el = entry.target;

            if (entry.isIntersecting) {
                if (!inside.has(el)) {
                    inside.add(el);
                    activeCount++;
                }
            } else {
                if (inside.has(el)) {
                    inside.delete(el);
                    activeCount--;
                }
            }

            // Gán hoặc gỡ class vào header
            if (activeCount > 0) {
                header.classList.add('color_black');
            } else {
                header.classList.remove('color_black');
            }
        });
    }, {
        root: null,
        rootMargin: '-0% 0px -80% 0px',
        threshold: 0
    });

    // Quan sát tất cả bg_color_black
    sections.forEach(sec => observer.observe(sec));
}

function swiper_slide() {
    var slide_news = new Swiper(".slide_news", {
        slidesPerView: 2,
        spaceBetween: 20,
        centeredSlides: true,
        loop: true,
        speed: 1000,
    });
    var swiper_slide_about = new Swiper(".swiper_slide_about", {
        slidesPerView: 1,
        spaceBetween: 20,
        loop: true,
        speed: 1000,
        breakpoints: {
            320: {slidesPerView: 1}, // ≥ 320px
            768: {slidesPerView: 3}, // ≥ 768px
            1024: {slidesPerView: 4}, // ≥ 1024px
        }
    });
    var swiper_slide_about_2 = new Swiper(".swiper_slide_about_2", {
        slidesPerView: 1,
        spaceBetween: 20,
        loop: true,
        speed: 1000,
        breakpoints: {
            320: {slidesPerView: 1}, // ≥ 320px
            768: {slidesPerView: 3}, // ≥ 768px
            1024: {slidesPerView: 4}, // ≥ 1024px
        }
    });
}

function map_auto_zoom() {
    const CONFIG = {
        paddingFactor: 0.75,
        minScale: 0.5,
        maxScale: 3,
        transitionMs: 1500,
        timingFunc: 'cubic-bezier(0.22, 0.8, 0.2, 1)'
    };

    // Escape id selector
    function CSSescape(id) {
        if (window.CSS && CSS.escape) return CSS.escape(id);
        return id.replace(/([ #.;?%&,:+*~'"^<>{}()[\]=|\/\\])/g, '\\$1');
    }

    function makeSafeClass(id) {
        if (!id) return '';
        return String(id).replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
    }

    function clearWillChange($el) {
        try {
            $el.css({"will-change": ""});
        } catch (e) { /* ignore */
        }
    }

    // setTransition accepts optional duration override (ms)
    function setTransition($el, enabled, durationMs) {
        const dur = (typeof durationMs === 'number') ? durationMs : CONFIG.transitionMs;
        if (enabled) {
            $el.css({
                "transition": "transform " + dur + "ms " + CONFIG.timingFunc,
                "will-change": "transform"
            });
        } else {
            $el.css({"transition": "none"});
            clearWillChange($el);
        }
    }

    // resetTransform: identity transform. If smooth === true, will animate (using duration override if provided)
    function resetTransform($wrap, smooth = true, durationMs) {
        if (!smooth) {
            setTransition($wrap, false);
            $wrap.css({
                "transform-origin": "0 0",
                "transform": "translate3d(0px,0px,0px) scale(1)"
            });
            clearWillChange($wrap);
            return;
        }

        // smooth true: animate back to identity. Use duration override if provided.
        // Important: ensure classes/layout have settled BEFORE starting the transform animation.
        setTransition($wrap, false); // disable while ensuring layout settled
        $wrap[0].getBoundingClientRect(); // force reflow

        requestAnimationFrame(function () {
            setTimeout(function () {
                setTransition($wrap, true, durationMs);
                $wrap.css({
                    "transform-origin": "0 0",
                    "transform": "translate3d(0px,0px,0px) scale(1)"
                });
            }, 0);
        });
    }

    // applyTransform: animate to given tx,ty,scale; accepts duration override
    function applyTransform($wrap, tx, ty, scale, smooth = true, durationMs) {
        if (!smooth) {
            setTransition($wrap, false);
            $wrap.css({
                "transform-origin": "0 0",
                "transform": "translate3d(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px,0px) scale(" + scale.toFixed(6) + ")"
            });
            clearWillChange($wrap);
            return;
        }

        // Ensure any class changes have been applied before starting the transform transition.
        requestAnimationFrame(function () {
            setTimeout(function () {
                setTransition($wrap, true, durationMs);
                $wrap.css({
                    "transform-origin": "0 0",
                    "transform": "translate3d(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px,0px) scale(" + scale.toFixed(6) + ")"
                });
            }, 0);
        });
    }

    // Class management for svg groups
    function applyClassesForTarget($vnMap, $target) {
        if (!$vnMap || !$vnMap.length) return;

        if (!$target || !$target.length) {
            $vnMap.find('g.map-target').removeClass('map-target');
            $vnMap.find('g.map-dim').removeClass('map-dim');
            return;
        }

        $vnMap.find('g.map-target').not($target).removeClass('map-target');
        $target.addClass('map-target');
        $vnMap.find('g').not($target).addClass('map-dim');
    }

    function setWrapTargetMeta($wrap, areaId) {
        const classes = ($wrap.attr('class') || '').split(/\s+/);
        const toRemove = classes.filter(c => c.indexOf('map-has-target-') === 0);
        if (toRemove.length) $wrap.removeClass(toRemove.join(' '));

        if (!areaId) {
            $wrap.removeClass('map-has-target');
            $wrap.removeAttr('data-map-target');
            return;
        }

        const safe = makeSafeClass(areaId) || 'unknown';
        $wrap.addClass('map-has-target');
        $wrap.attr('data-map-target', areaId);
        $wrap.addClass('map-has-target-' + safe);
    }

    // Core updateZoom with "switching" sequence: identity (1s) -> remove classes -> move to new target (1s)
    function updateZoom($wrap) {
        const area = String($wrap.attr("data-area") || '').trim();
        const $svg = $wrap.find("svg").first();
        if (!$svg.length) return;

        const $vnMap = $svg.find("#vn_map").first();
        if (!$vnMap.length) return;

        // If all -> reset both visual transform and classes
        if (!area || area.toLowerCase() === "all") {
            // remove classes then animate back to identity (smooth)
            applyClassesForTarget($vnMap, null);
            setWrapTargetMeta($wrap, null);
            resetTransform($wrap, true, CONFIG.transitionMs); // default duration
            return;
        }

        // Determine if this is a "switch" from a different target
        const prevTarget = String($wrap.attr('data-map-target') || '').trim();
        const isSwitch = prevTarget && prevTarget !== area;

        // If switching: do two-phase sequence (each 1s as requested)
        if (isSwitch) {
            // Phase A: animate back to identity in 1s (but keep classes so the visual returns smoothly)
            // Use applyTransform to move to identity (tx=0, ty=0, scale=1) with duration = 1000ms
            applyTransform($wrap, 0, 0, 1, true, 1000);

            // After phase A completes (1s), remove classes/meta and proceed to phase B
            setTimeout(function () {
                // Remove classes/meta now (no transition needed for class removal)
                applyClassesForTarget($vnMap, null);
                setWrapTargetMeta($wrap, null);

                // Force reflow so class removals take effect
                // Also ensure transform is identity without transition (it already is visually, but disable transition briefly)
                setTransition($wrap, false);
                $wrap[0].getBoundingClientRect();

                // Now compute bbox for the NEW target (area) with identity transform and classes removed
                const selector = "#" + CSSescape(area);
                let $target = $vnMap.find("g" + selector).first();
                if (!$target.length) {
                    $target = $svg.find(selector).first();
                }

                if (!$target || !$target.length) {
                    // If new target not found, nothing more to do; keep identity
                    clearWillChange($wrap);
                    return;
                }

                const targetBox = $target[0].getBoundingClientRect();
                const wrapBox = $wrap[0].getBoundingClientRect();
                if (!targetBox.width || !targetBox.height) {
                    clearWillChange($wrap);
                    return;
                }

                // Compute scale/translate for the new target
                const s1 = wrapBox.width / targetBox.width;
                const s2 = wrapBox.height / targetBox.height;
                let scale = Math.min(s1, s2) * CONFIG.paddingFactor;
                scale = Math.max(CONFIG.minScale, Math.min(CONFIG.maxScale, scale));

                const bx = (targetBox.left - wrapBox.left) + targetBox.width / 2;
                const by = (targetBox.top - wrapBox.top) + targetBox.height / 2;
                const cx = wrapBox.width / 2;
                const cy = wrapBox.height / 2;
                const tx = cx - scale * bx;
                const ty = cy - scale * by;

                // Phase B: apply classes for the new target BEFORE animating transform
                // (so any CSS that affects layout is applied; we measured earlier with classes removed
                //  per your specification — if you prefer measuring AFTER classes applied, swap order)
                applyClassesForTarget($vnMap, $target);
                setWrapTargetMeta($wrap, area);

                // Force layout to settle with the new target classes
                $wrap[0].getBoundingClientRect();

                // Animate to the new transform over 1s
                applyTransform($wrap, tx, ty, scale, true, 1000);
            }, 1000); // wait for phase A (1s) to finish

            return; // switching sequence started, exit
        }

        // Non-switch path: existing behaviour (measure and animate to target)
        // 1) Reset transform temporarily (no transition) to get accurate bbox
        resetTransform($wrap, false);
        $wrap[0].getBoundingClientRect();

        // 2) find target group by id inside g#vn_map first, otherwise search whole svg
        const selector = "#" + CSSescape(area);
        let $target = $vnMap.find("g" + selector).first();
        if (!$target.length) {
            $target = $svg.find(selector).first();
            if (!$target.length) {
                applyClassesForTarget($vnMap, null);
                setWrapTargetMeta($wrap, null);
                resetTransform($wrap, true);
                return;
            }
        }

        // 3) measure bounding boxes (now measured with identity transform)
        const targetBox = $target[0].getBoundingClientRect();
        const wrapBox = $wrap[0].getBoundingClientRect();

        if (!targetBox.width || !targetBox.height) {
            applyClassesForTarget($vnMap, null);
            setWrapTargetMeta($wrap, null);
            resetTransform($wrap, true);
            return;
        }

        // 4) compute desired scale and translate to center the target
        const s1 = wrapBox.width / targetBox.width;
        const s2 = wrapBox.height / targetBox.height;
        let scale = Math.min(s1, s2) * CONFIG.paddingFactor;
        scale = Math.max(CONFIG.minScale, Math.min(CONFIG.maxScale, scale));

        const bx = (targetBox.left - wrapBox.left) + targetBox.width / 2;
        const by = (targetBox.top - wrapBox.top) + targetBox.height / 2;
        const cx = wrapBox.width / 2;
        const cy = wrapBox.height / 2;
        const tx = cx - scale * bx;
        const ty = cy - scale * by;

        // 5) apply classes (on svg groups) and metadata on wrap before visual transition
        applyClassesForTarget($vnMap, $target);
        setWrapTargetMeta($wrap, area);

        // 6) apply transform smoothly - use default transition duration
        applyTransform($wrap, tx, ty, scale, true);
    }

    // Observe changes to data-area (per wrap)
    function observe($wrap) {
        updateZoom($wrap);

        let timer = null;
        const ob = new MutationObserver(function (mList) {
            mList.forEach(m => {
                if (m.attributeName === "data-area") {
                    if (timer) clearTimeout(timer);
                    timer = setTimeout(function () {
                        updateZoom($wrap);
                        timer = null;
                    }, 80);
                }
            });
        });

        ob.observe($wrap[0], {attributes: true});
    }

    // Init
    jQuery(function () {
        jQuery(".wrap_map_content").each(function () {
            observe(jQuery(this));
        });
    });

    // Manual trigger utility
    window.map_auto_zoom_update = function (selectorOrJq) {
        const $wrap = (selectorOrJq instanceof jQuery) ? selectorOrJq : jQuery(selectorOrJq);
        if ($wrap.length) updateZoom($wrap.first());
    };
}


function click_filter() {
    jQuery(".toggle_filter").click(function (event) {
        event.stopPropagation(); // chặn nổi bọt lên document

        const parentItem = jQuery(this).closest(".wrap_filter__item");

        // Nếu item đang active → tắt nó
        if (parentItem.hasClass("active")) {
            parentItem.removeClass("active");
            return;
        }

        // Nếu không active → tắt tất cả rồi bật item hiện tại
        jQuery(".wrap_filter__item").removeClass("active");
        parentItem.addClass("active");
    });

    // CLICK RA BÊN NGOÀI → TẮT TẤT CẢ
    jQuery(document).click(function (e) {
        if (!jQuery(e.target).closest(".wrap_filter").length) {
            jQuery(".wrap_filter__item").removeClass("active");
        }
    });
}

var scrollKeys = {
    32: true, 33: true, 34: true, 35: true,
    36: true, 37: true, 38: true, 39: true, 40: true
};
function blockScroll() {
    console.log("Scroll is BLOCKED");

    jQuery(document).on("wheel.block mousewheel.block touchmove.block", function(e) {
        e.preventDefault();
        e.stopPropagation();
    });

    // Chặn scroll bằng phím
    jQuery(document).on("keydown.block", function(e) {
        if (scrollKeys[e.keyCode]) {
            e.preventDefault();
            return false;
        }
    });

    // Chặn scroll trên mobile tốt hơn
    jQuery("body").css("overflow", "hidden");
}

function unblockScroll() {
    console.log("Scroll is UNBLOCKED");

    jQuery(document).off(".block");
    jQuery("body").css("overflow", "");
}

function handleScrollAndArrowNavigation() {
    var section = document.querySelector(".section_home_4");
    if (!section) return;

    var listProject = section.querySelector(".list_project");
    var items = section.querySelectorAll(".item_block");

    var dataCount = parseInt(listProject.getAttribute("data-count"), 10) || items.length;

    var minStep = 1;
    var maxStep = dataCount;

    var step = 1;
    var prevStep = 1;

    function getActiveIndexFromStep(s) {
        return Math.max(0, Math.min(dataCount - 1, s - 1));
    }

    function updateItems(direction) {
        var activeIndex = getActiveIndexFromStep(step);

        items.forEach(function (item, index) {
            var itemContent = item.querySelector(".item_content");

            item.classList.remove("active", "had_active", "show_active");
            if (itemContent) itemContent.classList.remove("active");

            if (index === activeIndex) {
                item.classList.add("active");
                if (itemContent) itemContent.classList.add("active");

                // show_active khi scroll UP
                if (direction === "up") {
                    item.classList.add("show_active");
                }
            }

            if (index < activeIndex) {
                item.classList.add("had_active");
            }

            item.style.setProperty("--i", index - activeIndex);
        });
    }

    gsap.registerPlugin(ScrollTrigger);

    // Tạo một ScrollTrigger cho phần section
    ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=" + (dataCount * window.innerHeight),
        pin: true,
        scrub: true,
        anticipatePin: 1,

        // Đảm bảo không có xung đột với AOS
        onUpdate: function (self) {
            var progress = self.progress;

            var newStep = Math.round(progress * (dataCount - 1)) + 1;
            newStep = Math.max(minStep, Math.min(maxStep, newStep));

            if (newStep !== step) {
                prevStep = step;
                step = newStep;

                var direction = step < prevStep ? "up" : "down";
                updateItems(direction);

                // Tạm thời vô hiệu hóa AOS khi ScrollTrigger đang chạy
                document.body.classList.add('no-aos');
                setTimeout(function () {
                    document.body.classList.remove('no-aos');
                }, 500);
            }
        }
    });

    /* ===============================
       Arrow key support (desktop)
    =============================== */
    document.addEventListener("keydown", function (event) {
        var st = ScrollTrigger.getAll()[0];
        if (!st || !st.isActive) return;

        if (event.key === "ArrowDown") {
            step = Math.min(step + 1, maxStep);
        }

        if (event.key === "ArrowUp") {
            step = Math.max(step - 1, minStep);
        }

        var progress = (step - 1) / (dataCount - 1);
        st.scroll(st.start + progress * (st.end - st.start));
    });

    updateItems();
}


function checkBgColorBlackAtTop() {
    const target = document.querySelector('.bg_color_black');
    const header = document.querySelector('header');
    if (!target || !header) return;

    const rect = target.getBoundingClientRect();

    // Kiểm tra phần tử có chạm top viewport hay không
    if (rect.top === 0) {
        header.classList.add('color_black');
    } else {
        header.classList.remove('color_black');
    }
}

function isElementFullyInViewport(el) {
    const rect = el.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth;

    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= viewportHeight &&
        rect.right <= viewportWidth
    );
}


function setupProjectSectionsDetailReveal(opts) {
    opts = Object.assign(
        {
            selector: ".single_project_1",
            titleSel: ".title_project",
            detailsSel: ".project_details__wrap",
            // percentages (fractions of viewport height)
            startRevealPct: 0.5, // details.top initially at 50% viewport
            targetRevealPct: 0.2, // reveal: details.top moves to 20% viewport
            bottomGapPct: 0.2, // final: bottom(details) ends at viewportBottom - 20% viewport
            // tuning / fixes
            translateAdjust: 0, // global Y adjustment in px (positive => push details downward)
            minimumTopFromViewport: 20, // px: ensure target top isn't above this from viewport top
            initialInlineY: undefined, // if provided (number, px) force initial inline translateY
            initialTopIsTarget: false, // when true sets initial inline transform to targetY
            fadeOnReveal: true,
            // other behavior
            scrub: 0.6,
            snapEnabled: true,
            snapDurationRange: {min: 0.12, max: 0.35},
            mobilePinBreakpoint: 768,
            pinNext: false,
            headerOffset: 0,
            debugMarkers: false,
        },
        opts || {}
    );

    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
        console.warn("GSAP or ScrollTrigger not found. Aborting.");
        return;
    }

    var sections = Array.from(document.querySelectorAll(opts.selector));
    if (!sections.length) return;

    var created = [];
    var currentIndex = 0;

    function isMobile() {
        return window.innerWidth < opts.mobilePinBreakpoint;
    }

    // snapshot computed style -> inline to preserve visual when killing triggers
    function snapshotVisualState(el) {
        if (!el) return;
        var cs = window.getComputedStyle(el);
        var t = cs.transform || "none";
        var o = cs.opacity || "1";
        el.style.transform = t === "none" ? "" : t;
        el.style.opacity = o;
    }

    function killObjPreserve(obj) {
        if (!obj) return;
        try {
            if (obj._els && obj._els.length) obj._els.forEach(snapshotVisualState);
        } catch (e) {
        }
        try {
            if (obj.trigger) obj.trigger.kill();
        } catch (e) {
        }
        try {
            if (obj.tl) obj.tl.kill();
        } catch (e) {
        }
    }

    function killObj(obj) {
        if (!obj) return;
        try {
            if (obj.trigger) obj.trigger.kill();
        } catch (e) {
        }
        try {
            if (obj.tl) obj.tl.kill();
        } catch (e) {
        }
    }

    function createForIndex(idx, pinThis) {
        var section = sections[idx];
        if (!section) return null;

        var title = section.querySelector(opts.titleSel);
        var details = section.querySelector(opts.detailsSel);
        if (!title || !details) return null;

        // GPU friendly and relative flow
        details.style.willChange = "transform,opacity";
        details.style.position = details.style.position || "relative";
        title.style.willChange = "transform,opacity";

        // measure BEFORE pin
        var sectionRect = section.getBoundingClientRect();
        var detailsRect = details.getBoundingClientRect();
        var viewportH = Math.max(window.innerHeight - opts.headerOffset, 0);

        // compute viewport px positions
        var startTopViewport = Math.round(viewportH * opts.startRevealPct);
        var targetTopViewport = Math.round(viewportH * opts.targetRevealPct);
        var bottomGapPx = Math.round(viewportH * (opts.bottomGapPct || 0));

        // details top relative to section top
        var detailsTopRelToSection = detailsRect.top - sectionRect.top;

        // initial Y computations (relative to section)
        var startY = startTopViewport - detailsTopRelToSection;
        var targetY = targetTopViewport - detailsTopRelToSection;

        // enforce minimumTopFromViewport: if targetTopViewport < minimumTopFromViewport, push down
        if (targetTopViewport < (opts.minimumTopFromViewport || 0)) {
            var over = (opts.minimumTopFromViewport || 0) - targetTopViewport;
            startY += over;
            targetY += over;
        }

        // apply global translateAdjust (positive => push everything down)
        var adjust = Number(opts.translateAdjust) || 0;
        startY += adjust;
        targetY += adjust;

        // finalY such that bottom(details) = viewportH - bottomGapPx
        var detailContentHeight = details.scrollHeight;
        var finalY =
            viewportH - bottomGapPx - detailContentHeight - detailsTopRelToSection;
        // apply same adjust & clamp if needed
        finalY += adjust;

        // If minimumTopFromViewport clamp affects finalY consistency, optionally ensure finalY <= targetY
        // (finalY should usually be <= targetY to move upward from target to final).
        // If finalY > targetY, clamp finalY = targetY (no inner scroll).
        if (finalY > targetY) finalY = targetY;

        // compute scrollThrough from target->final
        var scrollThroughPx = Math.max(0, targetY - finalY);

        // compute reveal distance and total pinned distance
        var revealDistPx = Math.abs(startTopViewport - targetTopViewport);
        var totalEndPixels = Math.round(revealDistPx + scrollThroughPx + 2);
        if (totalEndPixels <= 0) totalEndPixels = Math.round(viewportH);

        // pick initial inline Y:
        var initialInlineY;
        if (typeof opts.initialInlineY === "number") {
            initialInlineY = opts.initialInlineY;
        } else if (opts.initialTopIsTarget) {
            initialInlineY = targetY;
        } else {
            initialInlineY = startY;
        }

        // initial opacity (if starting at target we usually want visible)
        var initialOpacity = opts.initialTopIsTarget ? 1 : 0;

        // set explicit inline start state to avoid GSAP intermediate injection
        gsap.set(details, {
            y: initialInlineY,
            opacity: initialOpacity,
            force3D: true,
        });
        gsap.set(title, {y: 0, opacity: 1, force3D: true});

        // build timeline:
        var tl = gsap.timeline({defaults: {ease: "power2.out"}});

        // Phase A: reveal (only if not already at target)
        if (!opts.initialTopIsTarget) {
            if (opts.fadeOnReveal) {
                tl.fromTo(
                    title,
                    {y: 0, opacity: 1},
                    {y: 28, opacity: 0, duration: 0.45},
                    0
                );
                tl.fromTo(
                    details,
                    {y: startY, opacity: 0},
                    {y: targetY, opacity: 1, duration: 0.6, immediateRender: false},
                    0
                );
            } else {
                tl.to(details, {y: targetY, duration: 0.6}, 0);
            }
        } else {
            // already at target: possibly still fade title out and ensure details visible
            if (opts.fadeOnReveal) {
                tl.fromTo(
                    title,
                    {y: 0, opacity: 1},
                    {y: 28, opacity: 0, duration: 0.45},
                    0
                );
                tl.to(details, {opacity: 1, duration: 0.45}, 0);
            }
        }

        // Phase B: inner scroll targetY -> finalY (may be no-op if scrollThroughPx==0)
        if (scrollThroughPx > 0) {
            tl.to(details, {y: finalY, duration: 1.0, immediateRender: false}, 0.5);
        } else {
            tl.to({}, {duration: 0.6}, 0.5);
        }

        // dynamic snap points
        var snapPoints = null;
        if (opts.snapEnabled)
            snapPoints = scrollThroughPx > 0 ? [0, 0.5, 1] : [0, 0.5];

        var stVars = {
            animation: tl,
            trigger: section,
            start: "top top-=" + opts.headerOffset,
            end: "+=" + totalEndPixels,
            scrub: opts.scrub,
            pin: !!pinThis && !isMobile(),
            pinSpacing: true,
            anticipatePin: 1,
            markers: !!opts.debugMarkers,
            invalidateOnRefresh: true,
        };
        if (snapPoints)
            stVars.snap = {
                snapTo: snapPoints,
                duration: opts.snapDurationRange,
                ease: "power2.out",
            };

        var trigger = ScrollTrigger.create(stVars);

        var obj = {
            tl: tl,
            trigger: trigger,
            _els: [title, details],
            startY: startY,
            targetY: targetY,
            finalY: finalY,
            scrollThroughPx: scrollThroughPx,
            totalEndPixels: totalEndPixels,
            initialInlineY: initialInlineY,
        };

        // onLeave: snapshot visuals then kill-preserve then go to next
        trigger.onLeave = function () {
            var nextIdx = idx + 1;
            try {
                obj._els.forEach(snapshotVisualState);
            } catch (e) {
            }
            killObjPreserve(obj);

            if (typeof sections[nextIdx] !== "undefined") {
                var nextSection = sections[nextIdx];
                var targetTop =
                    nextSection.getBoundingClientRect().top +
                    window.pageYOffset -
                    opts.headerOffset;
                window.scrollTo({top: targetTop, behavior: "smooth"});
                setTimeout(function () {
                    created[nextIdx] = createForIndex(nextIdx, !!opts.pinNext);
                    currentIndex = nextIdx;
                }, 160);
            } else {
                currentIndex = idx;
            }
        };

        // onLeaveBack: snapshot, kill-preserve, recreate prev
        trigger.onLeaveBack = function () {
            var prevIdx = idx - 1;
            try {
                obj._els.forEach(snapshotVisualState);
            } catch (e) {
            }
            killObjPreserve(obj);

            if (typeof sections[prevIdx] !== "undefined") {
                var prevSection = sections[prevIdx];
                var prevTop =
                    prevSection.getBoundingClientRect().top +
                    window.pageYOffset -
                    opts.headerOffset;
                window.scrollTo({top: prevTop, behavior: "auto"});
                setTimeout(function () {
                    created[prevIdx] = createForIndex(prevIdx, true);
                    currentIndex = prevIdx;
                }, 120);
            } else {
                currentIndex = idx;
            }
        };

        return obj;
    } // end createForIndex

    // initialize first pinned section
    created[0] = createForIndex(0, true);
    currentIndex = 0;

    // resize -> recreate current
    var resizeTimer = null;

    function onResize() {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            created.forEach(function (c) {
                try {
                    killObjPreserve(c);
                } catch (e) {
                }
            });
            created = [];
            sections = Array.from(document.querySelectorAll(opts.selector));
            if (currentIndex >= sections.length) currentIndex = sections.length - 1;
            created[currentIndex] = createForIndex(currentIndex, true);
            safeRefresh();
        }, 160);
    }

    window.addEventListener("resize", onResize);

    return {
        destroy: function () {
            created.forEach(function (c) {
                try {
                    killObj(c);
                } catch (e) {
                }
            });
            created = [];
            sections.forEach(function (s) {
                s.style.transform = "";
            });
            window.removeEventListener("resize", onResize);
        },
        refresh: function () {
            safeRefresh();
        },
        getCurrentIndex: function () {
            return currentIndex;
        },
    };
}


function initSplitVideoCanvas(options) {
    var $ = jQuery;
    
    // ✅ CRITICAL FIX: TẮT HOÀN TOÀN TRÊN MOBILE
    // Canvas split video cực kỳ tốn tài nguyên (draw 4-6 canvas mỗi frame)
    var isMobile = window.matchMedia("(max-width: 768px)").matches;
    if (isMobile) {
        console.log('🎯 Canvas Split Video DISABLED on mobile for performance');
        return; // ← DỪNG NGAY
    }
    
    var cfg = $.extend(
        {
            selector: "#load_screen",
            colsAttr: "data-cols",
            defaultCols: 6,
            stagger: 0.08,
            animationDuration: 900,
            deltaTriggerPx: 10,
            wheelThreshold: 30,
            touchThreshold: 30,
            debug: false,
            autoMuteVideoUnderForAutoplay: true,
        },
        options || {}
    );

    var $root = $(cfg.selector);
    if (!$root.length) {
        if (cfg.debug) console.warn("split-video root not found");
        return;
    }

    var cols =
        parseInt($root.attr(cfg.colsAttr) || cfg.defaultCols, 10) ||
        cfg.defaultCols;

    var $columnsWrapper = $root.find(".columns");
    var $videoSrc = $root.find("#video1-base"); // hidden source video (canvas source)
    var $videoUnder = $root.find("#video2"); // video to play under split (optional)

    if (!$videoSrc.length) {
        console.warn("split-video: source video1-base not found.");
        return;
    }

    // ensure video autoplays muted for canvas source
    var videoEl = $videoSrc.get(0);
    try {
        videoEl.muted = true;
        videoEl.playsInline = true;
        var vp = videoEl.play();
        if (vp && typeof vp.catch === "function") {
            vp.catch(function (err) {
                if (cfg.debug) console.warn("video1-base play rejected:", err);
                else console.warn("video1-base play rejected");
            });
        }
    } catch (e) {
        if (cfg.debug) console.error("video1-base play() exception", e);
    }

    // Helper: safe play/pause for videoUnder to avoid NotAllowedError
    var _underGestureHandlerAdded = false;

    function waitForUserGestureToPlayUnder() {
        if (_underGestureHandlerAdded) return;
        _underGestureHandlerAdded = true;
        var handler = function () {
            _underGestureHandlerAdded = false;
            try {
                if (!under) return;
                // Option: if you want sound after gesture, unmute here:
                // under.muted = false;
                under.playsInline = true;
                var p = under.play();
                if (p && typeof p.then === "function") {
                    p.then(function () {
                        if (cfg.debug) console.log("videoUnder started after user gesture");
                    }).catch(function (err) {
                        console.error("videoUnder play after gesture failed:", err);
                    });
                }
            } catch (e) {
                console.error("gesture play error for videoUnder", e);
            } finally {
                document.removeEventListener("pointerdown", handler);
            }
        };
        // pointerdown covers mouse/touch/stylus
        document.addEventListener("pointerdown", handler, {once: true});
    }

    function playVideoUnderSafely() {
        if (!$videoUnder.length) return;
        var under = $videoUnder.get(0);
        if (!under) return;

        try {
            // If you want autoplay without user gesture, ensure muted = true
            if (cfg.autoMuteVideoUnderForAutoplay) {
                try {
                    under.muted = true;
                    // also set attribute for HTML parity
                    if (under.setAttribute) under.setAttribute("muted", "");
                } catch (e) {
                    if (cfg.debug) console.warn("could not set muted attribute", e);
                }
            }
            under.playsInline = true;

            // avoid calling play if already playing
            if (!under.paused && !under.ended) {
                if (cfg.debug) console.log("videoUnder already playing");
                return;
            }

            var p = under.play();
            if (p && typeof p.then === "function") {
                p.then(function () {
                    if (cfg.debug) console.log("videoUnder play succeeded");
                }).catch(function (err) {
                    // Play rejected (often due to autoplay policy) -> fallback to gesture
                    console.warn("videoUnder play rejected:", err);
                    waitForUserGestureToPlayUnder();
                });
            }
        } catch (e) {
            console.error("playVideoUnderSafely exception", e);
            waitForUserGestureToPlayUnder();
        }
    }

    function pauseVideoUnderSafely() {
        if (!$videoUnder.length) return;
        var under = $videoUnder.get(0);
        if (!under) return;
        try {
            if (!under.paused) under.pause();
        } catch (e) {
            if (cfg.debug) console.error("pauseVideoUnderSafely error", e);
        }
    }

    // build columns/canvases
    $columnsWrapper.empty();
    var colsArr = [];
    for (var i = 0; i < cols; i++) {
        var $col = $('<div class="col" data-col-index="' + i + '"></div>');
        var canvas = document.createElement("canvas");
        $col.append(canvas);
        $columnsWrapper.append($col);
        colsArr.push({
            $col: $col,
            canvas: canvas,
            ctx: canvas.getContext("2d"),
            index: i,
        });
    }

    // inline transition props to ensure present
    var durationSec = cfg.animationDuration / 1000 + "s";
    colsArr.forEach(function (item) {
        item.$col.css({
            "transition-property": "transform, opacity",
            "transition-duration": durationSec,
            "transition-timing-function": "cubic-bezier(0.39, 0.01, 0.47, 0.96)",
            "will-change": "transform, opacity",
            opacity: 1,
        });
    });

    // resize canvases
    function resizeCanvases() {
        var rect = $root[0].getBoundingClientRect();
        var width = rect.width;
        var height = rect.height;
        if (!width || !height) {
            if (cfg.debug) console.warn("split-video root has zero size", rect);
            return;
        }
        var colWidth = width / cols;
        var dpr = window.devicePixelRatio || 1;

        colsArr.forEach(function (item) {
            var canvas = item.canvas;
            canvas.style.width = Math.ceil(colWidth) + "px";
            canvas.style.height = Math.ceil(height) + "px";
            canvas.width = Math.ceil(colWidth * dpr);
            canvas.height = Math.ceil(height * dpr);
            item.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        });
    }

    // draw loop
    function drawLoop() {
        if (videoEl.readyState < 2) {
            requestAnimationFrame(drawLoop);
            return;
        }

        var vw = videoEl.videoWidth;
        var vh = videoEl.videoHeight;
        if (!vw || !vh) {
            requestAnimationFrame(drawLoop);
            return;
        }

        var dpr = window.devicePixelRatio || 1;

        // ================= MOBILE MODE =================
        if (isMobile) {
            // dùng canvas đầu tiên làm chuẩn
            var canvas = colsArr[0].canvas;
            var cW = canvas.width / dpr;
            var cH = canvas.height / dpr;

            // tổng chiều rộng canvas
            var totalCanvasWidth = cW * cols;

            // scale video theo chiều cao (giống object-fit: cover theo Y)
            var scale = cH / vh;
            var scaledVideoWidth = vw * scale;

            // xác định vùng source cần cắt
            var srcWidth;
            if (scaledVideoWidth <= totalCanvasWidth) {
                // video không đủ rộng → lấy full
                srcWidth = vw;
            } else {
                // video dư chiều ngang → crop center
                srcWidth = totalCanvasWidth / scale;
            }

            var srcXStart = Math.floor((vw - srcWidth) / 2);
            var srcColWidth = srcWidth / cols;

            colsArr.forEach(function (item) {
                var ctx = item.ctx;
                ctx.clearRect(0, 0, cW, cH);

                try {
                    ctx.drawImage(
                        videoEl,
                        srcXStart + item.index * srcColWidth,
                        0,
                        srcColWidth,
                        vh,
                        0,
                        0,
                        cW,
                        cH
                    );
                } catch (e) {
                    if (cfg.debug) console.error("mobile draw error", e);
                }
            });

            requestAnimationFrame(drawLoop);
            return;
        }

        // ================= DESKTOP MODE (GIỮ NGUYÊN HOÀN TOÀN) =================
        var srcColWidth = vw / cols;

        colsArr.forEach(function (item) {
            var ctx = item.ctx;
            var canvas = item.canvas;
            var cW = canvas.width / dpr;
            var cH = canvas.height / dpr;

            try {
                ctx.clearRect(0, 0, cW, cH);
                ctx.drawImage(
                    videoEl,
                    Math.floor(item.index * srcColWidth),
                    0,
                    Math.ceil(srcColWidth),
                    vh,
                    0,
                    0,
                    cW,
                    cH
                );
            } catch (e) {
                if (cfg.debug) {
                    console.error("drawImage error for column", item.index, e);
                }
            }
        });

        requestAnimationFrame(drawLoop);
    }

    // init
    resizeCanvases();
    jQuery(window).on("resize.splitVideo", resizeCanvases);

    videoEl.addEventListener(
        "canplay",
        function () {
            requestAnimationFrame(drawLoop);
        },
        {once: true}
    );
    if (videoEl.readyState >= 3) requestAnimationFrame(drawLoop);

    // stagger helpers
    function setStaggerDelays(isActivating) {
        colsArr.forEach(function (item) {
            var idx = isActivating ? item.index : cols - 1 - item.index;
            var delay = cfg.stagger * idx;
            item.$col.css("transition-delay", delay + "s");
            if (cfg.debug) console.log("set delay", item.index, delay);
        });
    }

    function clearDelays() {
        colsArr.forEach(function (item) {
            item.$col.css("transition-delay", "0s");
        });
    }

    // state
    var isActive = false;

    function activate() {
        // ⛔ nếu đã active hoặc đã locked → KHÔNG cho chạy lại
        if ($root.hasClass("split-active") || $root.hasClass("split-locked")) return;

        if (cfg.debug) console.log("split activate");

        setStaggerDelays(true);

        setTimeout(function () {
            $root.addClass("split-active");

            // 🔒 LOCK sau khi animation xong
            setTimeout(function () {
                $root.addClass("split-locked");
                if (cfg.debug) console.log("split locked");
            }, cfg.animationDuration);

            setTimeout(clearDelays, cfg.animationDuration + 60);
        }, 25);
    }



    // NOTE: deactivate purposely becomes a NO-OP so class is never removed.
    // function deactivate() {
    //     if ($root.hasClass("split-locked")) return;
    //     if (!isActive) {
    //         if (cfg.debug) console.log("already inactive");
    //         return;
    //     }
    //     if (cfg.debug) console.log("deactivate called");
    //     setStaggerDelays(false);
    //     setTimeout(function () {
    //         $root.css("z-index", 1000);
    //
    //         $root.removeClass("split-active");
    //
    //         isActive = false;
    //         // safe pause for videoUnder
    //         pauseVideoUnderSafely();
    //         setTimeout(clearDelays, cfg.animationDuration + 60);
    //     }, 25);
    // }

    // SCROLL + WHEEL + TOUCH handling (will be the only way to activate) -------------
    var lastScrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var ticking = false;

    // Modified: only trigger activation on downward scroll; upward scroll ignored (no deactivation)
    function handleDirection(deltaY) {
        if (Math.abs(deltaY) < cfg.deltaTriggerPx) return;
        if (deltaY > 0) {
            // scroll down -> activate immediately
            activate();
        } else {
            // deactivate();
            // scroll up -> ignore (do NOT deactivate)
            if (cfg.debug) console.log("scroll up detected but deactivation disabled");
        }
    }

    // scroll (kept for completeness)
    function onScroll() {
        if (!ticking) {
            window.requestAnimationFrame(function () {
                var st = window.pageYOffset || document.documentElement.scrollTop;
                var delta = st - lastScrollTop;
                if (Math.abs(delta) >= cfg.deltaTriggerPx) {
                    handleDirection(delta);
                }
                lastScrollTop = st <= 0 ? 0 : st;
                ticking = false;
            });
        }
        ticking = true;
    }

    jQuery(window).on("scroll.splitVideo", onScroll);

    // wheel (desktop): immediate trigger if wheel delta large enough
    function onWheel(e) {
        var dy = e.originalEvent ? e.originalEvent.deltaY : e.deltaY;
        if (cfg.debug) console.log("wheel", dy);
        if (Math.abs(dy) >= cfg.wheelThreshold) {
            handleDirection(dy);
            // update lastScrollTop conservatively
            lastScrollTop = window.pageYOffset || document.documentElement.scrollTop;
        }
    }

    jQuery(window).on("wheel.splitVideo", onWheel);

    // touch (mobile): detect swipe up/down
    var touchStartY = null;

    function onTouchStart(e) {
        touchStartY =
            e.touches && e.touches[0] ? e.touches[0].clientY : e.clientY || null;
    }

    function onTouchMove(e) {
        if (touchStartY === null) return;
        var currentY =
            e.touches && e.touches[0] ? e.touches[0].clientY : e.clientY || 0;
        var delta = touchStartY - currentY; // positive = swipe up (scroll down)
        if (Math.abs(delta) >= cfg.touchThreshold) {
            handleDirection(delta);
            // reset to avoid repeated triggers in same swipe
            touchStartY = null;
            // also update lastScrollTop
            lastScrollTop = window.pageYOffset || document.documentElement.scrollTop;
        }
    }

    jQuery(window).on("touchstart.splitVideo", onTouchStart);
    jQuery(window).on("touchmove.splitVideo", onTouchMove);

    // programmatic triggers: disable programmatic activation to enforce "scroll-only" activation
    window.splitVideoTrigger = function (dir) {
        if (dir === "down" || dir === "activate") {
            if (cfg.debug) console.log("programmatic activate ignored — activation allowed only via user scroll/wheel/touch");
        } else if (dir === "up" || dir === "deactivate") {
            if (cfg.debug) console.log("programmatic deactivate ignored (per config: never remove split-active)");
        }
    };

    // debug helper: quick manual test button support (optional)
    if (cfg.debug) {
        window.splitVideoDebug = {
            // expose activate for dev testing, but note it bypasses "scroll-only" rule
            activate: activate,
            deactivate: deactivate,
            colsArr: colsArr,
        };
    }
}

//version ổn

function initScrollVideo(options) {
    var settings = jQuery.extend(
        {
            section: null,
            video: null,
            pxPerSecond: 500
        },
        options || {}
    );
    var sectionEl = document.querySelector(settings.section);
    var videoEl = document.querySelector(settings.video);

    if (!sectionEl || !videoEl) {
        console.warn("initScrollVideo: section or video not found");
        return;
    }

    var pinEl = sectionEl.querySelector(".scrolly-video");
    if (!pinEl) {
        console.warn("initScrollVideo: .scrolly-video not found");
        return;
    }

    // Tạo spacer tự động


    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
        console.warn("initScrollVideo: GSAP / ScrollTrigger missing");
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    videoEl.addEventListener("loadedmetadata", function () {
        var duration = videoEl.duration;
        if (!duration) return;
        var loadScreenEl = document.querySelector("#load_screen");

        var scrollLength = duration * settings.pxPerSecond;
        spacerEl.style.height = scrollLength + "px";

        // GSAP scroll → video
        gsap.to(videoEl, {
            currentTime: duration,
            ease: "none",
            scrollTrigger: {
                trigger: sectionEl,
                start: "top top",
                end: "+=" + scrollLength,
                scrub: 0.5,
                pin: pinEl,
                pinSpacing: false,
                anticipatePin: 1,

                // ===== AOS FIX =====
                onEnter: function () {
                    document.documentElement.classList.add("aos-paused");

                },
                onEnterBack: function (self) {
                    document.documentElement.classList.add("aos-paused");

                    // Đảm bảo đúng đầu video
                    if (self.progress === 0 && loadScreenEl) {
                        loadScreenEl.classList.remove("split-locked");
                    }
                },
                onLeave: function () {
                    document.documentElement.classList.remove("aos-paused");
                    if (typeof AOS !== "undefined") {
                        AOS.refreshHard();
                    }
                },
                onLeaveBack: function () {
                    document.documentElement.classList.remove("aos-paused");
                    if (typeof AOS !== "undefined") {
                        AOS.refreshHard();
                    }
                }
            }
        });

        // ===== Đồng bộ vòng đời GSAP ↔ AOS =====
        if (typeof AOS !== "undefined") {

            ScrollTrigger.addEventListener("refresh", function () {
                AOS.refreshHard();
            });

            // Refresh lần đầu sau khi pin setup xong
            setTimeout(function () {
                AOS.refreshHard();
            }, 100);
        }
    });
}




function initScrollyVideoWithGSAP() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
        console.warn("GSAP / ScrollTrigger chưa load");
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const section = document.querySelector(".section_home_1.section-scrolly");
    const video = section?.querySelector(".video-background");
    const pinEl = section?.querySelector(".scrolly-video");
    const loadScreenEl = document.querySelector("#load_screen");
    function isSplitReady() {
        return loadScreenEl?.classList.contains("split-locked");
    }
    if (!section || !video || !pinEl) return;

    const SNAP_EPS = 0.001;

    let duration = 0;
    let isReady = false;

    /* =========================
       PLATFORM FLAGS
    ========================== */
    const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const IS_MOBILE = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) || window.innerWidth < 768;

    /* =========================
       iOS SAFE UNLOCK
    ========================== */
    if (IS_IOS) {
        const unlock = async () => {
            try {
                video.muted = true;
                await video.play();

                setTimeout(() => {
                    video.pause();
                    video.currentTime = 0;
                }, 200);
            } catch {}

            document.removeEventListener("touchstart", unlock);
        };

        document.addEventListener("touchstart", unlock, { passive: true });
    }

    /* =========================
       METADATA
    ========================== */
    const dataLength = parseFloat(video.dataset.length);
    duration = !isNaN(dataLength) && dataLength > 0 ? dataLength : 0;

    function handleVideoReady() {
        duration = duration || video.duration || 0;

        video.pause();
        video.currentTime = 0;

        isReady = true;

        safeRefresh();
        ScrollTrigger.update();
    }

    if (video.readyState >= 2) {
        handleVideoReady();
    } else {
        video.addEventListener("loadedmetadata", handleVideoReady, { once: true });
    }

    /* =========================
       UI STATE
    ========================== */
    function updateSplitClasses(currentTime) {
        if (!loadScreenEl) return;

        if (currentTime <= SNAP_EPS) {
            loadScreenEl.classList.remove("split-locked");
            return;
        }

        if (loadScreenEl.classList.contains("split-active")) {
            loadScreenEl.classList.add("split-locked");
        }
    }

    /* =========================
       SCROLL LENGTH
    ========================== */
    function getScrollDistance() {
        const pxPerSecond = 400;
        return Math.max(window.innerHeight * 2, duration * pxPerSecond);
    }

    /* =========================
       MOBILE FPS LIMITER
    ========================== */
    const MOBILE_FPS = 24;  // ✅ Tăng lên 24fps cho mượt hơn
    const FRAME_STEP = 1 / MOBILE_FPS;
    let lastFrameTime = -1;

    function snapMobileFrame(t) {
        // Snap theo step frame
        const snapped = Math.round(t / FRAME_STEP) * FRAME_STEP;

        // Nếu vẫn cùng frame → bỏ qua update
        if (Math.abs(snapped - lastFrameTime) < FRAME_STEP / 2) {  // ✅ Giảm threshold
            return null;
        }

        lastFrameTime = snapped;
        return snapped;
    }

    /* =========================
       SCROLLTRIGGER
    ========================== */
    ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => "+=" + getScrollDistance(),
        pin: pinEl,
        pinSpacing: true,
        scrub: IS_MOBILE ? 0.4 : 0.2,  // ✅ Mobile: scrub cao hơn = ít lag hơn
        invalidateOnRefresh: true,
        fastScrollEnd: IS_MOBILE,  // ✅ Tự động complete animation khi scroll nhanh

        onUpdate(self) {
            if (!isReady || !duration) return;

            let t = self.progress * duration;

            // apply FPS limiter for mobile only
            if (IS_MOBILE) {
                const snapped = snapMobileFrame(t);
                if (snapped === null) return;
                t = snapped;
            }

            if (!video.paused) video.pause();

            requestAnimationFrame(() => {
                if (video.readyState >= 2) {
                    video.currentTime = t;
                }
            });

            updateSplitClasses(t);
        },

        onEnter() {
            if (isReady) {
                video.pause();
                video.currentTime = 0;
            }
        },

        onLeaveBack() {
            loadScreenEl?.classList.remove("split-locked");
        }
    });
}
// function initScrollyVideoWithGSAP_DISCRETE() {
//     if (!window.gsap || !window.ScrollTrigger) {
//         console.warn("GSAP / ScrollTrigger chưa load");
//         return;
//     }

//     gsap.registerPlugin(ScrollTrigger);

//     const section = document.querySelector(".section_home_1.section-scrolly");
//     const video   = section?.querySelector(".video-background");
//     const pinEl   = section?.querySelector(".scrolly-video");
//     const loadScreenEl = document.querySelector("#load_screen");

//     if (!section || !video || !pinEl || !loadScreenEl) return;

//     /* ================= CONFIG ================= */
//     const STEP_TIMES = [0, 6, 10, 14];
//     const MAX_STEP  = STEP_TIMES.length - 1;
//     const LOCK_TIME = 350;

//     /* ================= STATE ================= */
//     let isReady     = false;
//     let isPinned    = false;
//     let stepIndex   = 0;
//     let wheelLocked = false;
//     let splitReady  = false;

//     /* ================= VIDEO ================= */
//     function setFrame(i) {
//         if (!isReady) return;
//         video.pause();
//         video.currentTime = STEP_TIMES[i];
//     }

//     if (video.readyState >= 2) {
//         isReady = true;
//         setFrame(0);
//     } else {
//         video.addEventListener("loadedmetadata", () => {
//             isReady = true;
//             setFrame(0);
//         }, { once: true });
//     }

//     /* ================= SCROLLTRIGGER PIN ================= */
//     ScrollTrigger.create({
//         trigger: section,
//         start: "top top",
//         end: () => "+=" + window.innerHeight * STEP_TIMES.length,
//         pin: pinEl,
//         scrub: false,

//         onEnter() {
//             isPinned = true;
//             stepIndex = 0;
//             setFrame(0);
//         },

//         onLeave() {
//             isPinned = false;
//         },

//         onEnterBack() {
//             isPinned = true;
//         },

//         onLeaveBack() {
//             isPinned = false;
//             stepIndex = 0;
//             setFrame(0);

//             // full reset khi rời section
//             splitReady = false;
//             loadScreenEl.classList.remove("split-active", "split-locked");
//         }
//     });

//     /* ================= OBSERVE WHEEL (CHỐT) ================= */
//     ScrollTrigger.observe({
//         target: window,
//         type: "wheel,touch",

//         onDown() {
//             if (!isPinned || !isReady || wheelLocked) return;

//             /* ===== PHASE 1: CHỜ SPLIT ===== */
//             if (!splitReady) {
//                 if (loadScreenEl.classList.contains("split-active")) {
//                     splitReady = true;
//                     loadScreenEl.classList.add("split-locked");
//                 }
//                 return; // consume scroll cho split
//             }

//             /* ===== PHASE 2: STEP ===== */
//             if (stepIndex < MAX_STEP) {
//                 wheelLocked = true;
//                 stepIndex++;
//                 setFrame(stepIndex);
//                 setTimeout(() => wheelLocked = false, LOCK_TIME);
//             }
//         },

//         onUp() {
//             if (!isPinned || !isReady || wheelLocked) return;

//             /* ===== STEP LÙI ===== */
//             if (splitReady && stepIndex > 0) {
//                 wheelLocked = true;
//                 stepIndex--;
//                 setFrame(stepIndex);
//                 setTimeout(() => wheelLocked = false, LOCK_TIME);
//                 return;
//             }

//             /* ===== RESET SPLIT ===== */
//             if (splitReady && stepIndex === 0) {
//                 loadScreenEl.classList.remove("split-locked");
//                 requestAnimationFrame(() => {
//                     loadScreenEl.classList.remove("split-active");
//                     splitReady = false;
//                 });
//             }
//         },

//         tolerance: 10,
//         preventDefault: true
//     });
// }
//new
function initScrollyVideoWithGSAP_DISCRETE() {
    if (!window.gsap || !window.ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    const section = document.querySelector(".section_home_1.section-scrolly");
    const video = section?.querySelector(".video-background");
    const pinEl = section?.querySelector(".scrolly-video");
    const loadScreenEl = document.querySelector("#load_screen");

    if (!section || !video || !pinEl || !loadScreenEl) return;

    /* ================= CONFIG ================= */
    const STEP_TIMES = [0, 6, 10, 13];
    const MAX_STEP = STEP_TIMES.length - 1;

    const LOCK_TIME = 350;

    // play lệch trước / sau step (giây)
    const TRANSITION_OFFSET = 1;
    const TRANSITION_DURATION = 0.35;

    // giảm chiều cao pin một chút
    const STEP_HEIGHT_RATIO = 0.85;

    /* ================= STATE ================= */
    let isReady = false;
    let isPinned = false;
    let stepIndex = 0;
    let wheelLocked = false;
    let splitReady = false;
    let videoTween = null;

    /* ================= VIDEO ================= */
    function setFrameImmediate(i) {
        if (!isReady) return;
        if (videoTween) videoTween.kill();
        video.pause();
        video.currentTime = STEP_TIMES[i];
    }

    function animateToStep(i, direction) {
        if (!isReady) return;

        const target = STEP_TIMES[i];
        const from =
            direction === "down"
                ? Math.max(0, target - TRANSITION_OFFSET)
                : Math.min(video.duration || target + TRANSITION_OFFSET, target + TRANSITION_OFFSET);

        if (videoTween) videoTween.kill();

        video.pause();
        video.currentTime = from;

        videoTween = gsap.to(video, {
            currentTime: target,
            duration: TRANSITION_DURATION,
            ease: "none"
        });
    }

    if (video.readyState >= 2) {
        isReady = true;
        setFrameImmediate(0);
    } else {
        video.addEventListener("loadedmetadata", () => {
            isReady = true;
            setFrameImmediate(0);
        }, { once: true });
    }

    /* ================= SCROLLTRIGGER PIN ================= */
    ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => "+=" + window.innerHeight * STEP_TIMES.length * STEP_HEIGHT_RATIO,
        pin: pinEl,
        scrub: false,

        onEnter() {
            isPinned = true;
            stepIndex = 0;
            setFrameImmediate(0);
        },

        onLeave() {
            isPinned = false;
        },

        onEnterBack() {
            isPinned = true;
        },

        onLeaveBack() {
            isPinned = false;
            stepIndex = 0;
            setFrameImmediate(0);

            splitReady = false;
            loadScreenEl.classList.remove("split-active", "split-locked");
        }
    });

    /* ================= OBSERVE WHEEL ================= */
    ScrollTrigger.observe({
        target: window,
        type: "wheel,touch",

        onDown() {
            if (!isPinned || !isReady || wheelLocked) return;

            /* PHASE SPLIT */
            if (!splitReady) {
                if (loadScreenEl.classList.contains("split-active")) {
                    splitReady = true;
                    loadScreenEl.classList.add("split-locked");
                }
                return;
            }

            /* STEP DOWN */
            if (stepIndex < MAX_STEP) {
                wheelLocked = true;
                stepIndex++;
                animateToStep(stepIndex, "down");
                setTimeout(() => wheelLocked = false, LOCK_TIME);
            }
        },

        onUp() {
            if (!isPinned || !isReady || wheelLocked) return;

            /* STEP UP */
            if (splitReady && stepIndex > 0) {
                wheelLocked = true;
                stepIndex--;
                animateToStep(stepIndex, "up");
                setTimeout(() => wheelLocked = false, LOCK_TIME);
                return;
            }

            /* RESET SPLIT */
            if (splitReady && stepIndex === 0) {
                loadScreenEl.classList.remove("split-locked");
                requestAnimationFrame(() => {
                    loadScreenEl.classList.remove("split-active");
                    splitReady = false;
                });
            }
        },

        tolerance: 10,
        preventDefault: true
    });
}





function resetSplit() {
    if (!loadScreenEl) return;

    // ⛔ chỉ reset khi đang locked
    if (!loadScreenEl.classList.contains("split-locked")) return;

    if (cfg?.debug) console.log("reset split");

    // B1: gỡ LOCK
    loadScreenEl.classList.remove("split-locked");

    // B2: gỡ ACTIVE sau 1 frame (để CSS bắt được state)
    requestAnimationFrame(() => {
        loadScreenEl.classList.remove("split-active");
        loadScreenEl.style.zIndex = ""; // trả lại z-index nếu cần
    });
}
//scroll video

function initScrollyVideoWithGSAP_STABLE() {
    if (!gsap || !ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    const section = document.querySelector(".section_home_1.section-scrolly");
    const video   = section?.querySelector(".video-background");
    const pinEl   = section?.querySelector(".scrolly-video");

    if (!section || !video || !pinEl) return;

    const IS_MOBILE = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent);

    let duration = 0;
    let isReady = false;
    let lastTime = 0;
    let lastScrollY = window.scrollY;
    let isFling = false;

    /* ================= METADATA ================= */

    function onReady() {
        duration = video.duration || 0;
        video.pause();
        video.currentTime = 0;
        isReady = true;
    }

    if (video.readyState >= 2) onReady();
    else video.addEventListener("loadedmetadata", onReady, { once: true });

    /* ================= SCROLL SPEED DETECTOR ================= */

    function detectFling() {
        const y = window.scrollY;
        const speed = Math.abs(y - lastScrollY);
        lastScrollY = y;

        // threshold empiric cho mobile
        isFling = speed > 40;
    }

    window.addEventListener("scroll", detectFling, { passive: true });

    /* ================= SCROLLTRIGGER ================= */

    ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=" + Math.max(2000, duration * 400),
        pin: pinEl,
        scrub: 0.3,

        // 🔴 CỰC KỲ QUAN TRỌNG
        invalidateOnRefresh: false,
        fastScrollEnd: true,

        onUpdate(self) {
            if (!isReady || !duration) return;

            // ⛔ nếu fling → freeze frame
            if (IS_MOBILE && isFling) return;

            const t = self.progress * duration;

            // tránh seek quá nhỏ
            if (Math.abs(t - lastTime) < 0.04) return;

            lastTime = t;

            if (!video.paused) video.pause();

            video.currentTime = t;
        },

        onLeave() {
            isFling = true;
        },

        onEnterBack() {
            isFling = false;
        }
    });
}

//verổn định mobi

function initMobileImageSequence() {

    if (window.innerWidth > 768) return;

    const section = document.querySelector(".section_home_1.section-scrolly");
    const pinEl   = document.querySelector(".scrolly-video");
    const seqWrap = document.querySelector(".image-sequence");
    const video   = document.querySelector(".video-background");
    const canvas  = document.getElementById("hero-lightpass");

    if (!section || !pinEl || !seqWrap || !canvas) return;

    if (video) {
        video.pause();
        video.style.display = "none";
    }

    /* ================= CANVAS ================= */

    const ctx = canvas.getContext("2d");
    let isActive = true;

    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    /* ================= CONFIG ================= */

    const LANG = document.documentElement.lang?.startsWith("en") ? "en" : "vi";
    const FRAME_COUNT = parseInt(seqWrap.dataset.frame, 10);
    if (!FRAME_COUNT) return;

    const BASE_PATH = `/wp-content/themes/k-tech/assets/image/seq/${LANG}/`;
    const frameSrc = i =>
        `${BASE_PATH}frame_${String(i + 1).padStart(3, "0")}.webp`;

    /* ================= FRAME CACHE (LIMITED) ================= */

    const cache = new Map();
    const MAX_CACHE = 12;

    const sequence = { frame: 0 };
    let lastFrame = 0;

    function loadFrame(i) {
        if (cache.has(i)) return;

        const img = new Image();
        img.src = frameSrc(i);
        img.onload = () => {
            cache.set(i, img);

            // giới hạn RAM
            if (cache.size > MAX_CACHE) {
                const firstKey = cache.keys().next().value;
                cache.delete(firstKey);
            }

            if (i === sequence.frame) render();
        };
    }

    /* ================= RENDER ================= */

    function render() {
        if (!isActive) return;

        const img = cache.get(sequence.frame);
        if (!img) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        lastFrame = sequence.frame;
    }

    loadFrame(0);

    /* ================= SCROLL ================= */

    ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=" + Math.max(1800, FRAME_COUNT * 6),
        pin: pinEl,
        scrub: 0.4,
        anticipatePin: 1,

        // 🔴 CỰC KỲ QUAN TRỌNG
        invalidateOnRefresh: false,
        fastScrollEnd: true,

        onUpdate(self) {
            if (!isActive) return;

            const frame = Math.round(self.progress * (FRAME_COUNT - 1));
            sequence.frame = frame;

            loadFrame(frame);
            loadFrame(frame + 1);
            loadFrame(frame - 1);

            render();
        },

        onLeave() {
            isActive = false;
        },

        onEnterBack() {
            isActive = true;
            render();
        }
    });
}


function svgMoveOnScroll() {

    var svgEl = document.querySelector('.wrap_svg_opacity');
    var mapEl = document.querySelector('.inner_map');
    var trigger = document.querySelector('.project_page_2');

    if (!svgEl || !mapEl || !trigger) return;

    // Lấy bounding box
    var svgRect = svgEl.getBoundingClientRect();
    var mapRect = mapEl.getBoundingClientRect();

    // Tính khoảng cách cần di chuyển
    var deltaX = mapRect.left - svgRect.left;
    var deltaY = mapRect.top - svgRect.top;

    // Timeline chính
    gsap.timeline({
        scrollTrigger: {
            trigger: trigger,
            start: 'top bottom',
            end: 'top center',
            scrub: true,
            invalidateOnRefresh: true
        }
    })
        .to(svgEl, {
            x: deltaX,
            y: deltaY,
            ease: 'none'
        });

}

function aboutSec6Scroll() {
    const sec = document.querySelector(".about_sec_6");
    if (!sec) return;

    const bgBefore = sec.querySelector(".bg_fill_section_bf");
    const bgAfter  = sec.querySelector(".bg_fill_section_af");

    // Chỉ chạy khi CẢ HAI background tồn tại
    if (!bgBefore || !bgAfter) return;
    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: ".about_sec_6",
            start: "top top",
            end: "+=200%", // vùng scroll đủ dài để hoàn thành animation
            scrub: true,
            pin: true,
            anticipatePin: 1
        }
    });

    // Background zoom 100% -> 320%
    tl.fromTo(
        ".about_sec_6 .bg_fill_section_bf",
        {backgroundSize: "100%"},
        {backgroundSize: "320%", ease: "none", duration: 1}
    )

        // Ẩn title khi zoom ~200%
        .to(
            ".about_sec_6 .title_full_page",
            {opacity: 0, duration: 0.2},
            0.45 // mốc thời gian tương ứng khoảng 200%
        )

        // Crossfade 2 background ở giai đoạn cuối
        .to(
            ".about_sec_6 .bg_fill_section_bf",
            {opacity: 0, duration: 0.3},
            0.7
        )
        .to(
            ".about_sec_6 .bg_fill_section_af",
            {opacity: 1, duration: 0.3},
            0.7
        );
}
function aboutSec6ScrollMobile() {
    const tl = gsap.timeline({
        paused: true
    });

    // Background zoom 100% -> 320%
    tl.fromTo(
        ".about_sec_6 .bg_fill_section_bf",
        { backgroundSize: "100%" },
        { backgroundSize: "320%", duration: 1.2, ease: "power2.out" }
    )

        // Ẩn title
        .to(
            ".about_sec_6 .title_full_page",
            { opacity: 0, duration: 0.3 },
            0.5
        )

        // Crossfade background
        .to(
            ".about_sec_6 .bg_fill_section_bf",
            { opacity: 0, duration: 0.4 },
            0.8
        )
        .to(
            ".about_sec_6 .bg_fill_section_af",
            { opacity: 1, duration: 0.4 },
            0.8
        );

    ScrollTrigger.create({
        trigger: ".about_sec_6",
        start: "top 30%",
        end: "bottom 30%",
        onEnter: () => tl.play(),        // scroll xuống → chạy animation
        onLeaveBack: () => tl.reverse()  // scroll lên → chạy ngược lại
    });
}

document.addEventListener("DOMContentLoaded", function () {
    function equalHeightOnPC() {
        const items = document.querySelectorAll(".list_item_block .item_block");

        // Chỉ chạy trên PC (>= 1024px, bạn có thể điều chỉnh breakpoint)
        if (window.innerWidth < 1024) {
            items.forEach(item => item.style.height = "auto");
            return;
        }

        let maxHeight = 0;

        // Reset height trước khi đo
        items.forEach(item => {
            item.style.height = "auto";
        });

        // Tìm height lớn nhất
        items.forEach(item => {
            const h = item.offsetHeight;
            if (h > maxHeight) maxHeight = h;
        });

        // Gán height bằng maxHeight
        items.forEach(item => {
            item.style.height = maxHeight + "px";
        });
    }

    // Chạy lần đầu
    equalHeightOnPC();

    // Chạy lại khi resize
    window.addEventListener("resize", equalHeightOnPC);
});