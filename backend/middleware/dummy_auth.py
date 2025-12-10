from functools import wraps
from flask import request, g, jsonify

# Simple dummy auth middleware using headers:
# X-User-Id and X-User-Role
def require_role(*roles):
    def decorator(f):
        @wraps(f)
        def inner(*args, **kwargs):
            user_id = request.headers.get("X-User-Id")
            role = request.headers.get("X-User-Role", "USER")
            if not user_id:
                return jsonify({"error":"Missing dummy auth header X-User-Id"}), 401
            if roles and role not in roles:
                return jsonify({"error":"Forbidden: role required: %s" % (roles,)}), 403
            # attach to flask.g
            g.user = {"_id": user_id, "role": role}
            return f(*args, **kwargs)
        return inner
    return decorator
