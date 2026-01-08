
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const PORT = process.env.PORT || 3000;
const USERS_PATH = path.join(__dirname, 'users.json');

const app = express();
app.use(cors());
app.use(express.json());

const loadData = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      return content ? JSON.parse(content) : {};
    }
  } catch (e) { 
    console.error("Read Error:", e); 
  }
  return {};
};

const saveData = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (e) { 
    console.error("Write Error:", e); 
    return false;
  }
};

// Login-Check
app.post('/api/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "E-Mail und Passwort erforderlich." });
    
    const cleanEmail = email.toLowerCase().trim();
    const cleanPassword = password.trim();

    // Native Admin Support
    if (cleanEmail === 'admin' && cleanPassword === 'souverän') {
      console.log(`Admin-Login erkannt.`);
      return res.json({
        isActivated: true,
        activationDate: Date.now(),
        subscriptionStatus: 'ACTIVE',
        subscriptionExpiry: -1,
        autoRenew: true,
        profile: {
          firstName: 'System',
          lastName: 'Administrator',
          email: 'admin'
        }
      });
    }

    const users = loadData(USERS_PATH);
    const user = users[cleanEmail];

    if (user && user.password === cleanPassword) {
      console.log(`Login erfolgreich: ${email}`);
      res.json(user);
    } else {
      console.log(`Login fehlgeschlagen für: ${email}`);
      res.status(401).json({ error: "E-Mail oder Passwort ungültig." });
    }
  } catch (err) {
    res.status(500).json({ error: "Interner Serverfehler beim Login." });
  }
});

// Registrierung
app.post('/api/register-user', (req, res) => {
  try {
    const account = req.body;
    if (!account || !account.profile || !account.profile.email || !account.password) {
      console.log("Registrierung abgelehnt: Daten unvollständig.");
      return res.status(400).json({ error: "Daten unvollständig." });
    }

    const users = loadData(USERS_PATH);
    const email = account.profile.email.toLowerCase().trim();
    
    if (users[email]) {
      console.log(`Registrierung abgelehnt: User ${email} existiert bereits.`);
      return res.status(409).json({ error: "Ein Konto mit dieser E-Mail existiert bereits." });
    }

    users[email] = { ...account, lastSeen: Date.now() };
    if (saveData(USERS_PATH, users)) {
      console.log(`Registrierung erfolgreich: ${email}`);
      res.json({ success: true });
    } else {
      res.status(500).json({ error: "Fehler beim Schreiben der Datenbank." });
    }
  } catch (err) {
    console.error("Server-Fehler bei Registrierung:", err);
    res.status(500).json({ error: "Konto konnte nicht erstellt werden." });
  }
});

app.get('/api/user/:email', (req, res) => {
  const email = req.params.email.toLowerCase().trim();
  
  // Admin Check for status calls
  if (email === 'admin') {
    return res.json({
      isActivated: true,
      subscriptionStatus: 'ACTIVE',
      subscriptionExpiry: -1,
      profile: { firstName: 'System', lastName: 'Administrator', email: 'admin' }
    });
  }

  const users = loadData(USERS_PATH);
  const user = users[email];
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ error: "Benutzer nicht gefunden." });
  }
});

app.post('/api/reset-password', (req, res) => {
  const { email, newPassword } = req.body;
  const users = loadData(USERS_PATH);
  const lowEmail = email.toLowerCase().trim();

  if (users[lowEmail]) {
    users[lowEmail].password = newPassword;
    saveData(USERS_PATH, users);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Benutzer nicht gefunden." });
  }
});

app.get('/api/user-exists/:email', (req, res) => {
  const users = loadData(USERS_PATH);
  const exists = !!users[req.params.email.toLowerCase().trim()];
  res.json({ exists });
});

app.get('/check-status/ping', (req, res) => res.json({ status: "online" }));

app.listen(PORT, '0.0.0.0', () => console.log(`🚀 BACKEND ONLINE PORT ${PORT}`));
