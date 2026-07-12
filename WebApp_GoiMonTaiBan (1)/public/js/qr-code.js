// Biến toàn cục để nhớ xem admin đang mở bảng QR của Bàn nào
let currentTableIdForQR = null;

function generateQR(tableId, tableNumber) {
    currentTableIdForQR = tableId; // Lưu ID bàn lại để lát nữa cập nhật
    
    document.getElementById('qrTableName').innerText = 'BÀN ' + tableNumber;
    const qrImage = document.getElementById('qrCodeImage');
    const loading = document.getElementById('qrLoading');
    
    qrImage.style.display = 'none';
    loading.style.display = 'inline-block';
    
    // ⚠️ NHỚ ĐỔI IP Ở ĐÂY NẾU MUỐN QUÉT BẰNG ĐIỆN THOẠI
    const myIP = '192.168.1.145'; 
    const domain = window.location.hostname === 'localhost' ? myIP : window.location.hostname;
    const port = window.location.port ? ':' + window.location.port : '';
    
    const orderUrl = `http://${domain}${port}/menu?table=${tableId}`;
    const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(orderUrl)}`;
    
    qrImage.onload = function() {
        loading.style.display = 'none';
        qrImage.style.display = 'inline-block';
    };
    qrImage.src = apiUrl;
}

// Hàm 2: Thay vì in bill thực tế, chúng ta hiển thị thông báo và cập nhật Database
function confirmPrintAndOccupy() {
    if (confirm("Giả lập In QR thành công! Bạn có muốn mở bàn này (đổi sang 'Đang có khách') không?")) {
        // Gửi lệnh lên Server để đổi status trong MySQL
        fetch(`/admin/tables/${currentTableIdForQR}/occupy`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        })
        .then(res => res.json())
        .then(data => {
            if(data.success) {
                // F5 lại trang để thấy bàn chuyển sang màu đen
                window.location.reload();
            } else {
                alert("Lỗi cập nhật CSDL!");
            }
        });
    }
}

// Hàm 3: Xử lý khi bấm nút "Trả bàn"
function clearTable(tableId) {
    if (confirm("Khách đã thanh toán và dọn bàn. Xác nhận đưa bàn về trạng thái 'Trống'?")) {
        // Gửi lệnh lên Server để đổi status về 'trống'
        fetch(`/admin/tables/${tableId}/clear`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        })
        .then(res => res.json())
        .then(data => {
            if(data.success) {
                // F5 lại trang để thấy bàn chuyển lại màu trắng
                window.location.reload();
            } else {
                alert("Lỗi cập nhật CSDL!");
            }
        });
    }
}
// =========================================================
// HÀM 4: IN LẠI MÃ QR (Dành cho bàn đã có khách)
// =========================================================
function reprintQR(tableId, tableNumber) {
    const myIP = '192.168.1.145'; 
    
    const domain = window.location.hostname === 'localhost' ? myIP : window.location.hostname;
    const port = window.location.port ? ':' + window.location.port : '';
    const orderUrl = `http://${domain}${port}/menu?table=${tableId}`;
    const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(orderUrl)}`;
    
    document.getElementById('qrTableName').innerText = 'BÀN ' + tableNumber;
    document.getElementById('qrCodeImage').src = apiUrl;
    document.getElementById('qrCodeImage').style.display = 'inline-block';
    document.getElementById('qrLoading').style.display = 'none';

    // ĐỔI NÚT: Giấu nút Mở bàn đi, Hiện nút In lại lên
    const btnConfirmOpen = document.getElementById('btnConfirmOpen');
    const btnReprintOnly = document.getElementById('btnReprintOnly');
    
    if (btnConfirmOpen) btnConfirmOpen.style.display = 'none';         // Giấu nút Mở bàn
    if (btnReprintOnly) btnReprintOnly.style.display = 'inline-block'; // Hiện nút In lại

    const qrModal = bootstrap.Modal.getOrCreateInstance(document.getElementById('qrModal'));
    qrModal.show();
}

// =========================================================
// HÀM 5: GIẢ LẬP XÁC NHẬN IN (Chỉ dùng cho In lại)
// =========================================================
function printQRCodeOnly() {
    alert("Đã xác nhận in mã QR thành công!");
    const qrModal = bootstrap.Modal.getInstance(document.getElementById('qrModal'));
    if (qrModal) {
        qrModal.hide();
    }
}