const { expect } = require('chai')
const { ethers } = require('hardhat')

describe('FlowPayRegistry', function () {
  let flowPayRegistry
  let owner
  let sender
  let recipient
  let stranger

  beforeEach(async function () {
    ;[owner, sender, recipient, stranger] = await ethers.getSigners()

    const FlowPayRegistryFactory = await ethers.getContractFactory('FlowPayRegistry')
    flowPayRegistry = await FlowPayRegistryFactory.deploy()
    await flowPayRegistry.waitForDeployment()
  })

  describe('Initial State', function () {
    it('should initialize with paymentCount of 0', async function () {
      expect(await flowPayRegistry.getPaymentCount()).to.equal(0)
    })
  })

  describe('Recording Payments', function () {
    const testAmount = ethers.parseEther('1.5')
    const testType = 'gift'
    const testRef = 'Great work on FlowPay!'

    it('1. should create a payment record successfully', async function () {
      const tx = await flowPayRegistry.connect(sender).recordPayment(
        recipient.address,
        testAmount,
        testType,
        testRef
      )
      await tx.wait()

      const record = await flowPayRegistry.getPayment(1)
      expect(record.amount).to.equal(testAmount)
    })

    it('2. should increment paymentCount upon recording', async function () {
      expect(await flowPayRegistry.getPaymentCount()).to.equal(0)

      await flowPayRegistry.connect(sender).recordPayment(
        recipient.address,
        testAmount,
        testType,
        testRef
      )
      expect(await flowPayRegistry.getPaymentCount()).to.equal(1)

      await flowPayRegistry.connect(sender).recordPayment(
        recipient.address,
        ethers.parseEther('0.1'),
        'tip',
        'Thanks for coffee'
      )
      expect(await flowPayRegistry.getPaymentCount()).to.equal(2)
    })

    it('3. should store msg.sender as the sender', async function () {
      await flowPayRegistry.connect(sender).recordPayment(
        recipient.address,
        testAmount,
        testType,
        testRef
      )

      const record = await flowPayRegistry.getPayment(1)
      expect(record.sender).to.equal(sender.address)
    })

    it('4. should store recipient correctly', async function () {
      await flowPayRegistry.connect(sender).recordPayment(
        recipient.address,
        testAmount,
        testType,
        testRef
      )

      const record = await flowPayRegistry.getPayment(1)
      expect(record.recipient).to.equal(recipient.address)
    })

    it('5. should store amount correctly', async function () {
      await flowPayRegistry.connect(sender).recordPayment(
        recipient.address,
        testAmount,
        testType,
        testRef
      )

      const record = await flowPayRegistry.getPayment(1)
      expect(record.amount).to.equal(testAmount)
    })

    it('6. should store payment type correctly (send, gift, tip, split, qr)', async function () {
      const types = ['send', 'gift', 'tip', 'split', 'qr']

      for (let i = 0; i < types.length; i++) {
        await flowPayRegistry.connect(sender).recordPayment(
          recipient.address,
          ethers.parseEther('0.05'),
          types[i],
          `Reference for ${types[i]}`
        )

        const record = await flowPayRegistry.getPayment(i + 1)
        expect(record.paymentType).to.equal(types[i])
      }
    })

    it('7. should store reference / memo string correctly', async function () {
      await flowPayRegistry.connect(sender).recordPayment(
        recipient.address,
        testAmount,
        testType,
        testRef
      )

      const record = await flowPayRegistry.getPayment(1)
      expect(record.memo).to.equal(testRef)
    })

    it('8. should set timestamp correctly to current block timestamp', async function () {
      const tx = await flowPayRegistry.connect(sender).recordPayment(
        recipient.address,
        testAmount,
        testType,
        testRef
      )
      const receipt = await tx.wait()
      const block = await ethers.provider.getBlock(receipt.blockNumber)

      const record = await flowPayRegistry.getPayment(1)
      expect(record.timestamp).to.equal(block.timestamp)
    })

    it('9. should emit PaymentRecorded event with indexed topics and args', async function () {
      await expect(
        flowPayRegistry.connect(sender).recordPayment(
          recipient.address,
          testAmount,
          testType,
          testRef
        )
      )
        .to.emit(flowPayRegistry, 'PaymentRecorded')
        .withArgs(1, sender.address, recipient.address, testAmount, testType, testRef)
    })

    it('10. should reject zero address recipient with InvalidRecipient error', async function () {
      await expect(
        flowPayRegistry.connect(sender).recordPayment(
          ethers.ZeroAddress,
          testAmount,
          testType,
          testRef
        )
      ).to.be.revertedWithCustomError(flowPayRegistry, 'InvalidRecipient')
    })

    it('11. should reject zero amount with InvalidAmount error', async function () {
      await expect(
        flowPayRegistry.connect(sender).recordPayment(
          recipient.address,
          0,
          testType,
          testRef
        )
      ).to.be.revertedWithCustomError(flowPayRegistry, 'InvalidAmount')
    })

    it('12. should reject empty payment type with EmptyPaymentType error', async function () {
      await expect(
        flowPayRegistry.connect(sender).recordPayment(
          recipient.address,
          testAmount,
          '',
          testRef
        )
      ).to.be.revertedWithCustomError(flowPayRegistry, 'EmptyPaymentType')
    })
  })

  describe('Validation & Edge Cases', function () {
    it('should reject payment types longer than 32 bytes', async function () {
      const longType = 'a'.repeat(33)
      await expect(
        flowPayRegistry.connect(sender).recordPayment(
          recipient.address,
          ethers.parseEther('1'),
          longType,
          'note'
        )
      ).to.be.revertedWithCustomError(flowPayRegistry, 'PaymentTypeTooLong')
    })

    it('should reject reference strings longer than 256 bytes', async function () {
      const longRef = 'r'.repeat(257)
      await expect(
        flowPayRegistry.connect(sender).recordPayment(
          recipient.address,
          ethers.parseEther('1'),
          'send',
          longRef
        )
      ).to.be.revertedWithCustomError(flowPayRegistry, 'ReferenceTooLong')
    })

    it('should revert when querying non-existent payment ID', async function () {
      await expect(flowPayRegistry.getPayment(0)).to.be.revertedWithCustomError(
        flowPayRegistry,
        'PaymentNotFound'
      )
      await expect(flowPayRegistry.getPayment(999)).to.be.revertedWithCustomError(
        flowPayRegistry,
        'PaymentNotFound'
      )
    })

    it('should correctly return latest payments batch via getLatestPayments', async function () {
      for (let i = 1; i <= 5; i++) {
        await flowPayRegistry.connect(sender).recordPayment(
          recipient.address,
          ethers.parseEther(`${i}`),
          'send',
          `Payment #${i}`
        )
      }

      const latest3 = await flowPayRegistry.getLatestPayments(3)
      expect(latest3.length).to.equal(3)
      expect(latest3[0].amount).to.equal(ethers.parseEther('5'))
      expect(latest3[1].amount).to.equal(ethers.parseEther('4'))
      expect(latest3[2].amount).to.equal(ethers.parseEther('3'))
    })
  })
})
