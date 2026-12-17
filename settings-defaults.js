// Starting values for the admin page settings (used until you save your own).
window.DEFAULT_SETTINGS = {
  screensSchool: { now: true,  classes: true, conditions: true, poll: true, announce: false },
  screensAfter:  { now: false, classes: true, conditions: true, poll: true, announce: false },
  schoolStart: "07:30", schoolEnd: "15:45",          // "school hours" on Red/Black days
  screenOn: "07:00", screenOff: "17:30", weekendsOff: true,   // outside these, the screen goes dark
  secondsPerSlide: 15, classCardSeconds: 5,
  snowGlow: true, clockSeconds: true,
  announceTitle: "", announceText: "",
};
window.SCREEN_NAMES = { now: "Right Now (day, clock, bell countdown)", classes: "Classes in Room", conditions: "Weather & Ski Report", poll: "Poll of the Week", announce: "Announcement" };
