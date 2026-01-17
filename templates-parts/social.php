<?php
$footer_info = get_field('footer_info', 'option');
$social = $footer_info['social'];

?>

<div class="list_social">
    <?php foreach ($social as $item) { ?>
        <a href="<?php echo $item['link_social']; ?>" target="_blank" class="footer_social--item">
            <?php echo $item['icon']; ?>
        </a>
    <?php } ?>
</div>