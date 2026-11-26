const database = require("../database/config");

async function listExercises(listId, userId) {
    const sql = `
        SELECT e.id, e.titulo, le.ordem,
            COUNT(t.fk_exercicio) > 0 AS resolvido
        FROM lista_exercicio le
            JOIN exercicio e ON e.id = le.fk_exercicio
            LEFT JOIN tentativa t ON t.fk_lista = le.fk_lista
                AND t.fk_exercicio = le.fk_exercicio
                AND t.fk_usuario = ?
                AND t.acertou = TRUE
        WHERE le.fk_lista = ?
        GROUP BY e.id, e.titulo, le.ordem
        ORDER BY le.ordem;
    `;
    const exercises = await database.query(sql, [userId, listId]);

    for (let index = 0; index < exercises.length; index++) {
        exercises[index].resolvido = exercises[index].resolvido === 1;
    }
    return exercises;
}

async function findExercise(exerciseId) {
    const sql = `
        SELECT id, titulo, posicao
        FROM exercicio
        WHERE id = ?;
    `;
    const rows = await database.query(sql, [exerciseId]);
    return rows[0];
}

async function findSolution(exerciseId) {
    const sql = `
        SELECT solucao
        FROM exercicio
        WHERE id = ?;
    `;
    const rows = await database.query(sql, [exerciseId]);
    if (rows.length === 0) {
        return [];
    }
    return rows[0].solucao.split(" ");
}

module.exports = {
    listExercises,
    findExercise,
    findSolution
};
