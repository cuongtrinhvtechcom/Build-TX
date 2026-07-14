import { CardanoWASM } from "@hydra-sdk/cardano-wasm";
import {
  DatumUtils,
  Deserializer,
  TimeUtils,
  SLOT_CONFIG_NETWORK,
  AppWallet,
  NETWORK_ID,
  ProviderUtils,
  Converter,
} from "@hydra-sdk/core";
import { emptyRedeemer, TxBuilder } from "@hydra-sdk/transaction";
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
  // Further validation can be added here based on specific address formats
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
  // Collect user inputs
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
      message: "Nhập địa chỉ ví script:",
      validate: (value) =>
        value.startsWith("addr") ? true : "Địa chỉ phải bắt đầu bằng 'addr'",
    },
    {
      type: "text",
      name: "txValidator",
      message: "Nhập txHash của validator:",
    },
    {
      type: "text",
      name: "cborHexScript",
      message: "Nhập cborHex của validator:",
    },
    {
      type: "text",
      name: "inputAddress",
      message: "Nhập địa chỉ build giao dịch:",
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

  const blockfrostProvider = new ProviderUtils.BlockfrostProvider({
    apiKey: config.blockfrostApiKey,
    network: config.network,
  });
  const txBuilder = new TxBuilder();

  const mnemonic = config.mnemonic;
  const mnemonicWords = mnemonic.trim().split(/\s+/);
  const wallet = new AppWallet({
    networkId:
      NETWORK_ID[config.network.toUpperCase() as keyof typeof NETWORK_ID],
    key: {
      type: "mnemonic",
      words: mnemonicWords,
    },
    fetcher: blockfrostProvider.fetcher,
    submitter: blockfrostProvider.submitter,
  });

  const utxos = await wallet.queryUTxOs(config.inputAddress);
  const utxoValidators = await blockfrostProvider.fetcher.fetchAddressUTxOs(
    config.validatorAddress,
  );
  console.log("utxoValidators", JSON.stringify(Converter.convertUTxOToUTxOObject(utxoValidators), null, 2));
  const [txHashV, ixStrV] = config.txValidator.split("#");

  const scriptUTxO = utxoValidators.find(
    (u) => u.input.txHash === txHashV && u.input.outputIndex === Number(ixStrV),
  );

  if (!scriptUTxO) {
    throw new Error("Script TxHash is not exists!");
  }

  const collateralUTxO = await utxos.find(
    (u) =>
      u.output.amount.length === 1 &&
      u.output.amount[0].unit === "lovelace" &&
      u.output.amount[0].quantity === "5000000",
  );

  if (!collateralUTxO) {
    throw new Error("Collateral is not exists!");
  }

  const buildRedeemerData = DatumUtils.mkConstr(0, []);
  console.log("Redeemer Data", buildRedeemerData);
  console.log("🔑 Script UTxO:", scriptUTxO);
  console.log("🔑 Utxos:", utxos);
  const slotBefore = TimeUtils.unixTimeToEnclosingSlot(
    Date.now() - 120 * 1000,
    SLOT_CONFIG_NETWORK.PREPROD,
  );
  const slotAfter = TimeUtils.unixTimeToEnclosingSlot(
    Date.now() + 60 * 1000,
    SLOT_CONFIG_NETWORK.PREPROD,
  );
  console.log("Slot Before:", slotBefore);
  console.log("Slot After:", slotAfter);
  const pubkeyHash = getPubkeyHashFromAddress(config.inputAddress);
  console.log("🔑 Recipient Pubkey Hash:", pubkeyHash);

  // Lọc bỏ UTxO trùng txHash với script (tránh conflict)
  const regularUtxos = utxos.filter(
    (u) => u.input.txHash !== txHashV,
  );

  const txUnlock = await txBuilder
    .setInputs(regularUtxos)
    .txIn(
      scriptUTxO.input.txHash,
      scriptUTxO.input.outputIndex,
      scriptUTxO.output.amount,
      scriptUTxO.output.address,
    )
    .txInScript(config.cborHexScript, 'V3')
    // .txInInlineDatum(scriptUTxO.output.inlineDatum!)
    .txInRedeemerValue(await buildRedeemer(buildRedeemerData))
    .txInCollateral(
      collateralUTxO.input.txHash,
      collateralUTxO.input.outputIndex,
      collateralUTxO.output.amount,
      collateralUTxO.output.address,
    )
    .addOutput({
      address: config.outputAddress,
      amount: scriptUTxO.output.amount,
    })
    .changeAddress(config.inputAddress)
    .requiredSignerHash(pubkeyHash!)
    .setFee("1500000")
    // .invalidBefore(slotBefore)
    // .invalidAfter(slotAfter)
    .complete();

  console.log("🔑 Unlocking Transaction:", txUnlock.to_hex());
  // const signedCbor = await wallet.signTx(txUnlock.to_hex());
  // console.log("🔑 Transaction ID:", signedCbor);
  // const txHash = await wallet.submitTx(signedCbor);
  // console.log("🔑 Transaction:", txHash);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
