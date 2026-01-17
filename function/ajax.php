<?php

function handle_filter_projects_ajax() {
    // Kiểm tra xem các tham số cần thiết đã được gửi hay chưa
    if (isset($_GET['term_id']) && isset($_GET['city_code']) && isset($_GET['paged'])) {
        $term_id = sanitize_text_field($_GET['term_id']); // Lấy ID danh mục
        $city_code = sanitize_text_field($_GET['city_code']); // Lấy mã tỉnh thành
        $paged = intval($_GET['paged']); // Lấy trang hiện tại

        // Set up arguments cho WP_Query
        $args = array(
            'post_type' => 'project',
            'post_status' => 'publish',
            'posts_per_page' => 6,
            'paged' => $paged,
            'order' => 'DESC',
        );

        // Nếu term_id không phải 'all', thêm tax_query để lọc theo danh mục
        if ($term_id !== 'all') {
            $args['tax_query'] = array(
                array(
                    'taxonomy' => 'project_category',
                    'field'    => 'term_id',
                    'terms'    => $term_id,
                    'operator' => 'IN',
                ),
            );
        }

        $lang_posts = new WP_Query($args);
        $arrs = $lang_posts->posts;

        // Lấy tên danh mục cho filter_name
        $term_name = '';
        if ($term_id !== 'all' && $term_id) {
            $term = get_term($term_id, 'project_category');
            if ($term) {
                $term_name = $term->name; // Lấy tên của danh mục
            }
        } else {
            // Nếu term_id là 'all', thiết lập tên mặc định
            $term_name = ktech_trans("Tiêu biểu", "FEATURED");
        }

        ?>
        <div class="projects__list">
            <?php foreach ($arrs as $item) {
                $proj_id = $item->ID;
                ?>
                <?php require THEME_DIR . '/templates-parts/block_project.php'; ?>
                <?php
            } ?>
        </div>
        <div class="wrap_project_pagination">
            <?php echo do_shortcode('[project_pagination post_type="project" category_id="'.$term_id.'" posts_per_page="6" text="Dự án"]'); ?>
        </div>
        <?php

        // Trả về tên của danh mục cho filter_name
        echo '<script type="text/javascript">';
        echo 'jQuery(".filter_name").text("' . esc_js($term_name) . '");';
        echo '</script>';

        // Reset postdata
        wp_reset_postdata();
    }

    die(); // Kết thúc Ajax
}

add_action('wp_ajax_filter_projects', 'handle_filter_projects_ajax');
add_action('wp_ajax_nopriv_filter_projects', 'handle_filter_projects_ajax');


function handle_filter_news_ajax() {

    if (!isset($_GET['term_id']) || !isset($_GET['paged'])) {
        wp_die();
    }

    $term_id = sanitize_text_field($_GET['term_id']);
    $paged   = intval($_GET['paged']);

    $args = array(
        'post_type'      => 'post',
        'post_status'    => 'publish',
        'posts_per_page' => 6,
        'paged'          => $paged,
        'orderby'        => 'date',
        'order'          => 'DESC',
        'ignore_sticky_posts' => true,
    );

    // Filter category
    if ($term_id !== 'all') {
        $args['tax_query'] = array(
            array(
                'taxonomy' => 'category',
                'field'    => 'term_id',
                'terms'    => intval($term_id),
            ),
        );
    }

    $query = new WP_Query($args);

    // Category name (nếu sau này cần dùng)
    if ($term_id !== 'all') {
        $term = get_term($term_id, 'category');
        $term_name = ($term && !is_wp_error($term)) ? $term->name : '';
    } else {
        $term_name = __('Tất cả', 'textdomain');
    }
    ?>

    <div class="list_block_post">
        <?php if ($query->have_posts()) : ?>
            <?php while ($query->have_posts()) : $query->the_post(); ?>
                <?php require THEME_DIR . '/templates-parts/block_news.php'; ?>
            <?php endwhile; ?>
        <?php else : ?>
        <?php endif; ?>
    </div>
    

    <?php
    wp_reset_postdata();
    wp_die();
}

add_action('wp_ajax_filter_news', 'handle_filter_news_ajax');
add_action('wp_ajax_nopriv_filter_news', 'handle_filter_news_ajax');
