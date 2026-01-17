<?php
/* Template Name: Liên hệ */
get_header();
global $post;
$img_contact = get_field('img_contact', $post);
$title_form = get_field('title_form', $post);
$form_contact = get_field('form_contact', $post);
$title_banner = get_field('title_banner', $post);

$banner = get_field('banner', $post);
$des_1 = get_field('des_1', $post);
$des_2 = get_field('des_2', $post);

?>
<section class="banner_contact">
    <div class="inner_banner_contact">
        <?php echo wp_get_attachment_image($banner['ID'], 'full', "", array("class" => "")); ?>
        <div class="title_banner_contact">
            <?php echo wp_get_attachment_image($title_banner['ID'], 'full', "", array("class" => "")); ?>

        </div>
    </div>

    <div class="grid-container">

        <div class="sub_content_banner_1" >
            <div class="content" data-aos="fade-right"
                     data-aos-offset="10"
                     data-aos-easing="ease-in-sine">
                <?php echo $des_1 ?>
            </div>
        </div>
        <div class="sub_content_banner_2" data-aos="fade-left"
                     data-aos-offset="20"
                     data-aos-easing="ease-in-sine">
            <div class="content">
                <?php echo $des_2 ?>
            </div>
            <?php require THEME_DIR . '/templates-parts/social.php'; ?>

        </div>
    </div>
</section>
<section class="contact_page p-50 bg_color_black">
    <div class="inner_contact">
        <div class="inner_contact__img">
            <div class="col_img">
                <div class="inner_content">
                    <div class="inner_content--img" data-aos="fade-left"
                     data-aos-offset="20"
                     data-aos-easing="ease-in-sine">
                        <?php echo wp_get_attachment_image($img_contact['ID'], 'full', "", array("class" => "")); ?>

                    </div>
                    <div class="inner_content--content" data-aos="fade-right"
                     data-aos-offset="20"
                     data-aos-easing="ease-in-sine">
                        <?php echo $title_form; ?>
                    </div>
                </div>

            </div>
        </div>
        <div class="inner_contact__form" data-aos="fade-left"
                     data-aos-offset="20"
                     data-aos-easing="ease-in-sine">
            <div class="form_contact">
                <?php echo do_shortcode($form_contact) ?>

            </div>
        </div>
    </div>

</section>

<?php
get_footer();
