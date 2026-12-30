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

app.listen(process.env.PORT || 3000, () => console.log('running'));
