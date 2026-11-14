const database = require("../database/config");

async function findUserByEmail(email) {
    const sql = `
        SELECT u.id, p.nome, u.email, u.senha
        FROM usuario u
            JOIN perfil p ON p.fk_usuario = u.id
        WHERE u.email = ?;
    `;
    const users = await database.query(sql, [email]);
    return users[0];
}

async function createUser(name, email, password, profile) {
    const userSql = `
        INSERT INTO usuario (email, senha)
        VALUES (?, ?);
    `;
    const profileSql = `
        INSERT INTO perfil (fk_usuario, nome, rating, ano_inicio, bio, abertura_favorita)
        VALUES (?, ?, ?, ?, ?, ?);
    `;

    const userResult = await database.query(userSql, [email, password]);
    const userId = userResult.insertId;
    await database.query(profileSql, [userId, name, profile.rating, profile.anoInicio, profile.bio, profile.aberturaFavorita]);
    return userId;
}

module.exports = {
    findUserByEmail,
    createUser
};
