# PRD: Personal To-do List Web App

## 1) Product Overview

### 1.1 Product Goal
- 개인 사용자가 할 일을 빠르게 기록하고 완료 여부를 관리할 수 있는 경량 웹 앱을 제공한다.
- 초기 버전은 브라우저 `localStorage` 기반으로 동작한다.
- 추후 데이터 저장소를 `Firebase Firestore`로 확장할 수 있도록 구조를 분리한다.
- 최종 운영 환경은 `Vercel` 배포를 기준으로 한다.

### 1.2 Background
- 개인 생산성 도구는 빠른 입력/확인이 핵심이며, 초기 MVP는 단순하고 안정적으로 제공하는 것이 중요하다.
- 백엔드 없이도 동작 가능한 구조로 시작해 개발 속도를 높이고, 이후 Firestore 연동으로 확장성을 확보한다.

## 2) Target User
- 단일 개인 사용자(1인)
- 협업보다 개인 할 일 기록/완료 관리가 필요한 사용자
- 데스크톱/모바일 브라우저에서 간단하게 사용하는 사용

## 3) Scope

### 3.1 In Scope (MVP)
- 할 일 추가
- 할 일 목록 조회
- 할 일 완료/미완료 토글
- 할 일 삭제
- 전체/진행중/완료 필터
- `localStorage` 저장/복원
- 반응형 기본 UI
- 배포 가능한 프로덕션 빌드 구성

### 3.2 Out of Scope
- 로그인/회원가입/세션 관리
- 권한 관리(역할, 접근 제어)
- 복잡한 CRUD(다중 편집 화면, 대량 일괄 수정, 복합 검색 조건 등)
- 협업/공유, 실시간 공동 편집
- 푸시 알림, 캘린더 연동, 파일 첨부, 고급 통계

## 4) Functional Requirements

### FR-1. Add Todo
- 사용자는 텍스트를 입력해 새 할 일을 추가할 수 있어야 한다.
- 빈 문자열 또는 공백만 포함된 입력은 추가되지 않아야 한다.

### FR-2. List Todos
- 앱은 저장된 할 일 목록을 즉시 렌더링해야 한다.
- 기본 정렬은 생성 순서를 유지한다.

### FR-3. Toggle Completion
- 사용자는 각 항목의 완료 상태를 토글할 수 있어야 한다.
- 상태 변경 후 UI와 저장 데이터가 즉시 일치해야 한다.

### FR-4. Delete Todo
- 사용자는 항목을 삭제할 수 있어야 한다.
- 삭제 후 목록과 저장소 데이터에서 해당 항목이 제거되어야 한다.

### FR-5. Filter
- 사용자는 `전체`, `진행중`, `완료` 필터를 전환할 수 있어야 한다.
- 필터 상태에 따라 목록이 올바르게 반영되어야 한다.

### FR-6. Persistence (localStorage)
- 앱은 상태 변경 시 `localStorage`에 저장해야 한다.
- 새로고침 또는 브라우저 재실행 후 마지막 상태를 복원해야 한다.

### FR-7. Storage Abstraction for Future Firestore
- 저장/조회/수정/삭제 인터페이스를 별도 레이어(예: `TodoRepository`)로 분리해야 한다.
- 초기 구현은 `LocalStorageTodoRepository`를 사용한다.
- 추후 `FirestoreTodoRepository` 추가 시 UI 레이어 변경을 최소화해야 한다.

## 5) Non-Functional Requirements
- TypeScript `strict` 모드에서 타입 오류가 없어야 한다.
- 기본 조작(추가/토글/삭제)은 사용자 입력 후 체감 지연 없이 동작해야 한다.
- 주요 로직은 단위 테스트 또는 컴포넌트 테스트로 검증되어야 한다.
- 최신 Chromium 기반 브라우저에서 정상 동작해야 한다.
- Vercel 배포 후 프로덕션 환경에서 핵심 기능이 동일하게 동작해야 한다.

## 6) Data Model (MVP)
- `Todo`
  - `id: string`
  - `title: string`
  - `completed: boolean`
  - `createdAt: number`

## 7) UX Requirements
- 첫 화면에서 바로 입력/추가 가능해야 한다.
- 항목별 완료 토글과 삭제 액션이 직관적으로 노출되어야 한다.
- 필터 전환은 한 번의 클릭/탭으로 가능해야 한다.
- 모바일 뷰(좁은 화면)에서도 텍스트 가독성과 클릭 영역이 유지되어야 한다.

## 8) Release Plan

### Phase 1 (MVP)
- localStorage 기반 To-do 기능 완성
- 테스트 작성 및 통과
- Vercel 1차 배포

### Phase 2 (Expansion)
- Firestore 저장소 구현
- 저장소 전환 설정(환경변수/플래그) 추가
- 기존 UI 코드 변경 최소화 검증

## 9) Acceptance Criteria (Definition of Done)
- [ ] 할 일 추가/조회/완료토글/삭제가 정상 동작한다.
- [ ] 전체/진행중/완료 필터가 정상 동작한다.
- [ ] 새로고침 후에도 데이터가 유지된다(`localStorage`).
- [ ] TypeScript strict 모드에서 오류가 없다.
- [ ] 핵심 로직 테스트가 통과한다.
- [ ] Vercel 배포 URL에서 기능이 정상 동작한다.

## 10) Risks and Mitigations
- `localStorage` 용량 제한
  - 대응: MVP 범위에서는 텍스트 중심 데이터만 저장
- Firestore 전환 시 모델 불일치 가능성
  - 대응: 저장소 인터페이스 및 공통 도메인 모델을 먼저 고정
- 배포 환경 변수 누락
  - 대응: 환경 변수 템플릿 및 배포 체크리스트 문서화
