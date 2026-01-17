<?php

/**
 * Header template.
 *
 * @package          Flatsome\Templates
 * @flatsome-version 3.16.0
 */

?>
<!DOCTYPE html>
<html <?php language_attributes(); ?> class="<?php flatsome_html_classes(); ?>">

<head>
	<meta charset="<?php bloginfo('charset'); ?>" />
	<link rel="profile" href="http://gmpg.org/xfn/11" />
	<link rel="pingback" href="<?php bloginfo('pingback_url'); ?>" />
    <link href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700;900&family=Cormorant+SC:wght@300;400;500;600;700&family=Manrope:wght@200..800&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Infant:ital,wght@0,300..700;1,300..700&display=swap" rel="stylesheet">
    <!-- Google tag (gtag.js) -->
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-4GS0JPPTSM"></script>
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());

        gtag('config', 'G-4GS0JPPTSM');
    </script>

    <?php wp_head(); ?>
</head>

<body <?php body_class(); ?>>

	<?php do_action('flatsome_after_body_open'); ?>
	<?php wp_body_open(); ?>

	<a class="skip-link screen-reader-text" href="#main"><?php esc_html_e('Skip to content', 'flatsome'); ?></a>
   


	<div id="wrapper">

		<?php do_action('flatsome_before_header'); ?>

        <header id="header" class="header <?php flatsome_header_classes(); ?>">
            <div class="grid-container">
                <div class="wrapper_header">

                    <div class="inner_header">


                        <div id="logo" class="flex-col logo">

                            <?php get_template_part('template-parts/header/partials/element', 'logo'); ?>

                        </div>
                        <div class="wrap_header_menu">
                            <nav id="nav-menu">

                                <ul id="main_menu"
                                    class="header-nav header-nav-main nav nav-left <?php flatsome_nav_classes('main'); ?>">
                                    <?php flatsome_header_elements('header_elements_left'); ?>
                                </ul>

                            </nav>
                            <div class="wrap_translate">
                                <?php echo do_shortcode('[lang_switcher]')?>
                            </div>
                            <div class="button_toggle_menu">
                                <svg width="22" height="11" viewBox="0 0 22 11" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M0.5 0.5H21.1667M0.5 10.1667H21.1667" stroke="white" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>

                            </div>
                        </div>


                    </div>

                </div>

            </div>


            <?php
$content_header = get_field('content_header' ,'option');
            $list_img_header = get_field('list_img_header' ,'option');
            $link_social = get_field('link_social' ,'option');

            ?>
            <div id="menu_mobi" class="header_mb">
                <div class="mobi_wrapper">
                    <div class="mobi_wrapper__overlay"></div>
                    <div class="inner_menu">
                        <div class="inner_menu__top">
                            <div id="logo" class="flex-col logo">

                                <?php get_template_part('template-parts/header/partials/element', 'logo'); ?>

                            </div>
                            <div class="content content_submenu">
                                <?php echo $content_header?>
                            </div>
                        </div>
                        <div class="inner_menu__center">
                            <div class="list_img_header">
                                <?php foreach ($list_img_header as $item){?>
                                    <div class="item_img">
                                        <img src="<?php echo $item['img']['url']?>" alt="<?php echo $item['img']['alt']?>">
                                    </div>
                                <?php }?>
                            </div>
                        </div>
                        <div class="inner_menu__bottom">
                            <div class="inner_menu__lang">
                                <div class="wrap_translate">
                                    <?php echo do_shortcode('[lang_switcher]')?>
                                </div>
                                <div class="button_close_menu">
                                    Close
                                </div>
                            </div>

                            <div class="inner_menu__bottom__wrap ">
                               
                                <div class="inner_menu_col inner_menu_col--center">
                                    <div class="inner_menu__menu">
                                        <?php

                                        wp_nav_menu(

                                            array(

                                                'theme_location' => 'primary',

                                                'grid-container' => 'div',

                                                'grid-container_class' => 'main-nav',

                                                'grid-container_id' => 'primary-menu',

                                                'menu_class' => '',

                                                'fallback_cb' => 'generate_menu_fallback',

                                                'items_wrap' => '<ul id="%1$s" class="%2$s  default_ul">%3$s</ul>',

                                            )

                                        );

                                        ?>
                                    </div>

                                </div>
                                <div class="inner_menu_col inner_menu_col--right">
                                    <div class="list_link_social">
                                        <ul class="default_ul">
                                            <?php foreach ($link_social as $item){?>
                                                <li>
                                                    <a href="<?php echo $item['link']['url']?>" target="<?php echo $item['link']['target']?>">
                                                        <?php echo $item['link']['title']?>
                                                    </a>
                                                </li>
                                            <?php }?>
                                        </ul>
                                    </div>
                                </div>
                            </div>


                        </div>

                    </div>
                </div>


            </div>
        </header>

		<?php do_action('flatsome_after_header'); ?>

		<main id="main" class="<?php flatsome_main_classes(); ?>">

       