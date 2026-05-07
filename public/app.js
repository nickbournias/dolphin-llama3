const messagesEl = document.querySelector("#messages");
const form = document.querySelector("#chatForm");
const input = document.querySelector("#messageInput");
const sendButton = document.querySelector("#sendButton");
const newChatButton = document.querySelector("#newChatButton");
const connectionChip = document.querySelector("#connectionChip");
const quickPromptButtons = document.querySelectorAll("[data-prompt]");

const systemPrompt = {
  role: "system",
  content: "You are Dolphin, a helpful local assistant. Be clear, practical, and concise."
};

let messages = [systemPrompt];
let isLoading = false;

function renderMessages() {
  const visibleMessages = messages.filter((message) => message.role !== "system");

  messagesEl.innerHTML = "";

  if (visibleMessages.length === 0) {
    messagesEl.innerHTML = `
      <div class="welcome">
        <p class="eyebrow">Start here</p>
        <h3>What should Dolphin help with?</h3>
        <p>Messages stay on your machine and route through Ollama at localhost.</p>
      </div>
    `;
    return;
  }

  for (const message of visibleMessages) {
    const bubble = document.createElement("article");
    bubble.className = `message ${message.role}`;

    const label = document.createElement("span");
    label.className = "message-label";
    label.textContent = message.role === "user" ? "You" : "Dolphin";

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = message.content;

    bubble.append(label, content);
    messagesEl.append(bubble);
  }

  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function setLoading(nextLoading) {
  isLoading = nextLoading;
  sendButton.disabled = nextLoading;
  input.disabled = nextLoading;
  connectionChip.textContent = nextLoading ? "Thinking" : "Ready";
  document.body.classList.toggle("is-loading", nextLoading);
}

function autosizeInput() {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
}

async function sendMessage(content) {
  const cleanContent = content.trim();

  if (!cleanContent || isLoading) return;

  messages = [...messages, { role: "user", content: cleanContent }];
  input.value = "";
  autosizeInput();
  renderMessages();
  setLoading(true);

  messages = [...messages, { role: "assistant", content: "Thinking..." }];
  renderMessages();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: messages.filter((message) => message.content !== "Thinking...")
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || data.error || "Chat request failed.");
    }

    messages = [
      ...messages.slice(0, -1),
      data.message || { role: "assistant", content: "I did not receive a response from the model." }
    ];
  } catch (error) {
    messages = [
      ...messages.slice(0, -1),
      {
        role: "assistant",
        content: `I could not connect to the local model. Make sure Ollama is running with: ollama run dolphin-llama3\n\n${error.message}`
      }
    ];
    connectionChip.textContent = "Check Ollama";
  } finally {
    setLoading(false);
    renderMessages();
    input.focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener("input", autosizeInput);

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

newChatButton.addEventListener("click", () => {
  messages = [systemPrompt];
  connectionChip.textContent = "Ready";
  renderMessages();
  input.focus();
});

quickPromptButtons.forEach((button) => {
  button.addEventListener("click", () => {
    input.value = button.dataset.prompt;
    autosizeInput();
    input.focus();
  });
});

renderMessages();
autosizeInput();
