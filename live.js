// Live data layer: settings, weekly poll and votes, stored in Firebase Realtime Database.
// Used by the dashboard (index.html), the admin page and the voting page.
// window.LIVE = { enabled, onSettings(cb), onPoll(cb), onVotes(pollId, cb), saveSettings(obj), savePoll(obj), vote(pollId, choice) }
const cfg = window.FIREBASE_CONFIG;
const listeners = (k) => (window.__liveL ||= {})[k] ||= [];

async function firebaseLive() {   // Firebase Realtime Database (free Spark plan)
  const V = "10.12.2";
  const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
  const rd = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-database.js`);
  const db = rd.getDatabase(initializeApp(cfg));
  const sub = (path, cb) => rd.onValue(rd.ref(db, path), s => cb(s.val()), e => console.warn("live:", e.message));
  return {
    enabled: true,
    onSettings: cb => sub("dashboard/settings", cb),
    onPoll: cb => sub("dashboard/poll", cb),
    onVotes: (pollId, cb) => sub("votes/" + pollId, v => { const c = [0, 0, 0, 0]; Object.values(v || {}).forEach(x => { if (x && x.c >= 0 && x.c < 4) c[x.c]++; }); cb(c); }),
    saveSettings: obj => rd.set(rd.ref(db, "dashboard/settings"), { ...obj, updated: Date.now() }),
    savePoll: obj => rd.set(rd.ref(db, "dashboard/poll"), { ...obj, updated: Date.now() }),
    vote: (pollId, choice) => rd.push(rd.ref(db, "votes/" + pollId), { c: choice, t: rd.serverTimestamp() }),
  };
}

// Stand-in that keeps everything in this browser (used only for testing: FIREBASE_CONFIG = "local-test").
function localLive() {
  const bc = new BroadcastChannel("hawks-live"), get = k => { try { return JSON.parse(localStorage.getItem("live:" + k)); } catch (e) { return null; } };
  const put = (k, v) => { localStorage.setItem("live:" + k, JSON.stringify(v)); bc.postMessage(k); fire(k); };
  const subs = { settings: [], poll: [], votes: [] };
  const fire = k => { if (k === "settings") subs.settings.forEach(cb => cb(get("settings"))); if (k === "poll") subs.poll.forEach(cb => cb(get("poll"))); if (k === "votes") subs.votes.forEach(f => f()); };
  bc.onmessage = e => fire(e.data);
  window.addEventListener("storage", e => { if (e.key && e.key.startsWith("live:")) fire(e.key.slice(5)); });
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
