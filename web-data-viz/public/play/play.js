const EXERCISE_PAGE = "game.html";
const SOLVED_STATUS = "✓ Resolvido";
const PENDING_STATUS = "Pendente";

const currentUser = getSessionUser();
const listOptions = document.getElementById("list-options");
const listsMessage = document.getElementById("lists-message");
const exercisesSection = document.getElementById("exercises-section");
const exercisesTitle = document.getElementById("exercises-title");
const exerciseList = document.getElementById("exercise-list");

async function startLists() {
  const lists = await loadLists();
  const listIdInAddress = Number(new URLSearchParams(window.location.search).get("lista"));

  for (let index = 0; index < lists.length; index++) {
    if (lists[index].id === listIdInAddress) {
      openList(lists[index]);
    }
  }
}

async function loadLists() {
  try {
    const response = await fetch(`/listasExercicios/listar/${currentUser.id}`);
    if (!response.ok) {
      throw new Error(await response.text());
    }
    if (response.status === 204) {
      showMessage(listsMessage, "Nenhuma lista de exercícios cadastrada.", "error");
      return [];
    }

    const lists = await response.json();
    for (let index = 0; index < lists.length; index++) {
      listOptions.appendChild(createListCard(lists[index], index + 1));
    }
    return lists;
  } catch {
    showMessage(listsMessage, "Não foi possível carregar as listas de exercícios.", "error");
    return [];
  }
}

function createListCard(list, level) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "list-option";
  card.dataset.listId = list.id;

  const levelSquare = createTextElement("span", "list-level", level);

  const texts = document.createElement("span");
  texts.appendChild(createTextElement("strong", "list-name", list.nome));
  texts.appendChild(createTextElement("span", "list-description", list.descricao));

  const progressText = `${list.resolvidos}/${list.total_exercicios}`;

  card.appendChild(levelSquare);
  card.appendChild(texts);
  card.appendChild(createTextElement("span", "list-progress", progressText));
  card.addEventListener("click", () => openList(list));
  return card;
}

async function openList(list) {
  const cards = listOptions.children;
  for (let index = 0; index < cards.length; index++) {
    cards[index].classList.toggle("selected", Number(cards[index].dataset.listId) === list.id);
  }
  exercisesTitle.textContent = list.nome;
  exerciseList.innerHTML = "";

  try {
    const response = await fetch(`/exercicios/listar/${list.id}/${currentUser.id}`);
    if (response.status !== 200) {
      throw new Error(await response.text());
    }

    const exercises = await response.json();
    for (let index = 0; index < exercises.length; index++) {
      exerciseList.appendChild(createExerciseRow(list.id, exercises[index]));
    }
    exercisesSection.hidden = false;
  } catch {
    exercisesSection.hidden = true;
    showMessage(listsMessage, "Não foi possível carregar os exercícios desta lista.", "error");
  }
}

function createExerciseRow(listId, exercise) {
  const exerciseUrl = `${EXERCISE_PAGE}?lista=${listId}&exercicio=${exercise.id}`;
  const row = document.createElement("tr");

  row.appendChild(createTextElement("td", "exercise-number", exercise.ordem));

  const link = createTextElement("a", "exercise-link", exercise.titulo);
  link.href = exerciseUrl;
  const linkCell = document.createElement("td");
  linkCell.appendChild(link);
  row.appendChild(linkCell);

  if (exercise.resolvido) {
    row.appendChild(createTextElement("td", "exercise-solved", SOLVED_STATUS));
  } else {
    row.appendChild(createTextElement("td", "exercise-pending", PENDING_STATUS));
  }

  const openButton = createTextElement("a", "btn", "Abrir");
  openButton.href = exerciseUrl;
  const actionCell = createTextElement("td", "exercise-action", "");
  actionCell.appendChild(openButton);
  row.appendChild(actionCell);

  return row;
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}
