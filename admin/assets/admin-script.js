jQuery(document).ready(function ($) {
    $('.nocodevnRedirectAdmin').on('click', function () {
        var redirect = $(this).data('redirect');
        window.location.href = redirect;
    });

    $('.nocodevnRedirectAdmin').hover(
        function () {
            var redirect = $(this).data('redirect');
            var tag_a = $(this).closest('a').attr('href', redirect);
            $(this).addClass('hovered');
        },
        function () {
            var tag_a = $(this).closest('a').attr('href', 'javascript:;');
            $(this).removeClass('hovered');
        }
    );
});



document.addEventListener("DOMContentLoaded", function () {
    // Danh sách id/class cần áp dụng
    const selectors = ['#phong-tamchecklist', '#giuong-nguchecklist'];
  
    selectors.forEach(selector => {
      const checkboxes = document.querySelectorAll(`${selector} input[type="checkbox"]`);
  
      checkboxes.forEach(checkbox => {
        checkbox.addEventListener("change", function () {
          if (this.checked) {
            checkboxes.forEach(cb => {
              if (cb !== this) cb.checked = false;
            });
          }
        });
      });
    });
  });