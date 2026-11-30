const currentUser = getSessionUser();
const periodSelect = document.getElementById("period-select");
const periodMessage = document.getElementById("period-message");
const attemptsMessage = document.getElementById("attempts-message");
const filterConfirmButton = document.getElementById("filter-button");

let charts = [];

function startDashboard() {
  Chart.defaults.font.family = readCssVariable("--font-body");
  Chart.defaults.color = readCssVariable("--muted");
  Chart.defaults.borderColor = readCssVariable("--line");
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.plugins.legend.display = false;

  periodSelect.addEventListener("change", handlePeriodChange);
  filterConfirmButton.addEventListener("click", handleFilterClick);

  loadDashboard(getWeekPeriod(0));
}

function handlePeriodChange() {
  document.getElementById("custom-period").hidden = periodSelect.value !== "custom";

  if (periodSelect.value === "current-week") {
    loadDashboard(getWeekPeriod(0));
  } else if (periodSelect.value === "previous-week") {
    loadDashboard(getWeekPeriod(1));
  }
}

function handleFilterClick() {
  const start = document.getElementById("start-date").value;
  const end = document.getElementById("end-date").value;

  if (!start || !end) {
    showMessage(periodMessage, "Informe a data de início e a data de fim.", "error");
    return;
  }
  // Dates written as "YYYY-MM-DD" compare as text in date order.
  if (start > end) {
    showMessage(periodMessage, "A data de início não pode ser depois da data de fim.", "error");
    return;
  }
  loadDashboard({ start: start, end: end });
}

async function loadDashboard(period) {
  periodMessage.className = "message";
  attemptsMessage.className = "message";

  const performance = await fetchPerformance(period);

  renderStats(performance.tentativas, performance.periodo_anterior, performance.listas, period);
  renderCharts(performance.tentativas, period);
  renderLevelsProgress(performance.tentativas, performance.listas);
  renderTable(performance.tentativas, period);
}

async function fetchPerformance(period) {
  const url = `/dashboard/desempenho/${currentUser.id}?data_inicio=${period.start}&data_fim=${period.end}`;
  const emptyPerformance = { tentativas: [], periodo_anterior: { total: 0, acertos: 0 }, listas: [] };

  try {
    const response = await fetch(url);
    if (response.status !== 200) {
      return emptyPerformance;
    }
    return await response.json();
  } catch {
    showMessage(attemptsMessage, "Não foi possível carregar os dados do dashboard.", "error");
    return emptyPerformance;
  }
}

function renderStats(attempts, previousPeriod, lists, period) {
  const results = countResults(attempts);
  const progress = calculateProgress(attempts, previousPeriod);
  const hitRate = calculateRate(results.right, attempts.length) + "%";
  const periodText = formatToDayMonthYear(period.start) + " a " + formatToDayMonthYear(period.end);

  let solvedExercises = 0;
  let totalExercises = 0;
  for (let index = 0; index < lists.length; index++) {
    solvedExercises += lists[index].resolvidos;
    totalExercises += lists[index].total_exercicios;
  }

  document.getElementById("solved-in-period").textContent = results.right;
  document.getElementById("solved-in-period-dates").textContent = periodText;
  renderProgress("solved-in-period-progress", progress.solved, "");

  document.getElementById("hit-rate").textContent = hitRate;
  document.getElementById("hit-rate-dates").textContent = periodText;
  renderProgress("hit-rate-progress", progress.hitRate, " p.p.");

  document.getElementById("solved-exercises").textContent = solvedExercises + "/" + totalExercises;
  renderSolvedExercisesGoal(solvedExercises);
  document.getElementById("solved-exercises-dates").textContent = periodText;
}

function renderSolvedExercisesGoal(solvedExercises) {
  const element = document.getElementById("solved-exercises-detail");
  const missingExercises = 10 - solvedExercises;
  const goalReached = missingExercises <= 0;

  let goalText = "meta de " + 10 + " exercícios atingida";
  if (missingExercises === 1) {
    goalText = "falta 1 exercício para a meta de " + 10;
  } else if (missingExercises > 1) {
    goalText = "faltam " + missingExercises + " exercícios para a meta de " + 10;
  }

  element.textContent = goalText;
  element.classList.toggle("up", goalReached);
  element.classList.toggle("down", !goalReached);
}

function renderProgress(elementId, difference, unit) {
  const element = document.getElementById(elementId);

  let comparedPeriod = "em relação à semana anterior";
  if (periodSelect.value === "custom") {
    comparedPeriod = "em relação aos 7 dias anteriores";
  }

  let sign = "";
  if (difference > 0) {
    sign = "+";
  }

  element.textContent = sign + difference + unit + " " + comparedPeriod;
  element.classList.toggle("up", difference > 0);
  element.classList.toggle("down", difference < 0);
}

function renderCharts(attempts, period) {
  for (let index = 0; index < charts.length; index++) {
    charts[index].destroy();
  }

  charts = [
    createDailyChart(attempts, period),
    createExercisesChart(attempts)
  ];
}

function createDailyChart(attempts, period) {
  const days = countAttemptsPerDay(attempts, period);
  const labels = [];
  const rightCounts = [];
  const wrongCounts = [];

  for (let index = 0; index < days.length; index++) {
    labels.push(days[index].label);
    rightCounts.push(days[index].right);
    wrongCounts.push(days[index].wrong);
  }

  const gapColor = readCssVariable("--card");

  return new Chart(document.getElementById("daily-chart"), {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        { label: "Acertos", data: rightCounts, backgroundColor: readCssVariable("--win"), borderColor: gapColor, borderWidth: { top: 2 } },
        { label: "Erros", data: wrongCounts, backgroundColor: readCssVariable("--loss"), borderColor: gapColor, borderWidth: { top: 2 } }
      ]
    },
    options: {
      scales: {
        x: { stacked: true, grid: { display: false } },
        y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } }
      }
    }
  });
}

function createExercisesChart(attempts) {
  const exercises = countResultsPerExercise(attempts);
  const labels = [];
  const rightCounts = [];
  const wrongCounts = [];

  // top 5 exercises
  for (let position = 0; position < 5 && exercises.length > 0; position++) {
    let mostWrongIndex = 0;
    for (let index = 1; index < exercises.length; index++) {
      if (exercises[index].wrong > exercises[mostWrongIndex].wrong) {
        mostWrongIndex = index;
      }
    }

    labels.push(exercises[mostWrongIndex].name);
    rightCounts.push(exercises[mostWrongIndex].right);
    wrongCounts.push(exercises[mostWrongIndex].wrong);
    exercises.splice(mostWrongIndex, 1);
  }

  return new Chart(document.getElementById("exercises-chart"), {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        { label: "Erros", data: wrongCounts, backgroundColor: readCssVariable("--loss"), maxBarThickness: 20 },
        { label: "Acertos", data: rightCounts, backgroundColor: readCssVariable("--win"), maxBarThickness: 20 }
      ]
    },
    options: {
      indexAxis: "y",
      scales: {
        x: { stacked: true, beginAtZero: true, ticks: { precision: 0 } },
        y: { stacked: true, grid: { display: false } }
      }
    }
  });
}

function renderLevelsProgress(attempts, lists) {
  const levelsList = document.getElementById("levels-progress");

  levelsList.innerHTML = "";
  for (let index = 0; index < lists.length; index++) {
    const list = lists[index];
    const results = countListResults(attempts, list.nome);
    const attemptsCount = results.right + results.wrong;
    const solvedRate = calculateRate(list.resolvidos, list.total_exercicios);

    levelsList.innerHTML += `
      <li>
        <div class="level-head"><b>${list.nome}</b><span>${list.resolvidos}/${list.total_exercicios} resolvidos</span></div>
        <div class="level-bar"><i style="width: ${solvedRate}%"></i></div>
        <div class="attempts-bar">
          <i class="acerto" style="width: ${calculateRate(results.right, attemptsCount)}%"></i>
          <i class="erro" style="width: ${calculateRate(results.wrong, attemptsCount)}%"></i>
        </div>
        <p class="level-attempts">${attemptsCount} tentativas - ${results.right} acertos - ${results.wrong} erros</p>
      </li>`;
  }
}

function renderTable(attempts, period) {
  const tableBody = document.getElementById("attempts-body");

  document.getElementById("attempts-empty").hidden = attempts.length > 0;
  document.getElementById("attempts-table").hidden = attempts.length === 0;
  document.getElementById("attempts-dates").textContent = formatToDayMonthYear(period.start) + " a " + formatToDayMonthYear(period.end);

  tableBody.innerHTML = "";
  for (let index = 0; index < attempts.length; index++) {
    tableBody.appendChild(createAttemptRow(attempts[index]));
  }
}

function createAttemptRow(attempt) {
  const row = document.createElement("tr");
  row.appendChild(createCell(formatToBrazilIsoDate(attempt.data_tentativa)));
  row.appendChild(createCell(attempt.lista));
  row.appendChild(createCell(attempt.exercicio));

  const tag = document.createElement("span");
  if (attempt.acertou) {
    tag.className = "tag acerto";
    tag.textContent = "Acerto";
  } else {
    tag.className = "tag erro";
    tag.textContent = "Erro";
  }

  const resultCell = document.createElement("td");
  resultCell.appendChild(tag);
  row.appendChild(resultCell);
  return row;
}

function createCell(text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
}

function countResults(attempts) {
  let right = 0;
  let wrong = 0;

  for (let index = 0; index < attempts.length; index++) {
    if (attempts[index].acertou) {
      right++;
    } else {
      wrong++;
    }
  }
  return { right: right, wrong: wrong };
}

function countResultsPerExercise(attempts) {
  const exercises = [];

  for (let attemptIndex = 0; attemptIndex < attempts.length; attemptIndex++) {
    const attempt = attempts[attemptIndex];

    let exercise = null;
    for (let exerciseIndex = 0; exerciseIndex < exercises.length; exerciseIndex++) {
      if (exercises[exerciseIndex].name === attempt.exercicio) {
        exercise = exercises[exerciseIndex];
      }
    }
    if (exercise === null) {
      exercise = { name: attempt.exercicio, right: 0, wrong: 0 };
      exercises.push(exercise);
    }

    if (attempt.acertou) {
      exercise.right++;
    } else {
      exercise.wrong++;
    }
  }
  return exercises;
}

function countListResults(attempts, listName) {
  const listAttempts = [];

  for (let index = 0; index < attempts.length; index++) {
    if (attempts[index].lista === listName) {
      listAttempts.push(attempts[index]);
    }
  }
  return countResults(listAttempts);
}

function calculateProgress(attempts, previousPeriod) {
  const right = countResults(attempts).right;
  const hitRate = calculateRate(right, attempts.length);
  const previousHitRate = calculateRate(previousPeriod.acertos, previousPeriod.total);

  return {
    solved: right - previousPeriod.acertos,
    hitRate: Number((hitRate - previousHitRate).toFixed(2))
  };
}

function countAttemptsPerDay(attempts, period) {
  const days = [];
  // "T00:00" reads the day at midnight in the user's time zone, not in UTC.
  const day = new Date(period.start + "T00:00");
  const lastDay = new Date(period.end + "T00:00");

  while (day <= lastDay) {
    const label = day.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
    days.push({ key: formatToYearMonthDay(day), label: label, right: 0, wrong: 0 });
    day.setDate(day.getDate() + 1);
  }

  for (let attemptIndex = 0; attemptIndex < attempts.length; attemptIndex++) {
    const attempt = attempts[attemptIndex];
    const attemptDayKey = formatToYearMonthDay(new Date(attempt.data_tentativa));

    for (let dayIndex = 0; dayIndex < days.length; dayIndex++) {
      if (days[dayIndex].key !== attemptDayKey) {
        continue;
      }
      if (attempt.acertou) {
        days[dayIndex].right++;
      } else {
        days[dayIndex].wrong++;
      }
    }
  }
  return days;
}

function getWeekPeriod(weeksAgo) {
  const DAYS_IN_WEEK = 7;
  const today = new Date();

  // getDay() starts the week on Sunday (0); this shift starts it on Monday.
  const daysSinceMonday = (today.getDay() + 6) % DAYS_IN_WEEK;

  const monday = new Date();
  monday.setDate(today.getDate() - daysSinceMonday - weeksAgo * DAYS_IN_WEEK);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + DAYS_IN_WEEK - 1);

  return { start: formatToYearMonthDay(monday), end: formatToYearMonthDay(sunday) };
}

function calculateRate(part, total) {
  if (total === 0) {
    return 0;
  }
  return Number(((part / total) * 100).toFixed(2));
}

function formatToYearMonthDay(date) {
  return date.toLocaleDateString("en-CA");
}

function formatToDayMonthYear(dayKey) {
  const parts = dayKey.split("-");
  return parts[2] + "/" + parts[1] + "/" + parts[0];
}

function formatToBrazilIsoDate(isoDate) {
  return new Date(isoDate).toLocaleString("pt-BR");
}

function readCssVariable(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name);
}

startDashboard();
