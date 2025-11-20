# 📝 메모 앱 (Memo App)

**핸즈온 실습용 Next.js 메모 애플리케이션**

Supabase 기반의 완전한 CRUD 기능을 갖춘 메모 앱으로, MCP 연동 및 GitHub PR 생성 실습의 기반이 되는 프로젝트입니다.

## 🚀 주요 기능

- ✅ 메모 생성, 읽기, 수정, 삭제 (CRUD)
- 📂 카테고리별 메모 분류 (개인, 업무, 학습, 아이디어, 기타)
- 🏷️ 태그 시스템으로 메모 태깅
- 🤖 **AI 태그 자동 생성** - Gemini API를 활용한 스마트 태그 생성
- 🔍 제목, 내용, 태그 기반 실시간 검색
- 📱 반응형 디자인 (모바일, 태블릿, 데스크톱)
- 💾 Supabase 데이터베이스 기반 데이터 저장
- 🤖 AI 요약 기능 (Gemini API) - 요약 내용이 데이터베이스에 저장됨
- 🎨 모던한 UI/UX with Tailwind CSS

## 🛠 기술 스택

- **Framework**: Next.js 15.4.4 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: Supabase (PostgreSQL)
- **AI**: Google Gemini API
- **State Management**: React Hooks (useState, useEffect, useMemo)
- **Package Manager**: npm

## 📦 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 환경 변수를 설정하세요:

```bash
# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

`.env.example` 파일을 참고하세요.

### 3. Supabase 프로젝트 설정

1. [Supabase](https://supabase.com)에서 새 프로젝트를 생성하세요.
2. 프로젝트 설정에서 API URL과 anon key를 복사하여 `.env.local`에 설정하세요.
3. 마이그레이션이 자동으로 적용되어 `memos`와 `memo_summaries` 테이블이 생성됩니다.

### 4. 개발 서버 실행

```bash
npm run dev
```

### 5. 브라우저 접속

```
http://localhost:3000
```

## 📁 프로젝트 구조

```
memo-app/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── memos/
│   │   │       └── summary/      # AI 요약 API
│   │   ├── globals.css          # 글로벌 스타일
│   │   ├── layout.tsx           # 루트 레이아웃
│   │   └── page.tsx             # 메인 페이지
│   ├── components/
│   │   ├── MemoForm.tsx         # 메모 생성/편집 폼
│   │   ├── MemoItem.tsx         # 개별 메모 카드
│   │   ├── MemoList.tsx         # 메모 목록 및 필터
│   │   └── MemoViewer.tsx       # 메모 상세 보기 (AI 요약 포함)
│   ├── hooks/
│   │   └── useMemos.ts          # 메모 관리 커스텀 훅
│   ├── lib/
│   │   └── supabaseClient.ts    # Supabase 클라이언트
│   ├── services/
│   │   └── memoService.ts       # 메모 CRUD 서비스
│   ├── types/
│   │   └── memo.ts              # 메모 타입 정의
│   └── utils/
│       ├── localStorage.ts      # LocalStorage 유틸리티 (레거시)
│       └── seedData.ts          # 샘플 데이터 시딩
└── README.md                    # 프로젝트 문서
```

## 💡 주요 컴포넌트

### MemoItem

- 개별 메모를 카드 형태로 표시
- 편집/삭제 액션 버튼
- 카테고리 배지 및 태그 표시
- 날짜 포맷팅 및 텍스트 클램핑

### MemoForm

- 메모 생성/편집을 위한 모달 폼
- 제목, 내용, 카테고리, 태그 입력
- 태그 추가/제거 기능
- 폼 검증 및 에러 처리

### MemoList

- 메모 목록 그리드 표시
- 실시간 검색 및 카테고리 필터링
- 통계 정보 및 빈 상태 처리
- 반응형 그리드 레이아웃

## 📊 데이터 구조

```typescript
interface Memo {
  id: string // 고유 식별자
  title: string // 메모 제목
  content: string // 메모 내용
  category: string // 카테고리 (personal, work, study, idea, other)
  tags: string[] // 태그 배열
  createdAt: string // 생성 날짜 (ISO string)
  updatedAt: string // 수정 날짜 (ISO string)
}
```

## 🗄️ 데이터베이스 스키마

### memos 테이블
- `id` (UUID, Primary Key)
- `title` (TEXT)
- `content` (TEXT)
- `category` (TEXT)
- `tags` (TEXT[])
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)

### memo_summaries 테이블
- `id` (UUID, Primary Key)
- `memo_id` (UUID, Foreign Key → memos.id)
- `summary` (TEXT)
- `provider` (TEXT, 기본값: 'gemini')
- `generated_at` (TIMESTAMPTZ)

## 🎯 실습 시나리오

이 프로젝트는 다음 3가지 실습의 기반으로 사용됩니다:

### 실습 1: Supabase MCP 마이그레이션 ✅ (완료)

- LocalStorage → Supabase 데이터베이스 전환
- MCP를 통한 자동 스키마 생성
- 기존 데이터 무손실 마이그레이션
- AI 요약 데이터베이스 저장 기능 추가
- AI 태그 자동 생성 기능 추가

### 실습 2: 기능 확장 + GitHub PR (60분)

- 메모 즐겨찾기 기능 추가
- Cursor Custom Modes로 PR 생성
- 코드 리뷰 및 협업 실습

### 실습 3: Playwright MCP 테스트 (45분)

- E2E 테스트 작성
- 브라우저 자동화 및 시각적 테스트
- 성능 측정 및 리포트

자세한 실습 가이드는 강의자료를 참고하세요.

## 🎨 샘플 데이터

마이그레이션 실행 시 6개의 샘플 메모가 자동으로 데이터베이스에 삽입됩니다:

- 프로젝트 회의 준비 (업무)
- React 18 새로운 기능 학습 (학습)
- 새로운 앱 아이디어: 습관 트래커 (아이디어)
- 주말 여행 계획 (개인)
- 독서 목록 (개인)
- 성능 최적화 아이디어 (아이디어)

## 🔄 로컬스토리지에서 Supabase로 마이그레이션

기존 로컬스토리지 데이터가 있는 경우, 수동으로 마이그레이션할 수 있습니다:

1. 브라우저 개발자 도구에서 로컬스토리지 데이터 확인
2. Supabase 대시보드에서 직접 데이터 삽입
3. 또는 마이그레이션 스크립트 작성 (선택사항)

## 🔧 개발 가이드

### 메모 CRUD 작업

```typescript
// useMemos 훅 사용 예시
const {
  memos, // 필터링된 메모 목록
  loading, // 로딩 상태
  error, // 에러 상태
  createMemo, // 메모 생성 (비동기)
  updateMemo, // 메모 수정 (비동기)
  deleteMemo, // 메모 삭제 (비동기)
  searchMemos, // 검색
  filterByCategory, // 카테고리 필터링
  stats, // 통계 정보
} = useMemos()

// 비동기 작업 예시
const handleCreate = async () => {
  try {
    await createMemo(formData)
    // 성공 처리
  } catch (error) {
    // 에러 처리
  }
}
```

### Supabase 서비스 직접 사용

```typescript
import { memoService } from '@/services/memoService'

// 모든 메모 가져오기
const memos = await memoService.getAllMemos()

// 메모 추가
const newMemo = await memoService.createMemo(formData)

// 메모 검색
const results = await memoService.searchMemos('React')
```

### AI 태그 생성 기능 사용

```typescript
// useMemos 훅에서 AI 태그 생성
const { generateTags, generatingTags } = useMemos()

// 태그 생성 (제목과 내용 기반)
const tags = await generateTags('메모 제목', '메모 내용', memoId)

// 생성된 태그는 자동으로 데이터베이스에 저장됩니다
```

**사용 방법:**
1. 메모 작성 폼에서 제목과 내용을 입력합니다
2. "AI 태그 생성" 버튼을 클릭합니다
3. Gemini API가 메모 내용을 분석하여 3-5개의 태그를 자동 생성합니다
4. 생성된 태그는 폼의 태그 목록에 자동으로 추가됩니다
5. 메모 저장 시 태그도 함께 데이터베이스에 저장됩니다

## 🚀 배포

### Vercel 배포

```bash
npm run build
npx vercel --prod
```

### Netlify 배포

```bash
npm run build
# dist 폴더를 Netlify에 드래그 앤 드롭
```

## 📄 라이선스

MIT License - 학습 및 실습 목적으로 자유롭게 사용 가능합니다.

## 🤝 기여

이 프로젝트는 교육용으로 제작되었습니다. 개선사항이나 버그 리포트는 이슈나 PR로 제출해 주세요.

---

**Made with ❤️ for hands-on workshop**
