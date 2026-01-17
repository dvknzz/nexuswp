<?php

/**
 * The blog template file.
 *
 * @package          Flatsome\Templates
 * @flatsome-version 3.16.0
 */

get_header();
global $post;
$time = get_field('des_time', $post->ID);
$banner = get_field('banner', $post->ID);

$link = get_field('link_news', 'option');
$categories = get_the_category($post->ID);
$args = array(
    "post_type" => 'post',
    "post_status" => 'publish',
    "order"  => 'DESC',
    "orderby" => 'date',
    "posts_per_page" => 3,
    'suppress_filters' => false,
    "post__not_in" => array($post_id),
);
$lang_posts = new WP_Query($args);
$arrs = $lang_posts->posts;
?>
<div class="grid-container bg_color_black w-100">
    <div id="back_to_news" class="back_to_page">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M14.0303 7.46967C14.3232 7.76256 14.3232 8.23744 14.0303 8.53033L10.5607 12L14.0303 15.4697C14.3232 15.7626 14.3232 16.2374 14.0303 16.5303C13.7374 16.8232 13.2626 16.8232 12.9697 16.5303L8.96967 12.5303C8.67678 12.2374 8.67678 11.7626 8.96967 11.4697L12.9697 7.46967C13.2626 7.17678 13.7374 7.17678 14.0303 7.46967Z" fill="black" />
        </svg>
        <a href="<?php echo $link['url'] ?>" target="<?php echo $link['target'] ?>"><?php echo $link['title'] ?></a>
    </div>
</div>

<section class="single_post bg_color_black">
    <div id="content" class="blog-wrapper blog-single">
        <div class="grid-container w-100">

            <div class="inner_content">

                <div class="post_meta">

                    <div class="post_meta_title">
                        <h1><?php echo get_the_title() ?></h1>
                    </div>
                    <div class="post_meta_info">
                        <div class="post_meta--date">

                            <span><?php echo get_the_date('d/m/Y'); ?></span>

                        </div>
                        <div class="post_meta--execrpt">
                            <?php echo get_the_excerpt($post) ?>
                        </div>
                        <div class="post_meta--time">
                            <div class="post_meta--cat">
                                <?php echo $categories[0]->name ?>
                            </div>
                            <span>
                                <?php echo $time ?>
                            </span>
                        </div>

                    </div>

                </div>

            </div>
        </div>
        <div class="single_content_banner">
            <?php echo wp_get_attachment_image($banner['ID'], 'full', "", array("class" => "")); ?>

        </div>
        <div class="single_content_post">
            <div class="grid-container">
                <div class="inner_content">
                    <div class="div_empty">

                    </div>
                    <div class="content">
                        <?php
                        echo the_content();
                        ?>
                    </div>
                    <div class="stick_social">
                        <?php require THEME_DIR . '/templates-parts/social.php'; ?>
                    </div>

                </div>
            </div>

        </div>
    </div>
</section>
<section class="section_trending bg_color_black">
    <div class="grid-container">
        <div class="grid-20 col_content">
            <h2 class="title_section">
                <?php echo ktech_trans("TRENDING POST", "TRENDING POST"); ?>
            </h2>
        </div>
        <div class="grid-80 col_content_post">
            <div class="related_post__list">
                <?php foreach ($arrs as $item) {

                ?>
                    <?php require THEME_DIR . '/templates-parts/block_news_2.php'; ?>

                <?php
                } ?>
            </div>
        </div>
    </div>
</section>

<?php get_footer();
