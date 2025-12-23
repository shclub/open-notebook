"""
BMAD 방법론 API 라우터

BMAD 방법론을 관리하는 REST API 엔드포인트를 제공합니다.
"""

from typing import List

from fastapi import APIRouter, HTTPException
from loguru import logger

from api.models import BMADCreate, BMADResponse, BMADUpdate
from open_notebook.domain.bmad import BMADMethodology
from open_notebook.exceptions import InvalidInputError

router = APIRouter()


@router.get("/bmad", response_model=List[BMADResponse])
async def get_bmad_methodologies():
    """모든 BMAD 방법론 조회"""
    try:
        methodologies = await BMADMethodology.get_all(order_by="name asc")

        return [
            BMADResponse(
                id=methodology.id or "",
                name=methodology.name,
                description=methodology.description,
                build_phase=methodology.build_phase,
                measure_phase=methodology.measure_phase,
                analyze_phase=methodology.analyze_phase,
                deploy_phase=methodology.deploy_phase,
                status=methodology.status,
                notebook_id=methodology.notebook_id,
                created=str(methodology.created),
                updated=str(methodology.updated),
            )
            for methodology in methodologies
        ]
    except Exception as e:
        logger.error(f"Error fetching BMAD methodologies: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Error fetching BMAD methodologies: {str(e)}"
        )


@router.post("/bmad", response_model=BMADResponse)
async def create_bmad_methodology(bmad_data: BMADCreate):
    """새로운 BMAD 방법론 생성"""
    try:
        new_methodology = BMADMethodology(
            name=bmad_data.name,
            description=bmad_data.description,
            build_phase=bmad_data.build_phase,
            measure_phase=bmad_data.measure_phase,
            analyze_phase=bmad_data.analyze_phase,
            deploy_phase=bmad_data.deploy_phase,
            status=bmad_data.status,
            notebook_id=bmad_data.notebook_id,
        )
        await new_methodology.save()

        return BMADResponse(
            id=new_methodology.id or "",
            name=new_methodology.name,
            description=new_methodology.description,
            build_phase=new_methodology.build_phase,
            measure_phase=new_methodology.measure_phase,
            analyze_phase=new_methodology.analyze_phase,
            deploy_phase=new_methodology.deploy_phase,
            status=new_methodology.status,
            notebook_id=new_methodology.notebook_id,
            created=str(new_methodology.created),
            updated=str(new_methodology.updated),
        )
    except InvalidInputError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating BMAD methodology: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Error creating BMAD methodology: {str(e)}"
        )


@router.get("/bmad/{bmad_id}", response_model=BMADResponse)
async def get_bmad_methodology(bmad_id: str):
    """특정 BMAD 방법론 조회"""
    try:
        methodology = await BMADMethodology.get(bmad_id)
        if not methodology:
            raise HTTPException(status_code=404, detail="BMAD methodology not found")

        return BMADResponse(
            id=methodology.id or "",
            name=methodology.name,
            description=methodology.description,
            build_phase=methodology.build_phase,
            measure_phase=methodology.measure_phase,
            analyze_phase=methodology.analyze_phase,
            deploy_phase=methodology.deploy_phase,
            status=methodology.status,
            notebook_id=methodology.notebook_id,
            created=str(methodology.created),
            updated=str(methodology.updated),
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching BMAD methodology {bmad_id}: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Error fetching BMAD methodology: {str(e)}"
        )


@router.put("/bmad/{bmad_id}", response_model=BMADResponse)
async def update_bmad_methodology(bmad_id: str, bmad_update: BMADUpdate):
    """BMAD 방법론 업데이트"""
    try:
        methodology = await BMADMethodology.get(bmad_id)
        if not methodology:
            raise HTTPException(status_code=404, detail="BMAD methodology not found")

        # 제공된 필드만 업데이트
        if bmad_update.name is not None:
            methodology.name = bmad_update.name
        if bmad_update.description is not None:
            methodology.description = bmad_update.description
        if bmad_update.build_phase is not None:
            methodology.build_phase = bmad_update.build_phase
        if bmad_update.measure_phase is not None:
            methodology.measure_phase = bmad_update.measure_phase
        if bmad_update.analyze_phase is not None:
            methodology.analyze_phase = bmad_update.analyze_phase
        if bmad_update.deploy_phase is not None:
            methodology.deploy_phase = bmad_update.deploy_phase
        if bmad_update.status is not None:
            methodology.status = bmad_update.status
        if bmad_update.notebook_id is not None:
            methodology.notebook_id = bmad_update.notebook_id

        await methodology.save()

        return BMADResponse(
            id=methodology.id or "",
            name=methodology.name,
            description=methodology.description,
            build_phase=methodology.build_phase,
            measure_phase=methodology.measure_phase,
            analyze_phase=methodology.analyze_phase,
            deploy_phase=methodology.deploy_phase,
            status=methodology.status,
            notebook_id=methodology.notebook_id,
            created=str(methodology.created),
            updated=str(methodology.updated),
        )
    except HTTPException:
        raise
    except InvalidInputError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating BMAD methodology {bmad_id}: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Error updating BMAD methodology: {str(e)}"
        )


@router.delete("/bmad/{bmad_id}")
async def delete_bmad_methodology(bmad_id: str):
    """BMAD 방법론 삭제"""
    try:
        methodology = await BMADMethodology.get(bmad_id)
        if not methodology:
            raise HTTPException(status_code=404, detail="BMAD methodology not found")

        await methodology.delete()

        return {"message": "BMAD methodology deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting BMAD methodology {bmad_id}: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Error deleting BMAD methodology: {str(e)}"
        )

