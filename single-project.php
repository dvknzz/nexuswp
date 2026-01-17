<?php

/**
 * The blog template file.
 *
 * @package          Flatsome\Templates
 * @flatsome-version 3.16.0
 */

get_header();
global $post;
$post_id = $post->ID;
$args = array(
    "post_type" => 'project',
    "post_status" => 'publish',
    "order"  => 'DESC',
    "orderby" => 'date',
    "posts_per_page" => 3,
    'suppress_filters' => false,
    "post__not_in" => array($post_id),
);
$lang_posts = new WP_Query($args);
$arrs = $lang_posts->posts;
$fields = array(
    "type_project",
    "area_project",
    "date_project",
    "name_project",
    "banner_img",

    "galary_img"
);

foreach ($fields as $field) {
    ${$field} = get_field($field, $post);
}
$link = get_field('link_project', 'option');
if (!empty($galary_img)) {
    $galary_first_5 = array_slice($galary_img, 0, 5);
}
?>
<section class="single_project_1 " style="background-image: url('<?php echo $banner_img['url'] ?>');">

    <div class="grid-container">
        <div id="back_to_projects" class="back_to_page content_white">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M14.0303 7.46967C14.3232 7.76256 14.3232 8.23744 14.0303 8.53033L10.5607 12L14.0303 15.4697C14.3232 15.7626 14.3232 16.2374 14.0303 16.5303C13.7374 16.8232 13.2626 16.8232 12.9697 16.5303L8.96967 12.5303C8.67678 12.2374 8.67678 11.7626 8.96967 11.4697L12.9697 7.46967C13.2626 7.17678 13.7374 7.17678 14.0303 7.46967Z" fill="black" />
            </svg>
            <a href="<?php echo $link['url'] ?>" target="<?php echo $link['target'] ?>"><?php echo $link['title'] ?></a>
        </div>

    </div>

    <div class="grid-container">
        <div class="title_floating_layer " data-text="<?php echo get_the_title() ?>">

            <h2 class="title_project text_white">
                <?php echo get_the_title() ?>
            </h2>
        </div>



    </div>
    <div class="project_details__wrap project_details__wrap--pc">
        <div class="project_wrap--content">
            <div class="project_details__wrap--title">
                Thông tin dự án
            </div>

            <div class="project_details__meta">
                <div class="project_details_meta--item">
                    <span class="label">Loại dự án</span>
                    <span class="value"><?php echo $type_project ?></span>
                </div>
                <div class="project_details_meta--item">
                    <span class="label">Khu vực</span>
                    <span class="value"><?php echo $area_project ?></span>
                </div>
                <div class="project_details_meta--item">
                    <span class="label">Ngày bàn giao</span>
                    <span class="value"><?php echo $date_project ?></span>
                </div>
            </div>
        </div>
        <div class="project_details__wrap--img">
            <?php echo wp_get_attachment_image(get_post_thumbnail_id($post_id), 'full', "", array("class" => "")); ?>
        </div>
    </div>
</section>
<section class="single_project_2 p-50 bg_color_black">
    <div class="grid-container">
        <div class="project_details__wrap project_details__wrap--mb">
            <div class="project_wrap--content">
                <div class="project_details__wrap--title">
                    Thông tin dự án
                </div>

                <div class="project_details__meta">
                    <div class="project_details_meta--item">
                        <span class="label">Loại dự án</span>
                        <span class="value"><?php echo $type_project ?></span>
                    </div>
                    <div class="project_details_meta--item">
                        <span class="label">Khu vực</span>
                        <span class="value"><?php echo $area_project ?></span>
                    </div>
                    <div class="project_details_meta--item">
                        <span class="label">Ngày bàn giao</span>
                        <span class="value"><?php echo $date_project ?></span>
                    </div>
                </div>
            </div>
            <div class="project_details__wrap--img">
                <?php echo wp_get_attachment_image(get_post_thumbnail_id($post_id), 'full', "", array("class" => "")); ?>
            </div>
        </div>
        <div class="project_content">
            <div class="content">
                <?php echo the_content() ?>
            </div>
        </div>

    </div>
</section>
<section class="single_project_3 p-20 bg_color_black">

    <div class="grid-container">
        <div class="project_galary">
            <?php foreach ($galary_img as $key => $item) {
            ?>
                <div class="project_item_galary">
                    <?php echo wp_get_attachment_image($item['ID'], 'full', "", array("class" => "")); ?>
                </div>
            <?php
            } ?>
        </div>
    </div>
</section>
<section class="single_project_4 p-30 bg_color_black">
    <div class="grid-container">
        <h2 class="title_section text_center"><?php echo ktech_trans("Các dự án liên quan", "Project related"); ?></h2>

        <div class="related_projects">
            <div class="related_projects__list projects__list">
                <?php foreach ($arrs as $item) {
                    $proj_id = $item->ID;

                ?>
                    <?php require THEME_DIR . '/templates-parts/block_project.php'; ?>

                <?php
                } ?>
            </div>
        </div>
        <a href="https://nexusholding.vn/du-an/#duan-scroll" class="btn_centter btn_main">
            <?php echo ktech_trans("XEM THÊM", "SEE MORE"); ?>
        </a>

    </div>
</section>

<?php get_footer();
