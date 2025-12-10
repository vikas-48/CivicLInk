from datetime import datetime
import uuid

def new_user(phone, role="USER", name=None, community=None):
    return {
        "_id": str(uuid.uuid4()),
        "name": name or phone,
        "phone": phone,
        "role": role,  # USER, WORKER, ADMIN
        "community": community,
        "civic_score": 0,
        "created_at": datetime.utcnow()
    }

def new_issue(reporter_id, category, subcategory, description, image_url, location, priority=0, assigned_to=None):
    return {
        "_id": str(uuid.uuid4()),
        "reporter_id": reporter_id,
        "category": category,
        "subcategory": subcategory,
        "description": description,
        "image_url": image_url,
        "location": location,  # {lat, lng, address}
        "priority": priority,
        "assigned_to": assigned_to,
        "status": "REPORTED",  # REPORTED, ASSIGNED, IN_PROGRESS, RESOLVED, CLOSED
        "duplicates": [],
        "created_at": datetime.utcnow(),
        "history": []
    }
