const chat = document.getElementById("chat");
const form = document.getElementById("form");
const input = document.getElementById("message");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const language = document.getElementById("language");
const autoVoiceBtn = document.getElementById("autoVoiceBtn");
const micBtn = document.getElementById("micBtn");
const stopBtn = document.getElementById("stopBtn");

const KEY = "eternal_friend_memory_v02";
const BRAIN_URL = "https://eternal-friend-brain.mainul-ahasan.workers.dev";

let autoVoice = true;
let recognition = null;
let lastReply = "";
let chatHistory = [];

function loadMemory() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{"facts":[]}');
  } catch {
    return { facts: [] };
  }
}

function saveMemory(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

function remember(fact) {
  const m = loadMemory();
  if (fact && !m.facts.includes(fact)) {
    m.facts.push(fact);
    saveMemory(m);
  }
}

function addMessage(who, text, cls) {
  const el = document.createElement("div");
  el.className = "msg " + cls;

  const label = document.createElement("div");
  label.className = "who";
  label.textContent = who;

  const body = document.createElement("div");
  body.textContent = text;

  el.append(label, body);
  chat.appendChild(el);
  chat.scrollTop = chat.scrollHeight;

  if (cls === "friend") {
    lastReply = text;
    if (autoVoice) speak(text);
  }

  return body;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const isBangla = /[ঀ-৿]/.test(text);
  utterance.lang = isBangla ? "bn-BD" : "en-US";

  const voices = speechSynthesis.getVoices();
  const preferred = voices.find(v =>
    isBangla ? /^bn/i.test(v.lang) : /^en/i.test(v.lang)
  );

  if (preferred) utterance.voice = preferred;
  speechSynthesis.speak(utterance);
}

async function askAI(text) {
  const memory = loadMemory();

  const messages = chatHistory.slice(-16).map(m => ({
    role: m.role,
    content: m.content
  }));

  if (memory.facts.length && messages.length) {
    const last = messages[messages.length - 1];

    if (last.role === "user") {
      last.content +=
        "\n\nব্যবহারকারীর সংরক্ষিত স্মৃতি ও তথ্য (প্রাসঙ্গিক হলে ব্যবহার করবে):\n" +
        memory.facts.slice(-20).join("\n");
    }
  }

  const response = await fetch(BRAIN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ messages })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "AI connection failed.");
  }

  if (!data.reply) {
    throw new Error("AI কোনো উত্তর দেয়নি।");
  }

  return data.reply;
}

async function processMessage(text) {
  const clean = text.trim();
  if (!clean) return;

  addMessage("তুমি", clean, "you");

  if (clean.startsWith("/remember ")) {
    const fact = clean.slice(10).trim();

    if (fact) {
      remember(fact);
      addMessage(
        "ETERNAL FRIEND",
        "এই তথ্যটি তোমার ফোনের ব্রাউজারে সংরক্ষণ করেছি।",
        "friend"
      );
    } else {
      addMessage("ETERNAL FRIEND", "কোন তথ্য মনে রাখতে হবে, সেটি লিখো।", "friend");
    }
    return;
  }

  if (clean === "/clear") {
    if (confirm("সব সংরক্ষিত স্মৃতি মুছে ফেলবে?")) {
      saveMemory({ facts: [] });
      addMessage("ETERNAL FRIEND", "সংরক্ষিত স্মৃতি মুছে ফেলা হয়েছে।", "friend");
    } else {
      addMessage("ETERNAL FRIEND", "স্মৃতি মুছে ফেলা হয়নি।", "friend");
    }
    return;
  }

  chatHistory.push({ role: "user", content: clean });

  const pending = addMessage("ETERNAL FRIEND", "একটু ভাবছি…", "friend");
  const pendingMessage = pending.parentElement;
  pendingMessage.classList.add("thinking");

  try {
    const answer = await askAI(clean);

    pending.textContent = answer;
    pendingMessage.classList.remove("thinking");

    chatHistory.push({ role: "assistant", content: answer });
    lastReply = answer;

    if (autoVoice) speak(answer);

    chat.scrollTop = chat.scrollHeight;
  } catch (error) {
    pending.textContent =
      "দুঃখিত, AI-এর সঙ্গে সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করো।\n\n" +
      error.message;

    pendingMessage.classList.remove("thinking");

    chatHistory.pop();
    console.error("ETERNAL FRIEND error:", error);
  }
}

form.addEventListener("submit", e => {
  e.preventDefault();

  const text = input.value;
  input.value = "";

  processMessage(text);
});

function startListening() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SR) {
    alert("এই ব্রাউজারে কথা শনাক্ত করার সুবিধা নেই। Android Chrome-এ চেষ্টা করো।");
    return;
  }

  if (recognition) {
    try { recognition.abort(); } catch (e) {}
  }

  recognition = new SR();
  recognition.lang = language.value;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  micBtn.disabled = true;
  micBtn.textContent = "শুনছি…";

  recognition.onresult = event => {
    const spoken = event.results[0][0].transcript;
    input.value = spoken;
    processMessage(spoken);
    input.value = "";
  };

  recognition.onerror = event => {
    if (event.error !== "no-speech" && event.error !== "aborted") {
      alert("মাইক্রোফোনে সমস্যা হয়েছে। Browser permission এবং internet connection পরীক্ষা করো।");
    }
  };

  recognition.onend = () => {
    micBtn.disabled = false;
    micBtn.textContent = "🎙️ কথা বলো";
    recognition = null;
  };

  try {
    recognition.start();
  } catch (e) {
    micBtn.disabled = false;
    micBtn.textContent = "🎙️ কথা বলো";
  }
}

micBtn.addEventListener("click", startListening);

stopBtn.addEventListener("click", () => {
  if (recognition) {
    try { recognition.stop(); } catch (e) {}
  }

  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
});

autoVoiceBtn.addEventListener("click", () => {
  autoVoice = !autoVoice;

  autoVoiceBtn.textContent = autoVoice
    ? "🔊 কণ্ঠ: চালু"
    : "🔇 কণ্ঠ: বন্ধ";

  autoVoiceBtn.setAttribute("aria-pressed", String(autoVoice));

  if (!autoVoice && "speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
});

document.getElementById("memoryBtn").addEventListener("click", () => {
  const facts = loadMemory().facts;

  modalBody.textContent = facts.length
    ? facts.map(x => "• " + x).join("\n")
    : "এখনো কোনো স্মৃতি সংরক্ষণ করা হয়নি।";

  modal.style.display = "flex";
});

document.getElementById("closeModal").addEventListener("click", () => {
  modal.style.display = "none";
});

document.getElementById("clearMemory").addEventListener("click", () => {
  if (confirm("এই ফোনের ব্রাউজারে সংরক্ষিত সব স্মৃতি মুছে ফেলবে?")) {
    saveMemory({ facts: [] });
    modalBody.textContent = "সব স্মৃতি মুছে ফেলা হয়েছে।";
  }
});

document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob(
    [JSON.stringify(loadMemory(), null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "eternal-friend-memory-backup.json";
  a.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

addMessage(
  "ETERNAL FRIEND",
  "হ্যালো! 😊 আমি ETERNAL FRIEND। আমার AI Brain এখন সংযুক্ত করার জন্য প্রস্তুত।\n\n🎙️ ‘কথা বলো’ চাপ দিয়ে কথা বলতে পারো।\n\nমনে রাখতে লিখো: /remember আমার নাম Mainul",
  "friend"
);
