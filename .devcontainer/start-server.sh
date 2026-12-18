
#!/usr/bin/env bash

set -e

cd /workspaces/"$(basename "$PWD")"

# Stop the previous listener so stale processes cannot block or serve the wrong site.
if command -v fuser >/dev/null 2>&1; then
    fuser -k 8080/tcp >/dev/null 2>&1 || true
else
    for pid_dir in /proc/[0-9]*; do
        command_line=$(tr '\0' ' ' <"$pid_dir/cmdline" 2>/dev/null || true)
        if [[ "$command_line" == *"python3 -m http.server 8080"* ]]; then
            kill "${pid_dir##*/}" 2>/dev/null || true
        fi
    done
fi

# Start a fresh website server in the background
nohup python3 -m http.server 8080 --bind 0.0.0.0 \
    >/tmp/website-server.log 2>&1 </dev/null &

# Wait for the server to become available
for i in {1..10}; do
    if curl -fsS http://127.0.0.1:8080/ >/dev/null 2>&1; then
        echo "Website server started on port 8080."
        exit 0
    fi
    sleep 1
done

echo "Failed to start website server:"
cat /tmp/website-server.log
exit 1
