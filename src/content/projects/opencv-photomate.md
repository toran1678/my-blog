---
title: "OpenCV 기반 이미지 편집 프로그램 PhotoMate"
date: "2024-12-01"
tags: [OpenCV, PyQt5, Python]
excerpt: "OpenCV와 PyQt5를 활용하여 개발된 포토샵과 유사한 기능을 제공하는 이미지 편집 프로그램입니다. 다양한 필터, 그리기 도구, 고급 이미지 처리 기능을 통합한 종합적인 이미지 편집 솔루션입니다."
coverImage: "/my-blog/images/project_img/opencv-photomate/main.png"
repoUrl: "https://github.com/toran1678/PhotoMate"
period: "2024-09 ~ 2024-12"
language: "Python 3.7+"
skills: "OpenCV, PyQt5, NumPy"
type: "개인 프로젝트 (컴퓨터 비전 학습)"
---

# OpenCV 기반 이미지 편집 프로그램 PhotoMate

OpenCV와 PyQt5를 결합해 이미지 기본 편집, 그리기 도구, 필터링, 전경/배경 분리 및 특징 검출 기능을 데스크톱 GUI 환경에 구현한 이미지 편집 프로그램입니다.

---

## 주요 특징

### 1. 파일 입출력 · 히스토리 & 기본 편집 UI

- **이미지 I/O 및 캔버스**: PNG, JPG, BMP, GIF 포맷 로딩·저장 및 사용자 지정 크기의 빈 캔버스 생성을 지원하며, OpenCV BGR과 PyQt RGB 색 공간 변환과 ROI 기반 자르기, 10%~200% 확대/축소를 처리합니다.
- **작업 히스토리**: 작업 스택 기반으로 되돌리기(Undo) 및 다시 실행(Redo)을 지원합니다.

![PhotoMate 메인 화면](/my-blog/images/project_img/opencv-photomate/main.png)

### 2. 그리기 도구 & 컬러 팔레트 시스템

- **브러시 및 도형**: 자유 곡선 펜과 선·원·삼각형·사각형 도형, 텍스트 삽입을 지원하며 마우스 드래그 중 임시 캔버스로 실시간 미리보기를 렌더링합니다.
- **팔레트 & 컨텍스트 메뉴**: 브러시 색상·굵기 조절 UI와 함께 우클릭 컨텍스트 메뉴에서 되돌리기, 뒤집기, 저장 등 빠른 작업을 제공합니다.

![그리기 도구 사용 화면](/my-blog/images/project_img/opencv-photomate/drawing_tools.png)
![컬러 팔레트 및 브러시 설정](/my-blog/images/project_img/opencv-photomate/palette_system.png)

### 3. 필터 효과 · 세그멘테이션 & 이미지 합성

- **기본/아티스틱 필터**: 흑백 변환, 블러, 모자이크, 어댑티브 쓰레시홀드, 볼록 렌즈/방사 왜곡, 리퀴파이, 스케치/페인팅 효과를 제공합니다.
- **배경 분리 및 합성**: 사각형 영역 지정 기반 GrabCut 전경 분리, 마커 기반 Watershed 영역 분할, 크로마키 배경 제거 및 알파 블렌딩 합성을 구현했습니다.

![다양한 필터 효과 메뉴](/my-blog/images/project_img/opencv-photomate/filter_effect_menu.png)

![그랩컷 배경 분리](/my-blog/images/project_img/opencv-photomate/grabcut.png)
![스케치 필터 효과](/my-blog/images/project_img/opencv-photomate/sketch.png)

![알파 블렌딩 이미지 합성](/my-blog/images/project_img/opencv-photomate/alpha_blending.png)
![Canny 엣지 검출](/my-blog/images/project_img/opencv-photomate/edge_detection.png)

### 4. 컴퓨터 비전 특징 검출 · 파노라마 & 패키징

- **특징 검출 및 매칭**: Canny 엣지, 시-토마스 코너, FAST, Blob 검출과 템플릿/ORB 특징 매칭, Flood Fill 채우기, 문서 원근 변환을 지원합니다.
- **파노라마 스티칭**: SIFT 특징점과 BFMatcher 매칭, RANSAC 호모그래피 변환(`warpPerspective`)으로 여러 이미지를 파노라마로 결합하며, PyInstaller로 실행 파일 패키징을 구성했습니다.

![특징 검출 메뉴](/my-blog/images/project_img/opencv-photomate/detection_menu.png)
![우클릭 컨텍스트 메뉴](/my-blog/images/project_img/opencv-photomate/context_menu.png)

---

## 기술 스택

| 영역                      | 사용 기술                                                               |
| :------------------------ | :---------------------------------------------------------------------- |
| **Desktop GUI**           | Python 3.7+, PyQt5 5.15                                                 |
| **Image Processing & CV** | OpenCV 4.10 (`GrabCut`, `Watershed`, `Canny`, `SIFT`, `ORB`), NumPy 2.0 |
| **Packaging**             | PyInstaller 6.11                                                        |
