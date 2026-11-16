const database = require("../database/config");

async function listAttempts(userId, period) {
    const sql = `
        SELECT t.id, t.acertou, t.data_tentativa, l.nome AS lista, e.titulo AS exercicio
        FROM tentativa t
            JOIN lista l ON l.id = t.fk_lista
            JOIN exercicio e ON e.id = t.fk_exercicio
        WHERE t.fk_usuario = ?
            AND DATE(t.data_tentativa) BETWEEN ? AND ?
        ORDER BY t.data_tentativa DESC, t.id DESC;
    `;
    const attempts = await database.query(sql, [userId, period.start, period.end]);

    for (let index = 0; index < attempts.length; index++) {
        attempts[index].acertou = attempts[index].acertou === 1;
    }
    return attempts;
}

async function countPreviousAttempts(userId, start) {
    const sql = `
        SELECT COUNT(*) AS total, COUNT(CASE WHEN acertou THEN 1 END) AS acertos
        FROM tentativa
        WHERE fk_usuario = ?
            AND DATE(data_tentativa) >= ? - INTERVAL 7 DAY
            AND DATE(data_tentativa) < ?;
    `;
    const rows = await database.query(sql, [userId, start, start]);
    return rows[0];
}

function listLists(userId, period) {
    const sql = `
        SELECT l.id, l.nome, l.descricao,
            COUNT(DISTINCT le.fk_exercicio) AS total_exercicios,
            COUNT(DISTINCT t.fk_exercicio) AS resolvidos
        FROM lista l
            JOIN lista_exercicio le ON le.fk_lista = l.id
            LEFT JOIN tentativa t ON t.fk_lista = le.fk_lista AND t.fk_exercicio = le.fk_exercicio
                AND t.fk_usuario = ? AND t.acertou = TRUE
                AND DATE(t.data_tentativa) BETWEEN ? AND ?
        GROUP BY l.id
        ORDER BY l.ordem;
    `;
    return database.query(sql, [userId, period.start, period.end]);
}

module.exports = {
    listAttempts,
    countPreviousAttempts,
    listLists
};
