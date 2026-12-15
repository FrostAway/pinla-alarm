# Hướng Dẫn Cài Pinla Alarm Lên iPhone Từ Máy Tính Windows (Không Cần Publish App Store)

Dự án đã được cấu hình sẵn **Capacitor iOS** (`capacitor.config.json`) và **GitHub Actions** (`.github/workflows/build-ios-ipa.yml`) để tự động biên dịch file cài đặt **`PinlaAlarm-unsigned.ipa`** (đã bật sẵn quyền phát âm thanh chạy nền `UIBackgroundModes: audio` và `AVAudioSession`).

## Bước 1: Tạo file `.ipa` miễn phí bằng GitHub Actions
1. Tạo một kho lưu trữ (repository) mới trên **GitHub** (có thể để chế độ **Private** để dùng cá nhân).
2. Đẩy toàn bộ mã nguồn dự án này lên nhánh `main` (hoặc tải lên GitHub).
3. Trên GitHub, mở tab **Actions** → chọn workflow **Build iOS IPA (Unsigned for Sideloadly / AltStore)**.
   - Workflow sẽ tự chạy khi bạn push lên `main`, hoặc bạn có thể bấm **Run workflow** để chạy thủ công.
4. Đợi khoảng 3–5 phút cho máy ảo macOS build xong, kéo xuống mục **Artifacts** và tải về tệp **`PinlaAlarm-iOS-IPA.zip`**.
5. Giải nén file zip trên máy Windows để lấy file **`PinlaAlarm-unsigned.ipa`**.

## Bước 2: Cài lên iPhone từ Windows
### Cách A: Dùng Sideloadly (đơn giản nhất)
1. Trên Windows, cài **iTunes** và **iCloud** bản tải trực tiếp từ trang chủ Apple *(không dùng bản Microsoft Store)*.
2. Tải và mở **Sideloadly** trên Windows.
3. Cắm cáp USB kết nối iPhone với máy tính và chọn **Tin cậy máy tính này** trên iPhone.
4. Kéo file **`PinlaAlarm-unsigned.ipa`** vào Sideloadly, nhập **Apple ID miễn phí** của bạn và bấm **Start**.
5. Khi cài xong, trên iPhone mở **Cài đặt → Cài đặt chung → Quản lý VPN & Thiết bị** → chọn Apple ID của bạn → bấm **Tin cậy**.
6. Nếu iOS 16+ yêu cầu, bật **Cài đặt → Quyền riêng tư & Bảo mật → Chế độ nhà phát triển (Developer Mode)** và khởi động lại máy.

### Cách B: Dùng AltStore (tự gia hạn qua Wi-Fi)
1. Cài **AltServer** trên Windows (cùng iTunes & iCloud bản trang chủ Apple) và cài **AltStore** lên iPhone.
2. Chuyển file **`PinlaAlarm-unsigned.ipa`** sang iPhone (qua iCloud Drive / Files / Zalo / Telegram).
3. Mở app **AltStore** trên iPhone → tab **My Apps** → bấm dấu **`+`** và chọn file **`PinlaAlarm-unsigned.ipa`**.
4. AltStore sẽ tự động gia hạn lại mỗi 7 ngày qua Wi-Fi khi máy tính Windows của bạn đang bật AltServer cùng mạng Wi-Fi.
