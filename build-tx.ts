import {
  DatumUtils,
  Deserializer,
  AppWallet,
  ProviderUtils,
  NETWORK_ID,
  TimeUtils,
  SLOT_CONFIG_NETWORK,
} from "@hydra-sdk/core";
import { TxBuilder } from "@hydra-sdk/transaction";
import { CardanoWASM } from "@hydra-sdk/cardano-wasm";

export const isValidAddress = (address: string | Uint8Array, type: 'bech32' | 'hex' | 'bytes' = 'bech32'): boolean => {
	// Further validation can be added here based on specific address formats
	try {
		let wasmAddr: CardanoWASM.Address | null = null
		if (typeof address === 'string') {
			if (address.length === 0) return false
			if (type === 'bech32') {
				wasmAddr = CardanoWASM.Address.from_bech32(address)
			} else if (type === 'hex') {
				wasmAddr = CardanoWASM.Address.from_hex(address)
			} else {
				return false
			}
		} else if (address instanceof Uint8Array) {
			if (address.length === 0) return false
			wasmAddr = CardanoWASM.Address.from_bytes(address)
		} else {
			return false
		}
		if (!wasmAddr) return false
		return wasmAddr.is_malformed() === false
	} catch (e) {
		return false
	}
}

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

async function main() {
  const blockfrostProvider = new ProviderUtils.BlockfrostProvider({
    apiKey: "preprod2luHm2r4rVpgWsIomeLUBU6aoUaMK9Lv",
    network: "preprod",
  });

  const slot = TimeUtils.unixTimeToEnclosingSlot(
    Math.floor(Date.now() / 1000),
    SLOT_CONFIG_NETWORK.PREPROD,
  );

  const datum = DatumUtils.mkConstr(0, [
    DatumUtils.mkBytes(
      getPubkeyHashFromAddress(
        "addr_test1qpc6r7e9pyxdp4dkheztfpvlmf58cm5wwm4pa703cn2fqkpr3kmsd09nqvtg0xa5784nkgux9paaekal6shrrl07nwjszaqqx4",
      )!,
    ),
    DatumUtils.mkBytes(
      getPubkeyHashFromAddress(
        "addr_test1qpamdugk4w2dfjnzhwexd7625x8csggxkt6lxmrs3fjkhqjhfuqs4vjlfrtw79ahcaa7s5vxffdl3602pxyjr8x8a98sl4fk6n",
      )!,
    ),
    DatumUtils.mkInt(slot),
  ]);

  const txBuilder = new TxBuilder({
    isHydra: true,
    params: {
      minFeeA: 44,
      minFeeB: 173201,
    },
  });
  const mnemonic =
    "rule oblige upon genre boat early absurd plate news iron mask vivid strategy hamster artwork model juice junk mechanic opera screen coach fall figure";
  const mnemonicWords = mnemonic.trim().split(/\s+/);
  const wallet = new AppWallet({
    networkId: NETWORK_ID.PREPROD,
    key: {
      type: "mnemonic",
      words: mnemonicWords,
    },
    fetcher: blockfrostProvider.fetcher,
    submitter: blockfrostProvider.submitter,
  });

  const utxos = await wallet.queryUTxOs(
    "addr_test1qpc6r7e9pyxdp4dkheztfpvlmf58cm5wwm4pa703cn2fqkpr3kmsd09nqvtg0xa5784nkgux9paaekal6shrrl07nwjszaqqx4",
  );

  const txLock = await txBuilder
    .setInputs(utxos)
    .addOutput({
      address:
        "addr_test1wpc349ydk0cammpe2mj0q3tpl23vduxexgrx8672ehlllmgy4anud",
      amount: [{ unit: "lovelace", quantity: String(50_000_000) }],
    })
    .txOutInlineDatumValue(datum)
    .changeAddress(
      "addr_test1qpc6r7e9pyxdp4dkheztfpvlmf58cm5wwm4pa703cn2fqkpr3kmsd09nqvtg0xa5784nkgux9paaekal6shrrl07nwjszaqqx4",
    )
    .requiredSignerHash(
      getPubkeyHashFromAddress(
        "addr_test1qpc6r7e9pyxdp4dkheztfpvlmf58cm5wwm4pa703cn2fqkpr3kmsd09nqvtg0xa5784nkgux9paaekal6shrrl07nwjszaqqx4",
      )!,
    )
    .complete();
  const signedCbor = await wallet.signTx(txLock.to_hex());
  const txHash = await wallet.submitTx(signedCbor);
  console.log("🔑 Transaction:", txHash);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
