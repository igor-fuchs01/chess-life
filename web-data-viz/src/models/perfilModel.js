const database = require("../database/config");

async function findProfile(userId) {
    const sql = `
        SELECT rating, ano_inicio, bio, abertura_favorita
        FROM perfil
        WHERE fk_usuario = ?;
    `;
    const rows = await database.query(sql, [userId]);
    return rows[0];
}

async function updateProfile(userId, profile) {
    const sql = `
        UPDATE perfil
        SET rating = ?, ano_inicio = ?, bio = ?, abertura_favorita = ?
        WHERE fk_usuario = ?;
    `;
    const result = await database.query(sql, [profile.rating, profile.anoInicio, profile.bio, profile.aberturaFavorita, userId]);
    return result.affectedRows > 0;
}

module.exports = {
    findProfile,
    updateProfile
};
