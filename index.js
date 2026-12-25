
const mineflayer = require('@wp2508/mineflayer');

const config = {
  host: process.env.MC_HOST,
  port: Number(process.env.MC_PORT || 25565),
  username: process.env.MC_USERNAME,
  auth: process.env.MC_AUTH || 'offline',
  version: '26.3'
};

let bot;
let reconnectTimer;
let reconnectDelay = 5000;
let stopping = false;

function connect() {
  if (stopping) return;

  console.log('[BOT] Connecting to Minecraft...');

  if (!config.host || !config.username) {
    console.error('[ERROR] MC_HOST or MC_USERNAME missing.');
    process.exit(1);
  }

  try {
    bot = mineflayer.createBot(config);

    bot.once('login', () => {
      console.log('[BOT] Login successful!');
      reconnectDelay = 5000;
    });

    bot.once('spawn', () => {
      console.log('[BOT] Successfully joined Minecraft!');
    });

    bot.on('kicked', (reason) => {
      console.log('[BOT] Kicked:', reason);
    });

    bot.on('error', (err) => {
      console.log('[BOT] Error:', err.message);
    });

    bot.once('end', () => {
      console.log('[BOT] Disconnected.');

      if (!stopping) {
        scheduleReconnect();
      }
    });

  } catch (err) {
    console.log('[ERROR]', err.message);
    scheduleReconnect();
  }
}

function scheduleReconnect() {
  if (stopping || reconnectTimer) return;

  console.log(`[BOT] Reconnecting in ${reconnectDelay / 1000}s`);

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connect();
  }, reconnectDelay);

  reconnectDelay = Math.min(reconnectDelay * 2, 60000);
}

process.on('SIGINT', () => {
  stopping = true;
  clearTimeout(reconnectTimer);
  if (bot) bot.quit();
  process.exit(0);
});

connect();
