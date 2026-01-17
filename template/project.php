<?php
/* Template Name: Dự án */
get_header();
global $post;

/* Paged */
$paged = get_query_var('paged') ? absint(get_query_var('paged')) : 1;
if (!$paged) {
    $paged = get_query_var('page') ? absint(get_query_var('page')) : 1;
}

/* Lấy tham số từ URL (dùng !empty để tránh chuỗi rỗng) */
$term_param = !empty($_GET['cat']) ? sanitize_text_field(wp_unslash($_GET['cat'])) : 'all';
$city_code  = !empty($_GET['city']) ? sanitize_text_field(wp_unslash($_GET['city'])) : 'all';
$sort_by    = !empty($_GET['sort_by']) ? sanitize_text_field(wp_unslash($_GET['sort_by'])) : 'time';

/* Xử lý term_param: hỗ trợ 'all', 1 id, hoặc danh sách id '12,34' */
$term_id = 'all';
if ($term_param !== 'all') {
    $parts = array_filter(array_map('trim', explode(',', $term_param)));
    $term_ids_array = array();
    foreach ($parts as $p) {
        if (is_numeric($p)) {
            $term_ids_array[] = intval($p);
        }
    }
    if (!empty($term_ids_array)) {
        $term_id = (count($term_ids_array) === 1) ? $term_ids_array[0] : $term_ids_array;
    } else {
        $term_id = 'all';
    }
}

/* Build WP_Query args */
$args = array(
    'post_type'       => 'project',
    'post_status'     => 'publish',
    'order'           => 'DESC',
    'orderby'         => 'date',
    'posts_per_page'  => 6,
    'paged'           => $paged,
    'suppress_filters'=> false,
);

/* CHỈ thêm tax_query khi term_id thực sự hợp lệ (không phải 'all') */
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

/* Thực hiện query */
$lang_posts = new WP_Query($args);
$arrs = $lang_posts->posts;

/* ACF fields */
$fields = array(
    "title_1",
    "sub_title_1",
    "text_contact_1",
    "link_contact",
    "img_contact",
    "map_svg",
    "svg_opacity",

);
foreach ($fields as $field) {
    ${$field} = get_field($field, $post);
}

/* Lấy tất cả term cho dropdown (hiển thị) */
$category = get_terms(array(
    'taxonomy'   => 'project_category',
    'hide_empty' => false,
));

/* Xác định tiêu đề filter_name: nếu có 1 term id hợp lệ -> lấy tên term */
if ($term_id !== 'all' && is_numeric($term_id)) {
    $term = get_term(intval($term_id));
    if ($term && !is_wp_error($term)) {
        $title_strong = $term->name;
    } else {
        $title_strong = ktech_trans("Tiêu biểu", "FEATURED");
    }
} else {
    $title_strong = ktech_trans("Tiêu biểu", "FEATURED");
}
?>
    <style>
        .wrap_svg_opacity {
            position: absolute;
            z-index: 3;
            right: 0;
            width: auto;
            height: 100%;
        }

        .wrap_svg_opacity img {
            width: 100%;
            height: 100%;
        }
    </style>
    <div id="">

        <section class="fp-section  project_page_1  bg_color_black">
            <div class="grid_fullpage">
                <div class="grid-50 col_content">
                    <div class="inner_content">
                        <div class="inner_content__top" data-aos="fade-left"
                             data-aos-easing="ease"
                             data-aos-delay="10">
                            <h1 class="title_section title_section--large">
                                <?php echo $title_1; ?>
                            </h1>
                            <div class="sub_title">
                                <?php echo $sub_title_1; ?>
                            </div>
                        </div>
                        <div class="inner_content__bot" data-aos="fade-right"
                             data-aos-easing="ease"
                             data-aos-delay="400">
                            <div class="content des_cotent">
                                <?php echo wp_kses_post($text_contact_1); ?>
                            </div>
                            <?php if (!empty($link_contact) && is_array($link_contact)) : ?>
                                <a href="<?php echo esc_url($link_contact['url']); ?>" class="btn_main d-none"
                                   target="<?php echo esc_attr($link_contact['target']); ?>">
                                    <?php echo esc_html($link_contact['title']); ?>
                                </a>
                            <?php endif; ?>
                            <a href="#list_project_container" class="btn_main d-none"
                               target="">

                            </a>
                        </div>
                        <div class="wrap_svg_opacity">
                            <?php echo wp_get_attachment_image( $svg_opacity['ID'], 'full', "", array( "class" => "" ) );?>
                        </div>
                    </div>

                </div>
                <div class="grid-50 col_img">
                    <?php
                    if (!empty($img_contact) && is_array($img_contact) && !empty($img_contact['ID'])) {
                        echo wp_get_attachment_image($img_contact['ID'], 'full', false, array("class" => ""));
                    }
                    ?>
                </div>
            </div>
        </section>

        <section class=" project_page_2 bg_color_black" id="list_project_container">
            <div class="grid-container">
                <div class="grid-40 col_map">
                    <div class="inner_map">
                        <div class="wrap_map_content" data-area="<?php echo esc_attr(!empty($city_code) ? $city_code : 'all'); ?>">
                            <?php echo $map_svg; ?>
                        </div>
                    </div>
                </div>
                <div id="duan-scroll" class="grid-60 col_list_product">
                    <div class="wrap_title">
                        <div  class="title_section">
							
                            <?php echo ktech_trans("Các dự án", ""); ?> <strong
                                    class="filter_name"><?php echo esc_html($title_strong); ?> </strong> <?php echo ktech_trans("", "Project"); ?>
                        </div>
                        <div class="wrap_filter">
                            <div class="wrap_filter__item wrap_filter__city">
                                <div class="toggle_filter">
                                    <div class="wrap_filter__label">
                                        
                                        <?php echo ktech_trans("Lọc theo tỉnh thành", "Filter by province"); ?>
                                    </div>
                                    <svg width="17" height="11" viewBox="0 0 17 11" fill="none"
                                         xmlns="http://www.w3.org/2000/svg">
                                        <path d="M6.3 10.8H9.9V9H6.3V10.8ZM0 0V1.8H16.2V0H0ZM2.7 6.3H13.5V4.5H2.7V6.3Z"
                                              fill="white"/>
                                    </svg>
                                </div>
                                <div class="inner_dropdown">
                                    <div class="inner_dropdown_head">
                                        <span class="search-icon">
				<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
					<circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"></circle>
					<line x1="16.65" y1="16.65" x2="22" y2="22" stroke="currentColor" stroke-width="2"></line>
				</svg>
			</span>
                                        <input
                                                type="text"
                                                class="province_search"
                                                placeholder="<?php echo ktech_trans("Tỉnh thành", "Province"); ?>"
                                                autocomplete="off"
                                        />

                                    </div>
                                    <div class="inner_dropdown_list dropdown-scroll ">
                                        <?php foreach ($category as $item) {
                                            $code = get_field('code_city', $item);
                                            ?>
                                            <div class="inner_dropdown_item" data-id="<?php echo esc_attr($item->term_id); ?>"
                                                 data-city="<?php echo esc_attr($code); ?>">
                                                <?php echo esc_html($item->name); ?>
                                            </div>

                                        <?php } ?>
                                    </div>
                                    <div class="inner_dropdown_bot">
                                        <div class="inner_dropdown_item" data-id="all">
                                            <?php echo ktech_trans("Tất cả dự án nổi bật toàn quốc", "All outstanding projects nationwide"); ?>
                                        </div>

                                    </div>
                                </div>
                            </div>
                            <div class="wrap_filter__item wrap_filter__order">
                                <div class="toggle_filter">
                                    <svg width="11" height="13" viewBox="0 0 11 13" fill="none"
                                         xmlns="http://www.w3.org/2000/svg">
                                        <path d="M6.50724 2.59693C6.73911 2.8288 7.11505 2.8288 7.34693 2.59693L7.91667 2.02719L7.91667 10.0937C7.91667 10.4217 8.1825 10.6875 8.51042 10.6875C8.83834 10.6875 9.10417 10.4217 9.10417 10.0937L9.10417 2.02719L9.67391 2.59693C9.90578 2.8288 10.2817 2.8288 10.5136 2.59693C10.7455 2.36505 10.7455 1.98911 10.5136 1.75724L8.93026 0.173905C8.69839 -0.0579685 8.32245 -0.0579684 8.09057 0.173905L6.50724 1.75724C6.27537 1.98911 6.27537 2.36505 6.50724 2.59693Z"
                                              fill="black"/>
                                        <path d="M2.77083 10.2436L3.34057 9.6739C3.57245 9.44203 3.94839 9.44203 4.18026 9.6739C4.41214 9.90578 4.41214 10.2817 4.18026 10.5136L2.59693 12.0969C2.36505 12.3288 1.98911 12.3288 1.75724 12.0969L0.173905 10.5136C-0.0579684 10.2817 -0.0579685 9.90578 0.173905 9.67391C0.405779 9.44203 0.781721 9.44203 1.01359 9.6739L1.58333 10.2436L1.58333 2.17708C1.58333 1.84916 1.84916 1.58333 2.17708 1.58333C2.505 1.58333 2.77083 1.84916 2.77083 2.17708L2.77083 10.2436Z"
                                              fill="black"/>
                                    </svg>

                                </div>
                                <div class="inner_dropdown">
                                    <div class="inner_dropdown_head">
                                        <?php echo ktech_trans("Sắp xếp theo", "Sort by"); ?>
                                        <svg width="7" height="6" viewBox="0 0 7 6" fill="none"
                                             xmlns="http://www.w3.org/2000/svg">
                                            <path d="M3.46411 6L6.92821 0H9.77516e-06L3.46411 6Z" fill="#D9D9D9"/>
                                        </svg>

                                    </div>
                                    <div class="inner_dropdown_list">
                                        <div class="inner_dropdown_item" data-sort="time">
                                            Thời gian hoàn thành
                                        </div>
                                        <div class="inner_dropdown_item" data-sort="alpha">
                                            Theo bảng chữ cái
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div id="loading_project">
                        <div class="projects__list">
                            <?php foreach ($arrs as $item) {
                                $proj_id = $item->ID;
                                require THEME_DIR . '/templates-parts/block_project.php';
                            } ?>
                        </div>
                        <div class="wrap_project_pagination">
                            <?php echo do_shortcode('[project_pagination category_id="'.$term_id.'" post_type="project" posts_per_page="6" text="Dự án"]'); ?>
                        </div>
                    </div>

                </div>


            </div>
        </section>

    </div>
    <script>
        (function () {

            function triggerAnchorClick() {
                if (window.location.hash !== '#list_project_container') return;

                // Tạo anchor ẩn
                const a = document.createElement('a');
                a.href = '#list_project_container';
                a.style.position = 'absolute';
                a.style.left = '-9999px';
                a.style.top = '0';
                document.body.appendChild(a);

                // Click giả lập
                a.click();

                // Dọn dẹp
                document.body.removeChild(a);
            }

            // Đợi mọi thứ xong hẳn
            window.addEventListener('load', function () {
                setTimeout(triggerAnchorClick, 100);
            });

        })();
    </script>
    <script>
        document.addEventListener("DOMContentLoaded", function () {
            const searchInput = document.querySelector(".province_search");
            const items = document.querySelectorAll(".inner_dropdown_list .inner_dropdown_item");

            if (!searchInput) return;

            searchInput.addEventListener("input", function () {
                const keyword = this.value.toLowerCase().trim();

                items.forEach(item => {
                    const text = item.textContent.toLowerCase();
                    item.style.display = text.includes(keyword) ? "block" : "none";
                });
            });
        });
    </script>

<?php
get_footer();
