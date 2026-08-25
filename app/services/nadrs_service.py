import os
from typing import Dict, Any
from app.integrations.nadrs.base import NADRSClientBase
from app.integrations.nadrs.mock import MockNADRSClient


class NADRSService:
    """
    Client Factory / Service Adapter for National Animal Disease Referral/Reporting System (NADRS).
    Configurable via environment variable: NADRS_ENABLED (default: False).
    """

    _client: NADRSClientBase = MockNADRSClient(destination_name="MOCK_NADRS")

    @classmethod
    def get_client(cls) -> NADRSClientBase:
        return cls._client

    @classmethod
    async def transmit_report(cls, report: Dict[str, Any], simulate_failure: bool = False) -> Dict[str, Any]:
        """
        Transmits a validated report payload through the configured NADRS integration adapter.
        """
        client = cls.get_client()
        return await client.sync_report(report=report, simulate_failure=simulate_failure)
