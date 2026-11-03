import { HydraBridge } from "@hydra-sdk/bridge";
import { CardanoWASM } from "@hydra-sdk/cardano-wasm";
import {
  DatumUtils,
  AppWallet,
  NETWORK_ID,
  ProviderUtils,
  Converter,
  Resolver,
} from "@hydra-sdk/core";
import { TxBuilder } from "@hydra-sdk/transaction";
import prompts from "prompts";

const REDEEMER_TAG = {
  MINT: CardanoWASM.RedeemerTag.new_mint(),
  SPEND: CardanoWASM.RedeemerTag.new_spend(),
  CERT: CardanoWASM.RedeemerTag.new_cert(),
  REWARD: CardanoWASM.RedeemerTag.new_reward(),
  VOTE: CardanoWASM.RedeemerTag.new_vote(),
  VOTING_PROPOSAL: CardanoWASM.RedeemerTag.new_voting_proposal(),
} as const;

type RedeemerBuilder = {
  tag: keyof typeof REDEEMER_TAG;
  exUnits?: {
    mem: string;
    steps: string;
  };
};

export const isValidAddress = (
  address: string | Uint8Array,
  type: "bech32" | "hex" | "bytes" = "bech32",
): boolean => {
  try {
    let wasmAddr: CardanoWASM.Address | null = null;
    if (typeof address === "string") {
      if (address.length === 0) return false;
      if (type === "bech32") {
        wasmAddr = CardanoWASM.Address.from_bech32(address);
      } else if (type === "hex") {
        wasmAddr = CardanoWASM.Address.from_hex(address);
      } else {
        return false;
      }
    } else if (address instanceof Uint8Array) {
      if (address.length === 0) return false;
      wasmAddr = CardanoWASM.Address.from_bytes(address);
    } else {
      return false;
    }
    if (!wasmAddr) return false;
    return wasmAddr.is_malformed() === false;
  } catch (e) {
    return false;
  }
};

function getPubkeyHashFromAddress(address: string): string | null {
  try {
    if (!isValidAddress(address)) {
      return null;
    }
    const wasmAddr = CardanoWASM.Address.from_bech32(address);
    const paymentCred = wasmAddr.payment_cred()?.to_keyhash()?.to_hex();
    return paymentCred || null;
  } catch {
    return null;
  }
}

export const buildRedeemer = async (
  plutusData: CardanoWASM.PlutusData,
  opt: RedeemerBuilder = {
    tag: "SPEND",
  },
) => {
  return CardanoWASM.Redeemer.new(
    REDEEMER_TAG[opt.tag],
    CardanoWASM.BigNum.from_str("0"),
    plutusData,
    CardanoWASM.ExUnits.new(
      CardanoWASM.BigNum.from_str(opt.exUnits?.mem ?? "5000000"),
      CardanoWASM.BigNum.from_str(opt.exUnits?.steps ?? "500000000"),
    ),
  );
};

async function main() {
  console.log("=== HYDRA L2 UNLOCK TRANSACTION BUILDER ===\n");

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
        "dilemma field gadget isolate admit adapt health clog empower laundry play cactus film menu cloth move seek hollow song cruel angry brass list primary",
      validate: (value) => {
        const words = value.trim().split(/\s+/);
        return words.length === 24 || words.length === 12
          ? true
          : "Mnemonic phải có 12 hoặc 24 từ";
      },
    },
    {
      type: "text",
      name: "validatorAddress",
      message: "Nhập địa chỉ ví script (validator):",
      validate: (value) =>
        value.startsWith("addr") ? true : "Địa chỉ phải bắt đầu bằng 'addr'",
    },
    {
      type: "text",
      name: "txValidator",
      message: "Nhập txHash của validator UTxO muốn unlock (txHash#index):",
      validate: (value) =>
        value.includes("#") ? true : "Định dạng phải là txHash#index",
    },
    {
      type: "text",
      name: "cborHexScript",
      message: "Nhập cborHex của validator script:",
    },
    {
      type: "text",
      name: "inputAddress",
      message: "Nhập địa chỉ ví nguồn (input address):",
      initial:
        "addr_test1qp4u0p7p67gfvgxxqf6azrdggmx5frt3pns6esda3wxdgd0kkvz0uzqnznqa7h7sl9hcanu3fm2wv3lvf60vy5fntnpq05s83p",
      validate: (value) =>
        value.startsWith("addr") ? true : "Địa chỉ phải bắt đầu bằng 'addr'",
    },
    {
      type: "text",
      name: "outputAddress",
      message: "Nhập địa chỉ nhận (output address):",
      initial:
        "addr_test1qp4u0p7p67gfvgxxqf6azrdggmx5frt3pns6esda3wxdgd0kkvz0uzqnznqa7h7sl9hcanu3fm2wv3lvf60vy5fntnpq05s83p",
      validate: (value) =>
        value.startsWith("addr") ? true : "Địa chỉ phải bắt đầu bằng 'addr'",
    },
  ]);

  console.log("\n🔍 DEBUG: Config gán được:", JSON.stringify(config, null, 2));

  if (
    !config.hydraUrl ||
    !config.blockfrostApiKey ||
    !config.mnemonic ||
    !config.validatorAddress ||
    !config.txValidator ||
    !config.cborHexScript
  ) {
    console.log("\n❌ Đã hủy thao tác!");
    process.exit(0);
  }

  console.log("\n🔍 DEBUG: Bắt đầu kết nối tới Hydra L2 Node...");

  // Connect to Hydra node
  const bridge = new HydraBridge({
    url: config.hydraUrl,
  });

  console.log("\n🔍 DEBUG: Khởi tạo HydraBridge xong, chuẩn bị await bridge.connect()...");
  const connected = await bridge.connect();
  console.log("\n🔍 DEBUG: Kết quả bridge.connect():", connected);

  if (!connected) {
    throw new Error("Failed to connect to Hydra node");
  }
  console.log("✅ Đã kết nối đến Hydra node");

  const protocolParams = await bridge.getProtocolParameters();
  console.log("⚙️ Tham số protocol:", JSON.stringify(protocolParams, null, 2));

  // Query UTxOs from Hydra L2
  const utxos = await bridge.queryAddressUTxO(config.inputAddress);
  const utxoValidators = await bridge.queryAddressUTxO(config.validatorAddress);

  console.log(
    "📸 Validator Address UTxOs:",
    JSON.stringify(Converter.convertUTxOToUTxOObject(utxoValidators), null, 2)
  );

  const [txHashV, ixStrV] = config.txValidator.split("#");
  const scriptUTxO = utxoValidators.find(
    (u) => u.input.txHash === txHashV && u.input.outputIndex === Number(ixStrV)
  );

  if (!scriptUTxO) {
    throw new Error("Script UTxO không tồn tại trên Hydra L2!");
  }

  // Tìm collateral phù hợp: ADA thuần, có trị giá >= 5.000.000 lovelace
  // Nếu không có, tìm trị giá >= 2.000.000 lovelace
  let collateralUTxO = utxos.find(
    (u) =>
      u.output.amount.length === 1 &&
      u.output.amount[0].unit === "lovelace" &&
      u.output.amount[0].quantity === "5000000"
  );

  if (!collateralUTxO) {
    collateralUTxO = utxos.find(
      (u) =>
        u.output.amount.length === 1 &&
        u.output.amount[0].unit === "lovelace" &&
        BigInt(u.output.amount[0].quantity) >= 2000000n
    );
  }

  if (!collateralUTxO) {
    throw new Error("Không tìm thấy UTxO làm collateral phù hợp (yêu cầu ADA thuần >= 2 ADA)!");
  }

  console.log("🔑 Collateral UTxO được chọn:", collateralUTxO);

  const buildRedeemerData = DatumUtils.mkConstr(0, []);
  console.log("Redeemer Data", buildRedeemerData);
  console.log("🔑 Script UTxO:", scriptUTxO);

  const pubkeyHash = getPubkeyHashFromAddress(config.inputAddress);
  console.log("🔑 Recipient Pubkey Hash:", pubkeyHash);

  // Lọc bỏ UTxO trùng txHash với script (tránh conflict)
  const regularUtxos = utxos.filter((u) => u.input.txHash !== txHashV);

  // Build transaction với isHydra: true
  const txBuilder = new TxBuilder({
    isHydra: true,
    params: protocolParams,
  });

  const txUnlock = await txBuilder
    .setInputs(regularUtxos)
    .txIn(
      scriptUTxO.input.txHash,
      scriptUTxO.input.outputIndex,
      scriptUTxO.output.amount,
      scriptUTxO.output.address
    )
    .txInScript(config.cborHexScript, "V3")
    .txInRedeemerValue(await buildRedeemer(buildRedeemerData))
    .txInCollateral(
      collateralUTxO.input.txHash,
      collateralUTxO.input.outputIndex,
      collateralUTxO.output.amount,
      collateralUTxO.output.address
    )
    .addOutput({
      address: config.outputAddress,
      amount: scriptUTxO.output.amount,
    })
    .changeAddress(config.inputAddress)
    .requiredSignerHash(pubkeyHash!)
    .complete();

  const unsignedTxHash = Resolver.resolveTxHash(txUnlock.to_hex());
  console.log("🔑 Unsigned Transaction Hash:", unsignedTxHash);

  // Setup wallet để ký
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

  const signedCbor = await wallet.signTx(txUnlock.to_hex());
  const txId = Resolver.resolveTxHash(signedCbor);
  console.log(`🔑 Signed Transaction ID: ${txId}`);

  // Gửi transaction lên Hydra L2
  const rs = await bridge.submitTxSync({
    cborHex: signedCbor,
    type: "Witnessed Tx ConwayEra",
    description: "Hydra unlock transaction from CLI",
    txId: txId,
  });

  console.log("\n✅ Kết quả gửi transaction:", JSON.stringify(rs, null, 2));
  console.log("\n🎉 Hoàn thành!");
}

main().catch((err) => {
  console.error("❌ LỖI:", err);
  process.exit(1);
});
