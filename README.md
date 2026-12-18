# Classroom Window Dashboard

A full-screen dashboard for a Raspberry Pi 400, laid out for a vertical (portrait) screen. It also works on a horizontal screen. Every screen keeps a top banner with the date, Red/Black day and time. It cycles through:

1. **Right Now**: a large RED DAY or BLACK DAY block with the date and a live clock. Below it: the current period (1st Block, Homeroom, Hawk Time, Passing Period, Lunch…), which class is in the room, a countdown to the next bell, and the next few periods.
2. **Today's Classes**: the three classes in the room today. A highlight moves down the list, and each class opens into a card over a blurred background with today's lesson, the previous homework, and days (and class meetings) until the next test.
3. **Conditions**: Bozeman weather on top, with the four resorts below (Bridger Bowl, Big Sky, Showdown, Discovery). When it's snowing at a resort, its tile glows a pulsing blue.
4. **Poll of the Week**: live vote bars and a QR code linking to the Google Form.

The bell schedule (period names and times, Wednesday's late start included) is in `config.js` under `schedule`.

All data comes from your *Math Calendar 26/27* sheet, so the screens update when you edit it. There's nothing to change on the Pi.

---

## Part 1: Publish your sheet so the Pi can read it (one time)

The Pi can't sign in to Google, so it needs a read-only "published" link.

1. Open **Math Calendar 26/27**, then go to **File → Share → Publish to web**.
2. Set the first dropdown to **Entire document** and the second to **Comma-separated values (.csv)**. Click **Publish**.
3. Copy the link it gives you.
4. Open `config.js`, find `sheetPublishedUrl: "PASTE_PUBLISHED_LINK_HERE"`, and paste your link between the quotes.

> Anyone who has this link can read the sheet's text. The link is long and random, and it only lives on the Pi.
> Changes you make in the sheet show up on the dashboard within about 5–15 minutes.

**How Red/Black days work:** the dashboard reads your **Sheet21** tab, the list of school days in pairs. The first day of each pair is Red and the second is Black. After the list ends, it keeps alternating weekdays and skips any breaks or PIR days listed in your class tabs. To force a particular day, type `Red` or `Black` in column C of Sheet21 next to that date.

**How tests and homework are found:** in each class tab, a row whose Section contains *Test*, *Quiz*, *Exam* or *Finals* counts as a test. The **Assignment** column is used as homework. Because Algebra II and Geometry are set as Red classes, the dashboard shows each lesson on the Red day of its pair. Pre-Algebra and Algebra I use the Black day.

## Part 2: Set up the weekly poll (one time)

1. Create a **Google Form** with one multiple-choice question.
2. In the form, go to **Responses → Link to Sheets → Create a new spreadsheet**.
3. In that new spreadsheet, go to **File → Share → Publish to web**. Choose the **Form Responses 1** tab and **.csv**, then click **Publish** and copy the link. In `config.js`, paste it into `responsesCsvUrl`.
4. In the form, click **Send → link icon → Shorten URL** and copy the link. In `config.js`, paste it into `formUrl`.

**Each week**, edit the form's question and answer choices. The dashboard always shows the newest question and only counts votes since Monday, so you don't need to clear old responses.
*Tip:* in Form Settings, **Limit to 1 response** stops repeat voting, but students will have to sign in with their school Google account.

## Part 3: Set up the Pi (one time, about 10 minutes)

The dashboard runs straight from GitHub Pages at **https://byrongroh-244.github.io/classroom-dashboard/**. The Pi just opens that page full-screen.

You need: the Pi 400 running **Raspberry Pi OS with desktop**, connected to the internet.

1. On the Pi, open **Terminal** and run:
   ```
   bash <(curl -sL https://byrongroh-244.github.io/classroom-dashboard/pi-setup.sh)
   ```
   It sets the clock to Mountain time, turns off screen sleep, and asks for your private links (or copies them from your old `~/classroom-dashboard/config.js`).
   The links are saved only on the Pi, in `~/dashboard-kiosk/links.conf`. They never go on GitHub.
2. Run `sudo reboot`. The dashboard opens full-screen by itself.

## Making changes (from any computer)
- Ask Claude to make the change. It uploads the change to GitHub.
- Or edit a file yourself on github.com: open the repository, click the file (for example `config.js`), click the **pencil icon**, edit, then click **Commit changes**.
- After any change, also edit `version.txt` (type anything new). That tells the Pi to reload.
- The screen picks up changes within about 1–5 minutes, with nothing to do on the Pi.

**Using the Pi 400 keyboard while it's running:**
- `→` / `←` go to the next or previous screen. `Space` pauses or resumes the rotation.
- `F5` reloads. `Alt+F4` closes the dashboard.

**Night mode:** from 5:30 pm to 7:00 am and on weekends, the screen goes black with a small clock. To change those hours, edit `activeHours` in `config.js`.

## Admin page, weekly poll and settings
- **Admin page:** https://byrongroh-244.github.io/classroom-dashboard/admin.html
  - Poll of the Week: type a question and 2–4 choices. **Start new poll** resets votes to zero; **Save changes** keeps them.
  - What shows when: checklists of screens for **school hours** and **after hours**.
  - Hours: school hours, screen on/off times, weekends off.
  - Announcement: a full screen of your own text (tick "Announcement" to show it).
  - Countdowns & Daylight: breaks from the sheet plus your own countdowns (Spring Break, Prom…), finals countdown, daylight tracker.
  - Problem of the Week (with a "show the answer" switch), Hawks Events, Shout-outs.
  - Timing & look: seconds for each screen, varied or simple transitions, snow glow, clock seconds.
  - Changes reach the dashboard within a few seconds.
- **Voting page:** https://byrongroh-244.github.io/classroom-dashboard/vote.html (the dashboard's QR code opens it). One vote per phone per poll; results update live.
- Settings, the poll and votes are stored in **Firebase Realtime Database** on the free Spark plan (`firebase-config.js`; security rules in `database.rules.json`).
- There's no password on the admin page yet, so anyone who knows the address can change these settings.

## Changing things later
Everything is in `config.js` (edit it on GitHub):
- the rotation order and seconds per screen
- class times (`bells`)
- which mountains to show
- the title in the corner

## Testing on any computer
Open the site with `?preview` added to the address to see a **PREVIEW · SAMPLE DATA** snapshot of your sheet from Dec 17. Without `?preview` and with no sheet link, the dashboard says **Google Sheet not linked**.
To preview a different day or time, add `?date=2027-01-20&time=13:10` to the address. Add `&snowing` to see the snow glow.

## Fixing the clock
The dashboard always shows Mountain time, even if the Pi's time zone is wrong. It does rely on the Pi's clock being correct, though.
If the time is off by minutes (or more), or the bottom line says **PI CLOCK IS WRONG**, open **Terminal** on the Pi and run:
```
sudo timedatectl set-timezone America/Denver
sudo apt-get install -y htpdate
sudo htpdate -s -t www.google.com
```
`htpdate` sets the clock from secure web servers, which works on school networks that block normal clock syncing. Once installed, it keeps the clock correct every time the Pi starts up.
To check: run `date` in Terminal and it should show the right Mountain time.

## If something looks wrong
- **⚠ offline, showing saved data** at the bottom: the Pi lost Wi-Fi. It keeps showing the last data it loaded and tries again every 10 minutes.
- **Red/Black is wrong on some day:** check Sheet21 for that date, or type Red/Black in column C next to it.
- **The snow numbers are forecast-model estimates, not the resorts' own reports.** They're good for "is it dumping?", but the resort's report is the official number.
