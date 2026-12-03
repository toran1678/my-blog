---
title: "ResaleTracker - 국내 중고·리셀 시세 통합 리서치 데스크톱 앱"
date: "2026-03-20"
tags: [Electron, React, TypeScript, FastAPI, SQLite]
excerpt: "KREAM, 번개장터, 중고나라, 구구스, 후루츠패밀리 5개 플랫폼의 매물과 체결 시세를 로컬 환경에서 수집·비교·분석하는 Windows 데스크톱 애플리케이션입니다."
coverImage: "/my-blog/images/project_img/resale-tracker/project-detail.png"
repoUrl: "https://github.com/toran1678/resale-tracker"
period: "2026-02 ~ 2026-03"
language: "TypeScript, Python"
skills: "Electron, React, TypeScript, FastAPI, SQLite, Chart.js"
type: "개인 프로젝트 (데스크톱 앱)"
---

# ResaleTracker

여러 국내 중고·리셀 플랫폼에 흩어져 있는 매물 정보와 체결 가격을 키워드별로 수집하고, 한 화면에서 시세를 비교·분석할 수 있도록 제작한 로컬 Windows 데스크톱 애플리케이션입니다.

---

## 주요 특징

### 1. 키워드별 리서치 프로젝트 관리
관심 품목의 키워드 단위로 리서치 프로젝트를 생성하고, 프로젝트별 총 수집 건수와 마지막 수집 시각을 한눈에 관리할 수 있습니다. 검색을 통한 프로젝트 필터링과 삭제 기능도 제공합니다.

![리서치 프로젝트 목록](/my-blog/images/project_img/resale-tracker/project-list.png)

### 2. 5개 플랫폼 통합 수집 및 선별 저장
**KREAM**, **번개장터**, **중고나라**, **구구스**, **후루츠패밀리** 등 5개 플랫폼의 검색 API 및 페이지 데이터를 연동해 매물·체결 데이터를 수집합니다.

* **플랫폼별 연동 방식**: KREAM, 번개장터(`find_v2`), 중고나라(`v3/search/app`), 구구스(HTML 내장 JSON), 후루츠패밀리(GraphQL)
* **수집 결과 미리보기**: 수집된 항목을 바로 DB에 덮어쓰지 않고 미리보기 모달에서 가격과 날짜를 확인한 뒤, 체크박스로 원하는 매물만 선별해 저장할 수 있습니다.
* **KREAM 인증 관리**: KREAM 토큰 만료(401) 시 앱 내부 인증 모달을 통해 토큰을 갱신할 수 있으며, 개발 환경에서는 Playwright(`kream_auth.py`) 연동도 지원합니다.
* **요청 제어**: 연속 요청 부하를 줄이기 위해 10분 캐시 기반 Kill Switch와 플랫폼별 수집 흐름 제어를 적용했습니다.

![수집 결과 미리보기](/my-blog/images/project_img/resale-tracker/collect-preview.png|560)

### 3. 매물 필터링, 인라인 편집 및 CSV 내보내기
수집된 매물은 KPI 카드(조회 매물 수, 평균 시세, 최저·최고가, 최근 90일 체결 건수)와 함께 테이블 형태로 제공됩니다.

* **다중 필터링**: 플랫폼별 탭(전체, 번개장터, 중고나라, KREAM, 구구스, 후루츠, 즐겨찾기), 키워드 검색, 최소·최대 가격 범위 필터를 조합해 원하는 매물만 추려볼 수 있습니다.
* **데이터 정제 및 편집**: 사이즈 표기 정규화(`normalize_size()`), 테이블 내 인라인 편집, 즐겨찾기 관리, UTF-8 BOM 기반 CSV 내보내기를 지원합니다.

![매물 목록 및 시세 요약 화면](/my-blog/images/project_img/resale-tracker/project-detail.png)

### 4. 기간별 시세·분포 통계 대시보드
수집된 데이터를 바탕으로 **최근 7일 · 30일 · 90일** 기준의 체결 건수와 플랫폼별·사이즈별 통계를 Chart.js 차트로 시각화합니다.

* **플랫폼별 비교**: 평균 가격, 체결 수, 등록 수, 매물 비중 차트
* **사이즈별 분포**: `FREE / S / M / L / XL / XXL` 등 정규화된 사이즈 기준 매물 수 분포

![통계 대시보드 화면](/my-blog/images/project_img/resale-tracker/analytics-dashboard.png)

### 5. 로컬 단일 앱 패키징 및 SQLite 저장
별도의 서버 배포 없이 Windows PC에서 바로 실행할 수 있도록 구성했습니다.

* **로컬 DB**: SQLite(WAL 모드, 외래 키 및 UNIQUE 인덱스 적용)를 사용하며, 앱 실행 시 `%APPDATA%\ResaleTracker` 경로에 데이터를 저장합니다.
* **단일 인스톨러**: Vite로 빌드된 React 정적 파일(`frontend/dist`)과 PyInstaller로 패키징된 FastAPI 실행 파일(`backend/dist/server`)을 Electron 40 + `electron-builder`(NSIS)로 묶어 배포합니다.

---

## 기술 스택

| 영역 | 사용 기술 |
| :--- | :--- |
| **Desktop / Packaging** | Electron 40, `electron-builder` (Windows NSIS), PyInstaller |
| **Frontend** | React 19, TypeScript 5.9, Vite 7, Chart.js (`react-chartjs-2`) |
| **Backend** | Python 3.12+, FastAPI, Uvicorn, Pydantic |
| **Data Collection** | `curl_cffi` (`impersonate="chrome"`), `httpx`, `requests` |
| **Database** | SQLite (WAL 모드) |

