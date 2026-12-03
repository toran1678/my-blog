---
title: "DeskDock - Windows 11 맞춤형 데스크톱 런처 & 개발 유틸리티 독"
date: "2026-11-28"
tags: [Tauri, Svelte, Rust, TypeScript, Windows]
excerpt: "바탕화면 바로가기(`.lnk`, `.exe`, 폴더, 웹 URL)를 카테고리별로 정리해 전역 단축키로 실행하고, 포트 관리·서버 런너·클립보드·임시 메일·OCR 등 개발 편의 도구를 우측 패널에 통합한 Tauri v2 + Svelte 5 기반 Windows 데스크톱 앱입니다."
coverImage: "/my-blog/images/project_img/deskdock/main-launcher.png"
repoUrl: "https://github.com/toran1678/deskdock"
period: "2026-11"
language: "TypeScript, Rust"
skills: "Tauri v2, Svelte 5, TypeScript, Rust, Tailwind CSS v4, Win32 API"
type: "개인 프로젝트 (데스크톱 앱)"
---

# DeskDock

Windows 11 환경에서 바탕화면에 흩어진 앱·바로가기(`.lnk`, `.url`)·실행 파일(`.exe`)·폴더·웹 URL을 카테고리별로 관리하고 전역 단축키(`Alt + Space`)로 빠르게 실행할 수 있는 초경량 데스크톱 런처입니다. 우측 슬라이딩 패널(`Tab`)에는 개발 작업 중 자주 쓰는 포트 관리자, 개발 서비스 런너, 클립보드 히스토리, 임시 메일, 인코더/디코더, 이미지 OCR 등의 도구를 함께 통합했습니다.

---

## 주요 특징

### 1. Windows 11 네이티브 런처 & 고화질 아이콘 캐싱
* **프레임리스 블러 윈도우**: Windows 11 DWM 둥근 모서리(`DWMWCP_ROUND`)와 Acrylic/Mica 반투명 블러 효과, 창 위치 기억 및 자동 숨김/고정(Pin) 토글을 지원합니다.
* **Win32 네이티브 파싱 & 캐싱**: `IShellLinkW`·`IShellItemImageFactory`로 `.lnk` 대상 경로·인자·256×256 아이콘을 추출하고, 웹 URL 파비콘과 함께 SHA-256 디스크 캐시(`AppLocalData/icons/<hash>.png`)에 저장해 즉시 렌더링합니다.
* **실행 및 탐색 UX**: 그리드/리스트 뷰 전환, 드래그 앤 드롭 순서 재정렬(전체/폴더별 독립 순서 기억), 외부 파일 드롭 등록, `Ctrl + Shift + Enter` 관리자 권한 실행(`runas`), 2D 방향키 내비게이션과 한글 초성 검색을 제공합니다.
* **카테고리 & 바탕화면 스캔**: 폴더별 비밀번호 잠금(SHA-256 해시 검증), 폴더 일괄 실행(`모두 실행`), 개인/공용 바탕화면 일괄 스캔(`SHGetKnownFolderPath`)을 지원합니다.

![DeskDock 메인 런처 화면](/my-blog/images/project_img/deskdock/main-launcher.png)

### 2. 3패널 멀티태스킹 셸 & 실시간 점유 포트 관리
* **Tab 키 유틸리티 패널**: 작업 중 `Tab` 키로 우측 도구 패널을 여닫을 수 있으며, 마우스 휠 가로 스크롤과 양끝 페이드 마스크로 여러 탭을 탐색합니다.
* **실시간 포트 관리자**: Windows에서 점유 중인 TCP/UDP 포트, 프로세스명, PID, 상태(`LISTENING`, `ESTABLISHED`)를 조회하고 검색할 수 있으며, 확인 절차를 거쳐 프로세스를 종료(`taskkill /F /T /PID`)할 수 있습니다.
* **리소스 HUD & 사이드바 위젯**: Win32 커널 API(`GetSystemTimes`, `GlobalMemoryStatusEx`) 기반 실시간 CPU·메모리 배지, 빠른 타이머(프리셋 및 직접 분 입력), 날씨 정보, 상단 통합 웹 검색바(Google / NAVER / YouTube)를 제공합니다.

![3패널 멀티태스킹 셸 및 포트 관리자](/my-blog/images/project_img/deskdock/port-manager.png)

### 3. 프로젝트 개발 서비스 런너 & 실시간 터미널
* **멀티 서비스 일괄 제어**: 프론트엔드·백엔드 등 개발 서비스를 프로젝트 단위로 묶어 작업 디렉토리와 실행 명령어를 등록하고, `전체 시작` / `전체 종료`(자식 프로세스 트리 포함)로 일괄 관리합니다.
* **인라인 로그 & 전체 콘솔 모달**: 카드 하단의 접이식 인라인 미니 터미널에서 `stdout`/`stderr` 로그와 오류 상태를 바로 확인하거나, 전체 화면 터미널 모달에서 로그 검색·자동 스크롤·명령 실행을 수행할 수 있습니다.

![개발 서비스 런너 목록](/my-blog/images/project_img/deskdock/dev-runner.png)
![인라인 미니 터미널 로그](/my-blog/images/project_img/deskdock/dev-runner-inline-log.png)

![전체 화면 실시간 콘솔 터미널 모달](/my-blog/images/project_img/deskdock/dev-runner-terminal.png)

### 4. 클립보드 히스토리 & 임시 일회용 이메일
* **클립보드 히스토리 (`Ctrl + H`)**: 복사한 텍스트를 로컬에 최대 60개까지 저장하고, 자주 쓰는 항목을 상단 고정(Pin)해 비우기 시에도 유지하며 클릭으로 재복사할 수 있습니다.
* **임시 메일 & OTP 수신 (`Ctrl + E`)**: Mail.tm API를 연동해 1클릭 일회용 이메일을 발급하고, 5초 주기 자동 수신함 갱신과 4~8자리 인증번호(OTP) 추출·원클릭 복사를 지원합니다.

![클립보드 히스토리 및 상단 고정](/my-blog/images/project_img/deskdock/clipboard-history.png)
![임시 일회용 이메일 및 수신함](/my-blog/images/project_img/deskdock/temp-mail.png)

### 5. 인코더/디코더, 이미지 OCR & 기타 유틸리티
* **인코더 / 디코더**: Base64, URL, Hex, Escape, 카이사르(ROT13 등) 변환과 결과 스왑, 이미지 → ASCII 아트 변환을 지원합니다.
* **이미지 OCR · AI 번역**: 클립보드 붙여넣기(`Ctrl + V`)나 파일 드롭으로 이미지를 불러와 Gemini API 기반 번역·텍스트 추출(OCR)·요약을 수행합니다.
* **컬러 스포이드 & 빠른 메모 (`Ctrl + M`)**: `EyeDropper` API 기반 화면 색상 추출(HEX/RGB/HSL 변환 및 히스토리), 다중 탭 메모와 인라인 체크박스(`[ ]`) 변환을 제공합니다.

![인코더 / 디코더 및 ASCII 아트 도구](/my-blog/images/project_img/deskdock/encoder-decoder.png)
![이미지 OCR 및 AI 번역·요약 도구](/my-blog/images/project_img/deskdock/image-ocr.png)

### 6. 환경설정 & JSON 데이터 백업/복원
전역 토글 단축키 커스터마이징, Windows 부팅 시 자동 실행(`@tauri-apps/plugin-autostart`), 자동 숨김 및 절전 모드 설정을 제공하며, 카테고리·바로가기·메모·클립보드·서비스 런너 설정 전체를 `.json` 파일로 내보내고 복원할 수 있습니다.

![DeskDock 환경설정 모달](/my-blog/images/project_img/deskdock/settings-modal.png|640)

---

## 기술 스택

| 영역 | 사용 기술 |
| :--- | :--- |
| **Desktop Framework** | Tauri v2 (`tauri-plugin-global-shortcut`, `autostart`, `store`, `single-instance`) |
| **Frontend** | Svelte 5 (Runes), TypeScript 5.7, Vite 6 |
| **Styling & Icons** | Tailwind CSS v4, `@lucide/svelte` |
| **Backend & Native** | Rust, `windows` crate (`Win32_UI_Shell`, `Win32_Graphics_Dwm`, `Win32_System_Com`), `window-vibrancy` |
| **Storage & Imaging** | JSON 로컬 영속화 (`dock-data.json`), `png` / `sha2` 크레이트 (256×256 아이콘 디스크 캐시) |

