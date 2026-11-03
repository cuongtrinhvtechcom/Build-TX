import { HydraBridge } from "@hydra-sdk/bridge";
import { AppWallet, NETWORK_ID, ProviderUtils, Resolver } from "@hydra-sdk/core";
import { TxBuilder } from "@hydra-sdk/transaction";
import prompts from "prompts";

async function main() {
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
            name: "cborInput",
            message: "Nhập mã cbox cần ký: ",
        }
    ]);

    // Connect to Hydra node
    const bridge = new HydraBridge({
        url: config.hydraUrl,
    });

    const connected = await bridge.connect();
    if (!connected) {
        throw new Error("Failed to connect to Hydra node");
    }
    console.log("✅ Đã kết nối đến Hydra node");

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
    const signedCbor = await wallet.signTx(config.cborInput);
    const txId = Resolver.resolveTxHash(signedCbor);

    console.log("✅ Transaction signed successfully!");
    console.log("Tx ID:", txId);
    console.log("Signed CBOR:", signedCbor);
}

main().then(() => process.exit(0)).catch((err) => {
    console.error("❌ Lỗi:", err);
    process.exit(1);
});
