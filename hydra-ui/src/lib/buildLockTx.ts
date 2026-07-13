import {
  DatumUtils,
  AppWallet,
  ProviderUtils,
  NETWORK_ID,
  Resolver,
} from "@hydra-sdk/core";
import { TxBuilder } from "@hydra-sdk/transaction";
import { getPublicKeyHash, isValidAddress } from "./publicKeyHash";

export interface LockTxParams {
  blockfrostApiKey: string;
  network: "preprod" | "mainnet";
  mnemonic: string;
  inputAddress: string;
  scriptAddress: string;
  amountLovelace: number;
}

export interface LockTxResult {
  txHash: string;
  unsignedTxHash: string;
  signedCbor: string;
}

export async function buildLockTx(params: LockTxParams): Promise<LockTxResult> {
  const {
    blockfrostApiKey,
    network,
    mnemonic,
    inputAddress,
    scriptAddress,
    amountLovelace,
  } = params;

  if (!isValidAddress(inputAddress))
    throw new Error("Địa chỉ nguồn không hợp lệ");
  if (!isValidAddress(scriptAddress))
    throw new Error("Địa chỉ script không hợp lệ");

  const blockfrostProvider = new ProviderUtils.BlockfrostProvider({
    apiKey: blockfrostApiKey,
    network,
  });

  const pubkeyHash = getPublicKeyHash(inputAddress);
  if (!pubkeyHash)
    throw new Error("Không thể lấy public key hash từ địa chỉ nguồn");

  const datum = DatumUtils.mkConstr(0, [
    DatumUtils.mkBytes(pubkeyHash),
    DatumUtils.mkInt(Date.now()),
  ]);

  const txBuilder = new TxBuilder({
    isHydra: true,
    params: { minFeeA: 44, minFeeB: 173201 },
  });

  const mnemonicWords = mnemonic.trim().split(/\s+/);
  const networkId =
    network === "mainnet" ? NETWORK_ID.MAINNET : NETWORK_ID.PREPROD;

  const wallet = new AppWallet({
    networkId,
    key: { type: "mnemonic", words: mnemonicWords },
    fetcher: blockfrostProvider.fetcher,
    submitter: blockfrostProvider.submitter,
  });

  const utxos = await wallet.queryUTxOs(inputAddress);

  const txLock = await txBuilder
    .setInputs(utxos)
    .addOutput({
      address: scriptAddress,
      amount: [{ unit: "lovelace", quantity: String(amountLovelace) }],
    })
    .txOutInlineDatumValue(datum)
    .changeAddress(inputAddress)
    .requiredSignerHash(pubkeyHash)
    .complete();

  const unsignedTxHash = await Resolver.resolveTxHash(txLock.to_hex());
  const signedCbor = await wallet.signTx(txLock.to_hex());
  const txHash = await wallet.submitTx(signedCbor);

  return { txHash, unsignedTxHash, signedCbor };
}
