---
title: "뉴스 요약 · 감성 분석 + 주가 예측 & 카카오 알림"
date: "2024-12-10"
tags: [Python, AI, ML]
excerpt: "뉴스 정보 수집/요약 및 감성 분석, 주식 가격을 예측하는 AI 프로그램"
coverImage: "/my-blog/images/project_img/news-stock/img2.png"
repoUrl: "https://github.com/toran1678/news-stock-analysis-system"
period: "2024-09 ~ 2024-12"
language: "Python"
skills: "LSTM, KoBERT, OpenAI API, Kakao API"
type: "개인 프로젝트 (AI/ML 학습)"
---

# 뉴스·주식 분석/요약 자동화 시스템

뉴스 수집 및 요약(NewsAPI, OpenAI), 한국어 감성 분석(네이버 뉴스, KoBERT), 시계열 주가 예측(LSTM), 카카오톡 결과 알림(Kakao API)까지 하나의 흐름으로 연결한 Python 기반 AI/ML 학습 프로젝트입니다.

---

## 주요 특징

### 1. LSTM 기반 주가 예측 및 시각화

- **시계열 데이터 학습**: `FinanceDataReader`로 과거 1년간의 주가 데이터를 불러와 LSTM(Long Short-Term Memory) 모델로 학습한 뒤, 향후 30일 예측 추이를 그래프로 시각화합니다.
- **통합 실행 화면**: 메인 화면에서 종목을 선택해 주가 예측, 키워드 기반 뉴스 감성 분석, 뉴스 검색 화면으로 바로 이동할 수 있습니다.

![메인 화면](/my-blog/images/project_img/news-stock/img1.png|400)
![주가 예측 그래프](/my-blog/images/project_img/news-stock/img2.png|600)

### 2. KoBERT 뉴스 감성 분석 & OpenAI 기사 요약

- **감성 분석**: 네이버 뉴스 검색 결과에 KoBERT 모델을 적용해 키워드 관련 기사의 긍정/부정 감성을 분류합니다.
- **뉴스 검색 및 요약**: NewsAPI와 OpenAI API를 연동해 기업·키워드 관련 뉴스를 조회하고 핵심 내용을 요약합니다.

![뉴스 수집 및 요약 화면](/my-blog/images/project_img/news-stock/img4.png|400)

### 3. Kakao API 예측 결과 알림 전송

주가 예측 분석이 완료되면 Kakao API를 통해 사용자의 카카오톡으로 요약된 예측 결과를 전송합니다.

![카카오톡 메시지 전송 화면](/my-blog/images/project_img/news-stock/img3.png|300)

---

## 기술 스택

| 영역               | 사용 기술                                                       |
| :----------------- | :-------------------------------------------------------------- |
| **AI / ML**        | Python, LSTM (시계열 주가 예측), KoBERT (한국어 뉴스 감성 분석) |
| **Data & Summary** | FinanceDataReader, 네이버 검색 API, NewsAPI, OpenAI API         |
| **Notification**   | Kakao API (카카오톡 메시지 전송)                                |
