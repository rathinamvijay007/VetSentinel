from app.schemas.user import UserRegister, UserLogin, TokenResponse
from app.schemas.farmer import FarmerProfileResponse, FarmerProfileUpdate, FarmerLanguageUpdate
from app.schemas.animal import AnimalCreate, AnimalUpdate, AnimalResponse
from app.schemas.case import (
    CaseCreate,
    CaseUpdateDescription,
    CaseUpdateLocation,
    CaseSymptomCreate,
    CaseSymptomResponse,
    CaseImageCreate,
    CaseImageResponse,
    VoiceRequest,
    VoiceResponse,
    CaseResponse,
)
from app.schemas.ai import (
    AIAnalyzeRequest,
    AIAssessmentResponse,
    AIQuestionResponse,
    AIAnswerItem,
    AIAnswerRequest,
    AIRecommendationResponse,
)
from app.schemas.vet import VetResponse, VetAvailabilityResponse, VetLocationResponse
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentUpdate,
    AppointmentResponse,
    CaseTimelineEvent,
    CaseTrackingResponse,
)
from app.schemas.vaccination import VaccinationCreate, VaccinationResponse, VaccinationReminderResponse
from app.schemas.alert import AlertResponse, AlertReadResponse, SeasonalAdvisoryResponse

__all__ = [
    "UserRegister",
    "UserLogin",
    "TokenResponse",
    "FarmerProfileResponse",
    "FarmerProfileUpdate",
    "FarmerLanguageUpdate",
    "AnimalCreate",
    "AnimalUpdate",
    "AnimalResponse",
    "CaseCreate",
    "CaseUpdateDescription",
    "CaseUpdateLocation",
    "CaseSymptomCreate",
    "CaseSymptomResponse",
    "CaseImageCreate",
    "CaseImageResponse",
    "VoiceRequest",
    "VoiceResponse",
    "CaseResponse",
    "AIAnalyzeRequest",
    "AIAssessmentResponse",
    "AIQuestionResponse",
    "AIAnswerItem",
    "AIAnswerRequest",
    "AIRecommendationResponse",
    "VetResponse",
    "VetAvailabilityResponse",
    "VetLocationResponse",
    "AppointmentCreate",
    "AppointmentUpdate",
    "AppointmentResponse",
    "CaseTimelineEvent",
    "CaseTrackingResponse",
    "VaccinationCreate",
    "VaccinationResponse",
    "VaccinationReminderResponse",
    "AlertResponse",
    "AlertReadResponse",
    "SeasonalAdvisoryResponse",
]
