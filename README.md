# Test Mailbox API

Endpoints:
- GET  /mailbox             -> { email, created }
- GET  /messages?email=...  -> { email, messages: [] }
- POST /send  {email, subject, body} -> { ok: true }

Deploy: Render.com (Node), free tier. See chat for steps.
