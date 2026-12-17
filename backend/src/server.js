const http = require("http");
const app = require("./app");
const env = require("./config/env");
const { ping } = require("./config/db");
const { initSocket } = require("./realtime/socket");

async function start() {
  try {
    await ping();
    console.log(`MySQL connected (${env.db.host}:${env.db.port}/${env.db.database})`);
  } catch (error) {
    console.error("Failed to connect to MySQL.");
    console.error("Start MySQL in the XAMPP Control Panel and check backend/.env");
    console.error(error.message);
    process.exit(1);
  }

  const server = http.createServer(app);
  initSocket(server);

  server.listen(env.port, env.host, () => {
    console.log(`BetLink server listening on http://${env.host}:${env.port}`);
    console.log(`Frontend: http://localhost:${env.port}/`);
    console.log(`API health: http://localhost:${env.port}/api/health`);
    console.log(`Realtime: Socket.IO enabled on /socket.io`);
  });
}

start();
