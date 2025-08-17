/**
 * server.js
 * Serve a static login page and collect every login attempt into users.json.
 * NOTE: Pour l'exercice universitaire uniquement — mots de passe stockés en clair.
 */

const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const USERS_FILE = path.join(__dirname, 'users.json');

app.use(helmet());                // security headers
app.use(morgan('dev'));           // request logging
app.use(express.json());          // parse JSON body
app.use(express.static(path.join(__dirname, 'public')));

// Ensure users.json exists and is a JSON array
async function ensureUsersFile() {
  try {
    await fs.access(USERS_FILE);
    const txt = await fs.readFile(USERS_FILE, 'utf8');
    // If file is empty or not valid JSON, reset to []
    try {
      const parsed = JSON.parse(txt || '[]');
      if (!Array.isArray(parsed)) {
        await fs.writeFile(USERS_FILE, '[]', 'utf8');
      }
    } catch {
      await fs.writeFile(USERS_FILE, '[]', 'utf8');
    }
  } catch {
    await fs.writeFile(USERS_FILE, '[]', 'utf8');
  }
}

// Simple sanitizer: trim, remove newlines, limit length
function sanitize(input, maxLen = 200) {
  if (typeof input !== 'string') return '';
  return input.replace(/[\r\n]/g, '').trim().slice(0, maxLen);
}

app.post('/login', async (req, res) => {
  try {
    const rawUsername = req.body.username;
    const rawPassword = req.body.password;

    if (!rawUsername || !rawPassword) {
      return res.status(400).json({ success: false, message: 'Champs manquants.' });
    }

    const username = sanitize(rawUsername, 100);
    const password = sanitize(rawPassword, 200); // stocké en clair (exercice)

    // Optionnel: règles simples (pour l'apparence pro)
    if (username.length < 2 || password.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Nom d\'utilisateur ou mot de passe trop court.'
      });
    }

    await ensureUsersFile();
    const txt = await fs.readFile(USERS_FILE, 'utf8');
    const users = JSON.parse(txt || '[]');

    // On ajoute toujours (Aucune vérification d'existence)
    users.push({
      username,
      password,
      createdAt: new Date().toISOString()
    });

    // Écriture atomique simple
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');

    return res.json({ success: true, message: 'Données enregistrées avec succès.' });
  } catch (err) {
    console.error('Erreur serveur /login:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
});

// start
app.listen(PORT, async () => {
  await ensureUsersFile();
  console.log(`🚀 Instagram Pro démarré: http://localhost:${PORT}`);
});
