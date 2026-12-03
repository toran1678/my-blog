---
title: "개인 포트폴리오 블로그"
date: "2024-10-01"
tags: [React, Vite, JavaScript, Markdown]
excerpt: "React와 Vite를 활용하여 개발한 개인 포트폴리오 블로그입니다. 마크다운 기반 콘텐츠 관리, 다크모드 지원, 반응형 디자인 등의 웹 개발 기술을 적용했습니다."
coverImage: "/my-blog/images/project_img/github-page/blog.png"
demoUrl: "https://toran1678.github.io/my-blog"
repoUrl: "https://github.com/toran1678/my-blog"
period: "2024-10 ~"
language: "JavaScript, HTML, CSS"
skills: "React, Vite, Markdown, CSS Modules"
type: "개인 프로젝트 (포트폴리오 웹사이트)"
---

# React 기반 개인 포트폴리오 블로그

React와 Vite 기반으로 구축한 마크다운 중심 개인 블로그 및 프로젝트 포트폴리오 웹사이트입니다. 별도의 백엔드 서버 없이 정적 마크다운 파일만으로 글과 프로젝트 문서를 관리하고 GitHub Pages로 배포할 수 있도록 구성했습니다.

---

## 주요 특징

### 1. 마크다운 기반 콘텐츠 관리 & 목차 생성

- **Frontmatter 파싱 및 로더**: Vite의 `import.meta.glob`으로 `/src/content/` 하위 마크다운 파일을 불러와 Frontmatter 메타데이터(제목, 날짜, 태그, 요약, 프로젝트 기간 등)를 파싱하고 날짜순으로 정렬합니다.
- **리치 마크다운 렌더링**: `react-markdown`, `remark-gfm`, `rehype-raw`, `react-syntax-highlighter`를 조합해 코드 블록 구문 강조, Admonition 블록, 테이블, 클릭 확대 라이트박스를 지원합니다.
- **플로팅 목차(TOC)**: 본문 헤딩(`h1`~`h3`)을 추출해 스크롤 위치에 따라 현재 섹션을 강조하는 우측 플로팅 목차를 제공합니다.

### 2. 테마 시스템 & 반응형 UI

- **라이트/다크 모드**: CSS 변수와 `ThemeContext`를 통해 시스템 테마 감지와 `localStorage` 기반 테마 유지를 지원합니다.
- **반응형 레이아웃 & 검색**: 데스크톱·모바일 환경에 맞춘 내비게이션과 태그 필터링, 카테고리 분류, 통합 검색(`/search`) 기능을 제공합니다.

### 3. 정적 빌드 및 GitHub Pages 배포

- Vite 정적 번들링을 거쳐 GitHub Pages(`https://toran1678.github.io/my-blog`)로 배포하며, SPA 라우팅 처리를 포함해 바로 접근할 수 있습니다.

---

## 기술 스택

| 영역                        | 사용 기술                                                                        |
| :-------------------------- | :------------------------------------------------------------------------------- |
| **Frontend**                | React 18, Vite 6, React Router DOM 6, CSS Modules                                |
| **Markdown & Highlighting** | `react-markdown`, `remark-gfm`, `rehype-raw`, `react-syntax-highlighter` (Prism) |
| **Deploy**                  | GitHub Pages, GitHub Actions                                                     |
