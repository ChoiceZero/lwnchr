#!/bin/sh
# Starts a built lwnchr on a virtual display with an empty library, and fails if it stops or draws nothing.
# A script error while the page loads leaves the window blank, which no unit test sees. CI runs it on Linux.
# Usage: scripts/app-smoke.sh <lwnchr binary> <screenshot.png>     Needs Xvfb and ImageMagick.
set -eu
app= bin=$1 shot=$2 display=${SMOKE_DISPLAY:-:98} data=$(mktemp -d)
Xvfb "$display" -screen 0 1320x800x24 >/dev/null 2>&1 & xvfb=$!
trap 'kill $app $xvfb 2>/dev/null || true; rm -rf "${data:?}"' EXIT
sleep 2
# No session bus: on a CI runner the desktop portal it starts never answers, and the window waits 25 seconds for it.
env -u WAYLAND_DISPLAY -u DBUS_SESSION_BUS_ADDRESS XDG_RUNTIME_DIR="$data" DISPLAY="$display" GDK_BACKEND=x11 HOME="$data" XDG_DATA_HOME="$data" XDG_CONFIG_HOME="$data" XDG_CACHE_HOME="$data" \
  WEBKIT_DISABLE_DMABUF_RENDERER=1 WEBKIT_DISABLE_COMPOSITING_MODE=1 "$bin" & app=$!
sleep "${SMOKE_WAIT:-20}"
kill -0 $app || { echo "lwnchr stopped"; exit 1; }
DISPLAY="$display" import -window root "$shot"
colors=$(identify -format %k "$shot")
echo "The window shows $colors colors"
[ "$colors" -gt 1000 ] || { echo "The window is blank"; exit 1; }
