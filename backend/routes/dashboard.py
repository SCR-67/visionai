from fastapi import APIRouter
from services.history_service import history_service

router = APIRouter(prefix="/api", tags=["Dashboard"])

@router.get("/dashboard-stats")
async def get_dashboard_stats():
    """
    Get aggregated analytics statistics for the VisionAI dashboard.
    """
    stats = history_service.get_dashboard_stats()
    return stats
