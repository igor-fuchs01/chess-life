const tentativaModel = require("../models/tentativaModel");
const exercicioModel = require("../models/exercicioModel");

const MISSING_REFERENCE_CODE = "ER_NO_REFERENCED_ROW_2";

async function registerAttempt(req, res) {
    const userId = parseId(req.params.idUsuario);
    if (!userId) {
        res.status(400).send("Usuário inválido.");
        return;
    }

    const error = validateAttempt(req.body);
    if (error) {
        res.status(400).send(error);
        return;
    }

    try {
        const solution = await exercicioModel.findSolution(req.body.fk_exercicio);
        if (solution.length === 0) {
            res.status(404).send("Exercício não encontrado.");
            return;
        }

        const isRight = isWholeSolution(req.body.lances, solution);
        const attemptId = await tentativaModel.registerAttempt(userId, {
            fkLista: req.body.fk_lista,
            fkExercicio: req.body.fk_exercicio,
            acertou: isRight
        });
        res.status(201).json({ id: attemptId, acertou: isRight });
    } catch (error) {
        if (error.code === MISSING_REFERENCE_CODE) {
            res.status(404).send("Usuário, lista ou exercício não encontrado.");
            return;
        }
        console.error("Error registering an attempt:", error.message);
        res.status(500).send("Não foi possível registrar a tentativa.");
    }
}

async function listAttempts(req, res) {
    const userId = parseId(req.params.idUsuario);
    if (!userId) {
        res.status(400).send("Usuário inválido.");
        return;
    }

    try {
        const attempts = await tentativaModel.listAttempts(userId);
        if (attempts.length === 0) {
            res.status(204).send();
            return;
        }
        res.status(200).json(attempts);
    } catch (error) {
        console.error("Error listing attempts:", error.message);
        res.status(500).send("Não foi possível listar as tentativas.");
    }
}

function validateAttempt(body) {
    if (!parseId(body.fk_lista)) {
        return "Lista inválida.";
    }
    if (!parseId(body.fk_exercicio)) {
        return "Exercício inválido.";
    }
    if (!Array.isArray(body.lances) || body.lances.length === 0) {
        return "Informe os lances da tentativa.";
    }
    for (let index = 0; index < body.lances.length; index++) {
        if (body.lances[index] === "") {
            return `Lance inválido: ${body.lances[index]}`;
        }
    }
    return null;
}

function isWholeSolution(moves, solution) {
    if (moves.length !== solution.length) {
        return false;
    }
    for (let index = 0; index < solution.length; index++) {
        if (moves[index] !== solution[index]) {
            return false;
        }
    }
    return true;
}

function parseId(value) {
    const id = Number(value);
    if (Number.isInteger(id) && id > 0) {
        return id;
    }
    return null;
}

module.exports = {
    registerAttempt,
    listAttempts
};
