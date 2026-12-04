#!/usr/bin/env bash
# 빌드 결과에 기업 분석 노트와 옵시디언 설정이 없는지 확인한다.
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "사용법: $0 <public 디렉터리>" >&2
  exit 1
fi

OUT="$1"
if [[ ! -d "$OUT" ]]; then
  echo "출력 폴더가 없습니다: $OUT" >&2
  exit 1
fi

if [[ ! -f "$OUT/index.html" ]]; then
  echo "index.html 이 없습니다. 홈이 첫 화면이 아닙니다." >&2
  exit 1
fi

fail=0
while IFS= read -r -d '' path; do
  base="$(basename "$path")"
  case "$base" in
    company_analysis|.obsidian)
      echo "제외 폴더가 출력에 있습니다: $path" >&2
      fail=1
      ;;
  esac
done < <(find "$OUT" -type d -print0)

# 삭제한 기업 분석 노트에만 있던 문자열이다.
needles=(
  "company_analysis"
  "ChatGPT Pompt"
  "HMM_240620"
  "S-Oil_240620"
  "SK이노베이션_240620"
  "두산퓨얼셀_240620"
  "에스퓨얼셀_240620"
  "한국가스공사_240620"
  "137,941억"
  ".obsidian/plugins"
)

for needle in "${needles[@]}"; do
  if grep -R -F -q -- "$needle" "$OUT"; then
    echo "출력에서 제외 문자열이 보입니다: $needle" >&2
    fail=1
  fi
done

if [[ "$fail" -ne 0 ]]; then
  exit 1
fi

echo "출력 확인: company_analysis 와 .obsidian 내용이 없습니다."
