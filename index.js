// 👑 OLD KING SINETH BBH BOT V2 👑
const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');

const BOT_NAME = 'OLD KING SINETH BBH BOT V2';

async function startBot() {
    console.log('====================================');
    console.log('👑 ' + BOT_NAME + ' Starting...');
    console.log('====================================');

    const { state, saveCreds } = await useMultiFileAuthState('auth');
    const sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        browser: ['OLD KING SINETH BBH BOT V2', 'Chrome', '1.0.0']
    });
    sock.ev.on('creds.update', saveCreds);

    console.log('PHONE_NUMBER Secret එක:', process.env.PHONE_NUMBER ? 'YES - ' + process.env.PHONE_NUMBER : 'NO - Secret එක නෑ!');

    if (!sock.authState.creds.registered) {
        const phoneNumber = process.env.PHONE_NUMBER;
        console.log('Pairing Code එක ඉල්ලනවා:', phoneNumber);
        setTimeout(async () => {
            try {
                const code = await sock.requestPairingCode(phoneNumber);
                console.log('====================================');
                console.log('👑 OLD KING SINETH BBH BOT V2');
                console.log('👉 PAIRING CODE: ' + code);
                console.log('====================================');
            } catch (e) {
                console.log('❌ Code ගන්න බැරි වුණා:', e.message);
            }
        }, 5000);
    }

    sock.ev.on('connection.update', (update) => {
        const { connection } = update;
        console.log('Connection Update:', connection);
        if (connection === 'close') {
            console.log('Disconnected. තත්පර 10කින් ආයෙත් Try කරනවා...');
            setTimeout(() => startBot(), 10000);
        } else if (connection === 'open') {
            console.log('✅ 👑 OLD KING SINETH BBH BOT V2 Online!');
        }
    });

    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
        const from = msg.key.remoteJid;
        const lower = text.toLowerCase().trim();

        let reply = '👑 *OLD KING SINETH BBH BOT V2* 👑\n\nHi! මැසේජ් එක ලැබුණා ✅\nටිකකින් Reply කරන්නම්.';

        if (lower === 'hi' || lower === 'hello' || lower === 'හායි' || lower === 'hai') {
            reply = '👑 *OLD KING SINETH BBH BOT V2* 👑\n\nහායි ❤️ මැසේජ් එක ලැබුණා.\nටිකකින් Reply කරන්නම්.';
        }
        if (lower === 'menu' || lower === 'help' || lower === 'list') {
            reply = '👑 *OLD KING SINETH BBH BOT V2* 👑\n\n*MENU*\n1. Hi - හායි කියන්න\n2. Menu - මේ List එක\n3. Owner - Owner ගැන\n\nPowered by OLD KING SINETH 🔥';
        }
        if (lower === 'owner') {
            reply = '👑 *OLD KING SINETH BBH BOT V2* 👑\n\nOwner: OLD KING SINETH 👑\nBBH BOT V2 - Made with ❤️';
        }

        await sock.sendMessage(from, { text: reply });
    });
}
startBot();
