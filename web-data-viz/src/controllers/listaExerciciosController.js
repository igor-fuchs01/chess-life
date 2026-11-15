const listaExerciciosModel = require("../models/listaExerciciosModel");

async function listLists(req, res) {
    const userId = parseId(req.params.idUsuario);
    if (!userId) {
        res.status(400).send("Usuário inválido.");
        return;
    }

    try {
        const lists = await listaExerciciosModel.listLists(userId);
        if (lists.length === 0) {
            res.status(204).send();
            return;
        }
        res.status(200).json(lists);
    } catch (error) {
        console.error("Error listing exercise lists:", error.message);
        res.status(500).send("Não foi possível listar as listas de exercícios.");
    }
}

function parseId(value) {
    const id = Number(value);
    if (Number.isInteger(id) && id > 0) {
        return id;
    }
    return null;
}

module.exports = {
    listLists
};
