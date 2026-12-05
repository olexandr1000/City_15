#!/bin/bash
# one request about every 65 minutes (Wikimedia lets this machine have about one file an hour); a refused file is tried again at the
# next slot, at most three times
sleep ${WAIT0:-3900}
for code in "$@"; do
  for try in 1 2 3; do
    [ -f "$code.stl" ] && break
    echo "$(date -u +%H:%M) $code try $try"
    /usr/bin/python3 -I fetch2.py 0 "$code" 2>&1 | tail -2
    [ -f "$code.stl" ] && { echo "$(date -u +%H:%M) $code ok $(stat -c %s $code.stl)"; sleep 3900; break; }
    sleep 3900
  done
done
echo "$(date -u +%H:%M) all done"
