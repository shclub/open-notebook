export interface BMADMethodology {
  id: string
  name: string
  description: string
  build_phase: string | null
  measure_phase: string | null
  analyze_phase: string | null
  deploy_phase: string | null
  status: string
  notebook_id: string | null
  created: string
  updated: string
}

export interface CreateBMADRequest {
  name: string
  description: string
  build_phase?: string | null
  measure_phase?: string | null
  analyze_phase?: string | null
  deploy_phase?: string | null
  status?: string
  notebook_id?: string | null
}

export interface UpdateBMADRequest {
  name?: string
  description?: string
  build_phase?: string | null
  measure_phase?: string | null
  analyze_phase?: string | null
  deploy_phase?: string | null
  status?: string
  notebook_id?: string | null
}

export interface BMADTemplate {
  id: string
  name: string
  description: string
  build_phase: string
  measure_phase: string
  analyze_phase: string
  deploy_phase: string
}

// BMAD 템플릿 목록
export const BMAD_TEMPLATES: BMADTemplate[] = [
  {
    id: 'default',
    name: '기본 BMAD 템플릿',
    description: 'Build, Measure, Analyze, Deploy의 기본 구조',
    build_phase: '프로젝트를 구축하고 필요한 리소스를 준비합니다.',
    measure_phase: '성능과 결과를 측정하고 데이터를 수집합니다.',
    analyze_phase: '수집된 데이터를 분석하고 인사이트를 도출합니다.',
    deploy_phase: '분석 결과를 바탕으로 배포하고 개선합니다.',
  },
  {
    id: 'product-development',
    name: '제품 개발 BMAD',
    description: '제품 개발 프로세스에 최적화된 BMAD',
    build_phase: '제품 요구사항을 정의하고 프로토타입을 구축합니다.',
    measure_phase: '사용자 피드백과 사용량 데이터를 측정합니다.',
    analyze_phase: '사용자 행동과 피드백을 분석하여 개선점을 찾습니다.',
    deploy_phase: '개선된 기능을 배포하고 모니터링합니다.',
  },
  {
    id: 'research',
    name: '연구 프로젝트 BMAD',
    description: '연구 프로젝트에 적합한 BMAD',
    build_phase: '연구 가설을 설정하고 실험 설계를 구축합니다.',
    measure_phase: '실험 데이터와 관찰 결과를 측정합니다.',
    analyze_phase: '데이터를 통계적으로 분석하고 해석합니다.',
    deploy_phase: '연구 결과를 발표하고 논문으로 작성합니다.',
  },
]

