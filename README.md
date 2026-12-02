# 웹 게임 모음

브라우저에서 바로 실행되는 게임들입니다. 빌드 과정 없이 `index.html` 파일만으로 동작해요.

| 폴더 | 게임 | 설명 |
|---|---|---|
| `shadow-lantern/` | 그림자 등불 | 그림자를 기록해 꺼내 쓰는 3D 오픈월드 퍼즐 액션. 숲→사막→설원→화산 4개 지역, 방패 막기·패링 (three.js) |
| `auto-rpg/` | 방랑자의 오토 RPG | 필드 사냥·동료 모집·던전 공략이 자동으로 진행되는 2D RPG |

## 실행
- 파일을 브라우저로 열거나, GitHub Pages로 배포하면 링크로 공유할 수 있어요.
- 로컬 서버: `npx serve .` 후 `http://localhost:3000`

## GitHub Pages 배포
저장소 **Settings → Pages → Build and deployment**에서 Source를 `Deploy from a branch`, 브랜치를 `main` / `(root)`로 지정하면
`https://<사용자명>.github.io/<저장소명>/` 주소로 공개됩니다.
