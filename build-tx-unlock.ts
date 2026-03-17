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

export const buildRedeemer = (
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
  const blockfrostProvider = new ProviderUtils.BlockfrostProvider({
    apiKey: "preprod2luHm2r4rVpgWsIomeLUBU6aoUaMK9Lv",
    network: "preprod",
  });
  const txBuilder = new TxBuilder({
    isHydra: true,
    params: {
      minFeeA: 44,
      minFeeB: 155381,
    },
  });

  const SLOT_CONFIG: (typeof SLOT_CONFIG_NETWORK)["PREPROD"] = {
    zeroTime: 1654041600000 + 1728000000,
    zeroSlot: 86400,
    slotLength: 1000,
    startEpoch: 4,
    epochLength: 432000,
  } as const;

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
    "addr_test1wpc349ydk0cammpe2mj0q3tpl23vduxexgrx8672ehlllmgy4anud",
  );

  const scriptUTxO = await Converter.convertUTxOObjectToUTxO({
    "47c5eaebe92025b4fe6161da228e4044cb0f5095252d5232607e951c1c4ec31b#0": {
      address:
        "addr_test1wpc349ydk0cammpe2mj0q3tpl23vduxexgrx8672ehlllmgy4anud",
      datum: null,
      datumhash: null,
      inlineDatumhash:
        "135a84ad0025218c2e93dd1c278b993a4cd7a4389804d0a1d099c86ded6d9673",
      inlineDatum: {
        constructor: 0,
        fields: [
          {
            bytes: "71a1fb25090cd0d5b6be44b4859fda687c6e8e76ea1ef9f1c4d49058",
          },
          {
            bytes: "7bb6f116ab94d4ca62bbb266fb4aa18f882106b2f5f36c708a656b82",
          },
          {
            int: -1653909481,
          },
        ],
      },
      inlineDatumRaw:
        "d8799f581c71a1fb25090cd0d5b6be44b4859fda687c6e8e76ea1ef9f1c4d49058581c7bb6f116ab94d4ca62bbb266fb4aa18f882106b2f5f36c708a656b823a6294a7e8ff",
      referenceScript: null,
      value: {
        lovelace: 50000000,
      },
    },
  })[0];

  const collateralUTxO = await Converter.convertUTxOObjectToUTxO({
    "8c086d8cc77892d36aaaeae853512877adf101b08d538d07982c117cc3d0ab24#5": {
      address:
        "addr_test1qpc6r7e9pyxdp4dkheztfpvlmf58cm5wwm4pa703cn2fqkpr3kmsd09nqvtg0xa5784nkgux9paaekal6shrrl07nwjszaqqx4",
      datum: null,
      datumhash: null,
      inlineDatumhash: null,
      inlineDatum: null,
      inlineDatumRaw: null,
      referenceScript: null,
      value: {
        lovelace: 5000000,
      },
    },
  })[0];

  const buildRedeemerData = await DatumUtils.mkConstr(0, [DatumUtils.mkInt(0)]);

  console.log("🔑 Script UTxO:", scriptUTxO);
  console.log("🔑 Utxos:", utxos);
  const txUnlock = await txBuilder
    .setInputs(utxos)
    .txIn(
      scriptUTxO.input.txHash,
      scriptUTxO.input.outputIndex,
      scriptUTxO.output.amount,
      scriptUTxO.output.address,
    )
    .txInScript(
      "59023c01010029800aba2aba1aab9faab9eaab9dab9a48888896600264653001300700198039804000cdc3a400530070024888966002600460106ea800e26466453001159800980098059baa0028cc004c038c030dd500148c03cc040c040c040c040c040c040c040c04000644646600200200644b30010018a508acc004cdc79bae30120010038a518998010011809800a01c40452300f30103010001918079808180818081808180818081808000c8c03cc04000522222259800980398089baa00d8acc004c8c8cc8966002601e005132598009808180b1baa300630173754600c602e6ea8016266e2000400a266e240040090151bad30183016375400715980099b874801000a2942294501420283013375400266e00dd69802980a1baa008482031828c054c04cdd5180118099baa0013002301237540151330043758600a60246ea8028dd7180098091baa0068a504041159800991919912cc004c03c00a264b3001301030163754600c602e6ea8c064c05cdd5002c4cdc4001000c4cdc4801000a02a375a6030602c6ea800e2b3001300b0028a508a51405080a0c04cdd500099b80375a600a60286ea80212080c60a301530133754602a60266ea8004c008c048dd500544cc010dd6180298091baa00a375c600260246ea801a2941010202045900a4c02cdd5003cc03800d2225980098020014566002601e6ea802a00716404115980098040014566002601e6ea802a00716404116403480686018601a0026e1d20003009375400716401c30070013003375400f149a26cac80081",
    )
    .txInInlineDatum(scriptUTxO.output.inlineDatum!)
    .txInRedeemerValue(buildRedeemer(buildRedeemerData))
    .txInCollateral(
      collateralUTxO.input.txHash,
      collateralUTxO.input.outputIndex,
      collateralUTxO.output.amount,
      collateralUTxO.output.address,
    )
    .addOutput({
      address:
        "addr_test1qpc6r7e9pyxdp4dkheztfpvlmf58cm5wwm4pa703cn2fqkpr3kmsd09nqvtg0xa5784nkgux9paaekal6shrrl07nwjszaqqx4",
      amount: scriptUTxO.output.amount, // send all assets back to myself
    })
    .changeAddress(
      "addr_test1qpc6r7e9pyxdp4dkheztfpvlmf58cm5wwm4pa703cn2fqkpr3kmsd09nqvtg0xa5784nkgux9paaekal6shrrl07nwjszaqqx4",
    )
    .invalidBefore(TimeUtils.unixTimeToEnclosingSlot(Date.now(), SLOT_CONFIG)) // must be after current slot
    .invalidAfter(
      TimeUtils.unixTimeToEnclosingSlot(
        Date.now() + 60 * 60 * 1000,
        SLOT_CONFIG,
      ),
    ) // must be within 1 hour
    .complete();

  const signedCbor = await wallet.signTx(txUnlock.to_hex());
  console.log("🔑 Transaction ID:", signedCbor);
  const txHash = await wallet.submitTx(signedCbor);
  console.log("🔑 Transaction:", txHash);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
