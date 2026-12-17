// ============================================================
//  CLASSROOM WINDOW DASHBOARD — SETTINGS
//  Edit this file, save, and the Pi picks it up on next reload
//  (it reloads itself every night, or press F5 on the Pi).
// ============================================================

window.DASH_CONFIG = {

  // Shown in the top-left corner of every screen.
  school: "BOZEMAN HAWKS",
  subtitle: "",          // optional small red line under the school name

  // ---------- Your "Math Calendar 26/27" Google Sheet ----------
  // Published (File > Share > Publish to web, Entire document, CSV) on Dec 17, 2026.

  sheetPublishedUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSMUNSBwwr8r-0mz1ozjDQZYDEgVH_MqASS3Mcp8ukdRGRulFga7WNMerf45fVgaGGgGyG7VDH1d7wu/pub?output=csv",

  // Sheet21 = your list of school days, in Red/Black pairs (first of each pair = Red).
  // If you ever add a 3rd column to it with "Red" or "Black", that wins over the pair order.
  blockDaysTab: 1939008383,

  // color: which block day the class meets on. s1/s2: the tab ids (gid=) for each semester.
  classes: [
    { name: "Algebra II",  color: "red",   s1: 1175261446, s2: 465128701 },
    { name: "Geometry",    color: "red",   s1: 718691020,  s2: 365430051 },
    { name: "Pre-Algebra", color: "black", s1: 2030964542, s2: 1880643658 },
    { name: "Algebra I",   color: "black", s1: 1714149199, s2: 239307079 },
  ],

  // Bell schedule (24-hour clock), from your Schedule tab. Gaps between periods show as "Passing Period".
  // "class" says which class is in the room on Red vs Black days. "note" is shown when there's no class.
  schedule: {
    regular: [   // Mon, Tue, Thu, Fri
      { label: "1st Block", start: "08:25", end: "09:45", class: { red: "Algebra II", black: "Pre-Algebra" } },
      { label: "Homeroom",  start: "09:45", end: "09:50" },
      { label: "Hawk Time", start: "09:55", end: "10:35" },
      { label: "2nd Block", start: "10:40", end: "12:00", note: "Prep" },
      { label: "Lunch",     start: "12:00", end: "12:50" },
      { label: "3rd Block", start: "12:50", end: "14:10", class: { red: "Geometry", black: "Algebra I" } },
      { label: "4th Block", start: "14:15", end: "15:35", class: { red: "Geometry", black: "Algebra I" } },
    ],
    wednesday: [
      { label: "PLC Time",  start: "08:00", end: "09:30", note: "Late start" },
      { label: "1st Block", start: "09:35", end: "10:50", class: { red: "Algebra II", black: "Pre-Algebra" } },
      { label: "Hawk TV",   start: "10:50", end: "11:00" },
      { label: "2nd Block", start: "11:05", end: "12:20", note: "Prep" },
      { label: "Lunch",     start: "12:20", end: "13:00" },
      { label: "3rd Block", start: "13:00", end: "14:15", class: { red: "Geometry", black: "Algebra I" } },
      { label: "4th Block", start: "14:20", end: "15:35", class: { red: "Geometry", black: "Algebra I" } },
    ],
  },

  // ---------- Weekly poll ----------
  // formUrl: the Google Form link students open (the QR code points here).
  // responsesCsvUrl: the Form's linked response sheet, published to web as CSV (Form Responses 1 tab).
  // The dashboard shows the newest question in the sheet and counts only votes since pollResetDay.
  poll: {
    formUrl: "",
    responsesCsvUrl: "",
    pollResetDay: 1,          // 0 = Sunday, 1 = Monday ...
  },

  // ---------- Weather & snow (free Open-Meteo data, no key needed) ----------
  town: { name: "Bozeman", lat: 45.677, lon: -111.0429 },
  mountains: [
    { name: "Bridger Bowl",       lat: 45.8170, lon: -110.8980, elevM: 2200 },
    { name: "Big Sky",            lat: 45.2846, lon: -111.4014, elevM: 2500 },
    { name: "Showdown",           lat: 46.8336, lon: -110.6975, elevM: 2300 },
    { name: "Discovery",          lat: 46.2496, lon: -113.2378, elevM: 2200 },
  ],

  // ---------- Rotation ----------
  // Order of screens: "now", "classes", "conditions", "poll".
  // (Older screens still available: "today", "weather", "snow", "class-each".)
  slides: ["now", "classes", "conditions", "poll"],
  secondsPerSlide: 15,           // default for each screen
  slideSeconds: { now: 15, conditions: 15, poll: 15 },   // "classes" times itself from classCardSeconds
  classCardSeconds: 5,           // how long each class card stays open
  refreshMinutes: 10,          // how often to re-read the sheet and weather

  // Outside these hours (and on weekends if weekdaysOnly) the screen goes dark with a small clock.
  activeHours: { start: "07:00", end: "17:30", weekdaysOnly: true },
};
