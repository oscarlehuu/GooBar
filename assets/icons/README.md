# GooBar app icons

## Nguồn

- **image-transparent.png** — Nguồn chính cho app icon.
  - Nền trong suốt.
  - Là file source of truth mà app icon phải bám theo.
- **goobar-app-icon-1024.png** — Bản export vuông 1024×1024 được generate từ `image-transparent.png`.
  - Dùng để build `.icns` mà không làm méo icon.
  - Có thể dùng cho Dock, About, bundle icon.

## Tạo file .icns (macOS)

Trên macOS, chạy:

```bash
cd assets/icons && chmod +x build-icns.sh && ./build-icns.sh
```

Script sẽ:

1. lấy `image-transparent.png`
2. generate `goobar-app-icon-1024.png` dạng vuông với nền trong suốt
3. tạo `assets/icon.icns` với đủ kích thước (16–1024)

Dùng `assets/icon.icns` trong Tauri hoặc bundling macOS.

## Status bar (tray) icon

Menu bar macOS thường dùng **template image** (nền trong suốt, một màu) để hệ điều hành tự tô sáng/tối. Nếu sau này cần template:

- Tạo bản đơn sắc (trắng hoặc đen) của logo trên nền trong suốt.
- Kích thước gợi ý: 22×22@1x, 44×44@2x (22pt).
- Trong Tauri có thể dùng thuộc tính template (xem docs tray icon).

Hiện tại app icon chính bám theo `image-transparent.png`. Nếu sau này cần tray icon chuẩn kiểu macOS template, hãy tạo thêm một bản đơn sắc riêng thay vì dùng app icon đầy đủ màu sắc.
