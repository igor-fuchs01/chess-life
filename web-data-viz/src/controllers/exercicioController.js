const exercicioModel = require("../models/exercicioModel");

async function listExercises(req, res) {
    const listId = parseId(req.params.idLista);
    if (!listId) {
        res.status(400).send("Lista inválida.");
        return;
    }
    const userId = parseId(req.params.idUsuario);
    if (!userId) {
        res.status(400).send("Usuário inválido.");
        return;
    }

    try {
        const exercises = await exercicioModel.listExercises(listId, userId);
        if (exercises.length === 0) {
            res.status(204).send();
            return;
        }
        res.status(200).json(exercises);
    } catch (error) {
        console.error("Error listing exercises:", error.message);
        res.status(500).send("Não foi possível listar os exercícios.");
    }
}

async function findExercise(req, res) {
    const exerciseId = parseId(req.params.idExercicio);
    if (!exerciseId) {
        res.status(400).send("Exercício inválido.");
        return;
    }

    try {
        const exercise = await exercicioModel.findExercise(exerciseId);
        if (!exercise) {
            res.status(404).send("Exercício não encontrado.");
            return;
        }
        exercise.solucao = await exercicioModel.findSolution(exerciseId);
        res.status(200).json(exercise);
    } catch (error) {
        console.error("Error finding an exercise:", error.message);
        res.status(500).send("Não foi possível buscar o exercício.");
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
    listExercises,
    findExercise
};
