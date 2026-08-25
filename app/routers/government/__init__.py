from app.routers.government.outbreaks import router as outbreaks_router
from app.routers.government.heatmap import router as heatmap_router
from app.routers.government.containment import router as containment_router
from app.routers.government.dashboard import router as dashboard_router
from app.routers.government.sync import router as sync_router

__all__ = [
    "outbreaks_router",
    "heatmap_router",
    "containment_router",
    "dashboard_router",
    "sync_router",
]
