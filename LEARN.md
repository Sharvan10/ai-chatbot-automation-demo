# Seekhne Wali Guide — AI Chatbot + Automation (2 Din)

Veer, eh guide tenu ehhi demo asal tools te banana sikhaegi. Demo pehle apne
computer te chala ke dekh lae (`index.html` khol), chat vich booking karke dekh
— phir din 1 te din 2 follow kar.

**Sach eh hai:** chatbot banana mushkil nahi hai. Mushkil hai sahi knowledge
base dena te lead nu automation naal jodna. Ehhi do cheezan employer nu
chahidi aan ne, te ehhi tu sikhega.

---

## Din 1 — Chatbot (Chatbase)

**Goal:** SmileCare da asal AI chatbot Chatbase te live, apni site te laga hoya.

### Step 1 — Knowledge base samajh (30 min)
`app.js` khol te upar wala `KNOWLEDGE_BASE` padh. Vich hai:
- clinic da naam, address, phone, timings
- 8 services, har ik di price te time
- FAQs (EMI, parking, dard, insurance…)

**Yaad rakh:** asal AI chatbot vi ehhi khanda hai. Chatbase vich tu ehhi
jaankari upload karega, bas file di jagah text/PDF/website link hovega.
Jinni saaf jaankari, onne sahi jawab. Eh gall interview vich bolni hai.

### Step 2 — Chatbase account te bot banao (1 ghanta)
1. chatbase.co te free account banao.
2. **New chatbot** → data source vich:
   - demo site da text, ja
   - ik chhoti text file jiss vich services, prices, timings, FAQs likhe hon
     (app.js de KNOWLEDGE_BASE ton copy kar lae).
3. Bot da naam rakho: `SmileCare Assistant`.
4. **Instructions / persona** vich likho:
   *"You are a friendly dental clinic receptionist. Answer in the same
   language the customer uses (English, Hindi or Hinglish). Keep answers
   short. If you don't know, say so and offer WhatsApp. Always try to book
   an appointment."*

### Step 3 — Test karo, theek karo (1 ghanta)
Eh sawal puchh ke dekho:
- "Root canal ka price kya hai?"
- "Clinic kab khulta hai? Sunday open hai?"
- "Mere daant mein dard hai, kya karun?"
- "Braces ki EMI milegi?"

Je jawab galat aaye, knowledge base vich oh jaankari saaf karke dobara
train karo. **Ehhi asal kaam hai** — bot nu theek karna.

### Step 4 — Lead capture on karo (30 min)
Chatbase settings vich **lead collection** on karo: naam te phone number
mange. Ehhi cheez demo vich booking flow karda hai.

### Step 5 — Site te lagao (30 min)
Chatbase tuhanu ik chhota jeha `<script>` embed code dega. Oh `index.html`
de `</body>` ton pehle paa ke dekho — asal AI widget aa jayega. (Demo wala
widget hatauna hai taan app.js da chat hissa band kar sakde ho, par GitHub
demo layi dono rakho te README vich samjha ditta hai.)

**Din 1 da result:** ik live AI chatbot da link jo tu job application vich
bhej sakda hai. Screenshot lae lae.

---

## Din 2 — Automation (n8n)

**Goal:** chatbot ton aayi lead apne aap Google Sheet vich jaaye, WhatsApp
confirmation jaaye, te reminder vi.

### Step 1 — n8n samajho (30 min)
n8n ik automation tool hai: **trigger** (kuch hove) → **actions** (phir eh
karo). Saddi flow:

```
Webhook (lead aayi) → Sheet vich save → WhatsApp confirmation
                    → Clinic nu email → Wait → WhatsApp reminder
```

Make.com vi ehhi karda hai, bas ohde modules de naam alag ne. Ik seekh
laya, dooja apne aap aa jayega.

### Step 2 — Workflow import karo (30 min)
1. n8n Cloud da free trial ja apne computer te n8n chalao
   (`npx n8n` — Node.js chahida hai).
2. **Workflows → Import from file** → `n8n-workflow.json` chuno.
3. Har node te click karke dekho ki oh ki karda hai. Sticky note pehle padho.

### Step 3 — Google Sheet jodo (45 min)
1. Google Sheet banao, tab da naam `Leads`, pehli row vich headers:
   `Created At | Name | Phone | Service | Day | Slot | Source | Status`
2. n8n vich apna Google account connect karo (credential).
3. Sheets node vich apni sheet chuno.
4. Webhook node da **test URL** copy karke browser/Postman ton ik dummy lead
   bhejo:
   ```json
   {"name":"Test Patient","phone":"9876543210","service":"Cleaning & Polishing","day":"Sat, 27 Dec","slot":"4:00 PM","source":"test"}
   ```
5. Sheet vich row aayi? Matlab automation chal reha hai. 🎉

### Step 4 — Email te WhatsApp (1–2 ghante)
- **Email:** Gmail credential connect karo, apna email pao, test karo.
- **WhatsApp:** eh sab ton technical hissa hai. Do raaste:
  - **Asaan (demo layi):** wa.me link wala handoff — demo vich pehle hi hai.
  - **Asal (client layi):** Meta WhatsApp Cloud API ja Twilio/Interakt/
    AiSensy jeha provider. Token n8n de credential vich paunda hai,
    **kade GitHub te nahi pauna.**
- Pehle email + sheet pakka karo, WhatsApp API baad vich vi jud sakda hai.
  Job layi eh kehna sahi hai: *"WhatsApp confirmation provider API naal
  judda hai, demo vich wa.me handoff dikhaya hai."* Jhooth nahi bolna.

### Step 5 — Demo naal jodo (30 min)
Workflow activate karke **Production webhook URL** copy karo te `app.js`
vich `AUTOMATION_WEBHOOK_URL` vich paa do. Hun site te booking karo —
lead seedhi sheet vich jayegi. Eh moment da screenshot/video banao,
ehhi teri sab ton vaddi proof hai.

---

## Phir ki? (Din 3 ton)

1. **GitHub te upload karo** — eh folder ik nayi repo banao:
   `ai-chatbot-automation-demo`. README pehle hi taiyaar hai.
   Profile te naam, photo, bio pao te iss repo nu **pin** karo.
2. **Live demo link** — GitHub Pages on karo (Settings → Pages), site live
   ho jayegi: `sharvan10.github.io/ai-chatbot-automation-demo`
3. **Apply karo** — proposal vich ik line:
   *"I built a working demo: clinic chatbot that answers FAQs, books
   appointments, saves leads to Google Sheets and sends WhatsApp
   confirmation + reminder via n8n. Live demo: [link]"*
4. **Ik hor demo banao** — salon ja coaching institute layi. Sirf
   `KNOWLEDGE_BASE` badalna hai. Do demo = do niche = zyada jobs.

## Yaad rakhan waliyan gallan

- **Jhootha claim nahi.** Eh demo hai, client work nahi — README vich saaf
  likhya hai. Employer nu eh imaandari pasand aundi hai.
- **API key/token kade GitHub te nahi.** Sirf placeholders.
- Chatbot di quality = knowledge base di quality. Ehhi teri SEO wali
  samajh hai — content saaf, jawab sahi.
- Pehle demo, phir apply. Bina demo de "main chatbot bana sakda haan"
  kehna kamzor hai; demo link naal ohhi gall pakki ho jandi hai.
