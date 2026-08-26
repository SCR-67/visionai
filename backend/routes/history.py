from fastapi import APIRouter, HTTPException, Query
from services.history_service import history_service

router = APIRouter(prefix="/api", tags=["History"])

@router.get("/history")
async def get_history(limit: int = Query(default=50, ge=1, le=200), offset: int = Query(default=0, ge=0)):
    """
    Retrieve list of past image analyses.
    """
    records = history_service.get_history(limit=limit, offset=offset)
    return records

@router.delete("/history/{log_id}")
async def delete_history_item(log_id: int):
    """
    Delete a specific analysis record from history.
    """
    success = history_service.delete_item(log_id)
    if not success:
        raise HTTPException(status_code=404, detail="History item not found")
    return {"status": "success", "message": "Record deleted"}

@router.delete("/history")
async def clear_all_history():
    """
    Clear all analysis logs from history.
    """
    success = history_service.clear_all()
    return {"status": "success", "message": "History cleared"}
