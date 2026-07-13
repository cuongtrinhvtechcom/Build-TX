import { CardanoWASM } from "@hydra-sdk/cardano-wasm";

export function isValidAddress(address: string): boolean {
  try {
    if (!address || address.length === 0) return false;
    const wasmAddr = CardanoWASM.Address.from_bech32(address);
    if (!wasmAddr) return false;
    return wasmAddr.is_malformed() === false;
  } catch {
    return false;
  }
}

export function getPublicKeyHash(address: string): string | null {
  try {
    if (!isValidAddress(address)) return null;
    const wasmAddr = CardanoWASM.Address.from_bech32(address);
    const paymentCred = wasmAddr.payment_cred()?.to_keyhash()?.to_hex();
    return paymentCred || null;
  } catch {
    return null;
  }
}
