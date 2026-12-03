---
title: "JSP 기반 맛집 추천 커뮤니티 플랫폼 (맛스팟)"
date: "2025-07-20"
tags: [Java, JSP, Servlet, MySQL]
excerpt: "JSP/Servlet을 기반으로 개발된 맛집 추천 커뮤니티 웹 애플리케이션입니다. 카카오 지도 API 연동, 이메일 인증, 관리자 시스템 등 다양한 기능을 제공하는 종합적인 웹 플랫폼입니다."
coverImage: "/my-blog/images/project_img/jsp-matjip/matjip_map.png"
repoUrl: "https://github.com/toran1678/jsp-matjip-community"
period: "2025-04 ~ 2025-07"
language: "Java 21, JSP, JavaScript"
skills: "JSP/Servlet, MySQL, Kakao Map API, SMTP"
type: "개인 프로젝트 (웹&앱 프로그래밍 과제)"
---

# JSP 기반 맛집 추천 커뮤니티 플랫폼 (맛스팟)

JSP/Servlet MVC 아키텍처로 구현한 위치 기반 맛집 추천 커뮤니티 웹 애플리케이션입니다. 카카오 지도 API를 이용한 맛집 탐색 및 클러스터링, 이메일 인증, 게시판·댓글 소통, Chart.js 기반 관리자 통계를 한 플랫폼에 구성했습니다.

---

## 주요 특징

### 1. 카카오 지도 기반 검색 & 마커 클러스터링

- **지도 탐색 및 필터링**: 카카오 지도 API를 연동해 등록된 맛집 위치를 마커로 표시하고, 음식 종류·지역 조건으로 지도를 필터링합니다.
- **클러스터링 & 키 보안**: 인접한 마커를 클러스터로 묶어 탐색 가독성을 높였으며, API 키는 `config.properties`로 분리해 별도 서블릿(`/apiKey`)에서 동적으로 로드하도록 구현했습니다.

![지도 검색 및 클러스터링 화면](/my-blog/images/project_img/jsp-matjip/matjip_map.png)

### 2. 맛집 게시물 작성 & 커뮤니티 소통

- **게시물 작성·이미지 업로드**: 카카오 지도 장소 검색과 연계해 식당 위치와 음식 종류를 선택하고 사진과 후기를 등록합니다.
- **목록 탐색 & 상호작용**: 키워드(제목·내용·식당명)·음식 종류 필터링, 최신/인기순 정렬, 페이지네이션과 함께 좋아요 및 댓글 기능을 제공합니다.

![게시물 작성 화면](/my-blog/images/project_img/jsp-matjip/matjip_post.png)
![맛집 게시판 목록 화면](/my-blog/images/project_img/jsp-matjip/matjip_posts.png)

### 3. 이메일 인증 & 보안 처리

- **회원가입 인증**: Jakarta Mail API(Gmail SMTP)로 6자리 인증코드를 발송해 본인 확인을 진행합니다.
- **MVC 보안 기본기**: `PreparedStatement`로 SQL Injection을 방지하고, 세션 기반 인증과 관리자 페이지 CSRF 토큰, 민감 설정 파일(`config.properties`) 분리를 적용했습니다.

### 4. 관리자 대시보드 & Chart.js 통계 시각화

- **현황 시각화**: 막대·도넛·라인 차트를 통해 월별 게시물 추이, 음식 종류별 분포, 시간대별 활동량을 시각화합니다.
- **운영 관리**: 사용자 및 게시물 목록 조회·검색·삭제 관리 기능을 제공합니다.

![관리자 대시보드 화면](/my-blog/images/project_img/jsp-matjip/matjip_admin.png)

---

## 기술 스택

| 영역               | 사용 기술                                         |
| :----------------- | :------------------------------------------------ |
| **Backend & View** | Java 21, JSP/Servlet, JSTL, Apache Tomcat 10.1    |
| **Frontend**       | HTML5, CSS3, JavaScript, Chart.js, Font Awesome   |
| **Database**       | MySQL 8.0 (`users`, `posts`, `comments`, `likes`) |
| **External API**   | Kakao Map API, Jakarta Mail API (Gmail SMTP)      |
