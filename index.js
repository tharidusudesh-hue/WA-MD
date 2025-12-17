const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys')

const Pino = require('pino')
const fs = require('fs')
const config = require('./config')

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('./auth')
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: state,
    logger: Pino({ level: 'silent' }),
    printQRInTerminal: false
  })

  sock.ev.on('creds.update', saveCreds)

  if (!sock.authState.creds.registered) {
    const phoneNumber = '94XXXXXXXXX'
    const code = await sock.requestPairingCode(phoneNumber)
    console.log('🔐 Pairing Code:', code)
  }

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') console.log('✅ Bot Connected')
    if (connection === 'close') {
      if (lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut)
        startBot()
    }
  })

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return

    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      ''

    const prefix = config.prefix
    if (!text.startsWith(prefix)) return

    const command = text.slice(1).split(' ')[0].toLowerCase()
    const jid = msg.key.remoteJid

    if (fs.existsSync(`./commands/${command}.js`)) {
      require(`./commands/${command}.js`)(sock, msg)
    }
  })
}

startBot()