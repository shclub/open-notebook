"""
BMAD 방법론 도메인 모델

BMAD 방법론을 관리하는 도메인 모델입니다.
"""

from typing import ClassVar, Optional

from pydantic import Field

from open_notebook.domain.base import ObjectModel


class BMADMethodology(ObjectModel):
    """
    BMAD 방법론 모델
    
    BMAD 방법론의 단계와 정보를 저장합니다.
    """
    table_name: ClassVar[str] = "bmad_methodology"
    
    name: str = Field(..., description="방법론 이름")
    description: str = Field(default="", description="방법론 설명")
    
    # BMAD 단계별 필드 (필요에 따라 수정)
    build_phase: Optional[str] = Field(None, description="Build 단계 내용")
    measure_phase: Optional[str] = Field(None, description="Measure 단계 내용")
    analyze_phase: Optional[str] = Field(None, description="Analyze 단계 내용")
    deploy_phase: Optional[str] = Field(None, description="Deploy 단계 내용")
    
    # 추가 메타데이터
    status: str = Field(default="active", description="방법론 상태 (active, archived)")
    notebook_id: Optional[str] = Field(None, description="연관된 노트북 ID")
    
    def needs_embedding(self) -> bool:
        """BMAD 방법론은 임베딩이 필요한지 여부"""
        return False
    
    def get_embedding_content(self) -> Optional[str]:
        """임베딩을 위한 콘텐츠 반환"""
        return None

