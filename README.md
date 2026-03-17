# Hydra SDK Transaction Builder

Công cụ xây dựng và gửi transaction trên Cardano Hydra với giao diện nhập liệu tương tác.

## Cài đặt

```bash
pnpm install
```

## Sử dụng

Chạy ứng dụng với giao diện tương tác:

```bash
pnpm start
# hoặc
pnpm dev
```

## Các thông số nhập vào

Khi chạy, bạn sẽ được yêu cầu nhập các thông số sau:

1. **Hydra Node URL**: URL WebSocket kết nối đến Hydra node
   - Ví dụ: `wss://uat-proxy.hydranode.io.vn/head/...`

2. **Network**: Chọn mạng Cardano
   - `Preprod`: Mạng thử nghiệm (testnet)
   - `Mainnet`: Mạng chính

3. **Blockfrost API Key**: API key của Blockfrost để truy vấn blockchain
   - Lấy miễn phí tại: https://blockfrost.io/

4. **Mnemonic**: Cụm từ khôi phục ví (seed phrase)
   - 12 hoặc 24 từ, cách nhau bởi dấu cách
   - ⚠️ **CHÚ Ý**: Giữ bí mật mnemonic của bạn!

5. **Input Address**: Địa chỉ ví nguồn (nơi gửi tiền đi)
   - Định dạng: `addr_test...` (testnet) hoặc `addr1...` (mainnet)

6. **Output Address**: Địa chỉ ví đích (nơi nhận tiền)
   - Định dạng: `addr_test...` (testnet) hoặc `addr1...` (mainnet)

7. **Amount**: Số lượng ADA muốn gửi
   - Đơn vị: ADA (sẽ tự động chuyển đổi sang lovelace)
   - Ví dụ: `15` = 15 ADA = 15,000,000 lovelace

## Ví dụ sử dụng

```bash
$ pnpm start

=== HYDRA SDK TRANSACTION BUILDER ===

✔ Nhập Hydra Node URL: … wss://uat-proxy.hydranode.io.vn/head/...
✔ Chọn Network: › Preprod
✔ Nhập Blockfrost API Key: … preprod2luHm2r4rVpgWsIomeLUBU6aoUaMK9Lv
✔ Nhập Mnemonic (24 từ): … rule oblige upon genre boat...
✔ Nhập địa chỉ ví nguồn: … addr_test1qpc6r7e9pyxdp4dkhezt...
✔ Nhập địa chỉ nhận: … addr_test1qzffyx6rat8fn2aprxt7...
✔ Nhập số lượng ADA muốn gửi: … 15

📋 Cấu hình đã nhập:
  Network: preprod
  Input Address: addr_test1qpc6r7e9p...
  Output Address: addr_test1qzffyx6ra...
  Amount: 15 ADA

🔄 Đang xử lý...

✅ Đã kết nối đến Hydra node
📸 Snapshot UTxO: ...
💰 UTxOs của địa chỉ nguồn: ...
📝 Đã xây dựng transaction
🔑 Transaction ID: abc123...
✅ Kết quả gửi transaction: ...
🎉 Hoàn thành!
```

## Lưu ý bảo mật

⚠️ **QUAN TRỌNG**:
- Không bao giờ chia sẻ mnemonic (seed phrase) của bạn
- Không commit mnemonic vào Git
- Sử dụng testnet (Preprod) để thử nghiệm trước
- Kiểm tra kỹ địa chỉ trước khi gửi transaction

## Cấu trúc dự án

```
hydra_sdk/
├── build-tx.ts      # File chính chứa logic xây dựng transaction
├── package.json     # Cấu hình dependencies và scripts
├── tsconfig.json    # Cấu hình TypeScript
└── README.md        # Tài liệu hướng dẫn
```

## Dependencies

- `@hydra-sdk/bridge`: Kết nối đến Hydra node
- `@hydra-sdk/core`: Core utilities cho Cardano
- `@hydra-sdk/transaction`: Xây dựng transaction
- `prompts`: Giao diện nhập liệu tương tác
- `typescript`: TypeScript compiler
- `ts-node`: Chạy TypeScript trực tiếp

## Khắc phục sự cố

### Lỗi kết nối Hydra node
- Kiểm tra URL Hydra node có đúng không
- Kiểm tra kết nối Internet

### Lỗi Blockfrost API
- Kiểm tra API key có hợp lệ không
- Kiểm tra network (preprod/mainnet) khớp với API key

### Lỗi Insufficient funds
- Kiểm tra địa chỉ nguồn có đủ ADA không
- Nhớ tính cả phí transaction (thường ~0.2 ADA)

## Liên hệ

Nếu có vấn đề hoặc câu hỏi, vui lòng tạo issue trên repository.
