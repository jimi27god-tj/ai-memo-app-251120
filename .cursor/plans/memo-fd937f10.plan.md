<!-- fd937f10-ca1f-4ba5-a25e-f8ae05c7c5a8 7d2c5039-6faa-467c-9106-f222e96182c8 -->
# React MDEditor 통합 계획

1. 패키지 및 전역 스타일 준비

- `package.json`에 `@uiw/react-md-editor`와 `@uiw/react-markdown-preview`를 추가하고 설치합니다.
- `src/app/layout.tsx`(또는 글로벌 엔트리)에서 두 패키지의 CSS (`markdown-editor.css`, `markdown.css`)를 1회 임포트해 컴포넌트 스타일이 적용되도록 합니다. (공식 README의 기본 사용 예시 참조)

2. MemoForm를 마크다운 편집기로 교체 (`src/components/MemoForm.tsx`)

- 기존 textarea 대신 `MDEditor`를 배치해 `value`/`onChange`로 `formData.content`를 연동합니다.
- `preview="live"` 모드를 기본값으로 설정해 편집과 프리뷰가 동시에 보이도록 하며, 필요 시 툴바 옵션을 유지합니다. (`MDEditor` 예제 코드에서 value/onChange/preview props 사용 구조 활용)
- 스타일을 기존 폼과 어울리도록 감싸는 컨테이너를 조정하고, 필수 입력 검증(빈 내용 방지)을 그대로 유지합니다.

3. 메모 뷰어/리스트에서 마크다운 렌더링 적용

- `MemoViewer.tsx`의 내용 영역을 `MDEditor.Markdown` 또는 `@uiw/react-markdown-preview` 컴포넌트로 교체해 저장된 마크다운을 안전하게 렌더링합니다.
- 카드 미리보기(`MemoItem.tsx`)에서도 동일한 렌더러를 사용해 요약을 표시하거나 필요한 경우 `line-clamp`와 조합해 가독성을 유지합니다.
- 렌더러에 `source={memo.content}`를 전달하고, 배경/타이포그래피 스타일이 기존 디자인과 자연스럽게 어울리도록 조정합니다.

### To-dos

- [x] 
- [x] 
- [x] 