import {
  AppWallet,
  NETWORK_ID,
  ProviderUtils,
  Resolver,
  Serializer,
} from "@hydra-sdk/core";
import { TxBuilder } from "@hydra-sdk/transaction";
import prompts from "prompts";

type TokenEntry = {
  policyId: string;
  nameHex: string;
  quantity: string;
};

async function promptTokens(): Promise<TokenEntry[]> {
  const tokens: TokenEntry[] = [];

  while (true) {
    const { addToken } = await prompts({
      type: "confirm",
      name: "addToken",
      message:
        tokens.length === 0
          ? "Bạn có muốn gửi kèm native token không?"
          : "Thêm native token nữa không?",
      initial: false,
    });

    if (!addToken) break;

    const token = await prompts([
      {
        type: "text",
        name: "policyId",
        message: "Nhập Policy ID (hex, 56 ký tự):",
        validate: (v) =>
          /^[0-9a-fA-F]{56}$/.test(v.trim())
            ? true
            : "Policy ID phải là 56 ký tự hex",
      },
      {
        type: "text",
        name: "nameHex",
        message: "Nhập Token Name (hex, để trống nếu không có tên):",
        initial: "",
        validate: (v) =>
          /^[0-9a-fA-F]*$/.test(v.trim())
            ? true
            : "Token Name phải là chuỗi hex hợp lệ",
      },
      {
        type: "text",
        name: "quantity",
        message: "Nhập số lượng token:",
        validate: (v) =>
          /^\d+$/.test(v.trim()) && BigInt(v.trim()) > 0n
            ? true
            : "Số lượng phải là số nguyên dương",
      },
    ]);

    if (!token.policyId) break;

    tokens.push({
      policyId: token.policyId.trim(),
      nameHex: token.nameHex.trim(),
      quantity: token.quantity.trim(),
    });

    console.log(
      `  ✅ Đã thêm: ${token.policyId.substring(0, 8)}...${token.nameHex ? `(${token.nameHex})` : "(no name)"} x ${token.quantity}`,
    );
  }

  return tokens;
}

async function main() {
  console.log("=== L1 TRANSFER — ADA & NATIVE TOKENS ===\n");

  const config = await prompts([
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
    {
      type: "text",
      name: "blockfrostApiKey",
      message: "Nhập Blockfrost API Key:",
      initial: "preprod2luHm2r4rVpgWsIomeLUBU6aoUaMK9Lv",
      validate: (v) => (v.trim().length > 0 ? true : "API Key không được để trống"),
    },
    {
      type: "text",
      name: "mnemonic",
      message: "Nhập Mnemonic (12 hoặc 24 từ, cách nhau bởi dấu cách):",
      validate: (v) => {
        const words = v.trim().split(/\s+/);
        return words.length === 24 || words.length === 12
          ? true
          : "Mnemonic phải có 12 hoặc 24 từ";
      },
    },
    {
      type: "text",
      name: "fromAddress",
      message: "Nhập địa chỉ ví nguồn (from address):",
      validate: (v) =>
        v.trim().startsWith("addr")
          ? true
          : "Địa chỉ phải bắt đầu bằng 'addr'",
    },
    {
      type: "text",
      name: "toAddress",
      message: "Nhập địa chỉ nhận (to address):",
      validate: (v) =>
        v.trim().startsWith("addr")
          ? true
          : "Địa chỉ phải bắt đầu bằng 'addr'",
    },
    {
      type: "number",
      name: "adaAmount",
      message: "Nhập số lượng ADA muốn gửi (0 nếu chỉ gửi token):",
      initial: 2,
      validate: (v) => (v >= 0 ? true : "Số ADA không được âm"),
    },
  ]);

  if (!config.network || !config.blockfrostApiKey || !config.mnemonic) {
    console.log("\n❌ Đã hủy thao tác!");
    process.exit(0);
  }

  const tokens = await promptTokens();

  const lovelaceAmount = Math.round(config.adaAmount * 1_000_000);

  if (lovelaceAmount === 0 && tokens.length === 0) {
    console.log("\n❌ Phải gửi ít nhất ADA hoặc một native token!");
    process.exit(1);
  }

  // Build the output amount array
  const outputAmount: { unit: string; quantity: string }[] = [];

  if (lovelaceAmount > 0) {
    outputAmount.push({ unit: "lovelace", quantity: String(lovelaceAmount) });
  } else {
    // Khi chỉ gửi token, cần gửi kèm minUTxO (2 ADA)
    outputAmount.push({ unit: "lovelace", quantity: "2000000" });
  }

  for (const t of tokens) {
    outputAmount.push({
      unit: Serializer.serializeAssetUnit(t.policyId, t.nameHex),
      quantity: t.quantity,
    });
  }

  console.log("\n📋 Tóm tắt giao dịch:");
  console.log(`  Network      : ${config.network}`);
  console.log(`  Từ           : ${config.fromAddress.substring(0, 20)}...`);
  console.log(`  Đến          : ${config.toAddress.substring(0, 20)}...`);
  console.log(
    `  ADA          : ${config.adaAmount === 0 ? "2 (minUTxO tự động)" : config.adaAmount} ADA`,
  );
  for (const t of tokens) {
    console.log(
      `  Token        : ${t.policyId}.${t.nameHex || "(no name)"} x ${t.quantity}`,
    );
  }
  console.log("");

  const { confirm } = await prompts({
    type: "confirm",
    name: "confirm",
    message: "Xác nhận gửi giao dịch?",
    initial: true,
  });

  if (!confirm) {
    console.log("❌ Đã hủy giao dịch.");
    process.exit(0);
  }

  console.log("\n🔄 Đang xử lý...\n");

  const blockfrostProvider = new ProviderUtils.BlockfrostProvider({
    apiKey: config.blockfrostApiKey.trim(),
    network: config.network,
  });

  const networkId =
    config.network === "mainnet" ? NETWORK_ID.MAINNET : NETWORK_ID.PREPROD;

  const mnemonicWords = config.mnemonic.trim().split(/\s+/);

  const wallet = new AppWallet({
    networkId,
    key: {
      type: "mnemonic",
      words: mnemonicWords,
    },
    fetcher: blockfrostProvider.fetcher,
    submitter: blockfrostProvider.submitter,
  });

  const fromAddress = config.fromAddress.trim();
  const toAddress = config.toAddress.trim();

  console.log("📡 Đang lấy UTxOs từ địa chỉ nguồn...");
  const utxos = await wallet.queryUTxOs(fromAddress);
  console.log(`  Tìm thấy ${utxos.length} UTxO(s)`);

  if (utxos.length === 0) {
    throw new Error("Không có UTxO nào tại địa chỉ nguồn!");
  }

  const txBuilder = new TxBuilder({ isHydra: false });

  const tx = await txBuilder
    .setInputs(utxos)
    .addOutput({
      address: toAddress,
      amount: outputAmount,
    })
    .changeAddress(fromAddress)
    .complete();

  console.log("📝 Đã xây dựng transaction");

  const signedCbor = await wallet.signTx(tx.to_hex());
  const txHash = await Resolver.resolveTxHash(signedCbor);
  console.log(`🔑 Transaction ID: ${txHash}`);

  const submittedHash = await wallet.submitTx(signedCbor);
  console.log(`\n✅ Giao dịch đã được gửi thành công!`);
  console.log(`🔗 TX Hash: ${submittedHash}`);
  console.log(
    `🔍 Explorer: https://${config.network === "mainnet" ? "" : "preprod."}cardanoscan.io/transaction/${submittedHash}`,
  );
}

main().catch((err) => {
  console.error("\n❌ LỖI:", err);
  process.exit(1);
});
