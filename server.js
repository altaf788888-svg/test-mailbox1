const express = require('express');
const path = require('path');
const app = express();

// in-memory store: fine for testing, resets if the server restarts/sleeps
const boxes = {};   // email -> { created, messages: [] }

function randomName() {
  return Math.random().toString(36).slice(2, 10);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// create a new mailbox
app.get('/mailbox', (req, res) => {
  const email = randomName() + '@test-mail.local';
  boxes[email] = { created: Date.now(), messages: [] };
  res.json({ email, created: boxes[email].created });
});

// list messages for a mailbox
app.get('/messages', (req, res) => {
  const email = req.query.email;
  if (!email || !boxes[email]) return res.status(404).json({ error: 'mailbox not found' });
  res.json({ email, messages: boxes[email].messages });
});

// send a fake test message into a mailbox (for testing only)
app.post('/send', (req, res) => {
  const { email, subject, body } = req.body || {};
  if (!email || !boxes[email]) return res.status(404).json({ error: 'mailbox not found' });
  boxes[email].messages.unshift({ subject: subject || '(no subject)', body: body || '', time: Date.now() });
  res.json({ ok: true });
});


// --- Proxy: real Temp Mail API (learning/testing only, a couple of calls) ---
// We call their real endpoint server-side, then forward ONLY the email —
// their token/session fields never reach the browser.
app.get('/real-mailbox', async (req, res) => {
  try {
    // their API expects POST, not GET
    const r = await fetch('https://mob2.temp-mail.org/mailbox', { method: 'POST' });
    if (!r.ok) return res.status(502).json({ error: 'upstream error ' + r.status });
    const data = await r.json();
    // keep the token server-side only, in memory, keyed by the email;
    // the browser only ever sees the email
    const email = data.mailbox;
    boxes[email] = boxes[email] || { created: Date.now(), messages: [] };
    boxes[email].realToken = data.token;
    res.json({ email, source: 'temp-mail.org (proxied)' });
  } catch (e) {
    res.status(502).json({ error: 'upstream unreachable: ' + e.message });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('running'));
