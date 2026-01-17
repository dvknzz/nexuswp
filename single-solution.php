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
    "post_type" => 'solution',
    "post_status" => 'publish',
    "order"  => 'DESC',
    "orderby" => 'date',
    "posts_per_page" => 4,
    'suppress_filters' => false,
    "post__not_in" => array($post_id),
);
$lang_posts = new WP_Query($args);
$arrs = $lang_posts->posts;
$fields = array(

    "list_sub_img",
    "img_section_2",
    "content_2",
    "list_content"

);

foreach ($fields as $field) {
    ${$field} = get_field($field, $post);
}
$link = get_field('link_solution', 'option');
?>
<section class="single_solution_1">
    <div class="grid-container">
        <div id="back_to_projects" class="back_to_page">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M14.0303 7.46967C14.3232 7.76256 14.3232 8.23744 14.0303 8.53033L10.5607 12L14.0303 15.4697C14.3232 15.7626 14.3232 16.2374 14.0303 16.5303C13.7374 16.8232 13.2626 16.8232 12.9697 16.5303L8.96967 12.5303C8.67678 12.2374 8.67678 11.7626 8.96967 11.4697L12.9697 7.46967C13.2626 7.17678 13.7374 7.17678 14.0303 7.46967Z" fill="black" />
            </svg>
            <a href="<?php echo $link['url'] ?>" target="<?php echo $link['target'] ?>"><?php echo $link['title'] ?></a>
        </div>
        <div class="group_title text_center">
            <h1 class=" title_solution">
                <?php echo get_the_title() ?>
            </h1>
            <div class="post_excerpt">
                <?php echo get_the_excerpt() ?>
            </div>
        </div>
        <div class="list_solution_img">
            <?php foreach ($list_sub_img as $key => $item) {
            ?>
                <div class="item_solution_img">
                    <?php echo wp_get_attachment_image($item['img']['ID'], 'full', "", array("class" => "")); ?>
                </div>
            <?php
            } ?>
        </div>

    </div>



</section>

<section class="single_solution_2 section_parallax">
    <div class="parallax">
        <div class="parallax_content">
            <div class="inner_content">
                <div class="parallax_content-content content_white">
                    <?php echo $content_2 ?>
                </div>

            </div>
        </div>
        <div class="parallax_img">
            <?php echo wp_get_attachment_image($img_section_2['ID'], 'full', "", array("class" => "")); ?>

        </div>
    </div>
</section>
<section class="single_solution_3">

    <div class="grid-container">
        <div class="solution_details__list">
            <?php foreach ($list_content as $key => $item) {
            ?>
                <div class="solution_details__item">
                    <div class="solution_details_item--img">
                        <?php echo wp_get_attachment_image($item['img']['ID'], 'full', "", array("class" => "")); ?>
                    </div>
                    <div class="solution_details_item--content">
                        <?php echo $item['content'] ?>
                    </div>

                </div>
            <?php
            } ?>
        </div>
    </div>
</section>
<section class="single_project_4 p-30">
    <div class="grid-container">
        <h2 class="title_section"><?php echo ktech_trans("Các dự án liên quan", "Project related"); ?></h2>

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
        <a href="<?php echo $link['url'] ?>" class="btn_centter btn_main">
            <?php echo ktech_trans("XEM THÊM", "SEE MORE"); ?>
        </a>

    </div>
</section>

<?php get_footer();
