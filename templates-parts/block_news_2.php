<?php
$id = $item->ID;


?>

<div class="block_post_item wrapper">
    <a href="<?php echo get_permalink($id) ?>" class="cover_link"></a>
    <div class="block_post__img">
        <?php echo wp_get_attachment_image(get_post_thumbnail_id($item->ID), 'full', "", array("class" => "")); ?>
    </div>

    <div class="block_post__content">
        <div class="block_post_date">
            <?php echo get_the_date('d/m/Y', $id); ?>
        </div>
        <h3 class="block_post_content--title">
            <?php echo get_the_title($id); ?>
        </h3>

    </div>
</div>