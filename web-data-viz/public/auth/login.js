const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");

async function login(event) {
  event.preventDefault();

  const email = loginForm.email.value;
  const password = loginForm.password.value;

  if (!email || !password) {
    showMessage(loginMessage, "Preencha o e-mail e a senha.", "error");
    return;
  }

  try {
    const response = await fetch("/usuarios/autenticar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailServer: email, senhaServer: password })
    });

    if (response.status !== 200) {
      let errorText = await response.text();
      if (!errorText) {
        errorText = "Não foi possível entrar. Tente novamente.";
      }
      showMessage(loginMessage, errorText, "error");
      return;
    }

    const user = await response.json();
    startSession({ id: user.id, name: user.nome, email: user.email });
    window.location = `/play/play.html`;
  } catch {
    showMessage(loginMessage, "Não foi possível conectar ao servidor.", "error");
  }
}

loginForm.addEventListener("submit", login);
