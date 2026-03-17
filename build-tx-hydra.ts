import { HydraBridge } from "@hydra-sdk/bridge";
import {
  Resolver,
  AppWallet,
  NETWORK_ID,
  ProviderUtils,
} from "@hydra-sdk/core";
import { TxBuilder } from "@hydra-sdk/transaction";
import prompts from "prompts";

async function main() {
  console.log("=== HYDRA SDK TRANSACTION BUILDER ===\n");

  // Collect user inputs
  const config = await prompts([
    {
      type: "text",
      name: "hydraUrl",
      message: "Nhập Hydra Node URL:",
      initial:
        "wss://uat-proxy.hydranode.io.vn/head/f4665cbe-3e0e-495c-8800-852d09b24f8d?X-Api-Key=proj_11b8a78a5ca4464395d528f4625bcc4b",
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
    {
      type: "text",
      name: "blockfrostApiKey",
      message: "Nhập Blockfrost API Key:",
      initial: "preprod2luHm2r4rVpgWsIomeLUBU6aoUaMK9Lv",
    },
    {
      type: "text",
      name: "mnemonic",
      message: "Nhập Mnemonic (24 từ, cách nhau bởi dấu cách):",
      initial:
        "rule oblige upon genre boat early absurd plate news iron mask vivid strategy hamster artwork model juice junk mechanic opera screen coach fall figure",
      validate: (value) => {
        const words = value.trim().split(/\s+/);
        return words.length === 24 || words.length === 12
          ? true
          : "Mnemonic phải có 12 hoặc 24 từ";
      },
    },
    {
      type: "text",
      name: "inputAddress",
      message: "Nhập địa chỉ ví nguồn (input address):",
      initial:
        "addr_test1qpc6r7e9pyxdp4dkheztfpvlmf58cm5wwm4pa703cn2fqkpr3kmsd09nqvtg0xa5784nkgux9paaekal6shrrl07nwjszaqqx4",
      validate: (value) =>
        value.startsWith("addr") ? true : "Địa chỉ phải bắt đầu bằng 'addr'",
    },
    {
      type: "text",
      name: "outputAddress",
      message: "Nhập địa chỉ nhận (output address):",
      initial:
        "addr_test1qzffyx6rat8fn2aprxt7j2ukurk693t85j3nmykjyj8qttypakjzppyxaqj2yzdehqasmearegz6z0c6j2nzl72xw4jscgknrc",
      validate: (value) =>
        value.startsWith("addr") ? true : "Địa chỉ phải bắt đầu bằng 'addr'",
    },
    {
      type: "number",
      name: "amount",
      message: "Nhập số lượng ADA muốn gửi:",
      initial: 15,
      validate: (value) => (value > 0 ? true : "Số lượng phải lớn hơn 0"),
    },
  ]);

  // Check if user cancelled
  if (!config.hydraUrl || !config.blockfrostApiKey || !config.mnemonic) {
    console.log("\n❌ Đã hủy thao tác!");
    process.exit(0);
  }

  console.log("\n📋 Cấu hình đã nhập:");
  console.log(`  Network: ${config.network}`);
  console.log(`  Input Address: ${config.inputAddress.substring(0, 20)}...`);
  console.log(`  Output Address: ${config.outputAddress.substring(0, 20)}...`);
  console.log(`  Amount: ${config.amount} ADA`);
  console.log("\n🔄 Đang xử lý...\n");

  // Connect to Hydra node
  const bridge = new HydraBridge({
    url: config.hydraUrl,
  });

  const connected = await bridge.connect();
  if (!connected) {
    throw new Error("Failed to connect to Hydra node");
  }
  console.log("✅ Đã kết nối đến Hydra node");

  // Query UTxOs
  const utxoObj = await bridge.querySnapshotUtxo();
  console.log("📸 Snapshot UTxO:", JSON.stringify(utxoObj, null, 2));

  const addrUtxos = await bridge.queryAddressUTxO(config.inputAddress);
  console.log(
    `💰 UTxOs của địa chỉ nguồn: ${JSON.stringify(addrUtxos, null, 2)}`,
  );

  const protocolParams = await bridge.getProtocolParameters();
    console.log("⚙️ Tham số protocol:", JSON.stringify(protocolParams, null, 2));
  // Build transaction
  const txBuilder = new TxBuilder({
    isHydra: true,
    params: {
      minFeeA: protocolParams.minFeeA,
      minFeeB: protocolParams.minFeeB,
    },
  });

  const amountInLovelace = config.amount * 1_000_000;

  const tx = await txBuilder
    .setInputs(addrUtxos)
    .addOutput({
      address: config.outputAddress,
      amount: [{ unit: "lovelace", quantity: String(amountInLovelace) }],
    })
    .changeAddress(config.inputAddress)
    .complete();

  console.log("📝 Đã xây dựng transaction");

  // Setup wallet
  const networkId =
    config.network === "mainnet" ? NETWORK_ID.MAINNET : NETWORK_ID.PREPROD;

  const blockfrostProvider = new ProviderUtils.BlockfrostProvider({
    apiKey: config.blockfrostApiKey,
    network: config.network,
  });

  const mnemonicWords = config.mnemonic.trim().split(/\s+/);

  const wallet = new AppWallet({
    networkId: networkId,
    key: {
      type: "mnemonic",
      words: mnemonicWords,
    },
    fetcher: blockfrostProvider.fetcher,
    submitter: blockfrostProvider.submitter,
  });

  // Sign and submit transaction
  const signedCbor = await wallet.signTx(tx.to_hex());
  const txId = Resolver.resolveTxHash(signedCbor);

  console.log(`🔑 Transaction ID: ${txId}`);

  const rs = await bridge.submitTxSync({
    cborHex: signedCbor,
    type: "Witnessed Tx ConwayEra",
    description: "Hydra transaction from interactive CLI",
    txId: txId,
  });

  console.log("\n✅ Kết quả gửi transaction:", JSON.stringify(rs, null, 2));
  console.log("\n🎉 Hoàn thành!");
}

main().catch((err) => {
  console.error("\n❌ LỖI:", err);
  process.exit(1);
});
