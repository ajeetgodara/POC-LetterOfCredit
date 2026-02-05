const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const FabricCAServices = require('fabric-ca-client');
const fs = require('fs');
const path = require('path');
const { Gateway, Wallets } = require('fabric-network');
const multer = require('multer');

// Configure Multer
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir)
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname)
    }
});
const upload = multer({ storage: storage });

const app = express();

console.log('Starting server.js');

app.use(
    cors({
        origin: true,
        credentials: true,
    })
);

app.use(bodyParser.json());

const CCP_PATH = process.env.CCP_PATH || path.resolve(__dirname, 'connection-org1.json');
const WALLET_PATH = process.env.WALLET_PATH || path.resolve(__dirname, 'wallet');
const IDENTITY_LABEL = process.env.IDENTITY_LABEL || 'admin';
const CHANNEL_NAME = process.env.CHANNEL_NAME || 'godara';
const CHAINCODE_NAME = process.env.CHAINCODE_NAME || 'loc';

function extractFabricError(err) {
    const errString = JSON.stringify(err, Object.getOwnPropertyNames(err));
    const genericMatch = errString.match(/(?:status=\d+, )?message=(?!No valid responses)(.+?)(?:\\n|\\\\n|peer=|"|$)/);
    if (genericMatch && genericMatch[1]) {
        return genericMatch[1].split('peer=')[0].trim();
    }
    const failureMatch = errString.match(/transaction returned with failure:\s*([^"]+)/);
    if (failureMatch && failureMatch[1]) {
        return failureMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n').trim();
    }
    const responseMatch = errString.match(/chaincode response 500,\s*([^"]+)/);
    if (responseMatch && responseMatch[1]) {
        return responseMatch[1].trim();
    }
    let errorMessage = err.message || 'Transaction failed due to blockchain validation error';
    if (errorMessage.includes('no valid responses from any peers')) {
        if (err.errors && Array.isArray(err.errors) && err.errors.length > 0) {
            if (err.errors[0].message) {
                return err.errors[0].message.replace(/^transaction returned with failure:\s*/i, '');
            }
        }
        return "Consensus failed. Business rule violation (e.g., insufficient funds, invalid state).";
    }
    return errorMessage;
}

function safeParseChaincodeResult(result, defaultValue = null) {
    const resultString = result.toString().trim();
    if (!resultString || resultString === '' || resultString === 'null') {
        return defaultValue;
    }
    try {
        return JSON.parse(resultString);
    } catch (err) {
        console.error('Failed to parse chaincode result:', resultString);
        return defaultValue;
    }
}

async function getContract() {
    const ccpJSON = fs.readFileSync(CCP_PATH, 'utf8');
    const ccp = JSON.parse(ccpJSON);
    const wallet = await Wallets.newFileSystemWallet(WALLET_PATH);
    const identity = await wallet.get(IDENTITY_LABEL);
    if (!identity) throw new Error(`Identity ${IDENTITY_LABEL} not found in wallet`);
    const gateway = new Gateway();
    await gateway.connect(ccp, {
        wallet,
        identity: IDENTITY_LABEL,
        discovery: { enabled: true, asLocalhost: true },
    });
    const network = await gateway.getNetwork(CHANNEL_NAME);
    const contract = network.getContract(CHAINCODE_NAME);
    return { contract, gateway };
}

// ---------- Enroll & Register ----------
app.post('/enrollAdmin', async (req, res) => {
    try {
        const ccpJSON = fs.readFileSync(CCP_PATH, 'utf8');
        const ccp = JSON.parse(ccpJSON);
        const caName = Object.keys(ccp.certificateAuthorities)[0];
        const caInfo = ccp.certificateAuthorities[caName];
        const ca = new FabricCAServices(caInfo.url, { verify: false }, caInfo.caName);
        const orgName = Object.keys(ccp.organizations)[0];
        const orgMsp = ccp.organizations[orgName].mspid;
        const wallet = await Wallets.newFileSystemWallet(WALLET_PATH);

        if (await wallet.get('admin')) return res.status(200).send('Admin already enrolled');

        const enrollment = await ca.enroll({ enrollmentID: 'admin', enrollmentSecret: 'adminpw' });
        const identity = {
            credentials: { certificate: enrollment.certificate, privateKey: enrollment.key.toBytes() },
            mspId: orgMsp,
            type: 'X.509',
        };
        await wallet.put('admin', identity);
        res.send('Admin enrolled');
    } catch (err) { res.status(500).json({ error: extractFabricError(err) }); }
});

app.post('/registerRole/:role', async (req, res) => {
    try {
        const role = req.params.role;
        const ccp = JSON.parse(fs.readFileSync(CCP_PATH, 'utf8'));
        const caName = Object.keys(ccp.certificateAuthorities)[0];
        const caInfo = ccp.certificateAuthorities[caName];
        const ca = new FabricCAServices(caInfo.url, { verify: false }, caInfo.caName);
        const wallet = await Wallets.newFileSystemWallet(WALLET_PATH);

        if (await wallet.get(role)) return res.status(200).send(`Role '${role}' already exists`);

        const adminIdentity = await wallet.get('admin');
        const provider = wallet.getProviderRegistry().getProvider(adminIdentity.type);
        const adminUser = await provider.getUserContext(adminIdentity, 'admin');

        const secret = await ca.register({ affiliation: 'org1.department1', enrollmentID: role, role: 'client', attrs: [{ name: 'role', value: role, ecert: true }] }, adminUser);
        const enrollment = await ca.enroll({ enrollmentID: role, enrollmentSecret: secret, attr_reqs: [{ name: 'role', optional: false }] });

        const orgName = Object.keys(ccp.organizations)[0];
        const orgMsp = ccp.organizations[orgName].mspid;
        const identity = {
            credentials: { certificate: enrollment.certificate, privateKey: enrollment.key.toBytes() },
            mspId: orgMsp,
            type: 'X.509',
        };
        await wallet.put(role, identity);
        res.send(`✅ Role '${role}' registered and enrolled`);
    } catch (err) { res.status(500).json({ error: extractFabricError(err) }); }
});

// ---------- User Management ----------
app.post('/registerUser', async (req, res) => {
    const { name, role, bankID } = req.body;
    if (!name || !role) return res.status(400).json({ error: 'name, role required' });

    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        const result = await contract.submitTransaction('RegisterUser', name, role, bankID || '');
        await gw.disconnect();
        res.json({ status: 'ok', message: 'User registered successfully', userID: result.toString() });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.get('/getUser', async (req, res) => {
    const { userID } = req.query;
    if (!userID) return res.status(400).json({ error: 'userID required' });

    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        const result = await contract.evaluateTransaction('GetUser', userID);
        await gw.disconnect();
        const parsed = safeParseChaincodeResult(result);
        if (!parsed) return res.status(404).json({ error: 'User not found' });
        res.json(parsed);
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(404).json({ error: 'User not found' });
    }
});

app.get('/getBankAccount', async (req, res) => {
    const { userID } = req.query;
    if (!userID) return res.status(400).json({ error: 'userID required' });

    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        const result = await contract.evaluateTransaction('GetBankAccount', userID);
        await gw.disconnect();
        const parsed = safeParseChaincodeResult(result);
        if (!parsed) return res.status(404).json({ error: 'Bank account not found' });
        res.json(parsed);
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.post('/requestAddFunds', async (req, res) => {
    const { buyerID, amount } = req.body;
    if (!buyerID || !amount) return res.status(400).json({ error: 'buyerID, amount required' });

    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('AddFunds', buyerID, amount.toString());
        await gw.disconnect();
        res.json({ status: 'ok', message: 'Funds request submitted' });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.post('/approveAddFunds', async (req, res) => {
    const { callerID, requestID } = req.body;
    if (!callerID || !requestID) return res.status(400).json({ error: 'callerID, requestID required' });

    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('ApproveAddFunds', callerID, requestID);
        await gw.disconnect();
        res.json({ status: 'ok', message: 'Funds request approved' });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.post('/rejectAddFunds', async (req, res) => {
    const { callerID, requestID } = req.body;
    if (!callerID || !requestID) return res.status(400).json({ error: 'callerID, requestID required' });

    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('RejectAddFunds', callerID, requestID);
        await gw.disconnect();
        res.json({ status: 'ok', message: 'Funds request rejected' });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.get('/getAllFundRequests', async (req, res) => {
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        const result = await contract.evaluateTransaction('GetAllFundRequests');
        await gw.disconnect();
        res.json(safeParseChaincodeResult(result, []));
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

// ---------- File Upload ----------
app.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    console.log(`File uploaded: ${req.file.filename}`);
    res.json({ filename: req.file.filename });
});

// ---------- LOC Workflow ----------
app.post('/requestLOC', async (req, res) => {
    const { buyerID, sellerID, currency, issuerBank, requiredDocs, amount } = req.body;
    // validation simplified
    if (!buyerID || !sellerID || !issuerBank || !amount || !requiredDocs) return res.status(400).json({ error: 'Missing fields' });

    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        const result = await contract.submitTransaction('RequestLOC', buyerID, sellerID, currency || 'USD', issuerBank, JSON.stringify(requiredDocs), String(amount));
        await gw.disconnect();
        res.json({ status: 'ok', message: 'LOC requested successfully', requestID: result.toString() });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

const notifications = []; // In-memory store: { id, userId, type, message, details, read, timestamp }
// Simple poller to cleanup old notes if needed, but for POC it is fine.

app.get('/notifications', (req, res) => {
    const { userID } = req.query;
    if (!userID) return res.json([]);
    const userNotes = notifications.filter(n => n.userId === userID).sort((a, b) => b.timestamp - a.timestamp);
    res.json(userNotes);
});

app.post('/notifyBuyer', (req, res) => {
    const { buyerID, type, message, details } = req.body;
    const note = {
        id: Date.now().toString(),
        userId: buyerID,
        type: type || 'info', // 'insufficient_funds', 'info'
        message,
        details: details || {},
        read: false,
        timestamp: Date.now()
    };
    notifications.push(note);
    res.json({ status: 'ok', notification: note });
});

app.post('/deleteNotification', (req, res) => {
    const { id } = req.body;
    const idx = notifications.findIndex(n => n.id === id);
    if (idx !== -1) notifications.splice(idx, 1);
    res.json({ status: 'ok' });
});

app.post('/issueLOC', async (req, res) => {
    const { callerID, locID, verifierBank } = req.body; // locID is requestID
    if (!callerID || !locID) return res.status(400).json({ error: 'Missing fields' });

    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        const result = await contract.submitTransaction('IssueLOC', callerID, locID, verifierBank || '');
        await gw.disconnect();
        res.json({ status: 'ok', message: 'LOC issued successfully', officialLOCID: result.toString() });
    } catch (err) {
        if (gw) await gw.disconnect();
        const errorMsg = extractFabricError(err);

        // Smart Error Handling for Insufficient Funds
        if (errorMsg.includes('insufficient funds') || errorMsg.includes('insufficient balance')) {
            // 1. Fetch LOC Data
            let locData = null;
            let accountData = null;
            try {
                // We need a fresh gateway for queries since the previous one might be tainted or closed
                const { contract: qContract, gateway: qGw } = await getContract();

                // Get LOC Amount
                const locResult = await qContract.evaluateTransaction('GetLOC', locID);
                locData = safeParseChaincodeResult(locResult);

                // Get Buyer Balance
                if (locData && locData.buyerId) {
                    const accResult = await qContract.evaluateTransaction('GetBankAccount', locData.buyerId);
                    accountData = safeParseChaincodeResult(accResult);
                }
                await qGw.disconnect();
            } catch (queryErr) {
                console.error('Failed to fetch debug details for error:', queryErr);
            }

            if (locData && accountData) {
                return res.status(400).json({
                    error: 'Insufficient Funds',
                    details: {
                        required: locData.amount,
                        available: accountData.availableFunds,
                        deficit: locData.amount - accountData.availableFunds,
                        buyerId: locData.buyerId,
                        locId: locID
                    }
                });
            }
        }

        res.status(400).json({ error: errorMsg });
    }
});

app.post('/verifyLOC', async (req, res) => {
    const { callerID, locID } = req.body;
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('VerifyLOC', callerID, locID);
        await gw.disconnect();
        res.json({ status: 'ok', message: `LOC ${locID} verified` });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.post('/acceptLOC', async (req, res) => {
    const { callerID, locID } = req.body;
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('AcceptLOC', callerID, locID);
        await gw.disconnect();
        res.json({ status: 'ok', message: `LOC ${locID} accepted` });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.post('/submitDocuments', async (req, res) => {
    const { callerID, locID, documents } = req.body;
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('SubmitDocuments', callerID, locID, JSON.stringify(documents));
        await gw.disconnect();
        res.json({ status: 'ok', message: `Docs submitted for ${locID}` });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.post('/precheckDocuments', async (req, res) => {
    const { callerID, locID } = req.body;
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('VerifyDocuments', callerID, locID);
        await gw.disconnect();
        res.json({ status: 'ok', message: `Pre-check done for ${locID}` });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.post('/verifyDocuments', async (req, res) => {
    const { callerID, locID } = req.body;
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('VerifyDocuments', callerID, locID);
        await gw.disconnect();
        res.json({ status: 'ok', message: `Docs verified for ${locID}` });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.post('/paySeller', async (req, res) => {
    const { callerID, locID } = req.body;
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('PaySeller', callerID, locID);
        await gw.disconnect();
        res.json({ status: 'ok', message: `Payment successful for ${locID}` });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.post('/releasePayment', async (req, res) => {
    const { callerID, locID } = req.body;
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('PaySeller', callerID, locID);
        await gw.disconnect();
        res.json({ status: 'ok', message: `Payment released for ${locID}` });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.post('/rejectDocuments', async (req, res) => {
    const { callerID, locID, reason } = req.body;
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('RejectDocuments', callerID, locID, reason);
        await gw.disconnect();
        res.json({ status: 'ok', message: `Docs rejected for ${locID}` });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.post('/completeLOC', async (req, res) => {
    const { callerID, locID } = req.body;
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        await contract.submitTransaction('CompleteLOC', callerID, locID);
        await gw.disconnect();
        res.json({ status: 'ok', message: `LOC ${locID} completed successfully` });
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.get('/getLOC', async (req, res) => {
    const { locID } = req.query;
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        const result = await contract.evaluateTransaction('GetLOC', locID);
        await gw.disconnect();
        const parsed = safeParseChaincodeResult(result);
        if (!parsed) return res.status(404).json({ error: 'LOC not found' });
        res.json(parsed);
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.get('/getAllLOCs', async (req, res) => {
    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        const result = await contract.evaluateTransaction('GetAllLOCs');
        await gw.disconnect();

        // Handle empty response
        const resultString = result.toString().trim();
        if (!resultString || resultString === '') {
            return res.json([]);
        }

        res.json(JSON.parse(resultString));
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

app.get('/getLOCsByUser', async (req, res) => {
    const { userID, role } = req.query;
    if (!userID || !role) return res.status(400).json({ error: 'userID and role required' });

    let gw;
    try {
        const { contract, gateway } = await getContract();
        gw = gateway;
        const result = await contract.evaluateTransaction('GetLOCsByUser', userID, role);
        await gw.disconnect();

        // Handle empty response
        const resultString = result.toString().trim();
        if (!resultString || resultString === '') {
            return res.json([]);
        }

        res.json(JSON.parse(resultString));
    } catch (err) {
        if (gw) await gw.disconnect();
        res.status(400).json({ error: extractFabricError(err) });
    }
});

process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION:', err);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('UNHANDLED REJECTION:', reason);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));

// Keep alive just in case
setInterval(() => { }, 5000);
