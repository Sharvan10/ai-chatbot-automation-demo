# SmileCare — AI Chatbot + Automation Demo

A working demo of the exact system local businesses (clinics, salons, coaching
institutes, real-estate offices) ask for: **a website chatbot that answers
questions, books appointments, captures the lead, and triggers automatic
follow-up** — so no enquiry is lost after hours.

> **Honest note:** SmileCare is a fictional clinic and this is a portfolio
> demo, not client work. It is built the same way a real client project would
> be, minus live API keys.

![Stack](https://img.shields.io/badge/stack-HTML%20%2F%20CSS%20%2F%20JS%20%2B%20n8n-0e7c86)

## What the demo does

- **Polished clinic website** — services and pricing rendered from one
  structured knowledge base (`app.js`), so the site and the bot can never
  quote different prices.
- **Chatbot widget** that:
  - answers FAQs (services, prices, timings, location, parking, EMI, pain…)
    from the knowledge base — including Hinglish keywords like *"root canal
    ka price?"* or *"clinic kab khulta hai?"*;
  - runs a full **appointment booking flow**: name → mobile number (validated)
    → service → day → time slot → confirmation summary;
  - **captures the lead** and POSTs it to an automation webhook;
  - offers a **WhatsApp handoff** button (wa.me deep link with the booking
    details pre-filled) whenever a human should take over.
- **n8n automation** (`n8n-workflow.json`, import-ready) that receives the
  lead and then, automatically:
  1. validates and formats it,
  2. saves it to **Google Sheets** (the clinic's lead log / mini-CRM),
  3. sends a **WhatsApp confirmation** to the patient,
  4. sends an **email alert** to the clinic,
  5. waits, then sends a **WhatsApp reminder** before the appointment.

## Architecture

```
Visitor ──► Website + chatbot widget (index.html / style.css / app.js)
                │  answers from KNOWLEDGE_BASE in app.js
                │  booking flow collects name, phone, service, day, slot
                ▼
            POST lead JSON ──► n8n Webhook  (n8n-workflow.json)
                                   │
                                   ├─► Validate & format (Code node)
                                   ├─► Google Sheets  (lead log / mini-CRM)
                                   ├─► WhatsApp confirmation ──► patient
                                   ├─► Email alert ────────────► clinic
                                   └─► Wait ─► WhatsApp reminder ──► patient

            WhatsApp handoff button ──► wa.me link ──► clinic's WhatsApp
```

**Why the demo bot uses keyword matching:** so it runs 100% locally with no
API key and no cost. The knowledge base is deliberately structured data
(services, prices, FAQs) — in a production build that same content is uploaded
to **Chatbase / Voiceflow** (or an OpenAI-powered bot), which then answers in
natural language, while the booking flow becomes a lead-capture action that
fires the same n8n webhook. Nothing else in the architecture changes.

## Run it locally

No build step, no dependencies.

```bash
# Option 1: just open the file
open index.html            # macOS   (Windows: start index.html)

# Option 2: tiny local server (recommended)
python3 -m http.server 8000
# then visit http://localhost:8000
```

Try in the chat: `root canal ka price?` · `timings` · `location` ·
**Book appointment** (complete the flow — your lead is saved in the browser;
click *"view captured leads"* under the chat to inspect it).

## Connect the real automation (n8n)

1. Open your n8n instance → **Workflows → Import from file** →
   `n8n-workflow.json`.
2. Connect your own credentials where the placeholders are:
   Google Sheets, Gmail, and a Header-Auth credential for your WhatsApp
   provider token. **Never commit real tokens to GitHub.**
3. In the Sheets node, pick your spreadsheet (tab named `Leads` with headers:
   `Created At, Name, Phone, Service, Day, Slot, Source, Status`).
4. In the two WhatsApp HTTP nodes, replace
   `REPLACE_WITH_PHONE_NUMBER_ID` with your WhatsApp Cloud API phone-number
   ID (or swap in Twilio / Interakt / AiSensy). Outside WhatsApp's 24-hour
   service window, use an approved template message.
5. Activate the workflow, copy the webhook's **Production URL**, and paste it
   into `AUTOMATION_WEBHOOK_URL` at the top of `app.js`.
6. Book a test appointment on the site — the lead should land in Sheets, and
   the confirmation + clinic email should fire.

The same flow builds in **Make.com** too: Custom Webhook → Google Sheets
(Add a Row) → WhatsApp module → Gmail → Sleep/Delay → WhatsApp reminder.

## Files

| File | Purpose |
|---|---|
| `index.html` | Clinic landing page + chat widget markup |
| `style.css` | All styling (responsive, mobile chat included) |
| `app.js` | Knowledge base, chatbot logic, booking flow, lead capture |
| `n8n-workflow.json` | Import-ready n8n automation (webhook → Sheets → WhatsApp/email → reminder) |
| `LEARN.md` | 2-day learning guide (Hinglish) to rebuild this on Chatbase + n8n |
| `README.md` | This file |

## How this becomes a real client project

1. **Chatbase / Voiceflow:** create the bot, upload the knowledge base
   (website URL, price list PDF, FAQ doc), set the persona ("friendly clinic
   receptionist, answer in the customer's language"), embed the widget script
   on the client's site.
2. **Lead capture:** enable the bot's lead-collection / custom action to POST
   name + phone + service to the n8n webhook.
3. **n8n / Make:** import this workflow, connect the client's Sheets/CRM and
   WhatsApp provider, set reminder timing to *2 hours before* the appointment.
4. **Handoff:** keep the wa.me button for anything the bot can't answer —
   a human always stays one tap away.

## Author

**Sharvan Kumar** — WordPress / Shopify developer & SEO specialist moving into
AI chatbot + automation for local businesses.
GitHub: [github.com/Sharvan10](https://github.com/Sharvan10)
