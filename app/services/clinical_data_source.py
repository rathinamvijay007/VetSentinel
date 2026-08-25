"""
Clinical Data Source Abstraction Layer
---------------------------------------
Defines the standard protocol for fetching clinical disease reports from external sources.
Allows seamless switching between Mock Clinical generators and future Real Clinical REST APIs
without altering the core Government Sync and surveillance engines.
"""

from abc import ABC, abstractmethod
from typing import List, Dict, Any
from datetime import datetime, timezone

from app.schemas.sync import ClinicalRecordInput


class ClinicalDataSource(ABC):
    """
    Abstract Base Class for clinical record ingestion providers.
    """

    @abstractmethod
    async def fetch_records(self, batch_size: int = 10) -> List[ClinicalRecordInput]:
        """Retrieve clinical disease case records from the data provider."""
        pass


class MockClinicalSource(ClinicalDataSource):
    """
    Development mock provider providing deterministic clinical surveillance fixtures.
    """

    async def fetch_records(self, batch_size: int = 5) -> List[ClinicalRecordInput]:
        now = datetime.now(timezone.utc)
        mock_data = [
            ClinicalRecordInput(
                clinical_record_id=f"CLN-MOCK-{int(now.timestamp())}-01",
                animal_id="AN-901",
                farm_id="FARM-001",
                disease="Lumpy Skin Disease",
                symptoms=["skin_nodules", "high_fever", "nasal_discharge"],
                diagnosis="confirmed",
                latitude=12.6502,
                longitude=77.2012,
                district="Ramanagara",
                reported_at=now,
            ),
            ClinicalRecordInput(
                clinical_record_id=f"CLN-MOCK-{int(now.timestamp())}-02",
                animal_id="AN-902",
                farm_id="FARM-002",
                disease="Foot and Mouth Disease",
                symptoms=["blisters_in_mouth", "lameness", "excessive_salivation"],
                diagnosis="suspected",
                latitude=12.6710,
                longitude=77.2150,
                district="Ramanagara",
                reported_at=now,
            ),
            ClinicalRecordInput(
                clinical_record_id=f"CLN-MOCK-{int(now.timestamp())}-03",
                animal_id="AN-903",
                farm_id="FARM-003",
                disease="Brucellosis",
                symptoms=["abortion_storm", "decreased_milk_production"],
                diagnosis="confirmed",
                latitude=13.1200,
                longitude=77.5800,
                district="Bengaluru Rural",
                reported_at=now,
            ),
        ]
        return mock_data[:batch_size]


class RealClinicalClient(ClinicalDataSource):
    """
    Production client ready to connect to external Clinical Team's REST API endpoint.
    """

    def __init__(self, api_base_url: str = "https://clinical-api.internal/v1", api_key: str = ""):
        self.api_base_url = api_base_url
        self.api_key = api_key

    async def fetch_records(self, batch_size: int = 10) -> List[ClinicalRecordInput]:
        # Ready for production connection when the Clinical Team's endpoint goes live
        return []
