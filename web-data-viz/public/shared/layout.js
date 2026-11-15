const HOME_PATH = "index.html";
const LOGIN_PATH = "auth/login.html";

function renderSidebar() {
  const user = getSessionUser();
  const links = getNavigationLinks(user);
  let navigation = "";

  for (let index = 0; index < links.length; index++) {
    const link = links[index];
    const isActive = isCurrentPage(link.path) || (link.relatedPath && isCurrentPage(link.relatedPath));
    let activeClass = "";
    if (isActive) {
      activeClass = " active";
    }
    let address = '/' + link.path;

    navigation += `
      <a href="${address}" class="sidebar-item${activeClass}" title="${link.label}">
        <span class="sidebar-icon" aria-hidden="true">${link.icon}</span><span class="sidebar-label">${link.label}</span>
      </a>`;
  }

  let bottomButtons = `
    <button type="button" class="sidebar-item" id="theme-button">
      <span class="sidebar-icon" aria-hidden="true"></span><span class="sidebar-label"></span>
    </button>`;
  if (user) {
    bottomButtons += `
      <button type="button" class="sidebar-item danger" id="logout-button" title="Sair">
        <span class="sidebar-icon" aria-hidden="true">⏻</span><span class="sidebar-label">Sair</span>
      </button>`;
  } else {
    let activeClass = "";
    if (isCurrentPage(LOGIN_PATH)) {
      activeClass = " active";
    }
    bottomButtons += `
      <a href="/${LOGIN_PATH}" class="sidebar-item${activeClass}" title="Entrar">
        <img class="sidebar-icon door" src="/assets/porta.svg" alt=""><span class="sidebar-label">Entrar</span>
      </a>`;
  }

  const sidebar = document.getElementById("site-sidebar");
  sidebar.className = "sidebar";
  sidebar.innerHTML = `
    <a href="/index.html" class="sidebar-brand">
      <img src="/assets/logo.svg" alt=""><span class="sidebar-label">Chess <span>Life</span></span>
    </a>
    <nav class="sidebar-nav" aria-label="Menu principal">${navigation}</nav>
    <div class="sidebar-bottom">${bottomButtons}</div>`;

  if (user) {
    document.getElementById("logout-button").addEventListener("click", endSession);
  }
  
  const themeButton = document.getElementById("theme-button");
  document.documentElement.dataset.theme = "dark";
  updateThemeButton(themeButton);
  themeButton.addEventListener("click", () => {
    toggleTheme();
    updateThemeButton(themeButton);
    themeButton.blur();
  });
}

function updateThemeButton(button) {
  let label = "Modo escuro";
  let icon = "☾";
  if (getCurrentTheme() === "dark") {
    label = "Modo claro";
    icon = "☼︎";
  }

  button.querySelector(".sidebar-icon").textContent = icon;
  button.querySelector(".sidebar-label").textContent = label;
  button.title = label;
}

function getCurrentTheme() {
  return document.documentElement.dataset.theme;
}

function toggleTheme() {
  if (getCurrentTheme() === "dark") {
    document.documentElement.dataset.theme = "light";
  } else {
    document.documentElement.dataset.theme = "dark";
  }
}

function getNavigationLinks(user) {
  const links = [
    { path: HOME_PATH, label: "Minha história", icon: "♚" },
    { path: `${HOME_PATH}#agradecimentos`, label: "Agradecimentos", icon: "♛" },
    { path: "gallery/gallery.html", label: "Galeria", icon: "♝" }
  ];

  if (user) {
    links.push({ path: "play/play.html", label: "Exercícios", icon: "♞", relatedPath: "play/game.html" });
    links.push({ path: "dashboard/dashboard.html", label: "Dashboard", icon: "♜" });
  }

  return links;
}

function isCurrentPage(path) {
  const currentPath = window.location.pathname;

  if (path === HOME_PATH && currentPath.endsWith("/")) {
    return true;
  }

  return currentPath.endsWith(path);
}

function renderFooter() {
  const footer = document.getElementById("site-footer");
  footer.className = "site-footer";
  footer.textContent = "Chess Life · Projeto Individual de Pesquisa e Inovação · SPTech 2026 · Igor Fuchs Pereira";
}

function showMessage(element, text, type) {
  element.textContent = text;
  element.className = `message ${type}`;
}

renderSidebar();
renderFooter();
