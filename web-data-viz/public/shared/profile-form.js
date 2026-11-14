const PROFILE_MAX_RATING = 3500;
const PROFILE_FIRST_START_YEAR = 1901;
const OPENINGS = [
  "Abertura Bird",
  "Abertura Central",
  "Abertura do Bispo",
  "Abertura do Peão da Dama",
  "Abertura do Peão do Rei",
  "Abertura dos Quatro Cavalos",
  "Abertura Escocesa",
  "Abertura Espanhola",
  "Abertura Húngara",
  "Abertura Inglesa",
  "Abertura Italiana",
  "Abertura Larsen",
  "Abertura Réti",
  "Abertura Vienense",
  "Defesa Alekhine",
  "Defesa Benoni",
  "Defesa Caro-Kann",
  "Defesa dos Dois Cavalos",
  "Defesa Escandinava",
  "Defesa Eslava",
  "Defesa Francesa",
  "Defesa Grünfeld",
  "Defesa Holandesa",
  "Defesa Índia",
  "Defesa Índia da Dama",
  "Defesa Índia do Rei",
  "Defesa Moderna",
  "Defesa Nimzo-Índia",
  "Defesa Petrov",
  "Defesa Philidor",
  "Defesa Pirc",
  "Defesa Siciliana",
  "Espanhola: Defesa Berlinense",
  "Espanhola: Defesa Morphy",
  "Gambito da Dama",
  "Gambito da Dama Aceito",
  "Gambito da Dama Recusado",
  "Gambito do Rei",
  "Gambito Evans",
  "Giuoco Piano",
  "Siciliana: Alapin",
  "Siciliana: Dragão",
  "Siciliana: Dragão Acelerado",
  "Siciliana: Fechada",
  "Siciliana: Gambito Smith-Morra",
  "Siciliana: Najdorf",
  "Sistema Londres"
];

function fillOpeningOptions(select) {
  for (let index = 0; index < OPENINGS.length; index++) {
    select.append(new Option(OPENINGS[index], OPENINGS[index]));
  }
}

function readProfileFields(form) {
  return {
    rating: readNumberField(form.rating.value),
    ano_inicio: readNumberField(form.startYear.value),
    bio: readTextField(form.bio.value),
    abertura_favorita: readTextField(form.opening.value)
  };
}

function validateProfileFields(profile) {
  if (profile.rating === null || profile.ano_inicio === null || profile.bio === null) {
    return "Preencha o rating, o ano em que começou a jogar e a bio.";
  }
  if (!isWholeNumberBetween(profile.rating, 0, PROFILE_MAX_RATING)) {
    return `O rating precisa ser um número inteiro de 0 a ${PROFILE_MAX_RATING}.`;
  }

  const currentYear = new Date().getFullYear();
  if (!isWholeNumberBetween(profile.ano_inicio, PROFILE_FIRST_START_YEAR, currentYear)) {
    return `O ano em que começou a jogar precisa estar entre ${PROFILE_FIRST_START_YEAR} e ${currentYear}.`;
  }
  return null;
}

function readNumberField(value) {
  if (value === "") {
    return null;
  }
  return Number(value);
}

function readTextField(value) {
  if (value === "") {
    return null;
  }
  return value;
}

function isWholeNumberBetween(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}
