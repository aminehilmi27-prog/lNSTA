// script.js (client-side, pro)
const form = document.getElementById('loginForm');
const messageEl = document.getElementById('message');
const toggleBtn = document.getElementById('togglePwd');
const pwdInput = document.getElementById('password');

toggleBtn.addEventListener('click', () => {
  const type = pwdInput.getAttribute('type') === 'password' ? 'text' : 'password';
  pwdInput.setAttribute('type', type);
  toggleBtn.textContent = type === 'text' ? '🙈' : '👁️';
});

function showMessage(text, ok = true) {
  messageEl.textContent = text;
  messageEl.style.color = ok ? 'green' : 'crimson';
}

function sanitizeClient(str, maxLen = 200) {
  if (typeof str !== 'string') return '';
  return str.replace(/[\r\n]/g, '').trim().slice(0, maxLen);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const rawUsername = document.getElementById('username').value;
  const rawPassword = document.getElementById('password').value;

  const username = sanitizeClient(rawUsername, 100);
  const password = sanitizeClient(rawPassword, 200);

  if (!username || !password) {
    showMessage('Veuillez remplir tous les champs.', false);
    return;
  }

  // Indicateur simple
  showMessage('Envoi en cours...');

  try {
    const res = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (res.ok && data.success) {
      showMessage(data.message || 'Connecté et enregistré ✅', true);
      // Optionnel: réinitialiser le formulaire après court délai
      // setTimeout(() => form.reset(), 800);
    } else {
      showMessage(data.message || 'Erreur lors de l\'enregistrement.', false);
    }
  } catch (err) {
    console.error('fetch error', err);
    showMessage('Erreur réseau — impossible de contacter le serveur.', false);
  }
});
