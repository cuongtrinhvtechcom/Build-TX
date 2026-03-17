import { KeysUtils } from "@hydra-sdk/core";
import prompts from "prompts";

async function main() {
  const config = await prompts({
    type: "number",
    name: "number",
    message: "Nhập số lượng key pair cần tạo:",
    initial: 1,
    validate: (value) => value > 0 || "Số lượng phải lớn hơn 0"
  });

  // Generate key pairs for each mnemonic
  for (let i = 0; i < config.number; i++) {
    const configMnemonic = await prompts({
      type: "text",
      name: "mnemonic",
      message: `Nhập Mnemonic ${i + 1}/${config.number} (24 từ, cách nhau bởi dấu cách):`,
      initial:
        "rule oblige upon genre boat early absurd plate news iron mask vivid strategy hamster artwork model juice junk mechanic opera screen coach fall figure",
      validate: (value) => {
        const words = value.trim().split(/\s+/);
        return words.length === 24 || words.length === 12
          ? true
          : "Mnemonic phải có 12 hoặc 24 từ";
      },
    });

    const words = configMnemonic.mnemonic.trim().split(" ");

    const keys = KeysUtils.mnemonicToCliKey(words);
    console.log(`\n=== Key Pair ${i + 1}/${config.number} Generated from Mnemonic ===`);
    console.log("Public Key:", keys.vk.cborHex);
    console.log("Private Key:", keys.sk.cborHex);
  }
}

main();