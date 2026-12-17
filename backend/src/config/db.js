const mysql = require("mysql2/promise");
const env = require("./env");

const poolConfig = {
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
  dateStrings: true,
  connectTimeout: 5000
};

if (env.db.ssl) {
  poolConfig.ssl = env.db.ssl;
}

const pool = mysql.createPool(poolConfig);

async function query(sql, params) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

async function ping() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    return true;
  } finally {
    connection.release();
  }
}

module.exports = {
  pool,
  query,
  ping
};
