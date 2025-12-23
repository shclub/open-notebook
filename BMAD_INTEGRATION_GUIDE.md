# BMAD 방법론 통합 가이드

이 문서는 Open Notebook에 BMAD 방법론을 추가하는 방법을 설명합니다.

## ✅ 완료된 작업

BMAD 방법론 통합을 위한 기본 구조가 완성되었습니다:

### 1. 도메인 모델 생성 ✅
- `open_notebook/domain/bmad.py`: BMAD 방법론 도메인 모델
- Build, Measure, Analyze, Deploy 단계를 포함하는 모델

### 2. 데이터베이스 마이그레이션 ✅
- `migrations/10.surrealql`: BMAD 방법론 테이블 생성
- `migrations/10_down.surrealql`: 롤백용 마이그레이션

### 3. API 모델 추가 ✅
- `api/models.py`: BMADCreate, BMADUpdate, BMADResponse 모델 추가

### 4. API 라우터 생성 ✅
- `api/routers/bmad.py`: CRUD 엔드포인트 구현
  - `GET /api/bmad`: 모든 방법론 조회
  - `POST /api/bmad`: 새 방법론 생성
  - `GET /api/bmad/{id}`: 특정 방법론 조회
  - `PUT /api/bmad/{id}`: 방법론 업데이트
  - `DELETE /api/bmad/{id}`: 방법론 삭제

### 5. 메인 앱에 등록 ✅
- `api/main.py`: BMAD 라우터 등록 완료

## 사용 방법

### API 엔드포인트

#### 방법론 생성
```bash
POST /api/bmad
{
  "name": "프로젝트 BMAD",
  "description": "프로젝트 개발 방법론",
  "build_phase": "구축 단계 내용",
  "measure_phase": "측정 단계 내용",
  "analyze_phase": "분석 단계 내용",
  "deploy_phase": "배포 단계 내용",
  "notebook_id": "notebook:xxx"  # 선택사항
}
```

#### 방법론 조회
```bash
GET /api/bmad              # 모든 방법론 조회
GET /api/bmad/{id}         # 특정 방법론 조회
```

#### 방법론 업데이트
```bash
PUT /api/bmad/{id}
{
  "name": "업데이트된 이름",
  "status": "archived"
}
```

#### 방법론 삭제
```bash
DELETE /api/bmad/{id}
```

## ✅ 프론트엔드 통합 완료

프론트엔드에 BMAD 방법론 관리 UI가 완전히 통합되었습니다:

### 생성된 파일들

1. **타입 정의** (`frontend/src/lib/types/bmad.ts`)
   - BMADMethodology 인터페이스
   - CreateBMADRequest, UpdateBMADRequest
   - BMAD_TEMPLATES (3가지 기본 템플릿 포함)

2. **API 클라이언트** (`frontend/src/lib/api/bmad.ts`)
   - list, get, create, update, delete 메서드

3. **React Hooks** (`frontend/src/lib/hooks/use-bmad.ts`)
   - useBMAD, useBMADMethodology
   - useCreateBMAD, useUpdateBMAD, useDeleteBMAD

4. **UI 컴포넌트**
   - `frontend/src/app/(dashboard)/bmad/page.tsx`: 메인 페이지
   - `frontend/src/app/(dashboard)/bmad/components/BMADCard.tsx`: 방법론 카드
   - `frontend/src/app/(dashboard)/bmad/components/BMADList.tsx`: 방법론 목록
   - `frontend/src/app/(dashboard)/bmad/components/BMADEditorDialog.tsx`: 편집 다이얼로그
   - `frontend/src/app/(dashboard)/bmad/components/BMADExecutor.tsx`: 실행 컴포넌트

5. **사이드바 메뉴**
   - `frontend/src/components/layout/AppSidebar.tsx`: BMAD 메뉴 추가

### 주요 기능

#### 1. 방법론 관리
- ✅ 방법론 목록 조회
- ✅ 새 방법론 생성
- ✅ 방법론 편집
- ✅ 방법론 삭제
- ✅ 방법론 상태 관리 (활성/보관됨)

#### 2. 템플릿 기능 ✅
- 기본 BMAD 템플릿
- 제품 개발 BMAD 템플릿
- 연구 프로젝트 BMAD 템플릿
- 편집 다이얼로그에서 템플릿 선택 시 자동으로 단계 내용 채워짐

#### 3. 방법론 실행 기능 ✅
- BMAD 단계별 실행
- 모델 선택
- 입력 텍스트 처리
- 단계별 진행 상황 표시
- 각 단계 완료 상태 추적

### 사용 방법

1. **방법론 생성**
   - 사이드바에서 "BMAD" 메뉴 클릭
   - "새 방법론 생성" 버튼 클릭
   - 템플릿 선택 또는 직접 입력
   - Build, Measure, Analyze, Deploy 단계 작성
   - 저장

2. **방법론 실행**
   - 방법론 카드에서 "실행" 버튼 클릭
   - 모델 선택
   - 입력 텍스트 입력
   - "실행" 버튼 클릭
   - 각 단계가 순차적으로 실행됨

3. **템플릿 사용**
   - 새 방법론 생성 시 템플릿 선택
   - 선택한 템플릿의 단계 내용이 자동으로 채워짐
   - 필요에 따라 수정 가능

### 추가 개선 가능한 기능

향후 추가할 수 있는 기능:
- BMAD 방법론과 노트북 간의 관계 설정 강화
- 방법론 실행 히스토리 추적
- 방법론 실행 결과 저장 및 관리
- 커스텀 템플릿 생성 및 공유
- 방법론 실행 통계 및 분석

## 참고사항

- 데이터베이스 마이그레이션은 자동으로 실행됩니다 (서버 시작 시)
- API 문서는 `http://localhost:5055/docs`에서 확인할 수 있습니다
- 모든 엔드포인트는 인증이 필요한 경우 인증 미들웨어를 통과합니다

