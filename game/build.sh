#!/bin/sh
# Bundles vendor/three.min.js + src/*.js (numeric prefix = load order) into ONE self-contained index.html (no CDN)
cd "$(dirname "$0")" && { cat src/head.html; cat vendor/three.min.js; echo; cat src/[0-9]*.js; echo '</script></body></html>'; } > index.html && echo "built index.html ($(wc -c < index.html) bytes)"
