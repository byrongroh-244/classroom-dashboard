// Starting values for the admin page settings (used until you save your own).
window.SCREEN_KEYS = ["now", "classes", "conditions", "poll", "countdown", "problem", "events", "shoutouts", "announce"];
window.SCREEN_NAMES = {
  now: "Right Now (day, clock, bell countdown)",
  classes: "Classes in Room (homework & tests)",
  conditions: "Weather & Ski Report",
  poll: "Poll of the Week",
  countdown: "Countdowns & Daylight",
  problem: "Problem of the Week",
  events: "Hawks Events",
  shoutouts: "Shout-outs",
  announce: "Announcement",
};
window.DEFAULT_SETTINGS = {
  screensSchool: { now: true,  classes: true, conditions: true, poll: true, countdown: true, problem: true, events: true, shoutouts: true, announce: false },
  screensAfter:  { now: false, classes: true, conditions: true, poll: true, countdown: true, problem: true, events: true, shoutouts: true, announce: false },
  schoolStart: "07:30", schoolEnd: "15:45",          // "school hours" on Red/Black days
  screenOn: "07:00", screenOff: "17:30", weekendsOff: true,   // outside these, the screen goes dark
  secondsPerSlide: 15, classCardSeconds: 5,
  slideSeconds: { now: 15, conditions: 15, poll: 15, countdown: 12, problem: 15, events: 12, shoutouts: 12, announce: 12 },
  transitions: "varied",                              // "varied" or "simple"
  snowGlow: true, clockSeconds: true,
  announceTitle: "", announceText: "",
  autoBreaks: true,                                   // count down to breaks found in the Google Sheet
  countdowns: [],                                     // [{ name, date: "YYYY-MM-DD" }]
  showDaylight: true, showSemester: true,
  problemTitle: "", problemText: "", problemAnswer: "", problemReveal: false,
  events: [],                                         // [{ date: "YYYY-MM-DD", text }]
  shoutouts: [],                                      // ["Student of the Week: Maya!", ...]
  mountainsOn: {},                                    // { "Bridger Bowl": false } hides a mountain (all on by default)
  skiStats: { base: true, past48: true, next48: true, graph: true },
  skiBase: {},                                        // { "Bridger Bowl": { inches: 42, asOf: "2026-12-17" } } typed from resort reports
};
// Fill in anything missing (older saved settings, Firebase dropping empty lists).
window.mergeSettings = function (x) {
  const D = window.DEFAULT_SETTINGS; x = x || {};
  const list = v => Array.isArray(v) ? v.filter(Boolean) : v && typeof v === "object" ? Object.values(v).filter(Boolean) : [];
  return { ...D, ...x,
    screensSchool: { ...D.screensSchool, ...(x.screensSchool || {}) },
    screensAfter: { ...D.screensAfter, ...(x.screensAfter || {}) },
    slideSeconds: { ...D.slideSeconds, ...(x.slideSeconds || {}) },
    skiStats: { ...D.skiStats, ...(x.skiStats || {}) }, mountainsOn: { ...(x.mountainsOn || {}) }, skiBase: { ...(x.skiBase || {}) },
    countdowns: list(x.countdowns), events: list(x.events), shoutouts: list(x.shoutouts) };
};
