from typing import List
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.ai_assessment import AIAssessment
from app.models.case import CaseImage
from app.schemas.case import CaseImageCreate
from app.schemas.ai import (
    AIQuestionResponse,
    AIAnswerItem,
    AIRecommendationResponse,
)
from app.services.case_service import get_farmer_case_by_id, add_case_image, add_case_symptom
from app.schemas.case import CaseSymptomCreate


async def analyze_case(
    db: AsyncSession,
    case_id: int,
    farmer_id: int
) -> AIAssessment:
    """
    [MOCK AI SERVICE]
    Analyzes case description, symptoms, and images to generate a mock AI assessment.
    Can be replaced with real ML model inference in production.
    """
    case = await get_farmer_case_by_id(db, case_id, farmer_id)

    # Gather text from description and symptoms
    text_parts = [case.description]
    for s in case.symptoms:
        text_parts.append(s.symptom)
    combined_text = " ".join(text_parts).lower()

    # Determine mock diagnostic outcome based on symptom keywords
    if any(k in combined_text for k in ["skin nodules", "nodule", "fever", "swollen lymph nodes", "lumps", "skin lesions"]):
        possible_condition = "Lumpy Skin Disease"
        risk_level = "HIGH"
        confidence = 0.88
        recommendation = "Veterinary examination recommended immediately. Isolate the animal and monitor body temperature."
    elif any(k in combined_text for k in ["diarrhea", "loose stool", "weakness", "dehydration", "vomiting"]):
        possible_condition = "Digestive Infection"
        risk_level = "MEDIUM"
        confidence = 0.76
        recommendation = "Ensure clean hydration and oral rehydration salts. Consult a veterinarian if weakness persists."
    elif any(k in combined_text for k in ["cough", "coughing", "nasal discharge", "breathing", "respiratory"]):
        possible_condition = "Bovine Respiratory Disease"
        risk_level = "HIGH"
        confidence = 0.82
        recommendation = "Keep animal in well-ventilated dry shelter and schedule a veterinary checkup."
    else:
        possible_condition = "General Health Concern"
        risk_level = "MEDIUM"
        confidence = 0.60
        recommendation = "Monitor animal's feeding, hydration, and vital signs closely over the next 24 hours."

    # Create AI assessment record
    assessment = AIAssessment(
        case_id=case.id,
        possible_condition=possible_condition,
        risk_level=risk_level,
        confidence=confidence,
        recommendation=recommendation
    )
    db.add(assessment)

    # Update case status
    case.status = "AI_ANALYZING" if risk_level != "HIGH" else "VET_RECOMMENDED"

    await db.commit()
    await db.refresh(assessment)
    return assessment


async def get_latest_assessment(
    db: AsyncSession,
    case_id: int,
    farmer_id: int
) -> AIAssessment:
    """Retrieve the latest AI assessment for a case belonging to the authenticated farmer."""
    await get_farmer_case_by_id(db, case_id, farmer_id)

    result = await db.execute(
        select(AIAssessment).where(AIAssessment.case_id == case_id).order_by(AIAssessment.created_at.desc())
    )
    assessment = result.scalars().first()
    if not assessment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No AI assessment found for this case. Run POST /api/ai/analyze first."
        )
    return assessment


async def get_case_questions(
    db: AsyncSession,
    case_id: int,
    farmer_id: int
) -> AIQuestionResponse:
    """Retrieve follow-up questions from the AI for a specific case."""
    await get_farmer_case_by_id(db, case_id, farmer_id)

    questions = [
        "Does the animal have a fever or elevated body temperature?",
        "When did the symptoms first start?",
        "Is the animal eating and drinking normally?"
    ]
    return AIQuestionResponse(case_id=case_id, questions=questions)


async def submit_case_answers(
    db: AsyncSession,
    case_id: int,
    farmer_id: int,
    answers: List[AIAnswerItem]
) -> dict:
    """Submit answers for AI follow-up questions."""
    await get_farmer_case_by_id(db, case_id, farmer_id)

    # Append answers as symptoms/notes
    for ans in answers:
        await add_case_symptom(
            db,
            case_id,
            farmer_id,
            CaseSymptomCreate(symptom=f"{ans.question} -> {ans.answer}")
        )

    return {
        "status": "success",
        "message": f"Processed {len(answers)} follow-up answers for case #{case_id}",
        "case_id": case_id
    }


async def add_additional_image(
    db: AsyncSession,
    case_id: int,
    farmer_id: int,
    image_url: str
) -> CaseImage:
    """Add an additional image URL to the case."""
    return await add_case_image(db, case_id, farmer_id, CaseImageCreate(image_url=image_url))


async def get_case_recommendation(
    db: AsyncSession,
    case_id: int,
    farmer_id: int
) -> AIRecommendationResponse:
    """Retrieve farmer-friendly recommendation based on latest AI assessment."""
    try:
        assessment = await get_latest_assessment(db, case_id, farmer_id)
    except HTTPException:
        # If no assessment generated yet, trigger mock analysis
        assessment = await analyze_case(db, case_id, farmer_id)

    return AIRecommendationResponse(
        case_id=case_id,
        risk_level=assessment.risk_level,
        recommendation=assessment.recommendation
    )
