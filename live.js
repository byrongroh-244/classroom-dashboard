// Live data layer: settings, weekly poll and votes, stored in Firebase (Firestore).
// Used by the dashboard (index.html), the admin page and the voting page.
// window.LIVE = { enabled, onSettings(cb), onPoll(cb), onVotes(pollId, cb), saveSettings(obj), savePoll(obj), vote(pollId, choice) }
const cfg = window.FIREBASE_CONFIG;
const listeners = (k) => (window.__liveL ||= {})[k] ||= [];

async function firebaseLive() {
  const V = "10.12.2";
  const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
  const fs = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
  const db = fs.getFirestore(initializeApp(cfg));
  const sub = (ref, cb) => fs.onSnapshot(ref, s => cb(s.exists() ? s.data() : null), e => console.warn("live:", e.message));
  return {
    enabled: true,
    onSettings: cb => sub(fs.doc(db, "dashboard", "settings"), cb),
    onPoll: cb => sub(fs.doc(db, "dashboard", "poll"), cb),
    onVotes(pollId, cb) {
      const q = fs.query(fs.collection(db, "votes"), fs.where("pollId", "==", pollId));
      return fs.onSnapshot(q, s => { const c = [0, 0, 0, 0]; s.forEach(d => { const x = d.data().choice; if (x >= 0 && x < 4) c[x]++; }); cb(c); },
        e => console.warn("live votes:", e.message));
    },
    saveSettings: obj => fs.setDoc(fs.doc(db, "dashboard", "settings"), { ...obj, updated: Date.now() }),
    savePoll: obj => fs.setDoc(fs.doc(db, "dashboard", "poll"), { ...obj, updated: Date.now() }),
    vote: (pollId, choice) => fs.addDoc(fs.collection(db, "votes"), { pollId, choice, t: fs.serverTimestamp() }),
  };
}

// Stand-in that keeps everything in this browser (used only for testing: FIREBASE_CONFIG = "local-test").
function localLive() {
  const bc = new BroadcastChannel("hawks-live"), get = k => { try { return JSON.parse(localStorage.getItem("live:" + k)); } catch (e) { return null; } };
  const put = (k, v) => { localStorage.setItem("live:" + k, JSON.stringify(v)); bc.postMessage(k); fire(k); };
  const subs = { settings: [], poll: [], votes: [] };
  const fire = k => { if (k === "settings") subs.settings.forEach(cb => cb(get("settings"))); if (k === "poll") subs.poll.forEach(cb => cb(get("poll"))); if (k === "votes") subs.votes.forEach(f => f()); };
  bc.onmessage = e => fire(e.data);
  return {
    enabled: true, local: true,
    onSettings: cb => { subs.settings.push(cb); cb(get("settings")); },
    onPoll: cb => { subs.poll.push(cb); cb(get("poll")); },
    onVotes(pollId, cb) { const f = () => { const c = [0, 0, 0, 0]; (get("votes") || []).filter(v => v.pollId === pollId).forEach(v => c[v.choice]++); cb(c); }; subs.votes.push(f); f(); },
    saveSettings: async o => put("settings", { ...o, updated: Date.now() }),
    savePoll: async o => put("poll", { ...o, updated: Date.now() }),
    vote: async (pollId, choice) => put("votes", [...(get("votes") || []), { pollId, choice, t: Date.now() }]),
  };
}

try {
  window.LIVE = !cfg ? { enabled: false } : cfg === "local-test" ? localLive() : await firebaseLive();
} catch (e) {
  console.warn("Firebase didn't load:", e); window.LIVE = { enabled: false, error: String(e) };
}
window.dispatchEvent(new Event("live-ready"));
