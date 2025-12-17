module.exports = async (sock, msg) => {
  await sock.sendMessage(msg.key.remoteJid, {
    text: `📌 *MD BOT MENU*
.menu
.ping
.owner`
  })
}