---
title: "자바 소켓 통신 기반 멀티플레이어 오목 게임"
date: "2024-12-23"
tags: [Game, Java, Socket, MySQL]
excerpt: "Java Socket 통신을 기반으로 개발된 실시간 멀티플레이어 오목 게임입니다. 다중 사용자 환경에서 실시간 채팅, 1대1 채팅, 파일 전송, 사용자 관리 등 다양한 기능을 제공하는 종합적인 게임 플랫폼입니다."
coverImage: "/my-blog/images/project_img/java-omok/game_screen.png"
repoUrl: "https://github.com/toran1678/Java-Socket-Omok"
period: "2024-09 ~ 2024-12"
language: "Java 8+"
skills: "Socket Programming, MySQL, Swing GUI"
type: "개인 프로젝트 (대학교 자바프로그래밍II 과제)"
---

# 자바 소켓 통신 기반 멀티플레이어 오목 게임

Java TCP 소켓 통신과 Swing GUI를 기반으로 구현한 실시간 멀티플레이어 오목 플랫폼입니다. 15×15 오목 대전뿐 아니라 로비·1:1 채팅, 파일 전송, 회원 관리, 관리자 모니터링 도구까지 클라이언트-서버 구조로 통합했습니다.

---

## 주요 특징

### 1. 실시간 멀티플레이어 오목 & 관전자 모드
* **15×15 오목판 & 승리 판정**: 착수 좌표를 서버를 통해 양측 클라이언트에 동기화하며, 가로·세로·대각선 4방향 연속 돌 개수를 검사해 5목 완성 시 승패를 판정합니다.
* **대기실 · 관전 · 전적 관리**: 방 단위 매칭과 관전자 입장을 지원하며, 경기 종료 시 MySQL에 승·패 전적을 반영합니다.

![오목 게임 메인 화면](/my-blog/images/project_img/java-omok/game_screen.png)

### 2. 로비 · 1:1 채팅, 파일 전송 & 부가 기능
* **실시간 커뮤니케이션**: 로비 전체 채팅, 1:1 채팅, 귓속말, 말풍선 UI·채팅창 팔레트, 이모티콘 및 파일 송수신 기능을 구현했습니다.
* **외부 API & UI**: 기상청 공공데이터포털 날씨 정보, 우편번호 검색 API, 배경음악 재생 및 다크모드 전환을 로비에 통합했습니다.

![메인 로비 화면](/my-blog/images/project_img/java-omok/lobby_screen.png)

### 3. 회원 관리, 보안도 검사 & 관리자 도구
* **회원가입 및 인증**: 아이디 중복 확인, 대·소문자/숫자/특수문자 조합 기반 비밀번호 보안도 표시, 프로필 이미지 업로드 및 리사이즈, JavaMail API(Gmail SMTP) 기반 임시 비밀번호 발송을 구현했습니다.
* **관리자 모니터링**: 접속 중인 사용자 모니터링, 강제 퇴장, 채팅 로그 검색, 회원 수정·삭제·복원(`usersTrash`) 기능을 별도 관리자 도구로 제공합니다.

![클라이언트 실행 흐름도](/my-blog/images/project_img/java-omok/client_flowchart.png)
![관리자 도구 처리 흐름도](/my-blog/images/project_img/java-omok/admin_tool_flowchart.png)

![관리자 도구 메인 화면](/my-blog/images/project_img/java-omok/admin_tool_screen.png)

### 4. 멀티스레드 소켓 통신 & MySQL 연동
* **프로토콜 설계**: `MessageDTO`와 `MessageType` 열거형(`CHAT`, `OmokPlaceStone`, `FileTransfer` 등)을 Java 직렬화(`ObjectInputStream`/`ObjectOutputStream`)로 주고받으며, 서버의 `ReceiveThread` 목록을 동기화해 다중 접속을 처리합니다.
* **데이터베이스 관리**: `users`, `chat_logs`, `omok_moves`, `usersTrash` 테이블에 사용자 정보·채팅 기록·착수 로그를 영구 저장합니다.

---

## 기술 스택

| 영역 | 사용 기술 |
| :--- | :--- |
| **Client GUI** | Java Swing, Custom Swing Components (말풍선 채팅, 팔레트, 다크모드) |
| **Server & Network** | Java 8+, TCP Socket, Multi-threading, Java Serialization |
| **Database** | MySQL 8.0 (JDBC, `PreparedStatement`) |
| **External API** | JavaMail API (Gmail SMTP), 기상청 공공데이터포털 API, 우편번호 검색 API |
