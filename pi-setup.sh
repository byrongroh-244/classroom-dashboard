#!/bin/bash
# One-time Pi setup: open the Hawks dashboard full-screen every time the Pi starts.
# On the Pi, open Terminal and run:
#   bash <(curl -sL https://byrongroh-244.github.io/classroom-dashboard/pi-setup.sh)
set -e
SITE="https://byrongroh-244.github.io/classroom-dashboard/"
DIR="$HOME/dashboard-kiosk"
mkdir -p "$DIR"

echo "==> Installing what the Pi needs (asks for your password)"
sudo apt-get update -y
sudo apt-get install -y curl htpdate unclutter || true
command -v chromium >/dev/null || command -v chromium-browser >/dev/null || sudo apt-get install -y chromium || sudo apt-get install -y chromium-browser

echo "==> Mountain time + clock synced over the web"
sudo timedatectl set-timezone America/Denver || true
if [ -f /etc/default/htpdate ]; then sudo sed -i 's/^HTP_SERVERS=.*/HTP_SERVERS="www.google.com www.cloudflare.com"/' /etc/default/htpdate; fi
sudo systemctl enable --now htpdate 2>/dev/null || true
sudo htpdate -s -t www.google.com || true
# belt and braces: reset the clock 1 min after every boot and every 30 min (some school networks block normal clock sync)
printf '@reboot root sleep 60 && /usr/sbin/htpdate -s -t www.google.com\n*/30 * * * * root /usr/sbin/htpdate -s -t www.google.com\n' | sudo tee /etc/cron.d/hawks-clock >/dev/null || true

echo "==> Screen never goes to sleep"
sudo raspi-config nonint do_blanking 1 || true

echo "==> Writing the startup script"
cat > "$DIR/start.sh" <<EOF
#!/bin/bash
# Opens the Hawks dashboard full-screen. Safe to run more than once.
SITE="$SITE"
pgrep -f "dashboard-kiosk-profile" >/dev/null && exit 0          # already running
# wait (up to ~3 min) for the internet so the first load works
for i in \$(seq 1 90); do curl -s -o /dev/null --max-time 4 "\$SITE" && break; sleep 2; done
command -v unclutter >/dev/null && (unclutter -idle 1 >/dev/null 2>&1 &)   # hide the mouse pointer
BROWSER=\$(command -v chromium || command -v chromium-browser)
exec "\$BROWSER" --kiosk --noerrdialogs --disable-infobars --no-first-run \\
  --user-data-dir="\$HOME/.config/dashboard-kiosk-profile" \\
  --ignore-gpu-blocklist --enable-gpu-rasterization --enable-zero-copy \\
  --disable-session-crashed-bubble --disable-features=Translate --password-store=basic \\
  --check-for-update-interval=31536000 "\$SITE"
EOF
chmod +x "$DIR/start.sh"

echo "==> Starting it automatically at boot (covers every Raspberry Pi OS desktop)"
# remove entries from older versions of this setup
sed -i '/classroom-dashboard\/start-kiosk.sh/d' ~/.config/labwc/autostart 2>/dev/null || true
# 1) labwc (Raspberry Pi OS since late 2024)
mkdir -p ~/.config/labwc; touch ~/.config/labwc/autostart
grep -q "dashboard-kiosk/start.sh" ~/.config/labwc/autostart || echo "$DIR/start.sh &" >> ~/.config/labwc/autostart
# 2) wayfire (Raspberry Pi OS 2023-2024)
if [ -f ~/.config/wayfire.ini ] || [ -f /etc/wayfire/defaults.ini ]; then
  touch ~/.config/wayfire.ini
  if ! grep -q "dashboard-kiosk/start.sh" ~/.config/wayfire.ini; then
    if grep -q "^\[autostart\]" ~/.config/wayfire.ini; then
      sed -i "/^\[autostart\]/a hawks = $DIR/start.sh" ~/.config/wayfire.ini
    else
      printf '\n[autostart]\nhawks = %s\n' "$DIR/start.sh" >> ~/.config/wayfire.ini
    fi
  fi
fi
# 3) older X11 desktops
mkdir -p ~/.config/autostart
printf '[Desktop Entry]\nType=Application\nName=Hawks Dashboard\nExec=%s\n' "$DIR/start.sh" > ~/.config/autostart/hawks-dashboard.desktop
rm -f ~/.config/autostart/classroom-dashboard.desktop

echo "==> Making sure the Pi logs in to the desktop by itself"
sudo raspi-config nonint do_boot_behaviour B4 || true

echo
echo "All set! Reboot to test:   sudo reboot"
echo "Start it by hand any time:  ~/dashboard-kiosk/start.sh"
echo "Close it:                   Alt+F4"
