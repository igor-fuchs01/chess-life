const database = require("../database/config");

async function registerAttempt(userId, attempt) {
    const sql = `
        INSERT INTO tentativa (fk_usuario, fk_lista, fk_exercicio, acertou)
        VALUES (?, ?, ?, ?);
    `;
    const result = await database.query(sql, [userId, attempt.fkLista, attempt.fkExercicio, attempt.acertou]);
    return result.insertId;
}

async function listAttempts(userId) {
    const sql = `
        SELECT t.id, t.acertou, t.data_tentativa, l.nome AS lista, e.titulo AS exercicio
        FROM tentativa t
            JOIN lista l ON l.id = t.fk_lista
            JOIN exercicio e ON e.id = t.fk_exercicio
        WHERE t.fk_usuario = ?
        ORDER BY t.data_tentativa DESC, t.id DESC;
    `;
    const attempts = await database.query(sql, [userId]);

    for (let index = 0; index < attempts.length; index++) {
        attempts[index].acertou = attempts[index].acertou === 1;
    }
    return attempts;
}

module.exports = {
    registerAttempt,
    listAttempts
};
