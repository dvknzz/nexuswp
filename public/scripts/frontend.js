document.addEventListener(
    "wpcf7mailsent",
    function (event) {
        Swal.fire({
            title: "Xin cảm ơn!",
            text: "Form đã được gửi thành công.",
            icon: "success",
            confirmButtonText: "OK",
        });

        if (event.target.id === 'wpcf7-f27cb117-p1-o1') {
            var popup = document.getElementById('popup-kh');
            if (popup) {
                popup.style.display = 'none';
            }
        }
    },
    false
);

document.addEventListener(
    "wpcf7invalid",
    function (event) {
        Swal.fire({
            title: "Có lỗi xảy ra!",
            text: "Vui lòng kiểm tra lại thông tin đã nhập.",
            icon: "error",
            confirmButtonText: "OK",
        });
    },
    false
);

document.addEventListener(
    "wpcf7mailfailed",
    function (event) {
        Swal.fire({
            title: "Có lỗi xảy ra!",
            text: "Không thể gửi email. Vui lòng thử lại sau.",
            icon: "error",
            confirmButtonText: "OK",
        });
    },
    false
);


document.addEventListener("DOMContentLoaded", function () {
    const rowMore = document.querySelector(".row-more");
    const toggleBtn = document.getElementById("toggleRow");

    if (rowMore && toggleBtn) {
        toggleBtn.addEventListener("click", function () {
            rowMore.classList.toggle("expanded");

            if (rowMore.classList.contains("expanded")) {
                // Khi mở rộng => đổi thành Collapse / Rút gọn
                toggleBtn.textContent = toggleText.collapse;
            } else {
                // Khi thu gọn => đổi lại thành Read more / Xem thêm
                toggleBtn.textContent = toggleText.expand;
                rowMore.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }
});



