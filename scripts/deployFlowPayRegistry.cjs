const { ethers } = require('hardhat')
const fs = require('fs')
const path = require('path')

async function main() {
  console.log('\n==================================================')
  console.log('  FLOWPAY — Monad Testnet Deployment')
  console.log('==================================================\n')

  const [deployer] = await ethers.getSigners()

  if (!deployer) {
    console.error('❌ Error: No deployer signer found.')
    console.error('Please configure DEPLOYER_PRIVATE_KEY in your .env file.')
    process.exit(1)
  }

  const network = await ethers.provider.getNetwork()
  const balance = await ethers.provider.getBalance(deployer.address)

  console.log(`🌐 Network:          ${network.name || 'monadTestnet'}`)
  console.log(`🔗 Chain ID:         ${network.chainId}`)
  console.log(`👤 Deployer Address: ${deployer.address}`)
  console.log(`💰 Deployer Balance: ${ethers.formatEther(balance)} MON\n`)

  if (balance === 0n) {
    console.warn('⚠️  Warning: Deployer balance is 0 MON. You need testnet MON from faucet to deploy.')
  }

  console.log('🚀 Deploying FlowPayRegistry...')

  const FlowPayRegistryFactory = await ethers.getContractFactory('FlowPayRegistry')
  const flowPayRegistry = await FlowPayRegistryFactory.deploy()

  await flowPayRegistry.waitForDeployment()

  const contractAddress = await flowPayRegistry.getAddress()
  const deploymentTx = flowPayRegistry.deploymentTransaction()
  const txHash = deploymentTx ? deploymentTx.hash : 'N/A'

  console.log('\n==================================================')
  console.log('  FLOWPAY REGISTRY DEPLOYED SUCCESSFULLY')
  console.log('==================================================')
  console.log(`\nNetwork:        Monad Testnet`)
  console.log(`Chain ID:       ${network.chainId}`)
  console.log(`Contract:       ${contractAddress}`)
  console.log(`Transaction:    ${txHash}`)
  console.log(`Deployer:       ${deployer.address}`)
  console.log(`Explorer Link:  https://testnet.monadexplorer.com/address/${contractAddress}\n`)

  // Save deployment artifact to local file
  const deploymentsDir = path.join(__dirname, '..', 'deployments')
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true })
  }

  const deploymentData = {
    network: 'monadTestnet',
    chainId: Number(network.chainId),
    contractName: 'FlowPayRegistry',
    address: contractAddress,
    transactionHash: txHash,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    compiler: '0.8.24',
    optimization: {
      enabled: true,
      runs: 200,
    },
  }

  const artifactPath = path.join(deploymentsDir, 'monadTestnet.json')
  fs.writeFileSync(artifactPath, JSON.stringify(deploymentData, null, 2))
  console.log(`📄 Deployment artifact saved to: ${artifactPath}`)
  console.log('==================================================\n')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Deployment failed:', error)
    process.exit(1)
  })
