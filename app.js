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
let autoVoice = true;
let recognition = null;
let lastReply = "";

function loadMemory(){
  try { return JSON.parse(localStorage.getItem(KEY) || '{"facts":[]}'); }
  catch { return {facts:[]}; }
}
function saveMemory(data){ localStorage.setItem(KEY, JSON.stringify(data)); }
function remember(fact){
  const m = loadMemory();
  if(fact && !m.facts.includes(fact)){ m.facts.push(fact); saveMemory(m); }
}
function addMessage(who, text, cls){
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
  if(cls === "friend"){
    lastReply = text;
    if(autoVoice) speak(text);
  }
}
function speak(text){
  if(!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const isBangla = /[ঀ-৿]/.test(text);
  utterance.lang = isBangla ? "bn-BD" : "en-US";
  const voices = speechSynthesis.getVoices();
  const preferred = voices.find(v => isBangla ? /^bn/i.test(v.lang) : /^en/i.test(v.lang));
  if(preferred) utterance.voice = preferred;
  speechSynthesis.speak(utterance);
}
function replyTo(text){
  const t = text.toLowerCase();
  const m = loadMemory();
  if(t.includes("তোমার নাম") || t.includes("who are you") || t.includes("your name"))
    return "আমি ETERNAL FRIEND-এর প্রাথমিক মোবাইল প্রোটোটাইপ। এখনো Demo Mode-এ আছি।";
  if(t.includes("মনে আছে") || t.includes("remember")){
    return m.facts.length ? "তোমার সংরক্ষিত স্মৃতি:\n• " + m.facts.slice(-12).join("\n• ") : "এখনো কোনো স্মৃতি নেই। রাখতে লিখো: /remember ...";
  }
  if(t.includes("হ্যালো") || t.includes("হাই") || t.includes("hello") || t.startsWith("hi"))
    return "হ্যালো! 😊 তোমার সঙ্গে কথা বলতে ভালো লাগছে। আজ কী নিয়ে কথা বলব?";
  if(t.includes("ধন্যবাদ") || t.includes("thank"))
    return "স্বাগতম! 😊";
  if(t.includes("কেমন আছ") || t.includes("how are you"))
    return "আমি ভালো আছি, কথা বলার জন্য প্রস্তুত। তুমি কেমন আছ?";
  return "আমি এখন Demo Mode-এ আছি, তাই সব প্রশ্নের বুদ্ধিমান উত্তর দিতে পারি না। পূর্ণ AI মস্তিষ্ক যুক্ত করার কাজ এখনো বাকি।";
}
function processMessage(text){
  const clean = text.trim();
  if(!clean) return;
  addMessage("তুমি", clean, "you");
  let answer;
  if(clean.startsWith("/remember ")){
    const fact = clean.slice(10).trim();
    if(fact){ remember(fact); answer = "এই তথ্যটি এই ফোনের ব্রাউজারে সংরক্ষণ করেছি।"; }
    else answer = "কোন তথ্য মনে রাখতে হবে, সেটি লিখো।";
  } else if(clean === "/clear"){
    if(confirm("সব সংরক্ষিত স্মৃতি মুছে ফেলবে?")){
      saveMemory({facts:[]}); answer = "সংরক্ষিত স্মৃতি মুছে ফেলা হয়েছে।";
    } else answer = "স্মৃতি মুছে ফেলা হয়নি।";
  } else answer = replyTo(clean);
  addMessage("ETERNAL FRIEND", answer, "friend");
}
form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value;
  input.value = "";
  processMessage(text);
});

function startListening(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SR){
    alert("এই ব্রাউজারে কথা শনাক্ত করার সুবিধা নেই। Android Chrome-এ চেষ্টা করো।");
    return;
  }
  if(recognition){ try{recognition.abort();}catch(e){} }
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
    if(event.error !== "no-speech" && event.error !== "aborted")
      alert("মাইক্রোফোনে সমস্যা হয়েছে। Browser permission এবং internet connection পরীক্ষা করো।");
  };
  recognition.onend = () => {
    micBtn.disabled = false;
    micBtn.textContent = "🎙️ কথা বলো";
    recognition = null;
  };
  try { recognition.start(); }
  catch(e){ micBtn.disabled=false; micBtn.textContent="🎙️ কথা বলো"; }
}
micBtn.addEventListener("click", startListening);
stopBtn.addEventListener("click", ()=>{
  if(recognition){ try{recognition.stop();}catch(e){} }
  if("speechSynthesis" in window) speechSynthesis.cancel();
});
autoVoiceBtn.addEventListener("click", ()=>{
  autoVoice = !autoVoice;
  autoVoiceBtn.textContent = autoVoice ? "🔊 কণ্ঠ: চালু" : "🔇 কণ্ঠ: বন্ধ";
  autoVoiceBtn.setAttribute("aria-pressed", String(autoVoice));
  if(!autoVoice && "speechSynthesis" in window) speechSynthesis.cancel();
});
document.getElementById("memoryBtn").addEventListener("click", ()=>{
  const facts = loadMemory().facts;
  modalBody.textContent = facts.length ? facts.map(x=>"• "+x).join("\n") : "এখনো কোনো স্মৃতি সংরক্ষণ করা হয়নি।";
  modal.style.display = "flex";
});
document.getElementById("closeModal").addEventListener("click", ()=>modal.style.display="none");
document.getElementById("clearMemory").addEventListener("click", ()=>{
  if(confirm("এই ফোনের ব্রাউজারে সংরক্ষিত সব স্মৃতি মুছে ফেলবে?")){
    saveMemory({facts:[]}); modalBody.textContent = "সব স্মৃতি মুছে ফেলা হয়েছে।";
  }
});
document.getElementById("exportBtn").addEventListener("click", ()=>{
  const blob = new Blob([JSON.stringify(loadMemory(), null, 2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="eternal-friend-memory-backup.json"; a.click();
  setTimeout(()=>URL.revokeObjectURL(url), 1000);
});
addMessage("ETERNAL FRIEND", "হ্যালো! 😊 আমি ETERNAL FRIEND-এর Voice Prototype 0.2।\n\n🎙️ ‘কথা বলো’ চাপ দিয়ে কথা বলো। উত্তর কণ্ঠে শোনাবে।\n\nমনে রাখতে লিখো: /remember আমার নাম Mainul\n\nমনে রেখো, এখনো Demo Mode।", "friend");