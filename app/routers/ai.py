from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.schemas.case import CaseImageCreate, CaseImageResponse
from app.schemas.ai import (
    AIAnalyzeRequest,
    AIAssessmentResponse,
    AIQuestionResponse,
    AIAnswerRequest,
    AIRecommendationResponse,
)
from app.services.ai_service import (
    analyze_case,
    get_latest_assessment,
    get_case_questions,
    submit_case_answers,
    add_additional_image,
    get_case_recommendation,
)
from app.utils.dependencies import get_current_farmer, get_db

router = APIRouter(prefix="/api/ai", tags=["AI Assessment"])


@router.post("/analyze", response_model=AIAssessmentResponse, status_code=status.HTTP_201_CREATED)
async def analyze(
    data: AIAnalyzeRequest,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Run Mock AI analysis on a case using its symptoms and description.
    Verifies that the case belongs to the authenticated farmer.
    """
    assessment = await analyze_case(db, data.case_id, current_user.id)
    return assessment


@router.get("/assessment/{case_id}", response_model=AIAssessmentResponse)
async def get_assessment(
    case_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve the latest AI assessment for a case.
    Verifies that the case belongs to the authenticated farmer.
    """
    assessment = await get_latest_assessment(db, case_id, current_user.id)
    return assessment


@router.post("/questions", response_model=AIQuestionResponse)
async def get_questions(
    data: AIAnalyzeRequest,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Get follow-up AI diagnostic questions for a case.
    """
    questions_response = await get_case_questions(db, data.case_id, current_user.id)
    return questions_response


@router.post("/answers")
async def submit_answers(
    data: AIAnswerRequest,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Submit answers to follow-up diagnostic questions.
    """
    result = await submit_case_answers(db, data.case_id, current_user.id, data.answers)
    return result


@router.post("/additional-image", response_model=CaseImageResponse, status_code=status.HTTP_201_CREATED)
async def add_image_for_ai(
    case_id: int,
    data: CaseImageCreate,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Associate an additional image URL with a case for AI inspection.
    """
    image = await add_additional_image(db, case_id, current_user.id, data.image_url)
    return image


@router.get("/recommendation/{case_id}", response_model=AIRecommendationResponse)
async def get_recommendation(
    case_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Get farmer-friendly recommendation based on the latest AI assessment.
    """
    recommendation = await get_case_recommendation(db, case_id, current_user.id)
    return recommendation
