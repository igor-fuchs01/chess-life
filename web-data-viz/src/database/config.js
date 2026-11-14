const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

async function query(sql, values) {
    const [result] = await pool.query(sql, values);
    return result;
}

module.exports = {
    query
};
