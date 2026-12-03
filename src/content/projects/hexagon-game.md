---
title: "Hexagon Game"
date: "2018-01-01"
tags: [Game, Unity, C#, Mobile]
excerpt: "Unity로 개발한 모바일 회전 피하기 게임입니다. 플레이어는 중앙을 중심으로 회전하며 구멍이 있는 육각형 장애물을 피해야 합니다."
coverImage: "/my-blog/images/project_img/hexagon-game/game_screen.png"
period: "2018-03 ~ 2018-05"
language: "C#"
skills: "Unity, C#, Unity 2D Physics"
type: "개인 프로젝트 (SW 개발자 대회 출품작)"
---

# Hexagon Game

SW 개발자 대회 참가를 위해 Unity 엔진으로 제작한 모바일 회전 회피 게임입니다. 화면 중앙의 원을 중심으로 회전하면서 사방에서 수축해 오는 육각형 장애물의 열린 틈으로 빠져나가는 아케이드 방식의 2D 게임입니다.

---

## 주요 특징

### 1. 원형 회전 이동 및 크로스 입력 제어
* **중심축 회전**: `RotateAround`를 이용해 플레이어가 화면 중앙을 기준으로 시계·반시계 방향으로 회전하도록 구현했습니다.
* **모바일 터치 & 키보드 지원**: 모바일에서는 화면 좌·우 터치 영역을 구분해 회전하며, 데스크톱 테스트 환경에서는 방향키 입력을 함께 지원합니다.

### 2. 육각형 장애물 스폰 및 점진적 난이도
* **장애물 생성기(`Spawner`)**: 일정 간격으로 육각형 프리팹을 생성하고 카메라·장면을 회전시켜 속도감을 더했습니다.
* **수축 및 소멸(`Hexagon`)**: 각 육각형은 랜덤한 초기 회전값으로 생성된 뒤 크기가 일정 속도(`shrinkSpeed`)로 줄어들며, 기준 크기 이하가 되면 자동으로 제거됩니다.

### 3. 충돌 감지, 점수 저장 & 씬 전환
* **레이어 기반 충돌 처리**: Unity 2D Physics의 `OnTriggerEnter2D`로 장애물 레이어 충돌 시 게임을 정지하고 메뉴를 노출합니다.
* **최고 점수 기록 & 씬 관리**: `PlayerPrefs`로 로컬 최고 점수를 저장·불러오며, `SceneManager`로 시작·플레이·재시작 씬을 전환합니다.

---

## 기술 스택

| 영역 | 사용 기술 |
| :--- | :--- |
| **Game Engine** | Unity (Unity 2D Physics, Unity UI System, `SceneManager`) |
| **Language** | C# |
| **Storage & Deploy** | `PlayerPrefs` (로컬 점수 저장), Google Play Store 빌드·배포 |
