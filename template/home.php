<?php
/* Template Name: Trang chủ */
get_header();
global $post;

$fields = array(

    "video_wrap_over",
    "video_hero_section",
    "bg_img_2",
    "bg_img_mb",
    "title_2",
    "des_section_2",
    "add_item_2",
    "map_gif",
    "project_cat",
    "link_2",
    "bg_img_3",
    "title_3",
    "des_section_3",
    "add_item_4",
    "title_5",
    "des_5",
    "banner_section_5",
    "add_item_6",
    "bg_img_7",
    "title_contact",
    "form_contact",
    "img_contact"

);

foreach ($fields as $field) {
    ${$field} = get_field($field, $post);
}

if (wp_is_mobile()) {
    $video_hero = get_field('video_hero_section_mb', $post->ID);
}

if (empty($video_hero)) {
    $video_hero = get_field('video_hero_section', $post->ID);
}
$attachment_id = $video_hero["ID"];

$video_path = get_attached_file($attachment_id);
//$metadata = wp_read_video_metadata($video_path);

//$duration = $metadata['length']; // giây
$meta = wp_get_attachment_metadata($attachment_id);
$duration = $meta['length']; // giây

$lang = function_exists('pll_current_language')
    ? pll_current_language()
    : 'vi';

$dir_path = get_stylesheet_directory() . "/assets/image/seq/{$lang}/";

$files = glob($dir_path . "*.webp");
is_array($files) ? count($files) : 0;
$file_count = is_array($files) ? count($files) : 0;
?>

    <div id="">


        <div class="split-video" id="splitVideo">
            <div id="load_screen">
                <video id="video1-base" autoplay muted playsinline loop>
                    <source src="<?php echo $video_wrap_over['url'] ?>" type="video/mp4">
                </video>
                <div class="columns" id="columns_video">
                </div>
            </div>
        </div>
        <div class="section_home_1 section-scrolly">

            <div class="scrolly-video" id="scrolly-video">


                <video
                        class="video-background"
                        playsinline
                        webkit-playsinline
                        preload="auto"
                        muted
                        data-length="<?php echo $duration ?>"
                        src="<?php echo esc_url($video_hero['url']); ?>">
                </video>
<!--                <div class="image-sequence" data-frame="--><?php //echo $file_count ?><!--">-->
<!--                    <img class="seq-frame" src="" alt="">-->
<!--                </div>-->
<!--                <div class="image-sequence" data-frame="--><?php //echo $file_count ?><!--">-->
<!--                    <canvas id="hero-lightpass"></canvas>-->
<!--                </div>-->
            </div>


        </div>

        <div class="section_home_2 bg_section">
            <div class="inner_banner">
                <?php echo wp_get_attachment_image($bg_img_2['ID'], 'full', "", array("class" => "bg_pc")); ?>
                <?php echo wp_get_attachment_image($bg_img_mb['ID'], 'full', "", array("class" => "bg_mb")); ?>

                <div class="grid-container">
                    <div class="grid-50 col_item_img ">
                        <?php
                        $link_project = get_field('link_project', 'option');


                        ?>
                        <div class="wrap_animtion" data-aos="fade-left"
                             data-aos-duration="3000" >
                            <div class="list_dot_area ">
                                <?php foreach ($project_cat as $item) {
                                    $area_code = get_field('code_city', $item['chose_cat']);
                                    $code_x = $item['code_x'];
                                    $code_y = $item['code_y'];
                                    ?>
                                    <div class="item_dot_area item_dot_area--1 " style="left: <?php echo $code_x?>%; top: <?php echo $code_y?>%;">
                                        <a href="<?php echo $link_project['url'] ?>/?cat=<?php echo $item['chose_cat']->term_id ?>&city=<?php echo $area_code ?>#list_project_container"
                                           class="cover_link">
                                            <div class="dot_area"></div>

                                        </a>
                                    </div>

                                <?php }?>
                            </div>
                            <?php echo wp_get_attachment_image($map_gif['ID'], 'full', "", array("class" => "map_gif")); ?>
                        </div>

                    </div>
                    <div class="grid-70 col_item_content ">
                        <div class="box_text__content ">
                            <h2 class="title_section text_white" data-aos="fade-up"
                                data-aos-duration="2000" data-aos-delay="200" >
                                <?php echo $title_2 ?>
                            </h2>
                            <div class="des_section content_white" data-aos="fade-up"
                                 data-aos-duration="2000" data-aos-delay="400">
                                <?php echo $des_section_2 ?>
                            </div>
                            <a href="<?php echo $link_2['url'] ?>" class="button primary reveal-icon " data-aos="fade-up"
                               data-aos-duration="2000" data-aos-delay="600">
                                <span> <?php echo $link_2['title'] ?></span>
                                <i class="icon-angle-right" aria-hidden="true"></i>
                            </a>
                        </div>
                        <div class="list_box_item" data-aos="fade-up"
                             data-aos-duration="2000" data-aos-delay="800">
                            <?php foreach ($add_item_2 as $item) { ?>
                                <div class="item_box">
                                    <div class="item_box_title">
                                        <?php echo $item['title'] ?>
                                    </div>
                                    <div class="item_box_des text-wrap-2line">
                                        <?php echo $item['des'] ?>
                                    </div>
                                </div>
                            <?php } ?>
                        </div>
                    </div>
                </div>
            </div>
            



        </div>

        <div class="fp-section section_home_3 bg_section">

            <div class="inner_banner" 
            >
                <?php echo wp_get_attachment_image($bg_img_3['ID'], 'full', "", array("class" => "")); ?>
                <div class="inner_content_banner" >
                    <div class="">
                        <h2 class="title_section title_section--large text_white"  data-aos="fade-right"
                            data-aos-offset="100" data-aos-delay="3200">
                            <?php echo $title_3 ?> 
                        </h2>
                        <div class="content des_section"  data-aos="fade-right"
                             data-aos-offset="100"  data-aos-delay="3400">
                            <?php echo $des_section_3 ?>
                        </div>
                    </div>

                </div>

            </div>
        </div>

        <div class="fp-section section_home_4 section_special  bg_color_black">
            <div class="wrap_project">
                <div class="list_project" data-count="<?php echo count($add_item_4) ?>">
                    <?php foreach ($add_item_4 as $k => $item) { ?>
                        <div class="item_block wrapper <?php echo $k == 0 ? 'active' : '' ?>"
                             style="--i: <?php echo $k + 1 ?>;">
                            <a href="<?php echo $item['link']['url']?>" target="<?php echo $item['link']['target']?>" class="cover_link"></a>
                            <div class="item_img">
                                <?php echo wp_get_attachment_image($item['img']['ID'], 'full', "", array("class" => "img_full")); ?>
                            </div>
                            <div class="item_content">
                                <div class="inner_item_content">
                                    <div class="item_content__title">
                                        <?php echo $item['title'] ?>
                                    </div>
                                    <div class="item_content__des">
                                        <?php echo $item['des'] ?>
                                    </div>
                                </div>
                            </div>
                        </div>
                    <?php } ?>
                </div>
            </div>
        </div>
        <style>

        </style>
        <div class="section_home_5 section_special " data-step="0">
			
            <div class="inner_section">
                <div class="inner_section__top bg_color_black">
                    <div class="box_text text_center box_spilt">
                        <h2 class="title_section title_section--large">
                            <?php echo $title_5 ?>
                        </h2>
                        <div class="des_section">
                            <?php echo $des_5 ?>
                        </div>
                    </div>
                </div>
                <div class="inner_section_bottom  " data-aos="fade-up"
                     data-aos-offset="100" data-aos-duration="3200"
                >
                    <div class="inner_section_banner">
                        <div class="inner_section_banner--img">
                            <?php echo wp_get_attachment_image($banner_section_5['img']['ID'], 'full', "", array("class" => "")); ?>
                        </div>
                        <div class="inner_section_content"  data-aos="fade-up"
                             data-aos-easing="ease"
                             data-aos-delay="400">

                            <div class="inner_section_content--title" data-aos="fade-down-right"
                             data-aos-easing="ease"
                             data-aos-delay="400">
                                <?php echo $banner_section_5['title'] ?>
                            </div>
                            <div class="inner_section_content--subtitle">
                                <?php echo $banner_section_5['sub_title'] ?>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>
        <?php if (!empty($add_item_6)) { ?>
            <?php foreach ($add_item_6 as $k => $item) { ?>
                <div class="section_home_6 bg_color_black bg_section section_repeat__<?php echo $k ?> p-50">
                    <div class="bg_fill_section">

                    </div>
                    <div class="grid-container">
                        <div class="section_content__repeat" data-aos="fade-up"
                             data-aos-offset="300"
                             data-aos-easing="ease-in-sine">
                            <div class="col_content">
                                <?php echo $item['content'] ?>
                            </div>
                            <div class="col_content_img">
                                <?php foreach ($item['galary'] as $sub) { ?>
                                    <div class="item_img">
                                        <?php echo wp_get_attachment_image($sub['img']['ID'], 'full', "", array("class" => "")); ?>
                                        <div class="item_img_des">
                                            <?php echo $sub['des_img'] ?>
                                        </div>
                                    </div>
                                <?php } ?>
                            </div>
                        </div>
                    </div>
                </div>

            <?php } ?>

        <?php } ?>
        <!-- =============================
                     SECTION 5 — BÌNH THƯỜNG
                ============================== -->
        <div class="section_home_7 bg_section bg_color_black  bg_section pb-5">
<!--             <div class="bg_fill_section" style="background-image: url('<?php echo $bg_img_7['url'] ?>')"> -->
            <div class="bg_fill_section" >
			

            </div>
            <div class="wrap_form_contact" data-aos="fade-up"
                 data-aos-offset="300"
                 data-aos-easing="ease-in-sine">
                <div class="contact_img">
                    <?php echo wp_get_attachment_image($img_contact['ID'], 'full', "", array("class" => "")); ?>

                </div>
                <div class="contact_form_home__content">
                    <div class="title_contact">
                        <?php echo $title_contact ?>
                    </div>
                    <div class="inner_form_contact_home">
                        <?php echo do_shortcode($form_contact) ?>
                    </div>
                </div>
            </div>
        </div>

    </div>
    </div>
    <script>
        document.addEventListener('DOMContentLoaded', function () {

            const hash = window.location.hash;
            if (!hash) return;

            const target = document.querySelector(hash);
            if (!target) return;

            // Delay để chờ layout + ảnh + AOS
            setTimeout(function () {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }, 400);

        });
    </script>

<?php
get_footer();
