#!/bin/bash
# One-time Pi setup: run the dashboard straight from GitHub Pages.
# On the Pi, open Terminal and run:
#   bash <(curl -sL https://byrongroh-244.github.io/classroom-dashboard/pi-setup.sh)
set -e
SITE="https://byrongroh-244.github.io/classroom-dashboard/"
HOME_DIR="$HOME/dashboard-kiosk"
mkdir -p "$HOME_DIR"

echo "==> Installing what the Pi needs (asks for your password)"
sudo apt-get update -y
sudo apt-get install -y curl python3 htpdate
command -v chromium >/dev/null || command -v chromium-browser >/dev/null || sudo apt-get install -y chromium || sudo apt-get install -y chromium-browser

echo "==> Mountain time + clock synced over the web"
sudo timedatectl set-timezone America/Denver || true
if [ -f /etc/default/htpdate ]; then sudo sed -i 's/^HTP_SERVERS=.*/HTP_SERVERS="www.google.com www.cloudflare.com"/' /etc/default/htpdate; fi
sudo systemctl enable --now htpdate 2>/dev/null || true
sudo htpdate -s -t www.google.com || true

echo "==> Screen never goes to sleep"
sudo raspi-config nonint do_blanking 1 || true

echo "==> Your private links (kept on this Pi only)"
LINKS="$HOME_DIR/links.conf"
if [ ! -f "$LINKS" ]; then
  OLD="$HOME/classroom-dashboard/config.js"
  python3 - "$OLD" "$LINKS" <<'PY'
import re, sys, os
s = open(sys.argv[1]).read() if os.path.exists(sys.argv[1]) else ""
def get(k):
    m = re.search(k + r'\s*:\s*"([^"]*)"', s); v = m.group(1) if m else ""
    return "" if "PASTE" in v else v
open(sys.argv[2], "w").write(f'SHEET="{get("sheetPublishedUrl")}"\nFORM="{get("formUrl")}"\nVOTES="{get("responsesCsvUrl")}"\n')
PY
fi
. "$LINKS"
[ -z "$SHEET" ] && read -rp "Paste your published Google Sheet link: " SHEET
[ -z "$FORM" ]  && read -rp "Paste your poll's Google Form link (Enter to skip): " FORM
[ -z "$VOTES" ] && read -rp "Paste your poll responses published link (Enter to skip): " VOTES
printf 'SHEET="%s"\nFORM="%s"\nVOTES="%s"\n' "$SHEET" "$FORM" "$VOTES" > "$LINKS"
echo "   Saved to $LINKS  (edit this file to change them later)"

echo "==> Writing the startup script"
cat > "$HOME_DIR/start.sh" <<'EOF'
#!/bin/bash
# Opens the dashboard from GitHub full-screen, with this Pi's private links.
DIR="$(cd "$(dirname "$0")" && pwd)"
. "$DIR/links.conf"
SITE="https://byrongroh-244.github.io/classroom-dashboard/"
URL=$(python3 -c 'import sys,urllib.parse as u; s,f,v=sys.argv[1:4]; q={k:x for k,x in (("sheet",s),("form",f),("votes",v)) if x}; print(sys.argv[4]+("?"+u.urlencode(q) if q else ""))' "$SHEET" "$FORM" "$VOTES" "$SITE")
# wait (up to ~3 min) until GitHub is reachable so the first load works
for i in $(seq 1 90); do curl -s -o /dev/null --max-time 4 "$SITE" && break; sleep 2; done
pkill -f "http.server 8787" 2>/dev/null   # old local version, no longer needed
BROWSER=$(command -v chromium || command -v chromium-browser)
exec "$BROWSER" --kiosk --noerrdialogs --disable-infobars --no-first-run \
  --ignore-gpu-blocklist --enable-gpu-rasterization --enable-zero-copy \
  --disable-session-crashed-bubble --disable-features=Translate --password-store=basic \
  --check-for-update-interval=31536000 "$URL"
EOF
chmod +x "$HOME_DIR/start.sh"

echo "==> Starting it automatically at boot"
mkdir -p ~/.config/autostart
rm -f ~/.config/autostart/classroom-dashboard.desktop
if [ -d ~/.config/labwc ] || pgrep -x labwc >/dev/null; then
  mkdir -p ~/.config/labwc; touch ~/.config/labwc/autostart
  sed -i '/classroom-dashboard\/start-kiosk.sh/d;/dashboard-kiosk\/start.sh/d' ~/.config/labwc/autostart
  echo "$HOME_DIR/start.sh &" >> ~/.config/labwc/autostart
else
  printf '[Desktop Entry]\nType=Application\nName=Classroom Dashboard\nExec=%s\n' "$HOME_DIR/start.sh" > ~/.config/autostart/classroom-dashboard.desktop
fi

echo
echo "All set! Reboot with:  sudo reboot"
echo "From now on, changes made on GitHub show up on this screen within a few minutes."
