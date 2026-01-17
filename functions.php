<?php

define('THEME_URI', get_template_directory_uri());
define('THEME_DIR', get_stylesheet_directory());
define('AJAX_URI', admin_url('admin-ajax.php'));
add_action('wp_enqueue_scripts', 'k_tech_style');
function k_tech_style()
{
	wp_enqueue_script('jquery');

	wp_enqueue_style('child-style', get_stylesheet_directory_uri() . '/style.css', ['parent-style']);
	wp_enqueue_style('splitting', 'https://unpkg.com/splitting/dist/splitting.css', [], null);
	wp_enqueue_style('splitting-cell', 'https://unpkg.com/splitting/dist/splitting-cells.css', [], null);
	wp_enqueue_style('aos-style', get_stylesheet_directory_uri() . '/assets/css/aos.css', [], '1.0', 'all');

	wp_enqueue_style('swiper-css', 'https://cdnjs.cloudflare.com/ajax/libs/Swiper/11.0.5/swiper-bundle.css', [], null);
	wp_enqueue_style('lenis-css', 'https://cdn.jsdelivr.net/npm/lenis@1.3.15/dist/lenis.min.css', [], null);
	wp_enqueue_style('fullpage-css', 'https://cdnjs.cloudflare.com/ajax/libs/fullPage.js/2.9.7/jquery.fullpage.css', [], null);
	wp_enqueue_style('fullpage-style', get_stylesheet_directory_uri() . '/assets/css/fullpage.css', [], '1.0', 'all');

	wp_enqueue_style('unsemantic-style', get_stylesheet_directory_uri() . '/assets/css/unsemantic.css', [], '1.0', 'all');
	wp_enqueue_style('long-style', get_stylesheet_directory_uri() . '/assets/css/main.css', [], '1.0', 'all');

	wp_enqueue_script('splitting-js', 'https://unpkg.com/splitting/dist/splitting.min.js', [], null, true);
	wp_enqueue_script('aos-end', get_stylesheet_directory_uri()  . '/assets/js/aos.js', '1.0', true);

	wp_enqueue_script('swiper-js', 'https://cdnjs.cloudflare.com/ajax/libs/Swiper/11.0.5/swiper-bundle.min.js', [], null, true);
	wp_enqueue_script('fullpage-js', 'https://cdnjs.cloudflare.com/ajax/libs/fullPage.js/2.9.7/jquery.fullpage.js', [], null, true);
	wp_enqueue_script('fullpage-extensions-js', 'https://cdnjs.cloudflare.com/ajax/libs/fullPage.js/2.9.7/jquery.fullpage.extensions.min.js', [], null, true);
    wp_enqueue_script('scrolly-extensions-js', 'https://cdn.jsdelivr.net/npm/scrolly-video@latest/dist/scrolly-video.js', [], null, true);
    wp_enqueue_script('lenis-js', 'https://cdn.jsdelivr.net/npm/lenis@1.3.15/dist/lenis.min.js', [], null, true);

	wp_register_script('gsap', 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js', [], '3.12.2', true);
	wp_register_script('gsap-scrolltrigger', 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js', ['gsap'], '3.12.2', true);
	wp_register_script('gsap-flip', 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/Flip.min.js', ['gsap'], '3.12.2', true);
	wp_register_script('ScrollToPlugin', 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollToPlugin.min.js', ['gsap'], '3.12.2', true);
    wp_register_script('gsap-SplitText', 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/SplitText.min.js', ['gsap'], '3.12.2', true);
//    wp_register_script('gsap-ScrollSmoother', 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/ScrollSmoother.min.js', ['gsap'], '3.12.2', true);

	wp_enqueue_script('gsap');
	wp_enqueue_script('gsap-scrolltrigger');
	wp_enqueue_script('gsap-flip');
	wp_enqueue_script('ScrollToPlugin');
    wp_enqueue_script('gsap-SplitText');
//    wp_enqueue_script('gsap-ScrollSmoother');

	//    wp_enqueue_script('fullpage-js', get_stylesheet_directory_uri()  . '/assets/js/fullpage.js', '1.0', true);
	wp_enqueue_script('ajax-js', get_stylesheet_directory_uri()  . '/assets/js/ajax.js', '1.0', true);

	wp_enqueue_script('demo-js', get_stylesheet_directory_uri()  . '/assets/js/demo.js', '1.0', true);
	wp_enqueue_script('fullpage-custom-js', get_stylesheet_directory_uri()  . '/assets/js/fullpage.js', '1.0', true);
	wp_enqueue_script('fullpage-customjs', get_stylesheet_directory_uri()  . '/assets/js/fullpage.js', ['gsap', 'gsap-scrolltrigger', 'ScrollToPlugin', 'gsap-flip'], '1.0', true);

	// wp_enqueue_script('scrollvideo-js', get_stylesheet_directory_uri()  . '/assets/js/scrollvideo.js', '1.0', true);
	wp_enqueue_script('front-end', get_stylesheet_directory_uri()  . '/assets/js/main.js', ['gsap', 'gsap-scrolltrigger'], '1.0', true);

	wp_enqueue_script('ajax-js', get_stylesheet_directory_uri()  . '/assets/js/ajax.js', '1.0', true);
	wp_localize_script('ajax-js', 'ajaxurl', admin_url('admin-ajax.php'));
}




include_once 'inc/template.php';
include_once 'admin/admin-template.php';
include_once 'function/function.php';
include_once 'function/ajax.php';
