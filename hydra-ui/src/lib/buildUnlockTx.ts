import { CardanoWASM } from "@hydra-sdk/cardano-wasm";
import {
  DatumUtils,
  Converter,
  TimeUtils,
  SLOT_CONFIG_NETWORK,
  AppWallet,
  NETWORK_ID,
  ProviderUtils,
} from "@hydra-sdk/core";
import { emptyRedeemer, TxBuilder } from "@hydra-sdk/transaction";
import { getPublicKeyHash, isValidAddress } from "./publicKeyHash";

export interface ScriptUtxoInput {
  txHash: string;
  outputIndex: number;
  address: string; // script address
  lovelace: number;
  inlineDatumRaw: string;
}

export interface CollateralUtxoInput {
  txHash: string;
  outputIndex: number;
  address: string;
  lovelace: number;
}

export interface UnlockTxParams {
  blockfrostApiKey: string;
  network: "preprod" | "mainnet";
  mnemonic: string;
  signerAddress: string; // wallet that signs
  recipientAddress: string; // where unlocked funds go
  scriptCbor: string;
  scriptUtxo: ScriptUtxoInput;
  collateralUtxo: CollateralUtxoInput;
  fee?: string;
}

export interface UnlockTxResult {
  txHash: string;
  signedCbor: string;
}

const REDEEMER_TAG = {
  SPEND: CardanoWASM.RedeemerTag.new_spend(),
} as const;

async function buildRedeemer(plutusData: CardanoWASM.PlutusData) {
  return CardanoWASM.Redeemer.new(
    REDEEMER_TAG.SPEND,
    CardanoWASM.BigNum.from_str("0"),
    plutusData,
    CardanoWASM.ExUnits.new(
      CardanoWASM.BigNum.from_str("5000000"),
      CardanoWASM.BigNum.from_str("500000000"),
    ),
  );
}

export async function buildUnlockTx(
  params: UnlockTxParams,
): Promise<UnlockTxResult> {
  const {
    blockfrostApiKey,
    network,
    mnemonic,
    signerAddress,
    recipientAddress,
    scriptCbor,
    scriptUtxo: su,
    collateralUtxo: cu,
    fee = "600000",
  } = params;

  if (!isValidAddress(signerAddress))
    throw new Error("Địa chỉ ký không hợp lệ");
  if (!isValidAddress(recipientAddress))
    throw new Error("Địa chỉ nhận không hợp lệ");

  const blockfrostProvider = new ProviderUtils.BlockfrostProvider({
    apiKey: blockfrostApiKey,
    network,
  });
  const txBuilder = new TxBuilder();
  const networkId =
    network === "mainnet" ? NETWORK_ID.MAINNET : NETWORK_ID.PREPROD;
  const mnemonicWords = mnemonic.trim().split(/\s+/);

  const wallet = new AppWallet({
    networkId,
    key: { type: "mnemonic", words: mnemonicWords },
    fetcher: blockfrostProvider.fetcher,
    submitter: blockfrostProvider.submitter,
  });

  const utxos = await wallet.queryUTxOs(signerAddress);

  const scriptUtxoObj = await Converter.convertUTxOObjectToUTxO({
    [`${su.txHash}#${su.outputIndex}`]: {
      address: su.address,
      datum: null,
      datumhash: null,
      inlineDatumhash: null,
      inlineDatum: null,
      inlineDatumRaw: su.inlineDatumRaw,
      referenceScript: null,
      value: { lovelace: su.lovelace },
    },
  });

  const collateralUtxoObj = await Converter.convertUTxOObjectToUTxO({
    [`${cu.txHash}#${cu.outputIndex}`]: {
      address: cu.address,
      datum: null,
      datumhash: null,
      inlineDatumhash: null,
      inlineDatum: null,
      inlineDatumRaw: null,
      referenceScript: null,
      value: { lovelace: cu.lovelace },
    },
  });

  const scriptUTxO = scriptUtxoObj[0];
  const collateralUTxO = collateralUtxoObj[0];

  const buildRedeemerData = DatumUtils.mkConstr(0, []);
  const redeemer = await buildRedeemer(buildRedeemerData);

  const slotConfig =
    network === "mainnet"
      ? SLOT_CONFIG_NETWORK.MAINNET
      : SLOT_CONFIG_NETWORK.PREPROD;

  const slotBefore = TimeUtils.unixTimeToEnclosingSlot(
    Date.now() - 120 * 1000,
    slotConfig,
  );
  const slotAfter = TimeUtils.unixTimeToEnclosingSlot(
    Date.now() + 60 * 1000,
    slotConfig,
  );

  const pubkeyHash = getPublicKeyHash(signerAddress);
  if (!pubkeyHash) throw new Error("Không thể lấy public key hash");

  const txUnlock = await txBuilder
    .setInputs(utxos)
    .txIn(
      scriptUTxO.input.txHash,
      scriptUTxO.input.outputIndex,
      scriptUTxO.output.amount,
      scriptUTxO.output.address,
    )
    .txInInlineDatum(scriptUTxO.output.inlineDatum!)
    .txInScript(scriptCbor)
    .txInRedeemerValue(redeemer)
    .txInCollateral(
      collateralUTxO.input.txHash,
      collateralUTxO.input.outputIndex,
      collateralUTxO.output.amount,
      collateralUTxO.output.address,
    )
    .addOutput({
      address: recipientAddress,
      amount: scriptUTxO.output.amount,
    })
    .changeAddress(signerAddress)
    .requiredSignerHash(pubkeyHash)
    .setFee(fee)
    .invalidBefore(slotBefore)
    .invalidAfter(slotAfter)
    .complete();

  const signedCbor = await wallet.signTx(txUnlock.to_hex());
  const txHash = await wallet.submitTx(signedCbor);

  return { txHash, signedCbor };
}
