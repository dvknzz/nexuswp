<?php
$footer_info = get_field('footer_info', 'option');
$logo = $footer_info['logo'];
$info = $footer_info['info'];
$form_contact = $footer_info['form_contact'];
$sub_menu_footer = $footer_info['sub_menu_footer'];
$copy_right = $footer_info['copy_right'];
$social = $footer_info['social'];
$sub_logo = $footer_info['sub_logo'];
?>

<section class="section section_footer fp-auto-height">
    <footer id="footer" class="footer-wrapper ">
        <div class="grid-container">
            <div class="top_footer">
                <div class="footer_logo">
                    <?php echo wp_get_attachment_image($logo['ID'], 'full', "", array("class" => "")); ?>

                </div>

            </div>
            <div class="mid_footer">
                <div class="footer_col_content">
                    <div class="footer_info content">
                        <?php echo $info; ?>
                    </div>

                </div>
                <?php if (!empty($sub_menu_footer)) { ?>
                    <div class="footer_col_menu">
                        <div class="footer_menu_list">
                            <?php foreach ($sub_menu_footer as $item) { ?>
                                <div class="footer_menu_item">
                                    <h4 class="footer_menu_item--title"><?php echo $item['title_menu']; ?></h4>
                                    <div class="footer_menu_item--list">
                                        <ul class="default_ul">
                                            <?php foreach ($item['menu_list'] as $key => $value) {
                                                ?>
                                                <li>
                                                    <a href="<?php echo $value['link']['url']; ?>" target="<?php echo $value['link']['target']; ?>"><?php echo $value['link']['title']; ?></a>
                                                </li>
                                                <?php
                                            } ?>
                                        </ul>
                                    </div>
                                </div>
                            <?php } ?>
                        </div>
                    </div>
                <?php } ?>
                <div class="footer_col_img">
                    <?php echo wp_get_attachment_image($sub_logo['ID'], 'full', "", array("class" => "")); ?>
                </div>
                <div class="footer_social">
                    <?php require THEME_DIR . '/templates-parts/social.php'; ?>

                </div>
            </div>
            <div class="bot_footer">
                <div class="footer_sub">
                    <?php echo $form_contact; ?>
                </div>
                <div class="footer_copy">
                    <?php echo $copy_right; ?>
                </div>
            </div>
    </footer>

</section>
