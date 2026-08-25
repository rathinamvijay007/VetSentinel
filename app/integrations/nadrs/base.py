from abc import ABC, abstractmethod
from typing import Dict, Any


class NADRSClientBase(ABC):
    """
    Abstract Integration Adapter interface for National Animal Disease Referral/Reporting System (NADRS).
    """

    @abstractmethod
    async def sync_report(self, report: Dict[str, Any], simulate_failure: bool = False) -> Dict[str, Any]:
        """
        Synchronizes an outbreak report to the NADRS destination.
        Returns response dict containing 'accepted' (bool), 'reference_id' (str), and optional 'error' (str).
        """
        pass
