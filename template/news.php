<?php
/* Template Name: Tin tức*/
get_header();
global $post;

$cat_param = isset($_GET['cat']) && $_GET['cat'] !== ''
    ? sanitize_text_field(wp_unslash($_GET['cat']))
    : 'all';

$cat_id = ($cat_param !== 'all' && is_numeric($cat_param))
    ? intval($cat_param)
    : 'all';
$paged = get_query_var('paged') ? absint(get_query_var('paged')) : 1;
if (!$paged) {
    $paged = get_query_var('page') ? absint(get_query_var('page')) : 1;
}
$title_1 = get_field('title_1', $post);
$title_banner = get_field('title_banner', $post);
$sub_title = get_field('sub_title', $post);
$sub_title_2 = get_field('sub_title_2', $post);
$bg_img_1 = get_field('bg_img_1', $post);
$title_2 = get_field('title_2', $post);
$check_event= get_field('check_event', $post);

$add_content_event = get_field('add_content_event', $post);
//$paged = (isset($_GET['page'])) ? $_GET['page'] : 1;
$paged = get_query_var('paged') ? get_query_var('paged') : 1;
$terms = get_terms(array(
	'taxonomy' => 'category',
	'hide_empty' => false
));
$args_post = array(
	'post_type' => 'post',
	'post_status' => 'publish',
	 "paged" =>$paged,
	'posts_per_page' => 4,
	'order' => 'DESC',
	'orderby' => 'date',
	'update_post_meta_cache' => false,
	'update_post_term_cache' => false,
	'ignore_sticky_posts' => true,
	'no_found_rows' => true,
);
if ($cat_id !== 'all') {
    $args_post['tax_query'] = array(
        array(
            'taxonomy' => 'category',
            'field'    => 'term_id',
            'terms'    => $cat_id,
        ),
    );
}
$lang_posts = new WP_Query($args_post);
$arrs_post = $lang_posts->posts;


?>
<section class="news_page_1 p-40 bg_color_black">
	<div class="grid-container">
		<div class="box_title">

			<h2 class="title_section title_section--large" data-aos="fade-right"
				data-aos-offset="10"
				data-aos-easing="ease-in-sine">
				<?php echo $title_1; ?>
			</h2>
		</div>

		<div class="section_banner" data-aos="fade-left"
			 data-aos-offset="10"
			 data-aos-easing="ease-in-sine">
			<?php echo wp_get_attachment_image($bg_img_1['ID'], 'full', "", array("class" => "")); ?>
			<div class="section_banner-text-blog content_white">

				<h3>
					<?php echo $sub_title; ?>
				</h3>
				<h1>
					<?php echo $title_banner; ?>
				</h1>
				<p>
					<?php echo $sub_title_2; ?>
				</p>

			</div>

		</div>
	</div>

</section>
<?php if($check_event === true) {?>
     
    <section class="news_page_2 p-30 bg_color_black" >
        <div class="grid-container" data-aos="fade-left"
             data-aos-offset="10"
             data-aos-easing="ease-in-sine">
            <div class="grid-100 box_title">

                <h2 class="title_section title_section--large">
                    <?php echo $title_2; ?>
                </h2>


            </div>
            <div class="box_event_contact" data-aos="fade-right"
                 data-aos-offset="20"
                 data-aos-easing="ease-in-sine">
                <div class="grid-50 col_img">
                    <div class="box_img">
                        <?php echo wp_get_attachment_image($add_content_event['img']['ID'], 'full', "", array("class" => "")); ?>
                    </div>
                </div>
                <div class="grid-50 col_content">
                    <div class="box_event_contact__inner">
                        <div class="box_content ">
                            <div class="box_content__title">
                                <h3><?php echo $add_content_event['title'] ?></h3>
                                <div class="box_content__title--date">
                                    <?php echo get_the_date('d/m/Y', $add_content_event['date_event']) ?>
                                </div>
                            </div>
                            <div class="box_content__cont">
                                <?php echo $add_content_event['content'] ?>
                            </div>
                        </div>
                        <div class="box_form">
                            <div class="inner_form">
                                <?php echo do_shortcode($add_content_event['form']) ?>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

        </div>
    </section>
<?php }?>

<section class="news_page_3 p-40 bg_color_black">
	<div class="grid-container" data-aos="fade-right"
		 data-aos-offset="10"
		 data-aos-easing="ease-in-sine">

		<div class="list_category row-50">
			<div class="col_left">
				<ul class="default_ul">
					<li class="active" data-id="all">Tất cả</li>
					<?php foreach ($terms as $item){ ?>
                        <li
                                data-id="<?php echo esc_attr($item->term_id); ?>"
                                class="<?php echo ($cat_id === intval($item->term_id)) ? 'active' : ''; ?>"
                        >
                            <?php echo esc_html($item->name); ?>
                        </li>
					<?php } ?>
				</ul>
			</div>

			<div class="col_right">
				<div class="news_search">
					<?php echo do_shortcode('[search placeholder="Search by Blog" class="news-search"]'); ?>
				</div>
			</div>
		</div>

		<div class="list_block_post" id="loading_project">
			<?php foreach ($arrs_post as $key => $item) {
			?>
			<?php require THEME_DIR . '/templates-parts/block_news.php'; ?>


			<?php
} ?>
		</div>
        <div class="wrap_project_pagination">
            <?php echo do_shortcode('[project_pagination    category_id="' . esc_attr($cat_id === 'all' ? '' : $cat_id) . '"  post_type="post" posts_per_page="4" text="Bài viết"]'); ?>
        </div>
	</div>
</section>
<?php
get_footer();
