<?php
/* Template Name: Search Results */
get_header();
global $post;

// LẤY TRANG TIN TỨC (giả sử slug là 'tin-tuc')
$news_page = get_page_by_path('tin-tuc'); // Hoặc get_page_by_title('Tin tức')
$news_page_id = $news_page->ID;

// LẤY SEARCH QUERY
$search_result = $_GET['s'];

// LẤY ACF TỪ TRANG TIN TỨC
$title_1 = get_field('title_1', $news_page_id);
$title_banner = get_field('title_banner', $news_page_id);
$sub_title = get_field('sub_title', $news_page_id);
$sub_title_2 = get_field('sub_title_2', $news_page_id);
$bg_img_1 = get_field('bg_img_1', $news_page_id);
$title_2 = get_field('title_2', $news_page_id);
$add_content_event = get_field('add_content_event', $news_page_id);

$paged = get_query_var('paged') ? get_query_var('paged') : 1;
$terms = get_terms(array(
	'taxonomy' => 'category',
	'hide_empty' => false
));

// QUERY BÀI VIẾT THEO SEARCH
$args_post = array(
	'post_type' => 'post',
	'post_status' => 'publish',
	'posts_per_page' => -1,
	'order' => 'DESC',
	'orderby' => 'date',
	'update_post_meta_cache' => false,
	'update_post_term_cache' => false,
	'ignore_sticky_posts' => true,
	'no_found_rows' => true,
	's' => $search_result, // TÌM KIẾM
);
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
			<div class="section_banner-text-blog"> 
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

<section id="search-results-section-scroll"  class="news_page_3 p-40 bg_color_black">
	<div class="grid-container" data-aos="fade-right"
		 data-aos-offset="10"
		 data-aos-easing="ease-in-sine">
		<div class="list_category row-50">
			<div class="col_left">
				<ul class="default_ul">
					<li class="active" data-id="all">Tất cả</li>
					<?php foreach ($terms as $item){ ?>
					<li data-id="<?php echo $item->term_id ?>">
						<?php echo $item->name; ?>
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

		<?php if (!empty($search_result)) : ?>
		<div class="search_result_header" id="search-results-section" style="border-top: 1px solid var(--color-black);padding-top: 2rem;">
			<p style="margin: 0 0 10px 0; font-size: 16px; color: black;">Search for</p>
			<h1 style="margin: 0; font-size: 36px; text-transform: uppercase; font-weight: 300;margin-bottom: 1rem; font-family: 'Cormorant SC';">
				<?php echo esc_html($search_result); ?>
			</h1>
		</div>
		<?php endif; ?>

		<div class="list_block_post">
			<?php if (!empty($arrs_post)) : ?>
				<?php foreach ($arrs_post as $key => $item) { ?>
					<?php require THEME_DIR . '/templates-parts/block_news.php'; ?>
				<?php } ?>
			<?php else : ?>
				<?php if (!empty($search_result)) : ?>
				<div class="no_results" style="text-align: left; padding: 0; text-transform: none;padding-top: 2rem;">
					<h2 style="font-size: 20px;  font-weight: 300; font-family: 'Manrope'; color: black;">
						Your search yielded no results.
					</h2>
				</div>
				<?php endif; ?>
			<?php endif; ?>
		</div>
	</div>
</section>

<?php if (!empty($search_result)) : ?>
<script>
document.addEventListener('DOMContentLoaded', function() {
    const searchSection = document.getElementById('search-results-section-scroll');
    if (searchSection) {
        setTimeout(function() {
            searchSection.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
        }, 100);
    }
});
</script>
<?php endif; ?>

<?php
get_footer();