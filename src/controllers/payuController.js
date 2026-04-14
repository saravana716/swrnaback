const CryptoJS = require('crypto-js');

const PAYU_TEST_KEY = process.env.PAYU_KEY || 'lvL4u3';
const PAYU_TEST_SALT = process.env.PAYU_SALT || 'Bec0Yfzi4Z7buQhgQdveFSz9CQeRRq3Z';
const PAYU_SANDBOX_URL = 'https://test.payu.in/_payment';
const BASE_URL = process.env.BASE_URL || 'http://localhost:5001';

const normalizeAmount = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return value;
    return num.toFixed(2);
};

const getHashString = ({
    key,
    txnid,
    amount,
    productinfo,
    firstname,
    email,
    salt,
    udf1 = '',
    udf2 = '',
    udf3 = '',
    udf4 = '',
    udf5 = '',
}) =>
    [
        key,
        txnid,
        normalizeAmount(amount),
        productinfo,
        firstname,
        email,
        udf1,
        udf2,
        udf3,
        udf4,
        udf5,
        '',
        '',
        '',
        '',
        '',
        salt,
    ].join('|');

const getResponseHashString = ({
    key,
    txnid,
    amount,
    productinfo,
    firstname,
    email,
    status,
    salt,
    additional_charges = '',
    udf1 = '',
    udf2 = '',
    udf3 = '',
    udf4 = '',
    udf5 = '',
}) =>
    [
        salt,
        status,
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        udf5,
        udf4,
        udf3,
        udf2,
        udf1,
        email,
        firstname,
        productinfo,
        normalizeAmount(amount),
        txnid,
        key,
    ].join('|');

const verifyResponseHash = ({
    key,
    txnid,
    amount,
    productinfo,
    firstname,
    email,
    status,
    hash,
    salt,
    additional_charges = '',
    udf1 = '',
    udf2 = '',
    udf3 = '',
    udf4 = '',
    udf5 = '',
}) => {
    const expectedHash = CryptoJS.SHA512(
        getResponseHashString({
            key,
            txnid,
            amount,
            productinfo,
            firstname,
            email,
            status,
            salt,
            additional_charges,
            udf1,
            udf2,
            udf3,
            udf4,
            udf5,
        })
    ).toString(CryptoJS.enc.Hex);

    return expectedHash === hash;
};

const buildSandboxPayload = ({ txnid, amount, productinfo, firstname, email, phone, surl, furl }) => {
    const normalizedAmount = normalizeAmount(amount);
    const hashString = getHashString({
        key: PAYU_TEST_KEY,
        txnid,
        amount: normalizedAmount,
        productinfo,
        firstname,
        email,
        salt: PAYU_TEST_SALT,
    });

    console.log('PayU Hash String:', hashString); // Debug logging

    const hash = CryptoJS.SHA512(hashString).toString(CryptoJS.enc.Hex);

    return {
        action: PAYU_SANDBOX_URL,
        fields: {
            key: PAYU_TEST_KEY,
            txnid,
            amount: normalizedAmount,
            productinfo,
            firstname,
            email,
            phone,
            surl: surl || `${BASE_URL}/api/payu/payment-success`,
            furl: furl || `${BASE_URL}/api/payu/payment-failure`,
            udf1: '',
            udf2: '',
            udf3: '',
            udf4: '',
            udf5: '',
            hash,
            service_provider: 'payu_paisa',
        },
    };
};

const generateHash = async (req, res) => {
    try {
        const { txnid, amount, productinfo, firstname, email } = req.body || {};

        if (!txnid || !amount || !productinfo || !firstname || !email) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: txnid, amount, productinfo, firstname, email',
            });
        }

        const normalizedAmount = normalizeAmount(amount);
        const hashString = getHashString({
            key: PAYU_TEST_KEY,
            txnid,
            amount: normalizedAmount,
            productinfo,
            firstname,
            email,
            salt: PAYU_TEST_SALT,
        });
        const hash = CryptoJS.SHA512(hashString).toString(CryptoJS.enc.Hex);

        return res.status(200).json({
            success: true,
            key: PAYU_TEST_KEY,
            hash,
        });
    } catch (error) {
        console.error('PayU hash generation error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to generate PayU hash',
            error: error.message,
        });
    }
};

const getSandboxPayload = async (req, res) => {
    try {
        const { txnid, amount, productinfo, firstname, email } = req.body || {};

        if (!txnid || !amount || !productinfo || !firstname || !email) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: txnid, amount, productinfo, firstname, email',
            });
        }

        const surl = req.body?.surl;
        const furl = req.body?.furl;
        const phone = req.body?.phone || '9999999999';
        const normalizedAmount = normalizeAmount(amount);

        return res.status(200).json({
            success: true,
            ...buildSandboxPayload({
                txnid,
                amount: normalizedAmount,
                productinfo,
                firstname,
                email,
                phone,
                surl,
                furl,
            }),
        });
    } catch (error) {
        console.error('PayU sandbox payload error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to prepare PayU sandbox payload',
            error: error.message,
        });
    }
};

const createTransaction = async (req, res) => {
    try {
        const { amount, productinfo, firstname, email } = req.body || {};

        if (!amount || !productinfo || !firstname || !email) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: amount, productinfo, firstname, email',
            });
        }

        const generatedTxnId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
        const normalizedAmount = normalizeAmount(amount);
        const phone = req.body?.phone || '9999999999';
        const surl = req.body?.surl;
        const furl = req.body?.furl;

        return res.status(201).json({
            success: true,
            message: 'Transaction created successfully',
            transaction: {
                txnid: generatedTxnId,
                amount: normalizedAmount,
                productinfo,
                firstname,
                email,
            },
            ...buildSandboxPayload({
                txnid: generatedTxnId,
                amount: normalizedAmount,
                productinfo,
                firstname,
                email,
                phone,
                surl,
                furl,
            }),
        });
    } catch (error) {
        console.error('PayU create transaction error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to create PayU transaction',
            error: error.message,
        });
    }
};

const handlePaymentSuccess = async (req, res) => {
    try {
        const {
            key,
            txnid,
            amount,
            productinfo,
            firstname,
            email,
            phone,
            status,
            hash,
            additional_charges = '',
            udf1 = '',
            udf2 = '',
            udf3 = '',
            udf4 = '',
            udf5 = '',
        } = req.body || {};

        console.log('PayU Success Response:', req.body);

        // Build the expected hash string for debugging
        const expectedHashString = getResponseHashString({
            key,
            txnid,
            amount,
            productinfo,
            firstname,
            email,
            status,
            salt: PAYU_TEST_SALT,
            additional_charges,
            udf1,
            udf2,
            udf3,
            udf4,
            udf5,
        });

        const expectedHash = CryptoJS.SHA512(expectedHashString).toString(CryptoJS.enc.Hex);

        console.log('===== HASH VERIFICATION DEBUG =====');
        console.log('Received Hash:', hash);
        console.log('Generated Hash:', expectedHash);
        console.log('Hash String:', expectedHashString);
        console.log('Hashes Match:', expectedHash === hash);
        console.log('====================================');

        // Verify the hash
        const isValidHash = verifyResponseHash({
            key,
            txnid,
            amount,
            productinfo,
            firstname,
            email,
            status,
            hash,
            salt: PAYU_TEST_SALT,
            additional_charges,
            udf1,
            udf2,
            udf3,
            udf4,
            udf5,
        });

        if (!isValidHash) {
            console.error('PayU hash verification failed for success response');
            return res.status(400).json({
                success: false,
                message: 'Hash verification failed',
                debug: {
                    receivedHash: hash,
                    expectedHash: expectedHash,
                    hashString: expectedHashString,
                },
            });
        }

        if (status !== 'success') {
            console.error('PayU status is not success:', status);
            return res.status(400).json({
                success: false,
                message: 'Payment not successful',
                status,
            });
        }

        // TODO: Update transaction status in database
        // For now, just log and return success
        console.log('Payment successful for txnid:', txnid);

        return res.status(200).json({
            success: true,
            message: 'Payment successful',
            transaction: {
                txnid,
                amount,
                status,
                productinfo,
            },
        });
    } catch (error) {
        console.error('PayU success handler error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to process payment success',
            error: error.message,
        });
    }
};

const handlePaymentFailure = async (req, res) => {
    try {
        const {
            key,
            txnid,
            amount,
            productinfo,
            firstname,
            email,
            phone,
            status,
            hash,
            additional_charges = '',
            udf1 = '',
            udf2 = '',
            udf3 = '',
            udf4 = '',
            udf5 = '',
        } = req.body || {};

        console.log('PayU Failure Response:', req.body);

        // Build the expected hash string for debugging
        const expectedHashString = getResponseHashString({
            key,
            txnid,
            amount,
            productinfo,
            firstname,
            email,
            status,
            salt: PAYU_TEST_SALT,
            additional_charges,
            udf1,
            udf2,
            udf3,
            udf4,
            udf5,
        });

        const expectedHash = CryptoJS.SHA512(expectedHashString).toString(CryptoJS.enc.Hex);

        console.log('===== HASH VERIFICATION DEBUG =====');
        console.log('Received Hash:', hash);
        console.log('Generated Hash:', expectedHash);
        console.log('Hash String:', expectedHashString);
        console.log('Hashes Match:', expectedHash === hash);
        console.log('====================================');

        // Verify the hash
        const isValidHash = verifyResponseHash({
            key,
            txnid,
            amount,
            productinfo,
            firstname,
            email,
            status,
            hash,
            salt: PAYU_TEST_SALT,
            additional_charges,
            udf1,
            udf2,
            udf3,
            udf4,
            udf5,
        });

        if (!isValidHash) {
            console.error('PayU hash verification failed for failure response');
            return res.status(400).json({
                success: false,
                message: 'Hash verification failed',
                debug: {
                    receivedHash: hash,
                    expectedHash: expectedHash,
                    hashString: expectedHashString,
                },
            });
        }

        // TODO: Update transaction status in database
        console.log('Payment failed for txnid:', txnid, 'status:', status);

        return res.status(200).json({
            success: false,
            message: 'Payment failed',
            transaction: {
                txnid,
                amount,
                status,
                productinfo,
            },
        });
    } catch (error) {
        console.error('PayU failure handler error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to process payment failure',
            error: error.message,
        });
    }
};

module.exports = { generateHash, getSandboxPayload, createTransaction, handlePaymentSuccess, handlePaymentFailure };
