#!/bin/bash
cd "$(dirname "$0")"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
if ! command -v node >/dev/null; then echo "Node.js가 필요합니다. 열리는 페이지에서 LTS를 설치한 뒤 다시 실행하세요."; open https://nodejs.org; read -r -p "엔터를 누르면 닫힙니다"; exit 1; fi
node start.mjs
