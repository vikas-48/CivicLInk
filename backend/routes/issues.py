import os
from werkzeug.utils import secure_filename
from flask import Blueprint, request, jsonify, g, current_app
from services.db import issues_col, users_col, actions_col, workers_col
from services.gemini_client import analyze_issue_text_and_image
from services.duplicate_detector import find_duplicate
from services.assigner import find_best_worker
from models.schemas import new_issue
from middleware.dummy_auth import require_role
from utils.json_encoder import mongo_to_json
from pymongo import DESCENDING
import traceback
from bson.objectid import ObjectId

# Import the new, specific email functions
from services.email_service import notify_user_of_new_report, notify_worker_of_assignment

issues_bp = Blueprint("issues", __name__)


@issues_bp.route("/report", methods=["POST"])
@require_role("USER")
def report_issue():
    try:
        reporter_id = g.user["_id"]
        description = request.form.get("description")
        location_lat_str = request.form.get("lat")
        location_lng_str = request.form.get("lng")

        if 'image' not in request.files: return jsonify({"error": "No image file provided"}), 400
        file = request.files['image']
        if file.filename == '': return jsonify({"error": "No selected file"}), 400

        try:
            location = {"lat": float(location_lat_str), "lng": float(location_lng_str)}
        except (ValueError, TypeError):
            return jsonify({"error": "Invalid location data."}), 400

        filename = secure_filename(file.filename)
        upload_path = os.path.join(current_app.root_path, 'uploads', filename)
        file.save(upload_path)
        image_url = f"/uploads/{filename}"

        analysis = analyze_issue_text_and_image(description, upload_path, location)
        
        predicted_cat = analysis["predicted_category"]
        predicted_subcat = analysis["predicted_subcategory"]
        priority_score = analysis["priority_score"]
        worker_roles = analysis["worker_roles"]

        issue_doc = new_issue(reporter_id, predicted_cat, predicted_subcat, description, image_url, location, priority=priority_score)
        issue_doc["required_roles"] = worker_roles
        
        # We save the issue to the DB first to get its unique _id
        insert_result = issues_col.insert_one(issue_doc)
        issue_doc["_id"] = insert_result.inserted_id # Ensure the doc has the new ObjectId

        worker = find_best_worker(issue_doc)
        assigned = str(worker["_id"]) if worker else None
        
        if assigned:
            # Note: worker["_id"] is already a string from the users collection
            workers_col.update_one({"_id": assigned}, {"$inc": {"active_tasks": 1}})
            issues_col.update_one({"_id": issue_doc["_id"]}, {"$set": {"assigned_to": assigned, "status": "ASSIGNED"}})

        actions_col.insert_one({"issue_id": issue_doc["_id"], "action": "REPORTED", "by": reporter_id})
        # Note: reporter_id is a string from g.user
        users_col.update_one({"_id": reporter_id}, {"$inc": {"civic_score": int(10 * priority_score + 1)}})
        
        # --- NEW: Real Email Notification Logic ---
        notify_user_of_new_report(
            issue_subcategory=predicted_subcat,
            issue_id=str(issue_doc["_id"])
        )
        
        if assigned:
            notify_worker_of_assignment(
                worker_id=assigned,
                issue_subcategory=predicted_subcat,
                issue_id=str(issue_doc["_id"])
            )

        return jsonify({"ok": True, "issue_id": str(issue_doc["_id"]), "assigned_to": assigned})

    except Exception as e:
        print(f"An unexpected error occurred in /report: {e}")
        traceback.print_exc()
        return jsonify({"error": "An internal server error occurred."}), 500


@issues_bp.route("/<issue_id>", methods=["GET"])
@require_role("USER", "WORKER", "ADMIN")
def get_issue(issue_id):
    try:
        # FIX: The issue_id from the URL is a string and must be converted to an ObjectId
        issue = issues_col.find_one({"_id": ObjectId(issue_id)})
        if not issue:
            return jsonify({"error":"not found"}), 404
        return jsonify(mongo_to_json(issue))
    except Exception:
        return jsonify({"error": "Invalid issue ID format"}), 400


@issues_bp.route("", methods=["GET"])
@require_role("USER", "WORKER", "ADMIN")
def list_issues():
    reporter_id = request.args.get("reporter_id")
    query = {}
    if reporter_id:
        query["reporter_id"] = reporter_id
    
    issues = list(issues_col.find(query))
    return jsonify(mongo_to_json(issues))


@issues_bp.route("/my-history", methods=["GET"])
@require_role("USER")
def get_my_issue_history():
    reporter_id = g.user["_id"]
    
    pipeline = [
        { "$match": { "reporter_id": reporter_id } },
        { "$lookup": { "from": "users", "localField": "assigned_to", "foreignField": "_id", "as": "assigned_worker_details"}},
        { "$unwind": { "path": "$assigned_worker_details", "preserveNullAndEmptyArrays": True }},
        { "$project": {
            "_id": 1, "description": 1, "image_url": 1, "location": 1, "priority_score": 1, "status": 1,
            "created_at": 1, "history": 1, "subcategory": "$subcategory",
            "assigned_worker_name": "$assigned_worker_details.name"
        }},
        { "$sort": { "created_at": -1 } }
    ]
    
    my_issues = list(issues_col.aggregate(pipeline))
    return jsonify(mongo_to_json(my_issues))