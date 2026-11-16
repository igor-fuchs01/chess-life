const dashboardModel = require("../models/dashboardModel");

async function findPerformance(req, res) {
    const userId = parseId(req.params.idUsuario);
    if (!userId) {
        res.status(400).send("Usuário inválido.");
        return;
    }

    const period = { start: req.query.data_inicio, end: req.query.data_fim };
    const periodError = validatePeriod(period);
    if (periodError) {
        res.status(400).send(periodError);
        return;
    }

    try {
        const attempts = await dashboardModel.listAttempts(userId, period);
        const previousPeriod = await dashboardModel.countPreviousAttempts(userId, period.start);
        const lists = await dashboardModel.listLists(userId, period);
        res.status(200).json({ tentativas: attempts, periodo_anterior: previousPeriod, listas: lists });
    } catch (error) {
        console.error("Error loading the dashboard performance:", error.message);
        res.status(500).send("Não foi possível carregar o desempenho.");
    }
}

function validatePeriod(period) {
    if (!period.start || !period.end) {
        return "Informe a data de início e a data de fim.";
    }

    const start = Date.parse(period.start);
    const end = Date.parse(period.end);
    if (Number.isNaN(start) || Number.isNaN(end)) {
        return "Data inválida.";
    }
    if (start > end) {
        return "A data de início não pode ser depois da data de fim.";
    }
    return null;
}

function parseId(value) {
    const id = Number(value);
    if (Number.isInteger(id) && id > 0) {
        return id;
    }
    return null;
}

module.exports = {
    findPerformance
};
