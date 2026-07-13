import {
  AppWallet,
  DatumUtils,
  deserializeTx,
  NETWORK_ID,
  PolicyUtils,
  serializeAssetUnit,
  stringToHex
} from '@hydra-sdk/core'
import { TxBuilder } from '@hydra-sdk/transaction'
import { CardanoWASM } from '@hydra-sdk/cardano-wasm'

const wallet = new AppWallet({
  key: {
    type: 'mnemonic',
    words: 'arrive ability ridge shiver power board course what upgrade upon minute giraffe tiger jazz shove seven world labor injury kangaroo tomorrow tongue brief artwork'.split(' ')
  },
  networkId: NETWORK_ID.PREPROD
})

const walletAddress = wallet.getAccount().baseAddressBech32
console.log('Wallet Address:', walletAddress)

async function mintToken() {
  // Query available UTxOs
  console.log('>>> Querying UTxO...', walletAddress)
  const utxos = await wallet.queryUTxOs(walletAddress)
  console.log(`>>> Found ${utxos.length} UTxOs`)

  // Find suitable collateral UTxO (>= 5 ADA)
  const collateralUTxOs = utxos.filter(u =>
    u.output.amount.find(a => 
      a.unit === 'lovelace' && Number(a.quantity) >= 5_000_000
    )
  )

  if (!collateralUTxOs.length) {
    throw new Error('No collateral UTxOs found')
  }
  
  const collateralUTxO = collateralUTxOs[0]
  // ...continued below
}