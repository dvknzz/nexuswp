<?php


function frontend() {
	wp_enqueue_style('frontend', get_stylesheet_directory_uri() . '/public/css/app.css');

	wp_enqueue_script('script', get_stylesheet_directory_uri() . '/public/scripts/frontend.js', array('jquery'), false, true);
	wp_enqueue_script('sweetalert2', get_stylesheet_directory_uri() . '/public/scripts/sweetalert2.all.min.js', array('jquery'), false, true);
	
}
add_action('wp_enqueue_scripts', 'frontend');


// include_once 'admin/admin-template.php';


add_filter('use_block_editor_for_post', '__return_false');
add_filter('use_block_editor_for_page', '__return_false');




