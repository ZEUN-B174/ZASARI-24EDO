# AGENTS.md — ZASARI 24-EDO Archive & Monera Studio

이 파일은 Antigravity 에이전트가 본 저장소(`zasari`)의 구조, 규칙, 미분음 스펙, 진행 중 작업을 빠르게 파악하기 위한 프로젝트 컨텍스트 문서입니다.

---

## 1. 프로젝트 개요

- **설명**: ZASARI(자살이)의 24-EDO(24평균율) 자작곡 아카이브 및 커스텀 미분음 표기 체계 **모네라(Monera)** 인터랙티브 학습 웹사이트.
- **배포 주소 (GitHub Pages)**: `https://zeun-b174.github.io/ZASARI-24EDO/`
- **연계 테스트 사이트**: `https://zeun-b174.github.io/games/24edo.html`
- **기술 스택**: 빌드 도구·외부 프레임워크 없는 순수 정적 사이트(Vanilla HTML / CSS / JS).
- **보컬 제작**: 보컬 곡 제작 시 보컬 신스 **백한설 (Kitane Sno)** 사용.
- **음원 라이선스**: 별도 안내가 없는 한 **CC BY** (출처 표기 시 자유 이용, MP3 및 심리스 루프/마스터 WAV 다운로드 제공).

---

## 2. 디렉터리 및 파일 구조

| 경로 | 역할 |
| :--- | :--- |
| `index.html`, `style.css`, `app.js` | 메인 자작곡 아카이브 (Hi-Fi 오디오 덱, Web Audio API 기반 심리스 WAV 무한루프, 4개국어 `.lrc` 실시간 싱크 가사 패널, SLEEVES/LIST 디스코그래피) |
| `data.js` | 사이트 메타(`site`), 공식 채널(`channels`), 앨범(`albums`), 트랙(`tracks`) 데이터 |
| `i18n.js` | `index.html`용 한/영(`ko`/`en`) UI 번역 사전 (`window.ZASARI_I18N`) |
| `monera.html`, `monera.css`, `monera.js` | 모네라 24-EDO 인터랙티브 학습실 (설계 원칙, 인터랙티브 선법·음 가이드 플레이어, 가이드 송 라이브 싱크 플레이어, Yamaha C5 Salamander 샘플 기반 2단 쿼터톤 건반, 화음·스케일 프리셋, ASCII MML 텍스트 악보 플레이어, 암기·청음 트레이너) |
| `monera/` | 모네라 가이드 송 전용 음원 (`Monera_vocal.wav`, `Monera.wav`) |
| `MONERA_NOTATION.md` | 모네라 표기 체계 공식 스펙 (v2) |
| `music/` | 배포용 MP3, WAV, 4개국어 `.lrc` 가사 파일 (`data.js`의 `site.mediaBase: './music/'` 기준) |
| `profile.png` | 아티스트 프로필 / 기본 커버 아트 / 파비콘 / OG 이미지 |
| `.gitignore` | `monera_guide_*.mp4`, `scripts/` 제외 (로컬 유튜브 가이드 영상 렌더링용 `scripts/render_monera_guide.py` 및 출력 MP4는 원격 저장소에 올리지 않음) |

---

## 3. 개발 규칙 및 컨벤션

- **No Build Step / Vanilla JS**: ES5 호환 IIFE 스타일을 유지하며, Google Fonts 및 Tone.js Salamander 피아노 샘플 외 외부 의존성 추가를 지양합니다.
- **디자인 팔레트**: `style.css`의 에디토리얼 진(Editorial Zine) CSS 변수를 기준으로 유지합니다 (`monera.css`는 이를 확장).
  - `--paper: #f6f2eb`
  - `--ink: #141114`
  - `--vermilion: #f04e45`
  - `--halo: #fbeba0`
  - `--stage-bg: #110e10`
- **다국어(i18n)**: `index.html`과 `monera.html`은 `localStorage` 키 `zasari_zine_lang` (`ko`/`en`)을 공유합니다. UI 문구 변경 시 한/영 양쪽을 함께 반영하세요.
  - `index.html` 문구 → `i18n.js`
  - `monera.html` 문구 → `monera.js` 내부 사전
- **정적 메타태그**: `index.html`, `monera.html`의 SEO/OG/Twitter 태그는 정적 마크업이므로 메타데이터 변경 시 직접 수정하세요.
- **새 곡 추가 절차**:
  1. `music/`에 음원(MP3, 필요 시 WAV) 및 가사(`.lrc`) 파일 배치.
  2. `data.js`의 `albums`(신규 앨범일 때)와 `tracks`에 항목 등록 (`wavIsLoop`, `tuning` 기본값 `24EDO`, `lyrics` 등).
  3. 대표곡 변경 시 `site.featuredTrackId` 수정.

---

## 4. 모네라(Monera) 24-EDO 스펙 요약 (항상 v2 기준)

상세 규격은 `MONERA_NOTATION.md`를 따르며, 모든 신규 작업은 **v2** 기준을 사용합니다.

- **기준 피치**: `mo4 = C4 (261.63 Hz)`, `ka4 = A4 (440 Hz)`, 1스텝 = 50¢.
- **12개 기본음 (짝수 스텝 0~22)**: `mo, ne, ra, fe, pi, ta, lo, ju, vo, ka, di, ze`
- **1글자 약어**: `M, N, R, F, P, T, L, J, V, K, D, Z`
- **보조표**: `#` 기호는 오직 **+50¢(사분음 올림)** 전용 (1글자 약어 충돌 회피 시 `'` 또는 `^` 허용).
- **옥타브 표기 순서**: `음이름 + 보조표 + 옥타브` (예: `mo#4`, `ka4`, `di#3`).
- **주의사항**: 로컬 전용 `scripts/render_monera_guide.py`의 `NOTES` 테이블에는 아직 v1 음이름(`jen`, `bel`)이 남아 있습니다. 영상 스크립트를 다시 사용할 때는 v2(`ju`, `ka`)로 맞춰야 합니다.

---

## 5. 진행 중 작업 메모 (WIP)

- **`monera/Monera_vocal.wav`** (백한설 보컬) & **`monera/Monera.wav`** (인스트) (각 64초, 48kHz 스테레오, 12,288,078 bytes, 심리스 무한루프 상정): 모네라 가이드 송 음원 (`monera.html#song` 인터랙티브 플레이어에서 기본 보컬 + 실시간 보컬/반주 전환 지원, 디스코그래피 정식 배포 전 상태).
  - 구성: 120 BPM, 4/4, 32마디 (8마디 × 4구간, 매 마디 7음 `♪ ♪ ♪ ♪ ♪ ♪ ♩` / 구간당 56음)
  - 조바꿈: `pi` (E) → `pi#` (E+50¢) → `ta` (F) → `pi#` (E+50¢) 프리지안 도미넌트 순환 루프
