from flask import Blueprint, request, jsonify, g
from middleware.dummy_auth import require_role
from services.db import workers_col, issues_col, users_col
from datetime import datetime
from utils.json_encoder import mongo_to_json
from bson.objectid import ObjectId

# Import the new, specific email function
from services.email_service import notify_user_of_status_update

workers_bp = Blueprint("workers", __name__)


@workers_bp.route("/my_tasks", methods=["GET"])
@require_role("WORKER")
def my_tasks():
    worker_id = g.user["_id"]
    tasks = list(issues_col.find({"assigned_to": worker_id, "status": {"$ne": "RESOLVED"}}))
    return jsonify(mongo_to_json(tasks))


@workers_bp.route("/update_status", methods=["POST"])
@require_role("WORKER")
def update_status():
    data = request.json
    issue_id = data.get("issue_id")
    new_status = data.get("status")
    note = data.get("note", "")
    worker_id = g.user["_id"]

    issue = issues_col.find_one({"_id": ObjectId(issue_id), "assigned_to": worker_id})
    if not issue:
        return jsonify({"error": "Issue not found or you do not have permission to modify it"}), 404

    issues_col.update_one(
        {"_id": ObjectId(issue_id)},
        {
            "$set": {"status": new_status},
            "$push": {"history": {"status": new_status, "updated_at": datetime.utcnow(), "by": worker_id, "note": note}}
        }
    )

    # --- Real Email Notification Logic ---
    reporter_id = issue.get("reporter_id")
    if reporter_id:
        notify_user_of_status_update(
            issue_subcategory=issue.get("subcategory", "N/A"),
            new_status=new_status,
            issue_id=issue_id
        )

    if new_status == "RESOLVED":
        workers_col.update_one({"_id": worker_id}, {"$inc": {"active_tasks": -1}})
        
        if reporter_id:
            reward_points = 10 + int(issue.get("priority_score", 0) * 10)
            users_col.update_one({"_id": reporter_id}, {"$inc": {"civic_score": reward_points}})
            
    return jsonify({"ok": True, "message": f"Status updated to {new_status}"})