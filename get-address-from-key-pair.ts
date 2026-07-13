import { CardanoCliWallet, NETWORK_ID, ProviderUtils } from '@hydra-sdk/core';

async function main() {
   const blockfrostProvider = new ProviderUtils.BlockfrostProvider({
      apiKey: 'preprod2luHm2r4rVpgWsIomeLUBU6aoUaMK9Lv',
      network: 'preprod'
   });
   
   const cliWallet = new CardanoCliWallet({
      networkId: NETWORK_ID.PREPROD,
      skey: '58208c3947cc52f4fa28904a4e8e346a7f232268948434f3d0968e9f11da7d488629',
      vkey: '58202859b6d4189cd513b1005f32326d7bf568a07a2b97cfdeb510a951c530e56038',
      fetcher: blockfrostProvider.fetcher,
      submitter: blockfrostProvider.submitter
  })
  
  const address = cliWallet.getAddressBech32();
  console.log('Địa chỉ ví:', address);
}

main().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});

