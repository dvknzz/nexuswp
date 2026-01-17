<?php
$fields = array(
    "type_project",
    "area_project",
    "date_project",
    "name_project",
    "galary_img"
);

foreach ($fields as $field) {
    ${$field} = get_field($field, $item->ID);
}
$id = $item->ID;
?>


<div class="block_post block_project_item wrapper zoom_inner">
    <a href="<?php echo get_permalink($id) ?>" class="cover_link"></a>
    <div class="block_post__img zoom">
        <?php echo wp_get_attachment_image(get_post_thumbnail_id($item->ID), 'full', "", array("class" => "")); ?>
    </div>

    <div class="block_post__content">

        <h3 class="block_post_content--title">
            <?php echo get_the_title($id); ?>
        </h3>

    </div>
</div>