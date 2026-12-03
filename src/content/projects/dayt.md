---
title: "DayT - AI 데이트 코스 설계 & 실시간 공동 편집 플랫폼"
date: "2026-11-30"
tags: [Next.js, Spring Boot, FastAPI, PostGIS, Gemini]
excerpt: "맛집·카페·전시·액티비티 반경 탐색과 블로그 기반 품질 검증, Gemini AI 데이트 코스 설계, WebSocket 실시간 공동 편집, 데이트 일기장을 하나의 모노레포로 구현한 웹 서비스입니다."
coverImage: "/my-blog/images/project_img/dayt/spot-explore.png"
demoUrl: "https://dayt.date"
repoUrl: "https://github.com/toran1678/dayT"
period: "2026-09 ~ 2026-11"
language: "TypeScript, Java, Python"
skills: "Next.js 16, TypeScript, Spring Boot 4.1, PostGIS, Redis, FastAPI, Gemini API"
type: "개인 프로젝트 (풀스택 웹 서비스)"
---

# DayT

데이트 장소 탐색부터 예산·테마에 맞춘 AI 코스 설계, 커플 간 실시간 코스 공동 편집, 데이트 일기장 및 커플 캐릭터 성장 기능까지 한곳에 연결한 풀스택 웹 플랫폼입니다. (`web/`, `backend/`, `ai-service/` 멀티 서비스 모노레포 구성)

---

## 주요 특징

### 1. 다원 장소 수집 및 PostGIS 기반 반경 탐색
* **멀티 소스 장소 연동**: 카카오 로컬 API와 네이버 지역 검색 API(`sort=comment`)를 조합해 맛집·카페·전시·액티비티 장소를 수집하고, 한국관광공사 TourAPI 행사·축제 데이터를 주기적으로 DB에 동기화합니다.
* **블로그 기반 품질 스코어링**: 네이버 블로그 검색 API를 병렬 호출해 상호·지역 일치율, 협찬/체험단 비율, 최근 180일 활동성 비율을 반영한 품질 점수를 산출하며, Redis 및 PostgreSQL 캐싱으로 중복 호출을 줄였습니다.
* **지역·지하철역 자동완성 & 지도 탐색**: 전국 1~3단계 행정구역(5,351건)과 도시철도역(944개) 시드 데이터 및 PostGIS(`ST_DWithin`) 반경 조회를 결합했으며, Google Maps JS API와 OpenStreetMap 타일 프록시를 함께 지원합니다.

![데이트 장소 탐색 및 코스 큐레이션 화면](/my-blog/images/project_img/dayt/spot-explore.png)

### 2. 테마·예산 맞춤형 Gemini AI 코스 설계
* **AI 추천 마이크로서비스 (`ai-service`)**: 검증된 장소 후보군을 바탕으로 테마, 1인 예산, 시간대(`HALF_DAY` · `EVENING` · `ALL_DAY`), 무드 키워드를 조합해 이동 동선·예상 비용·체류 시간·방문 팁을 생성합니다.
* **품질 가드 & 폴백 처리**: 프랜차이즈 카페 감점, 시간대별 카페/식당 수 상한, 액티비티 세부 업종 중복 방지 가드를 적용하고, 응답 조립 단계에서 환각 ID를 걸러내며 AI 미응답 시 백엔드(`CourseService`) 폴백 동선을 제공합니다.

### 3. 실시간 공동 편집 & 커플 기록 공간
* **WebSocket / STOMP 협업**: 생성한 데이트 코스를 상대방과 실시간으로 함께 수정하고 관리할 수 있습니다.
* **커플 공간 & 데이트 일기장**: OAuth2/JWT 인증 및 커플 연동을 기반으로 데이트 기록을 남기는 일기장(`diaries`)과 커플 캐릭터 성장 기능(`together`)을 제공합니다.

---

## 서비스 구성 및 기술 스택

| 영역 | 역할 | 사용 기술 |
| :--- | :--- | :--- |
| **Web (`web/`)** | 대시보드 · 모바일 반응형 웹 클라이언트 | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, `openapi-typescript` |
| **Backend (`backend/`)** | API · 인증 · 공간 검색 · 실시간 협업 서버 | Java 21, Spring Boot 4.1, JPA + Hibernate Spatial (PostGIS), Flyway, Spring Security (OAuth2 / JWT), WebSocket (STOMP) |
| **AI Service (`ai-service/`)** | AI 코스 조합 · 장소 요약 마이크로서비스 | Python 3.12, FastAPI, Pydantic v2, `google-genai` |
| **Infra & Data** | 공간 데이터베이스 · 캐시 · API 명세 | PostgreSQL 16 (PostGIS 3.4), Redis 7, Docker Compose, OpenAPI 3.0 |

