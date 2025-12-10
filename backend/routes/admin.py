from flask import Blueprint, request, jsonify
from middleware.dummy_auth import require_role
from services.db import users_col, workers_col
from models.schemas import new_user
from utils.json_encoder import mongo_to_json
from services.db import issues_col, workers_col
from datetime import datetime, timedelta
from pymongo import DESCENDING
from bson.objectid import ObjectId

admin_bp = Blueprint("admin", __name__)

@admin_bp.route("/workers", methods=["GET"])
@require_role("ADMIN")
def list_workers():
    # We can join user data with worker data for a complete picture
    pipeline = [
        {"$lookup": {
            "from": "users",
            "localField": "_id",
            "foreignField": "_id",
            "as": "user_info"
        }},
        {"$unwind": "$user_info"},
        {"$project": {
            "name": "$user_info.name",
            "phone": "$user_info.phone",
            "role": "$user_info.role",
            "status": 1, "location": 1, "active_tasks": 1, "rating": 1, "roles": 1
        }}
    ]
    ws = list(workers_col.aggregate(pipeline))
    return jsonify(mongo_to_json(ws))

@admin_bp.route("/users", methods=["GET"])
@require_role("ADMIN")
def list_users():
    us = list(users_col.find({}))
    return jsonify(mongo_to_json(us))

@admin_bp.route("/add_worker", methods=["POST"])
@require_role("ADMIN")
def add_worker():
    data = request.json
    phone = data.get("phone")
    name = data.get("name")
    
    if not phone or not name:
        return jsonify({"error": "Phone and name are required"}), 400

    # Step 1: Create or find the user with role "WORKER"
    user = users_col.find_one({"phone": phone})
    if not user:
        user = new_user(phone, role="WORKER", name=name)
        users_col.insert_one(user)
    else:
        users_col.update_one({"_id": user["_id"]}, {"$set": {"role": "WORKER", "name": name}})
    
    user_id = user["_id"]

    # Step 2: Create the worker profile document, linking it by the same _id
    worker_profile = {
        "_id": user_id, # Use the same ID as the user document
        "roles": data.get("roles", ["GeneralWorker"]),
        "status": "ACTIVE",
        "location": data.get("location", {"lat": 17.3850, "lng": 78.4867}), # Default to Hyderabad
        "active_tasks": 0,
        "rating": 5.0
    }
    # Use upsert=True to create if not exists, or update if it does
    workers_col.update_one({"_id": user_id}, {"$set": worker_profile}, upsert=True)
    
    return jsonify({"ok": True, "message": "Worker created/updated successfully", "worker_id": str(user_id)})

@admin_bp.route("/remove_user/<user_id>", methods=["DELETE"])
@require_role("ADMIN")
def remove_user(user_id):
    # Also remove the corresponding worker profile if it exists
    users_col.delete_one({"_id": user_id})
    workers_col.delete_one({"_id": user_id})
    return jsonify({"ok": True})

@admin_bp.route("/dashboard-stats", methods=["GET"])
@require_role("ADMIN")
def get_dashboard_stats():
    """
    Calculates and returns key statistics for the admin dashboard.
    """
    try:
        # --- Issue Statistics using Aggregation Pipeline ---
        issue_pipeline = [
            {
                "$group": {
                    "_id": "$status",
                    "count": { "$sum": 1 }
                }
            }
        ]
        issue_counts_raw = list(issues_col.aggregate(issue_pipeline))
        
        # Format the data cleanly for the frontend
        issue_stats = {
            "total": 0,
            "REPORTED": 0,
            "ASSIGNED": 0,
            "IN_PROGRESS": 0,
            "RESOLVED": 0
        }
        for item in issue_counts_raw:
            if item["_id"] in issue_stats:
                issue_stats[item["_id"]] = item["count"]
            issue_stats["total"] += item["count"]

        # --- Worker Statistics ---
        total_active_workers = workers_col.count_documents({"status": "ACTIVE"})
        busy_workers = workers_col.count_documents({"active_tasks": { "$gt": 0 }})
        
        worker_stats = {
            "total_active": total_active_workers,
            "currently_busy": busy_workers
        }

        # --- Combine all stats into a single response ---
        return jsonify({
            "issue_stats": issue_stats,
            "worker_stats": worker_stats
        })

    except Exception as e:
        print(f"Error in dashboard-stats endpoint: {e}")
        return jsonify({"error": "Failed to calculate dashboard statistics."}), 500
    
    
@admin_bp.route("/escalated-issues", methods=["GET"])
@require_role("ADMIN")
def get_escalated_issues():
    """
    Finds issues that are not resolved/in-progress and are older than 48 hours.
    """
    try:
        # Calculate the time 48 hours ago from now
        cutoff_date = datetime.utcnow() - timedelta(hours=48)

        # Query for issues that are still 'REPORTED' or 'ASSIGNED' AND are older than the cutoff date
        query = {
            "status": { "$in": ["REPORTED", "ASSIGNED"] },
            "created_at": { "$lt": cutoff_date }
        }

        # Use an aggregation pipeline to join with the reporter's name for more context
        pipeline = [
            { "$match": query },
            {
                "$lookup": {
                    "from": "users",
                    "localField": "reporter_id",
                    "foreignField": "_id",
                    "as": "reporter_info"
                }
            },
            { "$unwind": {"path": "$reporter_info", "preserveNullAndEmptyArrays": True} },
            { "$sort": { "created_at": 1 } } # Show the oldest issues first
        ]
        
        escalated_issues = list(issues_col.aggregate(pipeline))
        
        return jsonify(mongo_to_json(escalated_issues))

    except Exception as e:
        print(f"Error fetching escalated issues: {e}")
        return jsonify({"error": "Failed to fetch escalated issues."}), 500
