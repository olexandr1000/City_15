#!/bin/bash
# Builds the single page that is published as the claude.ai artifact (the part of overwatch.html between the
# ARTIFACT-START/HEAD-END and BODY-START/BODY-END markers) into dev/out/overwatch-dispatch.html.
cd "$(dirname "$0")/.." || exit 1
mkdir -p dev/out
{ sed -n '/<!--ARTIFACT-START-->/,/<!--HEAD-END-->/p' overwatch.html; sed -n '/<!--BODY-START-->/,/<!--BODY-END-->/p' overwatch.html; } > dev/out/overwatch-dispatch.html
echo "built dev/out/overwatch-dispatch.html ($(wc -c < dev/out/overwatch-dispatch.html) bytes)"
