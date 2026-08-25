"""
Clinical Data Normalization & Mapping Layer
-------------------------------------------
Translates external Clinical system schemas into standardized internal Government domain representations.
Protects core Government surveillance and containment business logic from external schema shifts.
"""

import json
from typing import Dict, Any, List, Optional
from datetime import datetime, timezone

from app.schemas.sync import ClinicalRecordInput


class ClinicalMapper:
    """
    Normalizes external clinical payloads into uniform internal domain structures.
    """

    DIAGNOSIS_MAP = {
        "suspected": "SUSPECTED",
        "confirmed": "CONFIRMED",
        "negative": "NEGATIVE",
        "positive": "CONFIRMED",
        "doubtful": "SUSPECTED",
        "probable": "SUSPECTED",
    }

    SEVERITY_MAP = {
        "CONFIRMED": "HIGH",
        "SUSPECTED": "MEDIUM",
        "NEGATIVE": "LOW",
    }

    @classmethod
    def normalize_diagnosis(cls, raw_diagnosis: str) -> str:
        clean = raw_diagnosis.strip().lower()
        return cls.DIAGNOSIS_MAP.get(clean, "SUSPECTED")

    @classmethod
    def derive_severity(cls, normalized_diagnosis: str) -> str:
        return cls.SEVERITY_MAP.get(normalized_diagnosis, "MEDIUM")

    @classmethod
    def map_to_internal_dict(cls, record: ClinicalRecordInput) -> Dict[str, Any]:
        """
        Converts ClinicalRecordInput schema to normalized database record parameters.
        """
        norm_diagnosis = cls.normalize_diagnosis(record.diagnosis)
        symptoms_str = json.dumps(record.symptoms or [])

        # Ensure timestamp is timezone-aware UTC
        rep_at = record.reported_at
        if rep_at.tzinfo is None:
            rep_at = rep_at.replace(tzinfo=timezone.utc)

        return {
            "clinical_record_id": record.clinical_record_id.strip(),
            "animal_id": record.animal_id.strip(),
            "farm_id": record.farm_id.strip(),
            "disease": record.disease.strip(),
            "symptoms": symptoms_str,
            "diagnosis": norm_diagnosis,
            "severity": cls.derive_severity(norm_diagnosis),
            "latitude": float(record.latitude) if record.latitude is not None else None,
            "longitude": float(record.longitude) if record.longitude is not None else None,
            "district": record.district.strip(),
            "reported_at": rep_at,
        }
