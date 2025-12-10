from services.db import issues_col
from datetime import datetime, timedelta

# Haversine formula for distance calculation in meters
def distance_meters(lat1, lon1, lat2, lon2):
    from math import radians, sin, cos, asin, sqrt
    R = 6371000  # Earth radius in meters
    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)
    a = sin(dlat / 2)**2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlon / 2)**2
    c = 2 * asin(sqrt(a))
    return R * c

def find_duplicate(issue_doc, radius_meters=100, time_hours=24):
    """
    Finds similar, non-resolved issues and returns a list of their IDs.
    This is the function that issues.py is looking for.
    """
    lat = issue_doc["location"]["lat"]
    lng = issue_doc["location"]["lng"]
    subcat = issue_doc.get("subcategory") 
    time_limit = datetime.utcnow() - timedelta(hours=time_hours)

    if not subcat:
        return []

    # Find recent, non-resolved issues of the same type
    query = {
        "subcategory": subcat,
        "status": {"$nin": ["RESOLVED", "CLOSED"]},
        "created_at": {"$gte": time_limit}
    }
    
    candidates = list(issues_col.find(query))
    duplicate_ids = []

    for candidate in candidates:
        clat = candidate["location"]["lat"]
        clng = candidate["location"]["lng"]
        
        # If a candidate is within the radius, it's a duplicate
        if distance_meters(lat, lng, clat, clng) <= radius_meters:
            duplicate_ids.append(candidate["_id"])
            
    return duplicate_ids