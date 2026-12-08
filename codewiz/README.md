# 큐비아 코드위즈 교재 사이트

## 올리는 방법 (GitHub Pages)
1. GitHub에 새 저장소(예: `codewiz`)를 만들고 이 폴더의 파일을 모두 올려요 (index.html, data/, img/).
2. Settings → Pages → Branch: main / root 선택.
3. 주소: https://quvialab.github.io/codewiz/

## 2권·3권 추가 방법
1. `data/book1.js`와 같은 구조로 `data/book2.js`를 만들어요 (window.BOOKS[2] = {...}). 이미지는 `img/` 폴더에 추가해요.
2. `index.html` 아래쪽에서 `<!-- <script src="data/book2.js"></script> -->` 주석을 풀어요.
3. 같은 파일의 `SERIES` 목록에서 2권의 `ready:false`를 `ready:true`로 바꾸고 이름을 고쳐요.
4. 다시 업로드하면 상단 탭에 2권이 열려요.

## 기능
- 큰 글씨(A−/A+ 로 15~30px 조절), 목차 사이드바, 목차 검색
- 퀴즈 클릭 채점·해설, 코딩 순서 체크, 생각해 보기 메모, 미션 완료 버튼
- 진행 기록은 학생 각자의 브라우저에 자동 저장 (기기를 바꾸면 처음부터)
- 이미지를 누르면 크게 보기
