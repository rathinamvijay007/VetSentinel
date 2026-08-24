from datetime import datetime
from typing import List
from pydantic import BaseModel, ConfigDict, Field


class AIAnalyzeRequest(BaseModel):
    case_id: int = Field(..., description="ID of the case to analyze")


class AIAssessmentResponse(BaseModel):
    id: int
    case_id: int
    possible_condition: str
    risk_level: str
    confidence: float
    recommendation: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AIQuestionResponse(BaseModel):
    case_id: int
    questions: List[str]


class AIAnswerItem(BaseModel):
    question: str
    answer: str


class AIAnswerRequest(BaseModel):
    case_id: int
    answers: List[AIAnswerItem]


class AIRecommendationResponse(BaseModel):
    case_id: int
    risk_level: str
    recommendation: str
