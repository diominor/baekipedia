#!/usr/bin/env bash
# 볼트 마크다운을 Quartz content/로 복사한다. 원본 노트는 고치지 않는다.
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "사용법: $0 <quartz 저장소 경로>" >&2
  exit 1
fi

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$(cd "$1" && pwd)"

rm -rf "${DEST}/content"
mkdir -p "${DEST}/content"

python3 - "$ROOT" "${DEST}/content" << 'PY'
import os
import shutil
import sys

root, dest = sys.argv[1], sys.argv[2]
skip_dirs = {
    ".git",
    ".obsidian",
    ".site",
    ".github",
    ".quartz",
    "company_analysis",
    "node_modules",
}

for dirpath, dirnames, filenames in os.walk(root):
    dirnames[:] = [name for name in dirnames if name not in skip_dirs]
    rel = os.path.relpath(dirpath, root)
    target = dest if rel == "." else os.path.join(dest, rel)
    os.makedirs(target, exist_ok=True)
    for filename in filenames:
        shutil.copy2(os.path.join(dirpath, filename), os.path.join(target, filename))
PY

if [[ ! -f "${DEST}/content/홈.md" ]]; then
  echo "홈.md 가 없습니다." >&2
  exit 1
fi

# 사이트 첫 화면은 index.md 다. 탭 제목은 홈이고, [[홈]] 은 별칭으로 같은 페이지를 가리킨다.
# Quartz는 frontmatter title을 본문 제목으로도 그리므로, 앞의 `# 홈` 은 생성본에서만 뺀다.
python3 - "${DEST}/content/홈.md" "${DEST}/content/index.md" << 'PY'
import sys

source, target = sys.argv[1], sys.argv[2]
body = open(source, encoding="utf-8").read()
if body.startswith("# 홈\n"):
    body = body[len("# 홈\n") :].lstrip("\n")
front = "---\ntitle: 홈\naliases:\n  - 홈\n---\n\n"
open(target, "w", encoding="utf-8").write(front + body)
PY
rm -f "${DEST}/content/홈.md"

cp "${ROOT}/.site/quartz.config.ts" "${DEST}/quartz.config.ts"
cp "${ROOT}/.site/quartz.layout.ts" "${DEST}/quartz.layout.ts"
cp "${ROOT}/.site/custom.scss" "${DEST}/quartz/styles/custom.scss"
mkdir -p "${DEST}/quartz/components/scripts" "${DEST}/quartz/components/styles"
cp "${ROOT}/.site/quartz/components/BookTurn.tsx" "${DEST}/quartz/components/BookTurn.tsx"
cp "${ROOT}/.site/quartz/components/scripts/bookturn.inline.ts" "${DEST}/quartz/components/scripts/bookturn.inline.ts"
cp "${ROOT}/.site/quartz/components/styles/bookturn.scss" "${DEST}/quartz/components/styles/bookturn.scss"
INDEX="${DEST}/quartz/components/index.ts"
if ! grep -q 'BookTurn' "$INDEX"; then
  printf '\nexport { default as BookTurn } from "./BookTurn"\n' >> "$INDEX"
fi

if find "${DEST}/content" \( -name 'company_analysis' -o -name '.obsidian' \) -print | grep -q .; then
  echo "제외해야 할 폴더가 content에 들어갔습니다." >&2
  exit 1
fi
