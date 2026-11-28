// 👑 OLD KING SINETH BBH BOT V2 - 2026/11/28 VERSION
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestWAWebVersion, Browsers } = require('@whiskeysockets/baileys');
const pino = require('pino');
const { Boom } = require('@hapi/boom');

async function startBot() {
    console.log('👑 OLD KING SINETH BBH BOT V2 - 2026/11/28 Starting...');

    const { state, saveCreds } = await useMultiFileAuthState('auth');
    
    // 2026 අලුත් විදිය - Latest WhatsApp Version එක ගන්නවා
    const { version } = await fetchLatestWAWebVersion();
    console.log('WhatsApp Version:', version);

    const sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        version: version,
        browser: Browsers.ubuntu('OLD KING SINETH BBH BOT V2'),
        syncFullHistory: false,
        markOnlineOnConnect: true
    });

    sock.ev.on('creds.update', saveCreds);

    if (!sock.authState.creds.registered) {
        const phoneNumber = (process.env.PHONE_NUMBER || '').trim();
        console.log('Number:', phoneNumber ? phoneNumber : '❌ Secret එක නෑ!');

        // 2026 විදිය - Socket එක Open වෙනකම් ඉඳලා Code එක ඉල්ලනවා
        setTimeout(async () => {
            try {
                await sock.waitForSocketOpen();
                const code = await sock.requestPairingCode(phoneNumber);
                console.log('====================================');
                console.log('👑 OLD KING SINETH BBH BOT V2');
                console.log('👉 PAIRING CODE: ' + code);
                console.log('WhatsApp > Linked Devices > Link with phone number');
                console.log('Code එක විනාඩි 1කින් Expire වෙනවා!');
                console.log('====================================');
            } catch (e) {
                console.log('❌ Code Error:', e.message);
            }
        }, 3000);
    }

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        console.log('Status:', connection);
        if (connection === 'close') {
            const reason = new Boom(lastDisconnect?.error)?.output?.statusCode;
            if (reason === DisconnectReason.loggedOut) {
                console.log('❌ Logout වෙලා. ආයෙ Pair කරන්න.');
                return;
            }
            console.log('තත්පර 5කින් ආයෙ Connect වෙනවා...');
            setTimeout(() => startBot(), 5000);
        } else if (connection === 'open') {
            console.log('✅ 👑 OLD KING SINETH BBH BOT V2 ONLINE! - 2026/11/28');
        }
    });

    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
        if (!text) return;
        const from = msg.key.remoteJid;
        const cmd = text.toLowerCase().trim();

        let reply = null;
        if (cmd === '.menu' || cmd === 'menu' || cmd === '.help') {
            reply = '👑 *OLD KING SINETH BBH BOT V2* 👑\n\n*2026/11/28 NEW VERSION*\n\n*.menu* - Menu එක\n*.ping* - Bot alive ද බලන්න\n*.owner* - Owner ගැන\n*.alive* - Alive ද බලන්න';
        }
        else if (cmd === '.ping') reply = '🏓 Pong! OLD KING SINETH BBH BOT V2 Online ✅';
        else if (cmd === '.owner') reply = '👑 Owner: OLD KING SINETH 👑\nBBH BOT V2 - 2026/11/28 Version';
        else if (cmd === '.alive') reply = '✅ I AM ALIVE! OLD KING SINETH BBH BOT V2 Running...';
        else if (cmd === 'hi' || cmd === 'hello' || cmd === 'හායි') reply = '👑 හායි ❤️ OLD KING SINETH BBH BOT V2 එකට Welcome! .menu කියලා ගහන්න.';

        if (reply) await sock.sendMessage(from, { text: reply });
    });
}
startBot();
