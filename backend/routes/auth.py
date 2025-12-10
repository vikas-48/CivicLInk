from flask import Blueprint, request, jsonify, g
from services.db import users_col
from models.schemas import new_user
from middleware.dummy_auth import require_role
from utils.json_encoder import mongo_to_json
from bson.objectid import ObjectId

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/create_dummy_user", methods=["POST"])
def create_dummy_user():
    # ... (this function remains the same)
    data = request.json or {}
    phone = data.get("phone", f"user-{users_col.count_documents({}) + 1}")
    role = data.get("role", "USER")
    user = new_user(phone, role=role, name=data.get("name"))
    users_col.insert_one(user)
    return jsonify({"ok": True, "user_id": str(user["_id"])})


@auth_bp.route("/login", methods=["POST"])
def login():
    """
    Finds a user by phone or creates a new one, then returns the
    ENTIRE user profile document.
    """
    data = request.json
    phone = data.get("phone")
    role = data.get("role", "USER")
    name = data.get("name")
    
    user_profile = users_col.find_one({"phone": phone})
    
    if not user_profile:
        user_profile = new_user(phone, role=role, name=name or phone.split('@')[0])
        users_col.insert_one(user_profile)
    
    # THIS IS THE KEY CHANGE: Return the full user profile, not just the ID and role.
    return jsonify(mongo_to_json(user_profile))


@auth_bp.route("/profile", methods=["GET"])
@require_role("USER", "WORKER", "ADMIN")
def get_profile():
    # This endpoint is still useful for refreshing profile data later if needed
    user_id_string = g.user["_id"]
    user_profile = users_col.find_one({"_id": ObjectId(user_id_string)})
    
    if not user_profile:
        return jsonify({"error": "User profile not found"}), 404
        
    return jsonify(mongo_to_json(user_profile))