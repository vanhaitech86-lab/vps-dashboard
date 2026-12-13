# HƯỚNG DẪN DEPLOY VPS DASHBOARD LÊN CLOUDFLARE (CHẠY TRÊN MÁY CHỦ CÔNG TY)

Kiến trúc bảo mật cao nhất cho máy chủ nội bộ công ty là **Cloudflare Tunnel (`cloudflared`) + Cloudflare Zero Trust (Access) + WAF + Origin Server khóa IP (`127.0.0.1:3000`)**:
- **Không cần mở port Firewall/Router (NAT 80/443)** trên máy chủ công ty → loại bỏ 100% nguy cơ bị quét IP hoặc tấn công trực tiếp vào máy chủ.
- **Mọi truy cập đều đi qua Cloudflare Edge**: có sẵn HTTPS/TLS 1.3, chống DDoS, tường lửa WAF, và xác thực danh tính **Cloudflare Access** (OTP email công ty / Google Workspace) trước khi chạm tới website.

---

## BƯỚC 1: Chạy Origin Server bảo mật trên máy chủ công ty
Trên máy chủ Windows/Linux của công ty (thư mục `e:\DASBOAD VPS` hoặc thư mục chứa mã nguồn):

```powershell
python server.py --host 127.0.0.1 --port 3000
```
- `server.py` mặc định chỉ lắng nghe `127.0.0.1:3000` (nội bộ máy chủ), đã tắt liệt kê thư mục (`403`), chặn truy cập `.git`, `.py`, `.md`, `history_snapshots/`, `all_scanned_google_sheets_data.json`, và gắn đầy đủ security headers (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`).

*(Khuyên dùng)* Đăng ký chạy nền tự động bằng **NSSM** hoặc **Windows Task Scheduler** khi máy chủ khởi động.

---

## BƯỚC 2: Cài đặt & kết nối Cloudflare Tunnel (`cloudflared`)
1. Đưa tên miền công ty (ví dụ `tencongty.vn`) lên **Cloudflare DNS** (đổi Nameserver tại nhà đăng ký tên miền sang Nameserver của Cloudflare).
2. Trên máy chủ công ty, cài đặt `cloudflared`:
   - Windows (PowerShell Administrator):
     ```powershell
     winget install --id Cloudflare.cloudflared
     ```
3. Đăng nhập & tạo Tunnel:
   ```powershell
   cloudflared tunnel login
   cloudflared tunnel create vps-dashboard-tunnel
   ```
4. Copy file mẫu `cloudflare\cloudflared-config.example.yml` thành `C:\cloudflared\config.yml` và điền `<TUNNEL_UUID>` + tên miền `dashboard.tencongty.vn`.
5. Trỏ DNS trên Cloudflare vào Tunnel:
   ```powershell
   cloudflared tunnel route dns vps-dashboard-tunnel dashboard.tencongty.vn
   ```
6. Cài `cloudflared` chạy như Windows Service (tự khởi động cùng máy chủ):
   ```powershell
   cloudflared service install
   net start cloudflared
   ```

---

## BƯỚC 3: Bật lớp bảo mật cao nhất trên Cloudflare Dashboard
1. **SSL/TLS → Overview:** Chọn **Full (strict)**; bật **Always Use HTTPS**, **Minimum TLS Version: TLS 1.2**, và **HSTS** (`max-age=31536000; includeSubDomains; preload`).
2. **Security → WAF / Bots:**
   - Bật **Bot Fight Mode** & **Browser Integrity Check**.
   - Bật **Cloudflare Managed Ruleset** (chặn SQLi/XSS/scanner).
   - Tạo Rate Limiting Rule cho `/`: giới hạn IP bất thường (ví dụ > 120 req/phút).
3. **Zero Trust → Access → Applications (Khuyến nghị bắt buộc cho dữ liệu nội bộ):**
   - Tạo **Self-hosted Application** cho `dashboard.tencongty.vn`.
   - Thiết lập Policy **Allow**: chỉ cho phép danh sách Email lãnh đạo/nhân sự công ty (ví dụ `@vps.vn` hoặc danh sách Gmail cụ thể) đăng nhập qua **One-time PIN (OTP)** hoặc **Google Workspace SSO**.
   - Như vậy, người ngoài không có email công ty sẽ bị chặn ngay tại Edge của Cloudflare trước khi tải bất kỳ file nào của Dashboard.

---

## BƯỚC 4: Đổi mật khẩu mặc định sau khi lên hệ thống
Sau khi đăng nhập bằng tài khoản `ADMIN` trên `https://dashboard.tencongty.vn`:
1. Vào mục **Cài đặt Admin** trên thanh điều hướng.
2. Đổi mật khẩu mạnh (>= 10 ký tự gồm chữ hoa, chữ thường, số, ký tự đặc biệt) cho `ADMIN`, `CEO`, và 6 tài khoản đơn vị (`THH`, `VIET`, `XESCO`, `VPSM`, `ITSS`, `VPVPS`).
