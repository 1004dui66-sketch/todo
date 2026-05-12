## 실행

```bash
npm run dev
```

## Firebase 설정

Todo 저장소는 Firebase 설정이 있으면 Firestore를 사용하고, 없으면 localStorage로 자동 fallback 됩니다.

1. Firebase 콘솔에서 프로젝트 생성
2. `Build > Firestore Database`에서 데이터베이스 생성 (테스트 모드로 시작 가능)
3. `Project settings > General > Your apps`에서 Web 앱 등록
4. 발급된 config 값을 `.env.local`에 추가

`.env.local` 예시:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

## Firebase Auth (익명 로그인)

이 프로젝트는 Firebase 사용 시 앱 시작 시점에 익명 로그인을 자동 수행합니다.

추가 설정:
1. Firebase 콘솔 > `Build > Authentication`
2. `Sign-in method` 탭에서 `Anonymous` 활성화

## Firestore 보안 규칙 (강화)

루트의 `firestore.rules`를 사용해 배포하세요. 이 규칙은 인증된 사용자 본인(`userId == request.auth.uid`)의 todo만 읽기/수정/삭제할 수 있게 제한합니다.

배포 예시:

```bash
firebase deploy --only firestore:rules
```
