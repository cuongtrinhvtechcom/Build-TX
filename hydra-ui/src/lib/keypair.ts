import { KeysUtils } from "@hydra-sdk/core";

export interface KeyPairResult {
  index: number;
  mnemonic: string;
  publicKey: string;
  privateKey: string;
}

export function generateKeypairFromMnemonic(mnemonic: string): KeyPairResult {
  const words = mnemonic.trim().split(/\s+/);
  if (words.length !== 12 && words.length !== 24) {
    throw new Error(
      `Mnemonic phải có 12 hoặc 24 từ, nhận được ${words.length} từ`,
    );
  }
  const keys = KeysUtils.mnemonicToCliKey(words);
  return {
    index: 0,
    mnemonic,
    publicKey: keys.vk.cborHex,
    privateKey: keys.sk.cborHex,
  };
}
