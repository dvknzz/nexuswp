jQuery(document).ready(function(jQuery) {
    // Hàm phụ: lấy query param từ URL
    function getUrlParameter(name) {
        name = name.replace(/[\[\]]/g, "\\$&");
        var regex = new RegExp("[?&]" + name + "(=([^&#]*)|&|#|$)"),
            results = regex.exec(window.location.href);
        if (!results) return null;
        if (!results[2]) return '';
        return decodeURIComponent(results[2].replace(/\+/g, " "));
    }

// Hàm gọi AJAX chung (term_id có thể là 'all')
    function loadProjectsAjax(term_id, city_code, sort_by, paged) {
        paged = typeof paged !== 'undefined' ? paged : 1;
        sort_by = sort_by || jQuery('.wrap_filter__order .inner_dropdown_item.selected').data('sort') || 'time';
        jQuery.ajax({
            url: ajaxurl,
            type: 'GET',
            data: {
                action: 'filter_projects',
                term_id: term_id,
                city_code: city_code,
                paged: paged,
                sort_by: sort_by
            },
            beforeSend: function() {
                jQuery('#loading_project').html('<div class="loading">Loading...</div>');
            },
            success: function(response) {
                if (response) {
                    jQuery('#loading_project').html(response);
                } else {
                    jQuery('#loading_project').html('<div class="no_results">Không có dự án nào phù hợp.</div>');
                }
            },
            error: function() {
                jQuery('#loading_project').html('<div class="error">Có lỗi xảy ra, vui lòng thử lại.</div>');
            }
        });
    }

    /* 1) Khi click chọn tỉnh (city)
       - Vẫn dùng term_id hiện tại (nếu có .selected trên danh mục).
       - Cập nhật URL với cat, city, sort (nếu có).
    */
    jQuery('.wrap_filter__city .inner_dropdown_item').on('click', function() {
        var $this = jQuery(this);
        var term_id = $this.data('id') || 'all';
        var city_code = $this.data('city') || '';
        var term_name = $this.text();

        // Cập nhật filter label, data-area
        if(term_id !== 'all') {
            jQuery('.filter_name').text(term_name);
            
        }
        jQuery('.wrap_map_content').attr('data-area', city_code);

        // Lấy sort hiện tại (nếu user đã chọn trước đó)
        var sort_by = jQuery('.wrap_filter__order .inner_dropdown_item.selected').data('sort') || 'time';

        // Cập nhật URL (giữ cat vì user chọn city muốn giữ term)
        var new_url = window.location.protocol + "//" + window.location.host + window.location.pathname + '?cat=' + encodeURIComponent(term_id) + '&city=' + encodeURIComponent(city_code) + '&sort=' + encodeURIComponent(sort_by);
        history.pushState(null, '', new_url);

        // Set class selected cho city item
        jQuery('.wrap_filter__city .inner_dropdown_item').removeClass('selected');
        $this.addClass('selected');

        // Gọi AJAX
        loadProjectsAjax(term_id, city_code, sort_by, 1);
    });

    /* 2) Khi click chọn sắp xếp (order)
       - Bỏ sử dụng term_id (gửi term_id = 'all').
       - Vẫn dùng city_code nếu đã có (vì yêu cầu chỉ nói "không dùng phần term id nữa", không yêu cầu bỏ city).
       - Xóa trạng thái selected trên city (nếu bạn muốn rõ ràng UI rằng term bị bỏ).
         Nếu bạn muốn vẫn giữ highlight city nhưng server bỏ term, comment dòng .removeClass('selected') bên dưới.
    */
    jQuery('.wrap_filter__order .inner_dropdown_item').on('click', function() {
        var $this = jQuery(this);
        var sort_by = $this.data('sort') || 'time';

        // Cập nhật selected UI cho order
        jQuery('.wrap_filter__order .inner_dropdown_item').removeClass('selected');
        $this.addClass('selected');

        // Lấy city hiện tại (nếu có)
        var city_code = jQuery('.wrap_map_content').attr('data-area') || getUrlParameter('city') || '';

        // Khi chọn order -> không dùng term_id nữa, gửi 'all'
        var term_id = 'all';

        // Nếu bạn muốn xóa highlight tỉnh (UI) khi chuyển sang chế độ "order ignores term", bật dòng sau.
        // jQuery('.wrap_filter__city .inner_dropdown_item').removeClass('selected');

        // Cập nhật URL (cat=all để phản ánh logic mới)
        var new_url = window.location.protocol + "//" + window.location.host + window.location.pathname + '?cat=' + encodeURIComponent(term_id) + '&city=' + encodeURIComponent(city_code) + '&sort=' + encodeURIComponent(sort_by);
        history.pushState(null, '', new_url);

        // Gọi AJAX (với term_id = 'all')
        loadProjectsAjax(term_id, city_code, sort_by, 1);
    });


    function loadNewsAjax(term_id, paged) {
        paged = typeof paged !== 'undefined' ? paged : 1;

        jQuery.ajax({
            url: ajaxurl,
            type: 'GET',
            data: {
                action: 'filter_news',
                term_id: term_id,
                paged: paged
            },
            beforeSend: function () {
                jQuery('#loading_project').html('<div class="loading">Loading...</div>');
            },
            success: function (response) {
                if (response) {
                    jQuery('#loading_project').html(response);
                } else {
                    jQuery('#loading_project').html('<div class="no_results">Không có bài viết.</div>');
                }
            },
            error: function () {
                jQuery('#loading_project').html('<div class="error">Có lỗi xảy ra.</div>');
            }
        });
    }

    /* ========= CLICK CATEGORY NEWS ========= */
    jQuery('.list_category li').on('click', function () {
        var $this   = jQuery(this);
        var term_id = $this.data('id') || 'all';

        // UI active
        jQuery('.list_category li').removeClass('active');
        $this.addClass('active');

        // Update URL (?cat=)
        var new_url = window.location.protocol + "//"
            + window.location.host
            + window.location.pathname
            + '?cat=' + encodeURIComponent(term_id);

        history.pushState(null, '', new_url);

        // Load ajax
        loadNewsAjax(term_id, 1);
    });


});
