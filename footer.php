<?php

/**
 * The template for displaying the footer.
 *
 * @package          Flatsome\Templates
 * @flatsome-version 3.16.0
 */

global $flatsome_opt;


?>

</main>
<?php
$footer_info = get_field('footer_info' , 'option');
$chat_box = $footer_info['chat_box'];

?>
<?php //echo $chat_box?>
<?php require THEME_DIR . '/templates-parts/block_footer.php'; ?>

</div>

<?php wp_footer(); ?>

</body>

</html>