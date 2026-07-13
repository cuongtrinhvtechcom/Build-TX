import { HydraBridge } from "@hydra-sdk/bridge";
import {
  AppWallet,
  NETWORK_ID,
  ProviderUtils,
  Resolver,
} from "@hydra-sdk/core";
import { TxBuilder } from "@hydra-sdk/transaction";

export interface HydraTxParams {
  hydraUrl: string;
  network: "preprod" | "mainnet";
  blockfrostApiKey: string;
  mnemonic: string;
  inputAddress: string;
  outputAddress: string;
  amountAda: number;
}

export interface HydraTxResult {
  txId: string;
  submitResult: unknown;
}

export async function buildHydraTx(
  params: HydraTxParams,
): Promise<HydraTxResult> {
  const {
    hydraUrl,
    network,
    blockfrostApiKey,
    mnemonic,
    inputAddress,
    outputAddress,
    amountAda,
  } = params;

  const bridge = new HydraBridge({ url: hydraUrl });
  const connected = await bridge.connect();
  if (!connected) throw new Error("Không thể kết nối đến Hydra node");

  const addrUtxos = await bridge.queryAddressUTxO(inputAddress);
  const protocolParams = await bridge.getProtocolParameters();

  const txBuilder = new TxBuilder({
    isHydra: true,
    params: {
      minFeeA: protocolParams.minFeeA,
      minFeeB: protocolParams.minFeeB,
    },
  });

  const amountInLovelace = amountAda * 1_000_000;

  const tx = await txBuilder
    .setInputs(addrUtxos)
    .addOutput({
      address: outputAddress,
      amount: [{ unit: "lovelace", quantity: String(amountInLovelace) }],
    })
    .changeAddress(inputAddress)
    .complete();

  const networkId =
    network === "mainnet" ? NETWORK_ID.MAINNET : NETWORK_ID.PREPROD;
  const blockfrostProvider = new ProviderUtils.BlockfrostProvider({
    apiKey: blockfrostApiKey,
    network,
  });
  const mnemonicWords = mnemonic.trim().split(/\s+/);

  const wallet = new AppWallet({
    networkId,
    key: { type: "mnemonic", words: mnemonicWords },
    fetcher: blockfrostProvider.fetcher,
    submitter: blockfrostProvider.submitter,
  });

  const signedCbor = await wallet.signTx(tx.to_hex());
  const txId = Resolver.resolveTxHash(signedCbor);

  const submitResult = await bridge.submitTxSync({
    cborHex: signedCbor,
    type: "Witnessed Tx ConwayEra",
    description: "Hydra transaction from Vue UI",
    txId,
  });

  return { txId, submitResult };
}
