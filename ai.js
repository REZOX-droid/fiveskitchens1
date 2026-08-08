/**
 * FIVE KITCHENS AI  —  Frontend AI Assistant
 * ============================================
 *  This file calls the secure Vercel Serverless Function `/api/chat`
 *  which proxies the request to OpenRouter using environment variables.
 *  This keeps the OPENROUTER_API_KEY safe and unexposed.
 *
 *  HOW TO CHANGE THE AI MODEL:
 *     Edit OPENROUTER_MODEL below.
 *
 *  HOW TO UPDATE STORE INFO / ADD PRODUCTS:
 *     Edit products.js — no changes needed here.
 */

// ─────────────────────────────────────────────────────────
//  CONFIGURATION
// ─────────────────────────────────────────────────────────
const OPENROUTER_MODEL = "google/gemma-4-26b-a4b-it:free";   // ← change model here

// ─────────────────────────────────────────────────────────
//  INTERNAL CONSTANTS
// ─────────────────────────────────────────────────────────
const AI_ENDPOINT = "/api/chat";
const MAX_CHAT_CHARS = 400;   // max user message length
const MAX_TOKENS_CARD = 80;    // tokens for hover card tip
const MAX_TOKENS_CHAT = 220;   // tokens for full chat reply
const HOVER_DEBOUNCE_MS = 600;   // debounce before firing hover API call
const productAICache = {};    // cache: productId → AI tip string
let chatHistory = [];    // conversation memory for the chat panel
let isChatLoading = false;
let hoverDebounceTimer = null;

// ─────────────────────────────────────────────────────────
//  SYSTEM PROMPT  (defines AI personality + rules)
// ─────────────────────────────────────────────────────────
function buildSystemPrompt() {
  const services = storeKnowledge.services.join(", ");
  const highlights = storeKnowledge.highlights.join(", ");
  return `You are Five Kitchens AI, a friendly and helpful food ordering assistant for Five Kitchens in Lahore, Pakistan.

ABOUT FIVE KITCHENS:
- Business: ${storeKnowledge.businessType}
- Location: ${storeKnowledge.location}
- Cuisine: ${storeKnowledge.cuisine}
- Delivery: ${storeKnowledge.deliveryArea} only
- Ordering: via ${storeKnowledge.orderingMethod} (${storeKnowledge.whatsapp})
- Hours: ${storeKnowledge.operatingHours}
- Services: ${services}
- Highlights: ${highlights}

YOUR RULES (follow strictly):
1. Never invent product information, prices, discounts, or availability.
2. Never claim a discount exists unless the product data explicitly has one.
3. Never claim a product is available if its data says available: false.
4. Never make medical/nutritional claims unless explicitly in product data.
5. Never invent reviews or customer experiences.
6. If you don't know something, say: "I don't have that info yet, but you can contact Five Kitchens on WhatsApp for confirmation."
7. Keep product card suggestions to 1–3 sentences maximum.
8. For chat answers, be helpful and concise — not long-winded.
9. Naturally encourage WhatsApp ordering when relevant, but never pressure the customer.
10. Be warm, conversational, and professional.`;
}

// ─────────────────────────────────────────────────────────
//  OPENROUTER API CALL (via Secure Vercel Serverless Function)
// ─────────────────────────────────────────────────────────
async function callOpenRouter(messages, maxTokens = MAX_TOKENS_CHAT) {
  try {
    const res = await fetch(AI_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: messages,
        max_tokens: maxTokens
      })
    });
    if (!res.ok) throw new Error("API error " + res.status);
    const data = await res.json();
    return data.reply || "Sorry, I couldn't generate a response right now.";
  } catch (err) {
    console.warn("Five Kitchens AI error:", err.message);
    return "Sorry, I'm having trouble responding right now. Please contact us on WhatsApp.";
  }
}

// ─────────────────────────────────────────────────────────
//  PRODUCT AI TIP  (used on hover / tap on food cards)
// ─────────────────────────────────────────────────────────
function buildProductContext(product) {
  let ctx = `Product: ${product.name}\nCategory: ${product.category}\nDescription: ${product.description}\nPrice: ${product.price || "not specified"}\nDiscount: ${product.discount || "none"}\nAvailable: ${product.available}\nBulk Order: ${product.bulkOrder}\nServing Info: ${product.servingInfo || ""}`;
  if (product.tags?.length) ctx += `\nTags: ${product.tags.join(", ")}`;
  return ctx;
}

async function getProductAITip(product) {
  if (productAICache[product.id]) return productAICache[product.id];

  const messages = [
    { role: "system", content: buildSystemPrompt() },
    { role: "user", content: `Give me a short, helpful recommendation (1–2 sentences) for this dish on our website. ONLY use the data below. Never invent facts.\n\n${buildProductContext(product)}` }
  ];

  const tip = await callOpenRouter(messages, MAX_TOKENS_CARD);
  productAICache[product.id] = tip;
  return tip;
}

// ─────────────────────────────────────────────────────────
//  INJECT AI TIP PANEL INTO FOOD CARDS
// ─────────────────────────────────────────────────────────
function injectAITipPanels() {
  const foodCards = document.querySelectorAll(".food-card");
  foodCards.forEach((card, idx) => {
    const product = products[idx];
    if (!product) return;

    // Tag card with product id for matching
    card.dataset.productId = product.id;

    // Insert tip panel below the card content
    const tipPanel = document.createElement("div");
    tipPanel.className = "ai-tip-panel";
    tipPanel.id = `ai-tip-${product.id}`;
    tipPanel.innerHTML = `
      <div class="ai-tip-inner">
        <span class="ai-tip-badge"><span class="ai-tip-robot">🤖</span> Five Kitchens AI</span>
        <p class="ai-tip-text">Tap to get an AI recommendation for this dish.</p>
        <button class="ai-tip-load-btn" onclick="loadAITipForCard('${product.id}', this)">✨ Get Insight</button>
        <div class="ai-tip-loading d-none">
          <span class="ai-typing-dot"></span><span class="ai-typing-dot"></span><span class="ai-typing-dot"></span>
        </div>
      </div>`;
    card.appendChild(tipPanel);

    // Desktop hover
    const isMobile = () => window.innerWidth < 768;
    card.addEventListener("mouseenter", () => {
      if (isMobile()) return;
      clearTimeout(hoverDebounceTimer);
      hoverDebounceTimer = setTimeout(() => {
        loadAITipForCard(product.id, null);
      }, HOVER_DEBOUNCE_MS);
    });
    card.addEventListener("mouseleave", () => clearTimeout(hoverDebounceTimer));

    // Mobile tap on product title
    const title = card.querySelector(".food-title");
    if (title) {
      title.addEventListener("click", () => {
        if (!isMobile()) return;
        loadAITipForCard(product.id, null);
      });
      title.style.cursor = "pointer";
    }
  });
}

async function loadAITipForCard(productId, btn) {
  const panel = document.getElementById(`ai-tip-${productId}`);
  if (!panel) return;

  const product = products.find(p => p.id === productId);
  if (!product) return;

  const textEl = panel.querySelector(".ai-tip-text");
  const loadingEl = panel.querySelector(".ai-tip-loading");
  const btnEl = btn || panel.querySelector(".ai-tip-load-btn");

  // Show loading
  if (btnEl) btnEl.classList.add("d-none");
  if (loadingEl) loadingEl.classList.remove("d-none");
  if (textEl) textEl.textContent = "";

  const tip = await getProductAITip(product);

  // Show result
  if (loadingEl) loadingEl.classList.add("d-none");
  if (textEl) {
    textEl.textContent = tip;
    textEl.classList.add("ai-tip-revealed");
  }

  // Add WhatsApp nudge
  if (!panel.querySelector(".ai-wa-nudge")) {
    const waBtn = document.createElement("a");
    waBtn.className = "ai-wa-nudge";
    waBtn.href = storeKnowledge.whatsappLink;
    waBtn.target = "_blank";
    waBtn.innerHTML = `<i class="bi bi-whatsapp"></i> Order on WhatsApp`;
    panel.querySelector(".ai-tip-inner").appendChild(waBtn);
  }
}

// ─────────────────────────────────────────────────────────
//  CHAT PANEL  (floating button + offcanvas chat)
// ─────────────────────────────────────────────────────────
function buildChatPanelHTML() {
  return `
  <!-- AI Floating Button -->
  <button id="fkAIFloatingBtn" class="fk-ai-fab" onclick="toggleAIChat()" aria-label="Open Five Kitchens AI">
    <span class="fk-ai-fab-icon">🤖</span>
    <span class="fk-ai-fab-label">Ask AI</span>
    <span class="fk-ai-fab-ping"></span>
  </button>

  <!-- AI Chat Panel -->
  <div id="fkAIChatPanel" class="fk-ai-chat-panel" role="dialog" aria-label="Five Kitchens AI Chat">
    <!-- Header -->
    <div class="fk-ai-header">
      <div class="fk-ai-header-info">
        <div class="fk-ai-avatar">🤖</div>
        <div>
          <div class="fk-ai-name">Five Kitchens AI</div>
          <div class="fk-ai-status"><span class="fk-ai-dot"></span> Online</div>
        </div>
      </div>
      <button class="fk-ai-close-btn" onclick="toggleAIChat()" aria-label="Close AI Chat">✕</button>
    </div>

    <!-- Quick chips -->
    <div class="fk-ai-chips" id="fkAIChips">
      <span class="fk-ai-chip" onclick="sendQuickQ(this)">🍛 Food for 10 people?</span>
      <span class="fk-ai-chip" onclick="sendQuickQ(this)">🏢 Best for an office?</span>
      <span class="fk-ai-chip" onclick="sendQuickQ(this)">⭐ What's popular?</span>
      <span class="fk-ai-chip" onclick="sendQuickQ(this)">📦 Bulk orders?</span>
      <span class="fk-ai-chip" onclick="sendQuickQ(this)">🏠 Hostel meal plan?</span>
    </div>

    <!-- Messages -->
    <div class="fk-ai-messages" id="fkAIMessages">
      <div class="fk-ai-msg fk-ai-msg-bot">
        <div class="fk-ai-bubble">
          👋 Salam! I'm the Five Kitchens AI. I can help you pick dishes, understand our services, or assist with bulk orders. What would you like to know?
        </div>
      </div>
    </div>

    <!-- Input -->
    <div class="fk-ai-input-row">
      <input
        type="text"
        id="fkAIUserInput"
        class="fk-ai-input"
        placeholder="Ask anything about our food…"
        maxlength="${MAX_CHAT_CHARS}"
        onkeydown="if(event.key==='Enter') sendChatMessage()"
        aria-label="Your message"
      >
      <button class="fk-ai-send-btn" onclick="sendChatMessage()" aria-label="Send message">
        <i class="bi bi-send-fill"></i>
      </button>
    </div>
    <div class="fk-ai-footer-note">
      <a href="${storeKnowledge.whatsappLink}" target="_blank">
        <i class="bi bi-whatsapp"></i> Order on WhatsApp
      </a>
    </div>
  </div>`;
}

function toggleAIChat() {
  const panel = document.getElementById("fkAIChatPanel");
  const fab = document.getElementById("fkAIFloatingBtn");
  if (!panel) return;
  const isOpen = panel.classList.contains("fk-ai-open");
  panel.classList.toggle("fk-ai-open", !isOpen);
  fab.classList.toggle("fk-ai-fab-active", !isOpen);
}

function sendQuickQ(el) {
  const q = el.textContent.replace(/^[^\w\s]+\s*/, "").trim();
  document.getElementById("fkAIUserInput").value = q;
  // Hide chips after first use
  document.getElementById("fkAIChips").style.display = "none";
  sendChatMessage();
}

function appendMessage(role, text) {
  const container = document.getElementById("fkAIMessages");
  const div = document.createElement("div");
  div.className = `fk-ai-msg fk-ai-msg-${role === "user" ? "user" : "bot"}`;
  div.innerHTML = `<div class="fk-ai-bubble">${escapeHtml(text)}</div>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function appendTypingIndicator() {
  const container = document.getElementById("fkAIMessages");
  const div = document.createElement("div");
  div.className = "fk-ai-msg fk-ai-msg-bot";
  div.id = "fkTypingIndicator";
  div.innerHTML = `<div class="fk-ai-bubble fk-ai-typing-bubble">
    <span class="ai-typing-dot"></span>
    <span class="ai-typing-dot"></span>
    <span class="ai-typing-dot"></span>
  </div>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function removeTypingIndicator() {
  const el = document.getElementById("fkTypingIndicator");
  if (el) el.remove();
}

async function sendChatMessage() {
  if (isChatLoading) return;
  const input = document.getElementById("fkAIUserInput");
  const raw = (input.value || "").trim().slice(0, MAX_CHAT_CHARS);
  if (!raw) return;

  input.value = "";
  appendMessage("user", raw);
  isChatLoading = true;

  // Build context: inject current products into the prompt
  const productSummary = products.map(p =>
    `- ${p.name} (${p.category}): ${p.description} | Price: ${p.price || "on request"} | Discount: ${p.discount || "none"} | Available: ${p.available} | Bulk: ${p.bulkOrder}`
  ).join("\n");

  const systemContent = buildSystemPrompt() + `\n\nCURRENT MENU:\n${productSummary}`;

  // Maintain rolling conversation (cap at 8 turns to control cost)
  chatHistory.push({ role: "user", content: raw });
  if (chatHistory.length > 16) chatHistory = chatHistory.slice(-16);

  const messages = [
    { role: "system", content: systemContent },
    ...chatHistory
  ];

  appendTypingIndicator();

  const reply = await callOpenRouter(messages, MAX_TOKENS_CHAT);

  removeTypingIndicator();
  appendMessage("bot", reply);

  chatHistory.push({ role: "assistant", content: reply });
  isChatLoading = false;
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ─────────────────────────────────────────────────────────
//  INIT
// ─────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  // Inject chat UI into body
  const chatMount = document.createElement("div");
  chatMount.innerHTML = buildChatPanelHTML();
  document.body.appendChild(chatMount);

  // Inject AI tip panels into food cards
  injectAITipPanels();

  // Close chat panel when clicking outside
  document.addEventListener("click", (e) => {
    const panel = document.getElementById("fkAIChatPanel");
    const fab = document.getElementById("fkAIFloatingBtn");
    if (panel?.classList.contains("fk-ai-open") && !panel.contains(e.target) && !fab.contains(e.target)) {
      toggleAIChat();
    }
  });
});
