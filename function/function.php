<?php
//remove p tag cf7
add_filter('wpcf7_autop_or_not', '__return_false');


function ktech_trans($vi, $en)
{
    global $sitepress;
    $lang = pll_current_language();

    //var_dumps($lang);
    $text = '';
    if ($lang == 'vi') {
        $text = $vi;
    } elseif ($lang == 'en') {
        $text = $en;
    }
    return $text;
}
function pll_language_switcher_shortcode()
{
    if (! function_exists('pll_the_languages')) {
        return '';
    }

    $langs = pll_the_languages(array(
        'raw' => true,
    ));

    if (empty($langs)) {
        return '';
    }

    $output = '<ul class="lang-switcher">';

    foreach ($langs as $lang) {
        $class = $lang['current_lang'] ? 'class="active"' : '';
        $output .= '<li ' . $class . '>';
        $output .= '<a href="' . esc_url($lang['url']) . '">' . esc_html(strtoupper($lang['slug'])) . '</a>';
        $output .= '</li>';
    }

    $output .= '</ul>';

    return $output;
}

add_shortcode('lang_switcher', 'pll_language_switcher_shortcode');


/**
 * Shortcode hiển thị: "X-Y of Z Dự án" + pagination
 * Usage: [project_pagination post_type="project" posts_per_page="6" text="Dự án"]
 */
function shortcode_project_pagination($atts)
{
    $atts = shortcode_atts(array(
        'post_type'      => 'project',
        'posts_per_page' => 6,
        'text'           => 'Dự án',
        'total'          => '',
        'category_id'    => '',
    ), $atts, 'project_pagination');

    $post_type   = sanitize_text_field($atts['post_type']);
    $per_page    = intval($atts['posts_per_page']);
    $label       = sanitize_text_field($atts['text']);
    $category_id = intval($atts['category_id']);

    /* ===== Detect taxonomy ===== */
    $taxonomy = '';
    switch ($post_type) {
        case 'project':
            $taxonomy = 'project_category';
            break;
        case 'post':
            $taxonomy = 'category';
            break;
        default:
            $taxonomies = get_object_taxonomies($post_type);
            $taxonomy = !empty($taxonomies) ? $taxonomies[0] : '';
            break;
    }

    /* ===== Current page ===== */
    $paged = get_query_var('paged') ? absint(get_query_var('paged')) : 1;
    if (!$paged) {
        $paged = get_query_var('page') ? absint(get_query_var('page')) : 1;
    }

    /* ===== Total posts ===== */
    if ($atts['total'] !== '') {
        $total_posts = intval($atts['total']);
    } else {
        $args = array(
            'post_type'      => $post_type,
            'post_status'    => 'publish',
            'posts_per_page' => 1,
            'fields'         => 'ids',
            'no_found_rows'  => false,
        );

        if ($category_id && $taxonomy) {
            $args['tax_query'] = array(
                array(
                    'taxonomy' => $taxonomy,
                    'field'    => 'term_id',
                    'terms'    => $category_id,
                ),
            );
        }

        $query = new WP_Query($args);
        $total_posts = intval($query->found_posts);
        wp_reset_postdata();
    }

    if ($total_posts <= 0) {
        return '<div class="project-pagination"><p>0 ' . esc_html($label) . '.</p></div>';
    }

    $total_pages = ($per_page > 0) ? ceil($total_posts / $per_page) : 1;

    $from = ($paged - 1) * $per_page + 1;
    $to   = min($total_posts, $paged * $per_page);

    /* ===== Pagination links ===== */
    $big  = 999999999;
    $base = str_replace($big, '%#%', esc_url(get_pagenum_link($big)));

    $links = paginate_links(array(
        'base'      => $base,
        'format'    => get_option('permalink_structure') ? 'page/%#%/' : '?paged=%#%',
        'current'   => $paged,
        'total'     => $total_pages,
        'mid_size'  => 1,
        'end_size'  => 1,
        'prev_text' => '&laquo;',
        'next_text' => '&raquo;',
        'type'      => 'array',
    ));

    ob_start();
    ?>
    <style> /* CSS cơ bản — tuỳ chỉnh theo theme */ .project-pagination-wrapper { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 20px; } .project-count { font-size: 14px; } .project-pagination__list { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; align-items: center; } .project-pagination__item a, .project-pagination__item span { display: inline-block; padding: 8px 10px; color: #333; border: 1px solid #ddd; text-decoration: none; } .project-pagination__item .current { background: #000; color: #fff; border-color: #000; padding: 8px 10px; } .loading-content { display: flex; justify-content: center; align-items: center; font-size: 16px; color: #999; } </style>
    <div class="project-pagination-wrapper">
        <div class="project-count">
            <?php
            echo sprintf(
                '<span class="project-range">%1$d-%2$d</span> of <span class="project-total">%3$d</span> %4$s.',
                esc_html($from),
                esc_html($to),
                esc_html($total_posts),
                esc_html($label)
            );
            ?>
        </div>

        <div id="loading_project" class="loading-content"></div>

        <?php if (is_array($links) && count($links)) : ?>
            <nav class="project-pagination" aria-label="Pagination">
                <ul class="project-pagination__list">
                    <?php foreach ($links as $link) : ?>
                        <li class="project-pagination__item"><?php echo $link; ?></li>
                    <?php endforeach; ?>
                </ul>
            </nav>
        <?php endif; ?>
    </div>

    <script>
        jQuery(function (jQuery) {
            jQuery(document).on('click', '.project-pagination__item a', function (e) {
                e.preventDefault();

                var link = jQuery(this).attr('href');
                var pagedMatch = link.match(/paged=([0-9]+)/) || link.match(/page\/([0-9]+)/);
                var paged = pagedMatch ? pagedMatch[1] : 1;

                jQuery.ajax({
                    url: link,
                    type: 'GET',
                    data: { paged: paged },
                    success: function (response) {
                        jQuery('#loading_project').html(
                            jQuery(response).find('#loading_project').html()
                        );
                        jQuery('.project-pagination').html(
                            jQuery(response).find('.project-pagination').html()
                        );
                    }
                });
            });
        });
    </script>
    <?php

    return ob_get_clean();
}
add_shortcode('project_pagination', 'shortcode_project_pagination');




function custom_pagination_shortcode($atts) {
    // Define default parameters
    $atts = shortcode_atts(array(
        'post_type' => 'project', // Default post type
        'posts_per_page' => 6, // Default posts per page
    ), $atts, 'custom_pagination');

    // Get the current page number
    $paged = isset($_GET['paged']) ? absint($_GET['paged']) : 1;

    // WP Query arguments
    $args = array(
        'post_type' => $atts['post_type'],
        'posts_per_page' => $atts['posts_per_page'],
        'paged' => $paged,
        'post_status' => 'publish',
    );

    // Get posts
    $query = new WP_Query($args);

    // Prepare pagination
    $total_pages = $query->max_num_pages;
    $pagination = paginate_links(array(
        'total' => $total_pages,
        'current' => $paged,
        'type' => 'array',
    ));

    ob_start();
    ?>

    <!-- Pagination links -->
    <div class="pagination">
        <?php if (!empty($pagination)) : ?>
            <ul class="pagination-list">
                <?php foreach ($pagination as $page_link) : ?>
                    <li class="pagination-item"><?php echo $page_link; ?></li>
                <?php endforeach; ?>
            </ul>
        <?php endif; ?>
    </div>

    <script>
        // Handle AJAX pagination
        jQuery(function($) {
            $(document).on('click', '.pagination-item a', function(e) {
                e.preventDefault();
                var link = $(this).attr('href');
                var current_page = $(this).data('paged');

                // Fetch new posts
                $.ajax({
                    url: link,
                    type: 'GET',
                    data: {paged: current_page}, // Add the current page to the request
                    success: function(response) {
                        // Replace the posts list with new content
                        $('.projects__list').html($(response).find('.projects__list').html());
                        // Replace the pagination with new pagination
                        $('.pagination').html($(response).find('.pagination').html());
                    }
                });
            });
        });
    </script>

    <?php
    wp_reset_postdata();
    return ob_get_clean();
}
add_shortcode('custom_pagination', 'custom_pagination_shortcode');


add_action('wp_footer', function () {
    if (is_front_page()) {
        ?>
        <script>
            if ('scrollRestoration' in history) {
                history.scrollRestoration = 'manual';
            }

            window.addEventListener("load", function () {
                window.scrollTo(0, 0);
            });
        </script>
        <?php
    }
});


add_action('admin_init', function () {

    // CHỈ cho Administrator vào Plugins
    if (
        is_admin()
        && isset($_SERVER['PHP_SELF'])
        && strpos($_SERVER['PHP_SELF'], 'plugins.php') !== false
        && !current_user_can('manage_options')
    ) {
        wp_die(
            'Bạn không có quyền truy cập trang Plugins.',
            'Access Denied',
            ['response' => 403]
        );
    }

});
add_filter('map_meta_cap', function ($caps, $cap, $user_id) {

    if (in_array($cap, [
        'install_plugins',
        'update_plugins',
        'delete_plugins',
        'activate_plugins'
    ])) {
        return ['do_not_allow'];
    }

    return $caps;
}, 10, 3);
