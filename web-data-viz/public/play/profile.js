const profileUser = getSessionUser();
const profileDialog = document.getElementById("profile-dialog");
const profileForm = document.getElementById("profile-form");
const profileMessage = document.getElementById("profile-message");
const bioField = document.getElementById("bio");

let savedProfile = null;

function startProfile() {
  document.getElementById("player-name").textContent = profileUser.name;
  document.getElementById("profile-button").addEventListener("click", openProfileDialog);
  document.getElementById("profile-cancel-button").addEventListener("click", () => profileDialog.close());
  profileForm.addEventListener("submit", saveProfile);
  bioField.addEventListener("input", updateBioCount);

  fillOpeningOptions(profileForm.opening);
  loadProfile();
}

async function loadProfile() {
  try {
    const response = await fetch(`/perfis/buscar/${profileUser.id}`);
    if (!response.ok) {
      throw new Error(await response.text());
    }
    savedProfile = null;
    if (response.status !== 204) {
      savedProfile = await response.json();
    }
    renderPlayerCard();
  } catch {
    document.getElementById("player-bio").textContent = "Não foi possível carregar o perfil.";
  }
}

function renderPlayerCard() {
  const hasProfile = savedProfile !== null;

  document.getElementById("player-stats").hidden = !hasProfile;
  document.getElementById("profile-button").hidden = !hasProfile;

  if (!hasProfile) {
    document.getElementById("player-bio").textContent = "Perfil não encontrado.";
    return;
  }

  document.getElementById("player-bio").textContent = readValueOrDefault(savedProfile.bio, "Sem bio.");
  document.getElementById("player-rating").textContent = readValueOrDefault(savedProfile.rating, "—");
  document.getElementById("player-start-year").textContent = readValueOrDefault(savedProfile.ano_inicio, "—");
  document.getElementById("player-opening").textContent = readValueOrDefault(savedProfile.abertura_favorita, "—");
}

function openProfileDialog() {
  profileForm.rating.value = readValueOrDefault(savedProfile.rating, "");
  profileForm.startYear.value = readValueOrDefault(savedProfile.ano_inicio, "");
  profileForm.opening.value = readValueOrDefault(savedProfile.abertura_favorita, "");
  bioField.value = readValueOrDefault(savedProfile.bio, "");
  updateBioCount();

  profileMessage.className = "message";
  profileDialog.showModal();
}

async function saveProfile(event) {
  event.preventDefault();

  const profile = readProfileFields(profileForm);
  const error = validateProfileFields(profile);
  if (error) {
    showMessage(profileMessage, error, "error");
    return;
  }

  try {
    const response = await fetch(`/perfis/atualizar/${profileUser.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile)
    });

    if (!response.ok) {
      let errorText = await response.text();
      if (!errorText) {
        errorText = "Não foi possível salvar o perfil.";
      }
      showMessage(profileMessage, errorText, "error");
      return;
    }

    profileDialog.close();
    await loadProfile();
  } catch {
    showMessage(profileMessage, "Não foi possível conectar ao servidor.", "error");
  }
}

function updateBioCount() {
  document.getElementById("bio-count").textContent = bioField.value.length;
}

function readValueOrDefault(value, defaultValue) {
  if (value === null || value === undefined) {
    return defaultValue;
  }
  return value;
}

startProfile();
