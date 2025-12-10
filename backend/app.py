import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from config import Config

# --- Import all your Blueprints (each one imported only once) ---
from routes.auth import auth_bp
from routes.issues import issues_bp
from routes.admin import admin_bp
from routes.workers import workers_bp
from routes.chatbot import chatbot_bp
from routes.audio import audio_bp

def create_app():
    app = Flask(__name__)
    CORS(app)

    # Load configurations from the Config object
    app.config.from_object(Config)

    # --- Register all your Blueprints (each one registered only once) ---
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(issues_bp, url_prefix="/api/issues")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(workers_bp, url_prefix="/api/workers")
    app.register_blueprint(chatbot_bp, url_prefix="/api/chatbot")
    app.register_blueprint(audio_bp, url_prefix="/api/audio")

    # Route to serve uploaded image files
    @app.route('/uploads/<filename>')
    def uploaded_file(filename):
        # This securely serves files from your 'uploads' directory
        return send_from_directory(os.path.join(app.root_path, 'uploads'), filename)

    # Health Check Endpoint
    @app.route("/health")
    def health():
        return jsonify({"status": "ok"})

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(
        host=Config.HOST,
        port=Config.PORT,
        debug=(Config.FLASK_ENV == "development")
    )