import { CardanoWASM } from "@hydra-sdk/cardano-wasm";
import prompts from "prompts";

async function main() {
    const config = await prompts([
        {
            type: "text",
            name: "Address",
            message: "Nhập địa chỉ ví:",
            initial:
                "addr_test1qpc6r7e9pyxdp4dkheztfpvlmf58cm5wwm4pa703cn2fqkpr3kmsd09nqvtg0xa5784nkgux9paaekal6shrrl07nwjszaqqx4",
            validate: (value) =>
                value.startsWith("addr") ? true : "Địa chỉ phải bắt đầu bằng 'addr'",
        },
    ]);

    console.log(getPubkeyHashFromAddress(config.Address));
}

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

main().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});
