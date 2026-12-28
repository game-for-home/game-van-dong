# Phần nối điện thoại dùng chung

Trang tĩnh, JavaScript thuần, không cần build. Nạp bằng đường dẫn tương đối, ví dụ từ `game-van-dong/ten-game/`:

```html
<link rel="stylesheet" href="../chung/font.css">      <!-- Baloo 2 -->
<script src="../chung/ketnoi.js"></script>             <!-- cả hai trang -->
<script src="../chung/cambien.js"></script>            <!-- chỉ trang điện thoại -->
```

`ketnoi.js` tự nạp PeerJS và QRCode.js từ jsDelivr, CDN hỏng thì dùng bản trong `lib/`.
**PeerJS phải là 1.4.7.** Bản 1.5.x chứa cú pháp `?.` nên tivi LG 2021 (Chromium 79) báo lỗi cú pháp.

## Tivi: `KetNoi.host`

```js
var net = KetNoi.host({ app: 'boxing', max: 4, controller: 'controller.html' });
```
`app`: chữ thường không dấu, mỗi game một tên, tivi và điện thoại phải giống nhau. `max`: số **máy** tối đa (một người cầm hai máy tính là hai).

Sự kiện `net.on(tên, hàm)`; `p` là `{slot, id, online, hello, rtt, offset}`, giữ nguyên một đối tượng suốt phòng:

| Tên | Tham số | Lúc nào |
|---|---|---|
| `ready` | `{room, url}` | có mã phòng, vẽ được QR (có thể gọi lại sau khi nối lại) |
| `status` | chuỗi | `connecting`, `ready`, `offline` (đang tự nối lại, máy đã vào vẫn chơi được), `unsupported` (không có WebRTC), `nolib` |
| `join` | `p` | máy mới vào |
| `leave` / `back` | `p` | máy rớt / vào lại đúng `slot` cũ |
| `gone` | `p` | chỗ bị trả lại cho máy khác hoặc do `net.drop` |
| `hello` | `p` | điện thoại đổi thông tin (`p.hello`), ví dụ đổi vai trái/phải |
| `msg` | `p, d` | tin gửi bằng `link.send` |
| `state` | `p, d` | tin gửi bằng `link.state`, đã bỏ gói cũ |

Hàm: `net.send(slot, d)`, `net.all(d)`, `net.qr(phần_tử, cỡ_px)`, `net.drop(slot)`, `net.toTv(slot, giờ_điện_thoại)` đổi `performance.now()` của điện thoại sang của tivi. `net.players` là danh sách máy, `net.url`, `net.room`.

## Điện thoại: `KetNoi.join`

```js
var link = KetNoi.join({ app: 'boxing', hello: { role: 'left' } });   // mã phòng lấy từ ?room=
link.on('open', function (e) { /* e.slot, e.back */ });
link.on('msg', function (d) {});
link.on('status', function (s) {});
link.start();                       // hoặc link.start('AB3K') nếu gõ tay
```
`status`: `idle`, `connecting`, `open`, `retry`, `blocked` (hỏng hơn 3 lần, thường do Wi-Fi chặn), `noroom`, `full`, `out`, `unsupported`, `nolib`. Tự nối lại, và gửi lại `hello` mới nhất.

- `link.send(d)`: sự kiện, chắc chắn tới, có thể sai thứ tự.
- `link.state(d)`: dữ liệu liên tục, tivi chỉ nhận gói mới hơn. Sự kiện nằm trong đây nên gửi dạng **số đếm cộng dồn**.
- `link.hello(d)`: thay thông tin của máy. Thay cả đối tượng, không gộp.
- `link.pending()`: số byte còn chờ gửi. File lớn thì cắt base64 thành khúc khoảng 12 KB, đánh số, và chờ `pending() < 200000` mới gửi khúc sau.
- `link.rtt`: độ trễ đi về (ms).

Có hai điện thoại dùng chung trình duyệt khi thử thì thêm `&id=A`, `&id=B` vào địa chỉ.

## Cảm biến: `CamBien`

```js
nut.onclick = function () { CamBien.sound(); CamBien.ask().then(function (r) { /* ok, denied, insecure, none */ }); };
CamBien.onSample(function (s) {});
```
`ask()` phải gọi thẳng trong lúc chạm nút; nó cũng giữ màn hình sáng. iPhone chỉ cho cảm biến trên **https**.

Mẫu `s`, trục theo máy (x sang phải, y lên cạnh trên, z ra phía người cầm):

- `t`, `dt`: `performance.now()` (ms) và khoảng cách mẫu (giây)
- `a`: gia tốc bỏ trọng lực, `g`: có trọng lực (nằm ngửa thì z = +9,8), m/s², cùng dấu trên iPhone và Android
- `w`: tốc độ xoay quanh x, y, z (độ/giây), tính từ hướng máy
- `up`: hướng lên trời trong trục máy (dài 1). `up.y` gần 1 là máy dựng đứng, gần -1 là chúc xuống
- `vert`: gia tốc theo phương thẳng đứng, lên là dương; `force`: độ lớn của `a`
- `turn`: xoay quanh phương thẳng đứng, sang trái là dương; `roll`: xoay quanh z
- `lean`: độ nghiêng so với lúc `CamBien.calibrate()`, sang phải là dương (độ)

`CamBien.level` (`'easy'` / `'adult'`) chỉ là chỗ để chung, game tự đặt ngưỡng. `CamBien.buzz(ms, màu, hz)`: Android rung, máy nào cũng chớp màn hình và kêu.

## Thử trên máy tính

`npx peer --port 9000`, mở `http://127.0.0.1:8080/ten-game/?ps=127.0.0.1:9000`. Tham số `ps` chỉ có tác dụng trên localhost.
