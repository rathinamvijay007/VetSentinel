import uuid
from typing import Dict, Any
from app.integrations.nadrs.base import NADRSClientBase


class MockNADRSClient(NADRSClientBase):
    """
    Mock NADRS Adapter for local development, hackathon testing, and staging environments.
    Does NOT connect to any real external government endpoint.
    """

    def __init__(self, destination_name: str = "MOCK_NADRS"):
        self.destination_name = destination_name

    async def sync_report(self, report: Dict[str, Any], simulate_failure: bool = False) -> Dict[str, Any]:
        """
        Simulates transmission to NADRS destination.
        """
        if simulate_failure:
            return {
                "accepted": False,
                "reference_id": None,
                "error": "Mock destination simulated connection timeout (503 Service Unavailable)",
                "destination": self.destination_name,
            }

        # Deterministic mock reference ID based on outbreak code
        outbreak_code = report.get("outbreak_id", "OB-000")
        ref_id = f"MOCK-NADRS-{outbreak_code.replace('OUTBREAK-', '')}"

        return {
            "accepted": True,
            "reference_id": ref_id,
            "error": None,
            "destination": self.destination_name,
        }
