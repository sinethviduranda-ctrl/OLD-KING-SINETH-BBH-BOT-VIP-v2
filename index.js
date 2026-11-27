const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth');
    const sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        browser: ['WhatsApp Bot', 'Chrome', '1.0.0']
    });
    sock.ev.on('creds.update', saveCreds);
    if (!sock.authState.creds.registered) {
        const phoneNumber = process.env.PHONE_NUMBER;
        setTimeout(async () => {
            try {
                const code = await sock.requestPairingCode(phoneNumber);
                console.log('====================================');
                console.log('👉 PAIRING CODE: ' + code);
                console.log('====================================');
            } catch (e) { console.log('Code ගන්න බැරි වුණා:', e.message); }
        }, 3000);
    }
    sock.ev.on('connection.update', (update) => {
        const { connection } = update;
        if (connection === 'close') { console.log('Disconnected...'); startBot(); }
        else if (connection === 'open') { console.log('✅ Bot Online!'); }
    });
    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
        const from = msg.key.remoteJid;
        const lower = text.toLowerCase().trim();
        let reply = '';
        if (lower === 'hi' || lower === 'hello' || lower === 'හායි') {
            reply = 'හායි ❤️ මැසේජ් එක ලැබුණා. ටිකකින් Reply කරන්නම්.';
        } else {
            reply = 'Hi! මැසේජ් එක ලැබුණා ✅ ටිකකින් Reply කරන්නම්.';
        }
        await sock.sendMessage(from, { text: reply });
    });
}
startBot();
