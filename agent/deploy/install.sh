#!/bin/sh
# Installs or upgrades the agent on the laptops in laptops.env, as user services:
# systemd on Linux, launchd on macOS. Each laptop must already run a Retsu node.
#
#   install.sh keys              make the secrets and print where STATUS_KEYS is
#   install.sh [laptop-1 ...]    install on these laptops, or on all of them
#   install.sh remove laptop-1   take it off again
#
# A laptop that is off is skipped. Run this again for it later.
set -eu
cd "$(dirname "$0")"
umask 077
. ./laptops.env
secrets=secrets
mkdir -p "$secrets"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
dir='$HOME/.local/share/status-agent'

on() { # on HOST COMMAND, run with sh there. COMMAND has no single quotes.
	if [ "$1" = local ]; then sh -c "$2"; else ssh -o BatchMode=yes -o ConnectTimeout=10 "$1" "sh -c '$2'"; fi
}

printf '%s\n' "$LAPTOPS" | grep -v '^ *$' >"$work/laptops"
while read -r id _; do
	[ -s "$secrets/$id" ] || openssl rand -hex 32 >"$secrets/$id"
done <"$work/laptops"
while read -r id _; do printf '"%s":"%s"\n' "$id" "$(cat "$secrets/$id")"; done <"$work/laptops" |
	paste -sd, - | sed 's/.*/{&}/' >"$secrets/STATUS_KEYS"

remove=
case ${1:-} in
keys)
	echo "STATUS_KEYS for the site is in $PWD/$secrets/STATUS_KEYS"
	exit ;;
remove)
	remove=1
	shift
	[ $# -gt 0 ] || { echo "remove needs a laptop's id" >&2; exit 2; } ;;
esac
for want; do
	grep -q "^$want " "$work/laptops" || { echo "$want is not in laptops.env" >&2; exit 2; }
done

stop_linux='systemctl --user disable -q --now status-agent-checks.service status-agent-device.timer 2>/dev/null'
stop_darwin='for l in com.sukaseven.status-checks com.sukaseven.status-device; do launchctl bootout "gui/$(id -u)/$l" 2>/dev/null; done; sleep 1'

skipped=
# Read the list on descriptor 3, so nothing in the loop can swallow it.
while read -r id host <&3; do
	if [ $# -gt 0 ]; then
		case " $* " in *" $id "*) ;; *) continue ;; esac
	fi
	echo "== $id"
	platform=$(on "$host" "uname -sm" </dev/null) || { echo "cannot reach it, skipped"; skipped="$skipped $id"; continue; }
	case $platform in
	"Linux x86_64") os=linux arch=amd64 ;;
	"Linux aarch64") os=linux arch=arm64 ;;
	"Darwin arm64") os=darwin arch=arm64 ;;
	"Darwin x86_64") os=darwin arch=amd64 ;;
	*) echo "unsupported platform: $platform" >&2; exit 1 ;;
	esac

	if [ "$remove" ]; then
		if [ $os = linux ]; then
			on "$host" "$stop_linux; rm -f \"\$HOME/.config/systemd/user/status-agent-\"*; rm -rf \"$dir\"; systemctl --user daemon-reload" </dev/null
		else
			on "$host" "$stop_darwin; rm -f \"\$HOME/Library/LaunchAgents/com.sukaseven.status-\"*.plist; rm -rf \"$dir\"" </dev/null
		fi
		echo "removed"
		continue
	fi

	on "$host" 'test -s "$HOME/.local/share/retsu/token" && test -s "$HOME/.local/share/retsu/ca.crt" && test -s "$HOME/.local/share/retsu/run"' </dev/null ||
		{ echo "no Retsu node is installed there" >&2; exit 1; }
	pkg=$work/$id
	mkdir "$pkg"
	(cd .. && CGO_ENABLED=0 GOOS=$os GOARCH=$arch go build -trimpath -o "$pkg/status-agent" .)
	cp "$secrets/$id" "$pkg/secret"
	cp run "$pkg/run"
	chmod 700 "$pkg/run"
	printf 'STATUS_URL=%s\nSTATUS_KEY=%s\n' "$STATUS_URL" "$id" >"$pkg/settings"
	if [ $os = linux ]; then cp status-agent-* "$pkg"; else cp com.sukaseven.*.plist "$pkg"; fi

	# Unpacking replaces files rather than writing into the running binary.
	tar -cf - -C "$pkg" . | on "$host" "umask 077; d=\"$dir\"; mkdir -p \"\$d/new\" && tar -xf - -C \"\$d/new\" && mv \"\$d/new/\"* \"\$d/\" && rmdir \"\$d/new\""

	# One report by hand first, so a wrong key or address shows up here.
	on "$host" "\"$dir/run\" device" </dev/null
	if [ $os = linux ]; then
		on "$host" "u=\"\$HOME/.config/systemd/user\"; mkdir -p \"\$u\" && mv \"$dir/status-agent-\"* \"\$u/\" && systemctl --user daemon-reload && systemctl --user enable -q status-agent-checks.service status-agent-device.timer && systemctl --user restart status-agent-checks.service status-agent-device.timer" </dev/null
	else
		on "$host" "$stop_darwin; p=\"\$HOME/Library/LaunchAgents\"; mkdir -p \"\$p\" && mv \"$dir/com.sukaseven.\"*.plist \"\$p/\" || exit 1; for l in com.sukaseven.status-checks com.sukaseven.status-device; do i=0; until launchctl bootstrap \"gui/\$(id -u)\" \"\$p/\$l.plist\"; do i=\$((i + 1)); [ \$i -lt 5 ] || exit 1; sleep 1; done; done" </dev/null
	fi
	echo "installed"
done 3<"$work/laptops"
[ -z "$skipped" ] || echo "Skipped:$skipped. Run this again when they are on."
