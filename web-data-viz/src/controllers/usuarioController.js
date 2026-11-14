const usuarioModel = require("../models/usuarioModel");
const perfilController = require("./perfilController");

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 100;
const MAX_NAME_LENGTH = 80;
const MAX_EMAIL_LENGTH = 120;
const DUPLICATE_ENTRY_CODE = "ER_DUP_ENTRY";

async function registerUser(req, res) {
    const name = readText(req.body.nomeServer);
    const email = readText(req.body.emailServer);
    const password = readText(req.body.senhaServer);

    const userError = validateNewUser(name, email, password);
    if (userError) {
        res.status(400).send(userError);
        return;
    }
    const profileError = perfilController.validateProfile(req.body);
    if (profileError) {
        res.status(400).send(profileError);
        return;
    }

    try {
        const userId = await usuarioModel.createUser(name, email, password, perfilController.readProfile(req.body));
        res.status(201).json({ id: userId });
    } catch (error) {
        if (error.code === DUPLICATE_ENTRY_CODE) {
            res.status(409).send("Este e-mail já está cadastrado.");
            return;
        }
        console.error("Error registering a user:", error.message);
        res.status(500).send("Não foi possível criar a conta.");
    }
}

async function authenticateUser(req, res) {
    const email = readText(req.body.emailServer);
    const password = readText(req.body.senhaServer);

    if (!email || !password) {
        res.status(400).send("Informe o e-mail e a senha.");
        return;
    }

    try {
        const user = await usuarioModel.findUserByEmail(email);
        const isPasswordRight = user !== undefined && user.senha === password;

        if (!isPasswordRight) {
            res.status(403).send("E-mail e/ou senha inválidos.");
            return;
        }
        res.status(200).json({ id: user.id, nome: user.nome, email: user.email });
    } catch (error) {
        console.error("Error authenticating a user:", error.message);
        res.status(500).send("Não foi possível entrar.");
    }
}

function validateNewUser(name, email, password) {
    if (!name || !email || !password) {
        return "Preencha o nome, o e-mail e a senha.";
    }
    if (name.length > MAX_NAME_LENGTH) {
        return `O nome pode ter no máximo ${MAX_NAME_LENGTH} caracteres.`;
    }
    if (email.length > MAX_EMAIL_LENGTH || !email.includes("@") || !email.includes(".")) {
        return "Informe um e-mail válido.";
    }
    if (password.length > MAX_PASSWORD_LENGTH) {
        return `A senha pode ter no máximo ${MAX_PASSWORD_LENGTH} caracteres.`;
    }
    return validatePasswordStrength(password);
}

function validatePasswordStrength(password) {
    if (password.length < MIN_PASSWORD_LENGTH) {
        return `A senha precisa ter no mínimo ${MIN_PASSWORD_LENGTH} caracteres.`;
    }

    let hasUppercase = false;
    let hasLowercase = false;
    let hasDigit = false;
    let hasSpecialCharacter = false;

    for (let index = 0; index < password.length; index++) {
        const character = password[index];
        if (character >= "A" && character <= "Z") {
            hasUppercase = true;
        } else if (character >= "a" && character <= "z") {
            hasLowercase = true;
        } else if (character >= "0" && character <= "9") {
            hasDigit = true;
        } else {
            hasSpecialCharacter = true;
        }
    }

    if (!hasUppercase) {
        return "A senha precisa ter pelo menos uma letra maiúscula.";
    }
    if (!hasLowercase) {
        return "A senha precisa ter pelo menos uma letra minúscula.";
    }
    if (!hasDigit) {
        return "A senha precisa ter pelo menos um número.";
    }
    if (!hasSpecialCharacter) {
        return "A senha precisa ter pelo menos um caractere especial.";
    }
    return null;
}

function readText(value) {
    if (!value) {
        return "";
    }
    return String(value);
}

module.exports = {
    registerUser,
    authenticateUser
};
