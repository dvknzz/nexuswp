<?php
/* Template Name: Giới thiệu */
get_header();
global $post;
$fields = array(

    "title_1",
    "sub_title_1",
    "des_1",
    "bg_img_1",
    "des_2",
    "logo_2",
    "list_img_2",
    "bg_img_3",
    "list_img_3",
    "bg_img_4",
    "title_4",
    "add_item_4",
    "title_5_pc",
    "title_5_mb",
    "des_section_5",
    "img_5",
    "title_6",
    "img_section_6_bf",
    "img_section_6_af",
    "img_section_6_no",
    "bg_img_7",
    "link_7",
    "title_7"
);
foreach ($fields as $field) {
    ${$field} = get_field($field, $post);
}
$is_fullpage = true;
?>
    <div id="" class="  cotnent">
        <section class="fp-section section about_sec_1 bg_section">
            <div class="bg_fill_section" style="background-image: url('<?php echo $bg_img_1['url'] ?>')"></div>
            <div class="grid-container">
                <div class="inner_content">

                    <div class="group_text__top text_center content_white">
                        <h2 class="title_section title_section--large " data-aos="fade-up"
                            data-aos-offset="10" data-aos-duration="1000"
                            data-aos-easing="ease-in-sine">
                            <?php echo $title_1 ?>
                        </h2>
                        <div class="section_des" data-aos="fade-up"
                             data-aos-offset="10" data-aos-duration="1000" data-aos-delay="400"
                             data-aos-easing="ease-in-sine">
                            <?php echo $sub_title_1 ?>
                        </div>
                    </div>
                    <div class="group_text__bot text_center content_white" data-aos="fade-up"
                         data-aos-offset="10" data-aos-duration="1000" data-aos-delay="1000"
                         data-aos-easing="ease-in-sine">
                        <div class="section_des">
                            <?php echo $des_1 ?>
                        </div>
                    </div>
                </div>

            </div>
        </section>
        <section class="p-50 section about_sec_2 section_bg_black section_fade" data-aos="fade-down-left"
                 data-aos-offset="10"
                 data-aos-easing="ease-in-sine">
            <div class="bg_fill_section"></div>
            <div class="grid-container">
                <div class="group_content inner_section_full">
                    <div class="group_top">
                        <div class="group_col_img" data-aos="fade-up"
                             data-aos-duration="3000">
                            <?php echo wp_get_attachment_image($logo_2['ID'], 'full', "", array("class" => "")); ?>
                        </div>
                        <div class="group_col_content" data-aos="fade-up"
                             data-aos-duration="3000">
                            <div class="content">
                                <?php echo $des_2 ?>
                            </div>
                        </div>
                    </div>
                    <div class="group_bottom" data-aos="fade-up"
                         data-aos-duration="3000">
                        <?php if (!empty($list_img_2)){
                            $count = count($list_img_2);
                            ?>
                            <div class="list_item_img " data-items="<?php echo $count?>">
                                <?php foreach ($list_img_2 as $item) { ?>
                                    <div class="item_img wrapper">
                                        <a href="<?php echo $item['link_web']['url']?>" class="cover_link"></a>
                                        <?php echo wp_get_attachment_image($item['img']['ID'], 'full', "", array("class" => "")); ?>
                                    </div>
                                <?php } ?>
                            </div>

                        <?php }?>

                    </div>
                </div>
            </div>
        </section>
        <section class=" section about_sec_3 bg_section" data-aos="fade-down-right"
                 data-aos-offset="10"
                 data-aos-easing="ease-in-sine">
            <div class="bg_fill_section" style="background-image: url('<?php echo $bg_img_3['url'] ?>')"></div>
            <div class="grid-container">

                <div class="">
                    <div class="about_sec_3_list_img">
                        <?php foreach ($list_img_3 as $item) { ?>
                            <div class="item_img">
                                <div class="item_slide_img">
                                    <?php echo wp_get_attachment_image($item['img']['ID'], 'full', "", array("class" => "")); ?>
                                </div>
                            </div>
                        <?php } ?>


                    </div>
                </div>


            </div>
        </section>

        <section class="about_sec_4 bg_section bg_color_black">
            <div class="grid_fullpage">
                <div class="group_title text_center text_white">
                    <h2 class="title_section title_section--large">
                        <?php echo $title_4 ?>
                    </h2>
                </div>
                <div class="wrap_content" style="background-image: url('<?php echo $bg_img_4['url'] ?>')">
                    <div class="list_item_block" data-aos="fade-up"
                         data-aos-duration="3000">
                        <?php foreach ($add_item_4 as $item) { ?>
                            <div class="item_block">
                                <div class="title_block">
                                    <?php echo $item['title'] ?>
                                </div>
                                <div class="content_block">
                                    <?php echo $item['content'] ?>
                                </div>
                            </div>
                        <?php } ?>
                    </div>
                </div>

            </div>
        </section>
        <section class="about_sec_5 bg_color_black">
            <div class="grid-container">
                <div class="box_text" data-aos="zoom-in-left"
                     data-aos-offset="10"
                     data-aos-easing="ease-in-sine">
                    <div class="title_section_img title_pc">
                        <?php echo wp_get_attachment_image($title_5_pc['ID'], 'full', "", array("class" => "")); ?>

                    </div>
                    <div class="title_section_img title_mb">
                        <?php echo wp_get_attachment_image($title_5_pc['ID'], 'full', "", array("class" => "")); ?>

                    </div>
                    <div class="des_section">
                        <?php echo $des_section_5 ?>
                    </div>
                </div>
                <div class="inner_section_img" data-aos="zoom-in-right"
                     data-aos-offset="10"
                     data-aos-easing="ease-in-sine">
                    <?php echo wp_get_attachment_image($img_5['ID'], 'full', "", array("class" => "")); ?>
                </div>
            </div>
        </section>
        <section class="fp-section section about_sec_6 bg_section">
            <?php
            if (!empty($img_section_6_bf) && !empty($img_section_6_af)) {
                ?>
                <div class="bg_fill_section bg_fill_section_bf"
                     style="background-image: url('<?php echo $img_section_6_bf['url'] ?>')"></div>
                <div class="title_full_page">
                    <?php echo $title_6 ?>
                </div>
                <div class="bg_fill_section bg_fill_section_af"
                     style="background-image: url('<?php echo $img_section_6_af['url'] ?>')"></div>

                <?php
            } else {
                ?>
                <div class="bg_fill_section bg_fill_section_none_ani"
                     style="background-image: url('<?php echo $img_section_6_no['url'] ?>')"></div>
                <?php
            }
            ?>


        </section>
        <div class="">
            <section class=" about_sec_7 fp-auto-height bg_section"
                     style="background-image: url('<?php echo $bg_img_7['url'] ?>')">
                <div class="grid-container">
                    <?php if (!empty($link_7)) { ?>
                        <a href="<?php echo $link_7['url'] ?>"
                           class="btn_main btn_centter"><?php echo $link_7['title'] ?></a>
                    <?php } ?>
                </div>

            </section>


        </div>

    </div>
<?php
get_footer();

