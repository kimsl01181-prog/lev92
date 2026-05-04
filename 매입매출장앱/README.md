# 개인회생 매입매출장 자동생성기

국세청 홈택스 신고자료(엑셀/PDF)를 첨부하면 **업종별·소득별 매입매출장**을 AI가 자동 생성하고, 법원 제출용 소득산출서와 엑셀 파일로 다운로드해주는 웹 앱입니다.

---

## 주요 기능

- **14개 업종** 자동 경비항목 적용 (음식점, 카페, 도소매, 운송업, 미용 등)
- **국세청 신고자료** 파일 업로드 또는 수동 수치 입력
- **Anthropic AI** 기반 업종 특성·계절성 반영 데이터 생성
- 부가세(일반/간이/면세) 및 카드수수료 자동 차감
- **월별 매입매출장** + **법원 제출용 소득산출서** 자동 완성
- **.xlsx 엑셀 파일 다운로드** (2개 시트: 월별매입매출장, 소득산출서)

---

## 로컬 실행

```bash
# 1. 의존성 설치
npm install

# 2. 개발 서버 시작
npm start
# → http://localhost:3000 에서 실행
```

---

## Vercel 배포 (권장, 무료)

### 방법 A — GitHub 연동 자동 배포

1. [GitHub](https://github.com)에 새 저장소 생성 후 이 폴더 전체를 push
2. [vercel.com](https://vercel.com) → `Add New Project` → GitHub 저장소 선택
3. Framework Preset: **Create React App** 자동 감지
4. `Deploy` 클릭 → 약 2분 후 `https://your-app.vercel.app` URL 발급

### 방법 B — Vercel CLI

```bash
npm i -g vercel
vercel        # 첫 배포
vercel --prod # 프로덕션 배포
```

---

## Netlify 배포

```bash
npm run build          # build/ 폴더 생성
# netlify.com → Sites → Drag & Drop 방식으로 build/ 폴더 업로드
```

또는 Netlify CLI:
```bash
npm i -g netlify-cli
netlify deploy --dir=build --prod
```

---

## API Key 사용 방법

1. [console.anthropic.com](https://console.anthropic.com) 에서 API Key 발급
2. 앱 상단 우측 **"Anthropic API Key"** 입력창에 붙여넣기
3. API Key 없이도 **추정 데이터 모드**로 동작 (업종별 표준경비율 기반)

> ⚠️ API Key는 브라우저 메모리에만 유지되며 서버에 저장되지 않습니다.

---

## 프로젝트 구조

```
src/
├── App.js                  # 메인 앱 (4단계 Wizard)
├── App.module.css          # 앱 레이아웃 스타일
├── index.css               # 글로벌 CSS 변수
├── data/
│   └── industryData.js     # 업종별 경비항목 & 계절성 데이터
├── utils/
│   ├── aiAnalysis.js       # Anthropic API 호출 & fallback
│   ├── calculations.js     # 순매출/순매입/순소득 산식
│   └── excelExport.js      # .xlsx 파일 생성 (xlsx 라이브러리)
└── components/
    ├── StepInfo.js         # ① 기본정보 입력
    ├── StepUpload.js       # ② 파일 업로드 & 수동 입력
    ├── StepAnalysis.js     # ③ AI 분석 (로그 애니메이션)
    ├── StepResult.js       # ④ 결과 확인 + 다운로드
    └── Step.module.css     # 공통 컴포넌트 스타일
```

---

## 기술 스택

| 항목 | 내용 |
|------|------|
| 프레임워크 | React 18 (Create React App) |
| AI | Anthropic Claude (claude-sonnet-4-20250514) |
| 엑셀 출력 | SheetJS (xlsx) + file-saver |
| 스타일 | CSS Modules + CSS Variables (다크 테마) |
| 배포 | Vercel / Netlify |

---

## 주의사항

- 본 도구는 실무 보조용이며, 최종 소득산출은 담당 사무장/변호사가 검토 후 확정해야 합니다.
- 국세청 신고누락분(미신고 매출, 가공경비 등)은 진술서/소명자료로 별도 보정 필요합니다.
- 간이과세자/면세사업자는 부가세율 설정을 확인하세요.
