import os
from werkzeug.utils import secure_filename
from flask import Blueprint, request, jsonify, current_app

# Import our new transcription service
from services.transcription_service import transcribe_audio_with_google_api

audio_bp = Blueprint("audio", __name__)

@audio_bp.route("/transcribe", methods=["POST"])
def handle_transcription():
    if 'audio' not in request.files:
        return jsonify({"error": "No audio file provided"}), 400

    file = request.files['audio']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    try:
        filename = secure_filename(file.filename)
        # Save the audio file temporarily in the 'uploads' folder
        temp_path = os.path.join(current_app.root_path, 'uploads', filename)
        file.save(temp_path)

        # Call our new function to get the transcription
        transcribed_text = transcribe_audio_with_google_api(temp_path)

        # Clean up by deleting the temporary audio file
        os.remove(temp_path)

        if transcribed_text is not None:
            return jsonify({"transcription": transcribed_text})
        else:
            return jsonify({"error": "Failed to transcribe audio. Please speak clearly or try again."}), 500
            
    except Exception as e:
        print(f"Error in /transcribe endpoint: {e}")
        return jsonify({"error": "An internal server error occurred."}), 500