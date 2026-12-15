#!/bin/sh
# 배포 전에 실행하면 CSS/JS 주소의 버전 번호를 현재 시각으로 바꿔서, 방문자 브라우저가 옛 파일을 쓰지 않게 합니다.
cd "$(dirname "$0")/.." || exit 1
v=$(date +%Y%m%d%H%M)
perl -pi -e "s/\?v=\d+/?v=$v/g" index.html privacy.html terms.html
echo "버전 번호를 $v 로 바꿨습니다."
