const socket = new WebSocket("ws://localhost:8000/ws/chat");

const chatBox = document.getElementById("chat-box");
const input = document.getElementById("messageInput");
const dotsContainer = document.querySelector(".scroll-dots");

const dots = [
  document.querySelector(".d1"),
  document.querySelector(".d2"),
  document.querySelector(".d3"),
  document.querySelector(".d4"),
  document.querySelector(".d5")
];

// =========================
// RECEIVE
// =========================
socket.onmessage = (event) => {
  addMessage(event.data, "bot");
};

// =========================
// SEND
// =========================
function sendMessage() {
  const message = input.value.trim();
  if (!message) return;

  addMessage(message, "user");
  socket.send(message);

  input.value = "";
}

// =========================
// ENTER KEY
// =========================
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    sendMessage();
  }
});

// =========================
// ADD MESSAGE (LAYOUT SAFE)
// =========================
function addMessage(text, type) {
  const msg = document.createElement("div");
  msg.classList.add("message", type);
  msg.innerText = text;

  chatBox.appendChild(msg);

  requestAnimationFrame(() => {
    chatBox.scrollTop = chatBox.scrollHeight;
    updateUI();
  });
}

// =========================
// SCROLL HANDLER
// =========================
chatBox.addEventListener("scroll", updateDotsPosition);

// =========================
// CORE: CHECK REAL OVERFLOW (NO ASSUMPTIONS)
// =========================
function hasOverflow() {
  return chatBox.scrollHeight > chatBox.clientHeight + 1;
}

// =========================
// SHOW/HIDE DOTS (PURE DYNAMIC)
// =========================
function updateDotsVisibility() {
  if (hasOverflow()) {
    dotsContainer.classList.add("show");
  } else {
    dotsContainer.classList.remove("show");
  }
}

// =========================
// DOT POSITION STATE
// =========================
function updateDotsPosition() {
  if (!hasOverflow()) return;

  const maxScroll = chatBox.scrollHeight - chatBox.clientHeight;
  const p = chatBox.scrollTop / maxScroll;

  const activeIndex = Math.round(p * (dots.length - 1));

  dots.forEach((dot, i) => {
    const distance = Math.abs(i - activeIndex);

    // 🔥 balanced scaling curve
    let scale;

    if (distance === 0) {
      scale = 1.2;   // active (NOT too big anymore)
    } else if (distance === 1) {
      scale = 0.9;   // near
    } else if (distance === 2) {
      scale = 0.7;   // far
    } else {
      scale = 0.6;   // very far
    }

    dot.style.transform = `scale(${scale})`;
    dot.style.opacity = distance === 0 ? "1" : "0.4";
  });
}

// =========================
// MASTER UPDATE (SAFE)
// =========================
function updateUI() {
  requestAnimationFrame(() => {
    updateDotsVisibility();
    updateDotsPosition();
  });
}

// =========================
// INIT FIX
// =========================
window.addEventListener("load", () => {
  setTimeout(updateUI, 100);
});

window.addEventListener("resize", () => {
  setTimeout(updateUI, 100);
});