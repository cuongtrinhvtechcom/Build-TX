import prompts from "prompts";
import { CardanoWASM as Cardano, CardanoWASM } from "@hydra-sdk/cardano-wasm";
import * as bip39 from "bip39";
import { AppWallet, CardanoCliWallet } from "@hydra-sdk/core";
import { BlockfrostProvider } from "@hydra-sdk/core/dist/utils/providers";

(async () => {
  const config = await prompts([
    {
      type: "text",
      name: "mnemonic",
      message: "Nhập Mnemonic (24 từ, cách nhau bởi dấu cách):",
      validate: (value) => {
        const words = value.trim().split(/\s+/);
        return words.length === 24 || words.length === 12
          ? true
          : "Mnemonic phải có 12 hoặc 24 từ";
      },
    },
    {
      type: "select",
      name: "network",
      message: "Chọn Network:",
      choices: [
        { title: "Preprod", value: "preprod" },
        { title: "Mainnet", value: "mainnet" },
      ],
      initial: 0,
    },
  ]);

  console.log("--- BẮT ĐẦU PHÁI SINH KHÓA CARDANO ---\n");

  // 1. Chuyển Mnemonic thành Entropy (Seed)
  const entropy = bip39.mnemonicToEntropy(config.mnemonic);

  // 2. Tạo Master Root Key
  // Cardano sử dụng chuẩn Icarus/Shelley (bip32-ed25519)
  const masterRootKey = Cardano.Bip32PrivateKey.from_bip39_entropy(
    Buffer.from(entropy, "hex"),
    Buffer.from(""), // Password nếu có
  );
  console.log("1. Master Root Key (Bech32):", masterRootKey.to_bech32());
  console.log('1.1. Master Root key (Hex):', masterRootKey.to_hex());

  // 3. Phái sinh đến Account Root Key
  // Đường dẫn: m / 1852' / 1815' / 0'
  // Lưu ý: 0x80000000 là ký hiệu cho "Hardened Derivation" (')
  const accountKey = masterRootKey
    .derive(1852 | 0x80000000) // Purpose: Shelley
    .derive(1815 | 0x80000000) // Coin Type: Cardano
    .derive(0 | 0x80000000); // Account Index: 0

  console.log("2. Account Root Key (Bech32):", accountKey.to_bech32());

  // 4. Phái sinh Stake Key (Dùng chung cho cả Account)
  // Đường dẫn: m / 1852' / 1815' / 0' / 2 / 0
  const stakeKey = accountKey
    .derive(2) // Role: Staking
    .derive(0) // Index: 0
    .to_raw_key();

  console.log(
    "3. Stake Private Key:",
    Buffer.from(stakeKey.as_bytes()).toString("hex"),
  );

  // 5. Phái sinh Payment Key theo từng Index
  // Đường dẫn: m / 1852' / 1815' / 0' / 0 / i
  console.log("\n--- CHI TIẾT CÁC ĐỊA CHỈ THANH TOÁN (PAYMENT KEYS) ---");

  // Lấy Hash của Stake Key để tạo địa chỉ
  const stakeKeyHash = stakeKey.to_public().hash();
  // CÁCH SỬA LỖI: Sử dụng Credential trực tiếp
  const stakeCred = Cardano.Credential.from_keyhash(stakeKeyHash);

  const paymentKey = accountKey.derive(0).derive(0).to_raw_key();
  const paymentKeyHash = paymentKey.to_public().hash();
  const paymentCred = Cardano.Credential.from_keyhash(paymentKeyHash);

  for (let i = 0; i < 3; i++) {
    const paymentKey = accountKey.derive(0).derive(i).to_raw_key();
    const paymentKeyHash = paymentKey.to_public();
    const paymentCred = Cardano.Credential.from_keyhash(paymentKeyHash.hash());

    // Tạo Base Address (Testnet)
    const addr = Cardano.BaseAddress.new(
      0,
      paymentCred,
      stakeCred,
    )
      .to_address()
      .to_bech32();

    const enterpriseAddr = Cardano.EnterpriseAddress.new(
      0,
      paymentCred,
    )
      .to_address()
      .to_bech32();

    console.log(`\nIndex ${i}:`);
    console.log(`  Address: ${addr}`);
    console.log(`  Enterprise Address: ${enterpriseAddr}`);
    console.log('Payment Key: ', paymentKey.to_hex());
    console.log('Payment VKey Hex: ', paymentKeyHash.to_hex());
    console.log('Payment VKey Hex CardanoWASM: ', CardanoWASM.PrivateKey.from_hex(paymentKey.to_hex()).to_public().to_hex());
    console.log(
      `  PrivKey: ${Buffer.from(paymentKey.as_bytes()).toString("hex")}`,
    );
  }
})();
