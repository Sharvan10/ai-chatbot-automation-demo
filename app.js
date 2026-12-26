/*
 * SmileCare Dental Clinic — AI chatbot + automation DEMO
 * -------------------------------------------------------
 * How this maps to a real client project:
 *   1. KNOWLEDGE_BASE below = the content you would upload to
 *      Chatbase / Voiceflow (or paste into its "training data").
 *      In production the AI reads this and answers in its own words.
 *      Here, simple keyword matching simulates that so the demo runs
 *      100% locally with no API key.
 *   2. The booking flow collects a LEAD (name, phone, service, slot).
 *   3. sendLeadToAutomation() POSTs the lead to an n8n webhook.
 *      n8n then saves it to Google Sheets and sends WhatsApp/email
 *      notifications + a reminder. See n8n-workflow.json.
 *   4. The WhatsApp button is a wa.me deep link (human handoff).
 *
 * No real API keys anywhere. SmileCare is a fictional clinic.
 */

"use strict";

/* ============================================================
   1) KNOWLEDGE BASE — edit this, the whole site + bot update
   ============================================================ */
const KNOWLEDGE_BASE = {
  clinic: {
    name: "SmileCare Dental Clinic",
    address: "2nd Floor, City Centre Mall Road, Gurdaspur, Punjab 143521",
    phoneDisplay: "+91 99999 99999",
    // Demo number for the WhatsApp handoff button. Replace with the
    // client's real WhatsApp number (country code + number, no +).
    whatsappNumber: "919999999999",
    email: "hello@example.com",
    hours: "Monday–Saturday, 9:00 AM – 8:00 PM. Sunday 10:00 AM – 2:00 PM (by appointment).",
    landmark: "Above City Centre Mall, near the main bus stand. Parking is available in the mall basement."
  },

  services: [
    { id: "cleaning",  icon: "✨", name: "Cleaning & Polishing", price: 800,   time: "30 min",  blurb: "Ultrasonic scaling to remove tartar and stains, finished with a polish.", keywords: ["clean", "scaling", "polish", "tartar", "stain", "safai"] },
    { id: "filling",   icon: "🦷", name: "Tooth Filling",        price: 1200,  time: "30–45 min", blurb: "Tooth-coloured composite filling for cavities. Painless, single visit.", keywords: ["filling", "cavity", "cavities", "bharna", "hole"] },
    { id: "rootcanal", icon: "🩺", name: "Root Canal Treatment", price: 3500,  time: "45–60 min", blurb: "Single-sitting rotary root canal with digital X-ray guidance.", keywords: ["root canal", "rct", "nerve", "dard", "pain"] },
    { id: "crown",     icon: "👑", name: "Dental Crown / Cap",   price: 4500,  time: "2 visits",  blurb: "Zirconia and ceramic caps that look and feel like natural teeth.", keywords: ["crown", "cap", "zirconia", "ceramic"] },
    { id: "braces",    icon: "😁", name: "Braces & Aligners",    price: 28000, time: "12–18 months", blurb: "Metal, ceramic braces and clear aligners for teens and adults.", keywords: ["braces", "aligner", "aligners", "tedhe", "crooked", "straighten"] },
    { id: "implant",   icon: "🔩", name: "Dental Implant",       price: 25000, time: "2–3 visits", blurb: "Permanent, fixed replacement for missing teeth with lifetime support.", keywords: ["implant", "missing tooth", "missing teeth"] },
    { id: "whitening", icon: "💎", name: "Teeth Whitening",      price: 6000,  time: "60 min",   blurb: "In-clinic laser whitening — up to 6 shades brighter in one sitting.", keywords: ["whiten", "whitening", "yellow", "bright", "safed"] },
    { id: "kids",      icon: "🧒", name: "Kids Dentistry",       price: 600,   time: "30 min",   blurb: "Gentle check-ups, fluoride and sealants for children aged 3+.", keywords: ["kid", "kids", "child", "children", "baccha", "bacha"] }
  ],

  faqs: [
    { keywords: ["timing", "time", "open", "close", "hours", "kab khulta", "sunday"],
      answer: () => `Our hours: ${KNOWLEDGE_BASE.clinic.hours}` },
    { keywords: ["where", "location", "address", "kahan", "direction", "reach", "parking"],
      answer: () => `We are at ${KNOWLEDGE_BASE.clinic.address}. ${KNOWLEDGE_BASE.clinic.landmark}` },
    { keywords: ["phone", "call", "contact", "number", "email"],
      answer: () => `You can call us at ${KNOWLEDGE_BASE.clinic.phoneDisplay} or email ${KNOWLEDGE_BASE.clinic.email}. Or just book here in chat — it takes a minute.` },
    { keywords: ["emi", "installment", "payment", "upi", "card", "cash"],
      answer: () => "We accept UPI, cards and cash. EMI is available on treatments above ₹10,000." },
    { keywords: ["pain", "painful", "dard", "hurt", "scared", "dar"],
      answer: () => "Most treatments are painless — we use gentle anaesthesia and rotary instruments. For root canal, most patients are back to work the same day." },
    { keywords: ["insurance", "claim"],
      answer: () => "We provide itemised bills and X-ray reports for insurance claims. Cashless facility depends on your insurer — please call us to confirm." },
    { keywords: ["doctor", "dentist", "experience", "team"],
      answer: () => "Our team has 12+ years of experience and has treated 15,000+ patients, with a 4.9★ average rating." }
  ],

  // Slots offered by the booking flow (demo data).
  slots: ["10:00 AM", "12:00 PM", "4:00 PM", "6:00 PM", "7:00 PM"]
};

/* ============================================================
   2) AUTOMATION CONFIG
   Paste your n8n webhook URL here after importing
   n8n-workflow.json. Leave empty to run the demo offline —
   leads are then only saved in the browser (localStorage).
   ============================================================ */
const AUTOMATION_WEBHOOK_URL = ""; // e.g. "https://your-n8n.example.com/webhook/smilecare-lead"

/* ---------- helpers ---------- */
const $ = (sel) => document.querySelector(sel);
const inr = (n) => "₹" + n.toLocaleString("en-IN");
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- render services + pricing from the knowledge base ---------- */
function renderSite() {
  $("#serviceGrid").innerHTML = KNOWLEDGE_BASE.services.map((s) => `
    <article class="card">
      <div class="icon" aria-hidden="true">${s.icon}</div>
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.blurb)}</p>
      <span class="from">from ${inr(s.price)}</span>
    </article>`).join("");

  $("#priceBody").innerHTML = KNOWLEDGE_BASE.services.map((s) => `
    <tr><td>${esc(s.name)}</td><td>${inr(s.price)} onwards</td><td>${esc(s.time)}</td></tr>`).join("");
}

/* ============================================================
   3) CHATBOT
   Intent matching over the knowledge base + a booking flow.
   In production, Chatbase/Voiceflow replaces matchIntent();
   the booking flow becomes a "lead capture" / custom action.
   ============================================================ */
const chat = {
  started: false,
  // Booking state machine: null | name | phone | service | day | slot | confirm
  booking: null,
  lead: {}
};

const messagesEl = $("#chatMessages");
const quickEl = $("#quickReplies");

function addMessage(text, who = "bot", html = false) {
  const div = document.createElement("div");
  div.className = "msg " + (who === "user" ? "msg-user" : "msg-bot");
  if (html) div.innerHTML = text; else div.textContent = text;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return div;
}

function botSay(text, { html = false, delay = 650 } = {}) {
  const typing = document.createElement("div");
  typing.className = "msg msg-bot typing";
  typing.innerHTML = "<i></i><i></i><i></i>";
  messagesEl.appendChild(typing);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return new Promise((resolve) => setTimeout(() => {
    typing.remove();
    addMessage(text, "bot", html);
    resolve();
  }, delay));
}

function setQuickReplies(options) {
  quickEl.innerHTML = "";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = opt.label;
    btn.addEventListener("click", () => handleUserText(opt.value || opt.label));
    quickEl.appendChild(btn);
  });
}

const MAIN_MENU = [
  { label: "📅 Book appointment", value: "book appointment" },
  { label: "💰 Prices", value: "prices" },
  { label: "🕐 Timings", value: "timings" },
  { label: "📍 Location", value: "location" },
  { label: "💬 Talk on WhatsApp", value: "whatsapp" }
];

function whatsappLink(prefill) {
  return `https://wa.me/${KNOWLEDGE_BASE.clinic.whatsappNumber}?text=${encodeURIComponent(prefill)}`;
}

async function offerWhatsApp(context = "Hi SmileCare, I have a question about my treatment.") {
  await botSay(
    `Sure — you can chat with our team directly on WhatsApp.<br><a class="wa-btn" target="_blank" rel="noopener" href="${whatsappLink(context)}">Open WhatsApp</a>`,
    { html: true }
  );
  setQuickReplies(MAIN_MENU);
}

/* ---------- booking flow ---------- */
function startBooking() {
  chat.booking = "name";
  chat.lead = { source: "website-chatbot-demo", createdAt: new Date().toISOString() };
  setQuickReplies([]);
  return botSay("Great, let's book your visit. First, what's your full name?");
}

async function continueBooking(raw) {
  const text = raw.trim();

  if (chat.booking === "name") {
    if (text.length < 2) return botSay("Please type your full name so we can book under it.");
    chat.lead.name = text;
    chat.booking = "phone";
    return botSay(`Thanks, ${text.split(" ")[0]}! What's your 10-digit mobile number? We'll send the confirmation on WhatsApp.`);
  }

  if (chat.booking === "phone") {
    const digits = text.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return botSay("That doesn't look like a valid 10-digit mobile number. Please check and type it again.");
    }
    chat.lead.phone = digits;
    chat.booking = "service";
    await botSay("Which treatment do you need? Pick one below, or type it.");
    setQuickReplies(KNOWLEDGE_BASE.services.slice(0, 6).map((s) => ({ label: s.name, value: s.name })));
    return;
  }

  if (chat.booking === "service") {
    const svc = findService(text) ||
      KNOWLEDGE_BASE.services.find((s) => s.name.toLowerCase() === text.toLowerCase());
    chat.lead.service = svc ? svc.name : text;
    chat.booking = "day";
    await botSay(`Noted: ${chat.lead.service}${svc ? ` (from ${inr(svc.price)})` : ""}. Which day suits you?`);
    setQuickReplies(nextDays().map((d) => ({ label: d.label, value: d.value })));
    return;
  }

  if (chat.booking === "day") {
    chat.lead.day = text;
    chat.booking = "slot";
    await botSay("And what time works best?");
    setQuickReplies(KNOWLEDGE_BASE.slots.map((s) => ({ label: s, value: s })));
    return;
  }

  if (chat.booking === "slot") {
    chat.lead.slot = text;
    chat.booking = "confirm";
    await botSay(
      `Please confirm your appointment:\n\n👤 ${chat.lead.name}\n📱 +91 ${chat.lead.phone}\n🦷 ${chat.lead.service}\n📅 ${chat.lead.day} at ${chat.lead.slot}`
    );
    setQuickReplies([
      { label: "✅ Confirm booking", value: "confirm" },
      { label: "↩️ Start over", value: "restart booking" }
    ]);
    return;
  }

  if (chat.booking === "confirm") {
    if (/restart|start over|cancel/i.test(text)) {
      chat.booking = null;
      await botSay("No problem, cancelled. Anything else I can help with?");
      setQuickReplies(MAIN_MENU);
      return;
    }
    chat.booking = null;
    const result = await sendLeadToAutomation(chat.lead);
    await botSay(
      `🎉 Booked! ${chat.lead.name.split(" ")[0]}, your ${chat.lead.service} appointment is set for ${chat.lead.day} at ${chat.lead.slot}.\n\n` +
      (result.sentToWebhook
        ? "Your details were sent to our booking system — you'll get a WhatsApp confirmation and a reminder before your visit."
        : "Your details are saved. In the live version this triggers a WhatsApp confirmation + reminder automatically (n8n workflow).")
    );
    await botSay(
      `Want it on WhatsApp right away?<br><a class="wa-btn" target="_blank" rel="noopener" href="${whatsappLink(
        `Hi SmileCare, I'm ${chat.lead.name}. I just booked ${chat.lead.service} for ${chat.lead.day} at ${chat.lead.slot}.`
      )}">Confirm on WhatsApp</a>`,
      { html: true }
    );
    setQuickReplies(MAIN_MENU);
  }
}

function nextDays() {
  const out = [];
  const fmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" });
  for (let i = 1; out.length < 4 && i < 8; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    if (d.getDay() === 0) continue; // Sunday = by appointment only
    out.push({ label: fmt.format(d), value: fmt.format(d) });
  }
  return out;
}

/* ---------- lead capture -> automation ---------- */
async function sendLeadToAutomation(lead) {
  // Always keep a local copy so the demo works offline.
  const leads = JSON.parse(localStorage.getItem("smilecare_leads") || "[]");
  leads.push(lead);
  localStorage.setItem("smilecare_leads", JSON.stringify(leads));

  if (!AUTOMATION_WEBHOOK_URL) return { sentToWebhook: false };
  try {
    await fetch(AUTOMATION_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead)
    });
    return { sentToWebhook: true };
  } catch (err) {
    console.warn("Webhook failed, lead kept locally:", err);
    return { sentToWebhook: false };
  }
}

/* ---------- intent matching (simulates the AI reading the KB) ---------- */
function findService(text) {
  const t = text.toLowerCase();
  return KNOWLEDGE_BASE.services.find((s) => s.keywords.some((k) => t.includes(k)));
}

async function handleUserText(raw) {
  const text = raw.trim();
  if (!text) return;
  addMessage(text, "user");
  setQuickReplies([]);
  const t = text.toLowerCase();

  if (chat.booking) return continueBooking(text);

  if (/\b(book|appointment|slot|visit|milna|checkup|check-up)\b/.test(t)) return startBooking();
  if (t.includes("whatsapp") || t.includes("human") || t.includes("agent") || t.includes("talk to")) return offerWhatsApp();

  if (/(price|cost|charge|rate|kitna|fees?|₹|rs)/.test(t)) {
    const svc = findService(t);
    if (svc) {
      await botSay(`${svc.name} starts at ${inr(svc.price)} and takes about ${svc.time}. ${svc.blurb}\n\nWant me to book a slot for you?`);
    } else {
      await botSay("Here are our starting prices:\n\n" +
        KNOWLEDGE_BASE.services.map((s) => `• ${s.name} — ${inr(s.price)}`).join("\n") +
        "\n\nAsk about any treatment, or tap below to book.");
    }
    setQuickReplies(MAIN_MENU);
    return;
  }

  const svc = findService(t);
  if (svc && /(what|about|tell|info|detail|kya|kaise)/.test(t)) {
    await botSay(`${svc.icon} ${svc.name} — from ${inr(svc.price)}, about ${svc.time}.\n${svc.blurb}\n\nShall I book you in?`);
    setQuickReplies(MAIN_MENU);
    return;
  }

  const faq = KNOWLEDGE_BASE.faqs.find((f) => f.keywords.some((k) => t.includes(k)));
  if (faq) {
    await botSay(faq.answer());
    setQuickReplies(MAIN_MENU);
    return;
  }

  if (/\b(hi|hello|hey|namaste|sat sri akal)\b/.test(t)) {
    await botSay("Hello! 👋 I can help with treatments, prices, timings, or booking your appointment. What would you like?");
    setQuickReplies(MAIN_MENU);
    return;
  }

  if (/(thank|shukriya|dhanyavad|ok|okay|bye)/.test(t)) {
    await botSay("You're welcome! Take care of that smile 😁 Anything else, I'm right here.");
    setQuickReplies(MAIN_MENU);
    return;
  }

  // Fallback = where a real AI would answer from the KB, and where
  // we hand off to a human so the lead is never lost.
  await botSay("I want to make sure you get the right answer. I can help with prices, timings, location and booking — or connect you to our team on WhatsApp.");
  setQuickReplies(MAIN_MENU);
}

/* ---------- widget open/close ---------- */
const panel = $("#chatPanel");
const launcher = $("#chatLauncher");

async function openChat() {
  panel.hidden = false;
  launcher.style.display = "none";
  $("#chatBadge").style.display = "none";
  if (!chat.started) {
    chat.started = true;
    await botSay("Hi! 👋 Welcome to SmileCare Dental Clinic. I can answer questions about treatments and prices, or book your appointment right here.");
    await botSay("What would you like to do?");
    setQuickReplies(MAIN_MENU);
  }
  $("#chatInput").focus();
}

function closeChat() {
  panel.hidden = true;
  launcher.style.display = "flex";
}

launcher.addEventListener("click", openChat);
$("#chatClose").addEventListener("click", closeChat);
document.querySelectorAll("[data-open-chat]").forEach((b) => b.addEventListener("click", openChat));

$("#chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#chatInput");
  const value = input.value;
  input.value = "";
  handleUserText(value);
});

// Demo helper: inspect captured leads (what n8n would put in Sheets).
$("#viewLeads").addEventListener("click", (e) => {
  e.preventDefault();
  const leads = JSON.parse(localStorage.getItem("smilecare_leads") || "[]");
  alert(leads.length
    ? "Captured leads (localStorage):\n\n" + JSON.stringify(leads, null, 2)
    : "No leads captured yet. Complete a booking in the chat first.");
});

renderSite();
