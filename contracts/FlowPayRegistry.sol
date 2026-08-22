// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title FlowPayRegistry
 * @dev On-chain registry for FlowPay payment metadata on Monad Testnet.
 *
 * ARCHITECTURAL NOTICE:
 * This contract is strictly a metadata registry and does NOT custody, pool,
 * or intermediate user funds. Real native MON payments settle peer-to-peer
 * directly between user wallets on Monad (EVM native value transfers).
 *
 * FlowPayRegistry indexes payment receipts, social gesture types (send, gift,
 * tip, split, qr), client-side memo references, and block timestamps for
 * verifiable on-chain auditability on MonadExplorer.
 *
 * Note on field naming: 'reference' is a Solidity reserved keyword, so 'memo'
 * is used for the transaction reference / memo note.
 */
contract FlowPayRegistry {
    // --- Custom Errors ---
    error InvalidRecipient();
    error InvalidAmount();
    error EmptyPaymentType();
    error PaymentTypeTooLong();
    error ReferenceTooLong();
    error PaymentNotFound();

    // --- Data Structures ---
    struct PaymentRecord {
        address sender;
        address recipient;
        uint256 amount;
        string paymentType;
        string memo;
        uint256 timestamp;
    }

    // --- State Variables ---
    uint256 public paymentCount;
    mapping(uint256 => PaymentRecord) public payments;

    // --- Events ---
    event PaymentRecorded(
        uint256 indexed paymentId,
        address indexed sender,
        address indexed recipient,
        uint256 amount,
        string paymentType,
        string memo
    );

    /**
     * @notice Records metadata for a verified FlowPay payment.
     * @param recipient The destination wallet address that received the payment.
     * @param amount The value in wei (native MON) transferred.
     * @param paymentType The FlowPay gesture category ("send", "gift", "tip", "split", "qr").
     * @param memo The user note, bill memo, or client reference string.
     * @return paymentId The unique sequential ID of the recorded payment.
     */
    function recordPayment(
        address recipient,
        uint256 amount,
        string calldata paymentType,
        string calldata memo
    ) external returns (uint256 paymentId) {
        if (recipient == address(0)) revert InvalidRecipient();
        if (amount == 0) revert InvalidAmount();
        if (bytes(paymentType).length == 0) revert EmptyPaymentType();
        if (bytes(paymentType).length > 32) revert PaymentTypeTooLong();
        if (bytes(memo).length > 256) revert ReferenceTooLong();

        unchecked {
            paymentCount++;
        }
        paymentId = paymentCount;

        payments[paymentId] = PaymentRecord({
            sender: msg.sender,
            recipient: recipient,
            amount: amount,
            paymentType: paymentType,
            memo: memo,
            timestamp: block.timestamp
        });

        emit PaymentRecorded(
            paymentId,
            msg.sender,
            recipient,
            amount,
            paymentType,
            memo
        );

        return paymentId;
    }

    /**
     * @notice Retrieves a specific payment record by ID.
     * @param paymentId The unique identifier of the payment.
     * @return The PaymentRecord struct.
     */
    function getPayment(uint256 paymentId) external view returns (PaymentRecord memory) {
        if (paymentId == 0 || paymentId > paymentCount) revert PaymentNotFound();
        return payments[paymentId];
    }

    /**
     * @notice Returns total number of registered payments.
     * @return Total count of payment records.
     */
    function getPaymentCount() external view returns (uint256) {
        return paymentCount;
    }

    /**
     * @notice Helper to fetch the latest N payment records for explorer/UI feeds.
     * @param limit Maximum number of recent records to return.
     * @return batch An array of PaymentRecord structs in reverse chronological order.
     */
    function getLatestPayments(uint256 limit) external view returns (PaymentRecord[] memory batch) {
        uint256 total = paymentCount;
        if (total == 0 || limit == 0) {
            return new PaymentRecord[](0);
        }

        uint256 count = limit > total ? total : limit;
        batch = new PaymentRecord[](count);

        for (uint256 i = 0; i < count; i++) {
            batch[i] = payments[total - i];
        }

        return batch;
    }
}
