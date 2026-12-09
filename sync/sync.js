// Koppeling tussen de telefoons van seeker en hider via Firebase Realtime Database.
// Wordt gebundeld tot een los script dat window.HSSync beschikbaar maakt.
import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, get, push, update, onValue, serverTimestamp } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyB-wCINYQVhTUvq5Q323jxx4qw4_bWYBPQ",
  authDomain: "hideandseek-dfb7b.firebaseapp.com",
  databaseURL: "https://hideandseek-dfb7b-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "hideandseek-dfb7b",
  storageBucket: "hideandseek-dfb7b.firebasestorage.app",
  messagingSenderId: "89042248215",
  appId: "1:89042248215:web:84497bb51666aba9583252",
};

let db = null;
function getDb() {
  if (!db) db = getDatabase(initializeApp(firebaseConfig));
  return db;
}
const g = (code, path = "") => ref(getDb(), `games/${code}${path ? "/" + path : ""}`);

// Leesbare code zonder verwarrende tekens (0/O, 1/I/L). 10 tekens, getoond als XXXXX-XXXXX.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function newCode() {
  const a = new Uint32Array(10);
  crypto.getRandomValues(a);
  return Array.from(a, (n) => ALPHABET[n % ALPHABET.length]).join("");
}
export const normalizeCode = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
export const prettyCode = (c) => (c && c.length === 10 ? c.slice(0, 5) + "-" + c.slice(5) : c);

export async function createGame(code, meta) {
  await set(g(code, "meta"), { ...meta, created: serverTimestamp() });
}
export async function getMeta(code) {
  const snap = await Promise.race([
    get(g(code, "meta")),
    new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 12000)),
  ]);
  return snap.exists() ? snap.val() : null;
}
export function pushLocation(code, pos) {
  return set(g(code, "loc"), { ...pos, t: serverTimestamp() });
}
export function onLocation(code, cb) {
  return onValue(g(code, "loc"), (s) => cb(s.val()));
}
export async function askQuestion(code, q) {
  const r = push(g(code, "questions"));
  await set(r, { ...q, askedAt: serverTimestamp(), answer: null });
  return r.key;
}
export function answerQuestion(code, key, answer) {
  return update(g(code, `questions/${key}`), { answer, answeredAt: serverTimestamp() });
}
export function onQuestions(code, cb) {
  return onValue(g(code, "questions"), (s) => {
    const v = s.val() || {};
    cb(Object.entries(v).map(([key, q]) => ({ key, ...q })).sort((a, b) => (a.askedAt || 0) - (b.askedAt || 0)));
  });
}
export function onConnection(cb) {
  return onValue(ref(getDb(), ".info/connected"), (s) => cb(!!s.val()));
}

// Gedeelde spelklok: één object per spel, tijden in servertijd (ms).
export function setClock(code, clock) {
  return set(g(code, "clock"), clock);
}
export function onClock(code, cb) {
  return onValue(g(code, "clock"), (s) => cb(s.val()));
}
// Verschil tussen de klok van deze telefoon en de server, zodat beide telefoons dezelfde tijd tonen.
export function onServerOffset(cb) {
  return onValue(ref(getDb(), ".info/serverTimeOffset"), (s) => cb(s.val() || 0));
}

// Door de hider gespeelde kaarten (curses en powerups), zodat de seeker ze meteen ziet.
export async function playCard(code, card) {
  const r = push(g(code, "plays"));
  await set(r, { ...card, playedAt: serverTimestamp(), seen: false, done: false });
  return r.key;
}
export function updatePlay(code, key, patch) {
  return update(g(code, `plays/${key}`), patch);
}
export function onPlays(code, cb) {
  return onValue(g(code, "plays"), (s) => {
    const v = s.val() || {};
    cb(Object.entries(v).map(([key, p]) => ({ key, ...p })).sort((a, b) => (a.playedAt || 0) - (b.playedAt || 0)));
  });
}

// Foto's (verkleind, als data-URL) apart opgeslagen, zodat lijsten licht blijven.
export async function savePhoto(code, dataUrl) {
  const r = push(g(code, "photos"));
  await set(r, { d: dataUrl, t: serverTimestamp() });
  return r.key;
}
export async function getPhoto(code, id) {
  const snap = await Promise.race([
    get(g(code, `photos/${id}`)),
    new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 20000)),
  ]);
  return snap.exists() ? snap.val().d : null;
}
export function updateQuestion(code, key, patch) {
  return update(g(code, `questions/${key}`), patch);
}
