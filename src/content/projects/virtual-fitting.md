---
title: "AI 기반 가상 피팅 및 커뮤니티 서비스 Fashion Guys"
date: "2025-12-26"
tags: [AI, Virtual Fitting, FastAPI, React, OOTDiffusion, DensePose, Python, MySQL]
excerpt: "OOTDiffusion을 활용한 AI 가상 피팅 기술과 소셜 네트워킹을 결합한 차세대 패션 플랫폼입니다. 실제 의류를 착용하지 않고도 AI가 생성한 가상 피팅 결과를 미리 확인하고, 다른 사용자들과 패션 콘텐츠를 공유·소통할 수 있는 종합 패션 서비스입니다."
coverImage: "/my-blog/images/project_img/virtual-fitting/main.png"
repoUrl: "https://github.com/toran1678/VirtualFitting"
period: "2025-03 ~ 2025-12"
language: "Python 3.10+, JavaScript (React 19)"
skills: "FastAPI, React, OOTDiffusion, DensePose, MySQL, Redis, Docker"
type: "팀 프로젝트 (캡스톤 디자인)"
---

# AI 기반 가상 피팅 및 커뮤니티 서비스 Fashion Guys

딥러닝 기반 가상 의류 피팅 기능과 패션 소셜 커뮤니티를 결합한 풀스택 웹 플랫폼입니다. 사용자는 인물 사진과 의류를 선택해 가상 착용 결과를 확인하고, 배경 커스터마이징과 개인 옷장 관리, 피드 공유까지 한 서비스에서 이용할 수 있습니다.

![Fashion Guys 메인 화면](/my-blog/images/project_img/virtual-fitting/main.png|560)

---

## 주요 특징

### 1. 다중 AI 가상 피팅 & 비동기 작업 처리
* **3가지 피팅 옵션 지원**: 서버에 직접 배포한 고품질 로컬 모델(**OOTDiffusion** HD/DC 모드, 결과 4장 생성)과 빠른 확인용 클라우드 모델(**Change Clothes AI**, **Leffa AI** Gradio API)을 선택할 수 있습니다.
* **4단계 전처리 파이프라인**: 인물 이미지에서 **DensePose**(3D 표면 UV 맵), **Human Parsing**(ATR/LIP 20개 신체 클래스 분할), **OpenPose**(18개 관절 키포인트), **Rembg**(U²-Net 기반 의류 마스크)를 추출해 OOTDiffusion 입력 형식으로 통합했습니다.
* **Redis 비동기 작업 큐**: 2~3분이 소요되는 로컬 AI 추론 요청으로 API 서버가 블로킹되지 않도록 Redis 작업 큐와 백그라운드 워커(`OOTDWorker`)를 분리하고 상태 폴링으로 진행 상황을 표시합니다.

| 피팅 옵션 | 사용 모델 | 처리 시간 | 특징 |
| :--- | :--- | :--- | :--- |
| **고품질 피팅** | OOTDiffusion (로컬 배포) | 2~3분 | 상체(HD)/전신(DC) 모드, 4개 결과 이미지 생성 |
| **빠른 피팅 1** | Change Clothes AI (Gradio API) | 30초 내 | 상체·하체·전신 빠른 확인 |
| **빠른 피팅 2** | Leffa AI (Gradio API) | 30초 내 | 빠른 피팅 옵션 중 높은 출력 품질 |

![AI 전처리 파이프라인](/my-blog/images/project_img/virtual-fitting/preprocessing.png|560)

![인물 이미지 관리](/my-blog/images/project_img/virtual-fitting/person.png)
![의류 선택 화면](/my-blog/images/project_img/virtual-fitting/clothes.png)

![가상 피팅 설정 화면](/my-blog/images/project_img/virtual-fitting/virtual-fitting.png)
![가상 피팅 결과 화면](/my-blog/images/project_img/virtual-fitting/virtual-fitting2.png)

### 2. 배경 커스터마이징 & 커스텀 의류 옷장
* **배경 교체**: 생성된 가상 피팅 결과에서 Rembg로 인물만 분리한 뒤 단색 HEX 컬러, 기본 제공 배경, 사용자 업로드 이미지로 알파 블렌딩 합성을 수행합니다.
* **커스텀 의류 & 옷장**: 사용자가 직접 업로드한 의류 사진의 배경을 자동 제거한 뒤 상의·하의·드레스 카테고리로 분류해 개인 옷장에 저장하고 피팅에 재사용할 수 있습니다.

![배경 커스터마이징 화면](/my-blog/images/project_img/virtual-fitting/background-custom.png|640)

![커스텀 의류 생성 화면](/my-blog/images/project_img/virtual-fitting/custom-clothes.png)
![개인 옷장 관리 화면](/my-blog/images/project_img/virtual-fitting/wardrobe.png)

### 3. 소셜 피드 · 팔로우 시스템 & 마이페이지
* **소셜 피드**: 최대 10장의 다중 이미지 캐러셀, 87종 스티커, 댓글·대댓글, 좋아요 및 무한 스크롤 피드 탐색을 지원합니다.
* **공개/비공개 팔로우 & 마이페이지**: 비공개 계정의 팔로우 요청 승인·거부 워크플로와 팔로워/팔로잉, 인물·의류·내 피드 통합 관리 대시보드를 제공합니다.

![소셜 피드 타임라인](/my-blog/images/project_img/virtual-fitting/feeds.jpg)
![피드 작성 화면](/my-blog/images/project_img/virtual-fitting/create-feed.png)

![팔로우 목록 관리](/my-blog/images/project_img/virtual-fitting/follow.png)
![팔로우 요청 승인 화면](/my-blog/images/project_img/virtual-fitting/follow2.png)

![마이페이지 대시보드](/my-blog/images/project_img/virtual-fitting/my-page.png|500)

### 4. 회원 인증 · DB 스키마 & 시스템 아키텍처
* **인증 및 보안**: Gmail SMTP 이메일 인증 회원가입, Kakao OAuth 2.0 소셜 로그인, bcrypt 비밀번호 암호화 및 Redis 기반 쿠키 세션 관리를 적용했습니다.
* **아키텍처 & DB 설계**: Nginx 리버스 프록시, FastAPI 백엔드, Redis 워커, React 19 프론트엔드를 Docker Compose로 구성했으며, MySQL 8.0 기반 16개 테이블(크롤링 의류 2만+ 건, 피드, 팔로우, 가상 피팅 이력 등)을 설계했습니다.

![이메일 인증 회원가입](/my-blog/images/project_img/virtual-fitting/create-account.png)
![회원가입 정보 입력 단계](/my-blog/images/project_img/virtual-fitting/create-account2.png)

![카카오 소셜 로그인](/my-blog/images/project_img/virtual-fitting/kakao-register.png|420)

![전체 시스템 아키텍처](/my-blog/images/project_img/virtual-fitting/architecture.png)
![MySQL 데이터베이스 ERD](/my-blog/images/project_img/virtual-fitting/db.png)

---

## 서비스 구성 및 기술 스택

| 영역 | 사용 기술 |
| :--- | :--- |
| **Frontend** | React 19, React Router DOM 7, Axios, `@gradio/client`, Kakao SDK, CSS Modules |
| **Backend** | Python 3.10+, FastAPI, Uvicorn, SQLAlchemy, Pydantic, Redis (비동기 작업 큐 · 세션) |
| **AI / Vision** | PyTorch, OOTDiffusion, DensePose, Human Parsing (ATR/LIP), OpenPose, Rembg, OpenCV, Pillow |
| **Database & Infra** | MySQL 8.0, Docker & Docker Compose, Nginx |
