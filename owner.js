const config = require('../config')
module.exports = async (sock, msg) => {
  await sock.sendMessage(msg.key.remoteJid, {
    text: `👑 Owner: ${config.owner.join(', ')}`
  })
}