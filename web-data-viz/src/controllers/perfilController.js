const perfilModel = require("../models/perfilModel");

const MAX_RATING = 3500;
const MAX_BIO_LENGTH = 50;

async function findProfile(req, res) {
    const userId = parseId(req.params.idUsuario);
    if (!userId) {
        res.status(400).send("Usuário inválido.");
        return;
    }

    try {
        const profile = await perfilModel.findProfile(userId);
        if (!profile) {
            res.status(204).send();
            return;
        }
        res.status(200).json(profile);
    } catch (error) {
        console.error("Error finding a profile:", error.message);
        res.status(500).send("Não foi possível buscar o perfil.");
    }
}

async function updateProfile(req, res) {
    const userId = parseId(req.params.idUsuario);
    if (!userId) {
        res.status(400).send("Usuário inválido.");
        return;
    }

    const error = validateProfile(req.body);
    if (error) {
        res.status(400).send(error);
        return;
    }

    try {
        const wasUpdated = await perfilModel.updateProfile(userId, readProfile(req.body));
        if (!wasUpdated) {
            res.status(404).send("Perfil não encontrado.");
            return;
        }
        res.status(204).send();
    } catch (error) {
        console.error("Error updating a profile:", error.message);
        res.status(500).send("Não foi possível atualizar o perfil.");
    }
}

function validateProfile(body) {
    if (isEmpty(body.rating) || isEmpty(body.ano_inicio) || isEmpty(body.bio)) {
        return "Preencha o rating, o ano de início e a bio.";
    }
    if (!isWholeNumberBetween(body.rating, 0, MAX_RATING)) {
        return "Rating inválido.";
    }
    if (body.bio.length > MAX_BIO_LENGTH) {
        return `A bio pode ter no máximo ${MAX_BIO_LENGTH} caracteres.`;
    }
    if (isEmpty(body.abertura_favorita)) {
        return null;
    }
    return null;
}

function readProfile(body) {
    let favoriteOpening = body.abertura_favorita;
    if (isEmpty(favoriteOpening)) {
        favoriteOpening = null;
    }

    return {
        rating: body.rating,
        anoInicio: body.ano_inicio,
        bio: body.bio,
        aberturaFavorita: favoriteOpening
    };
}

function isEmpty(value) {
    return value === null || value === undefined || value === "";
}

function isWholeNumberBetween(value, min, max) {
    return Number.isInteger(value) && value >= min && value <= max;
}

function parseId(value) {
    const id = Number(value);
    if (Number.isInteger(id) && id > 0) {
        return id;
    }
    return null;
}

module.exports = {
    findProfile,
    updateProfile,
    validateProfile,
    readProfile
};
