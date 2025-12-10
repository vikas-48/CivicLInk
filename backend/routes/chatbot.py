from flask import Blueprint, request, jsonify
import google.generativeai as genai
from config import Config

chatbot_bp = Blueprint("chatbot", __name__)

genai.configure(api_key=Config.GEMINI_API_KEY)

# Use the latest, correct model name
model = genai.GenerativeModel('gemini-1.5-flash-latest') # <-- UPDATED MODEL NAME

@chatbot_bp.route("/chat", methods=["POST"])
def chat():
    data = request.json
    user_message = data.get("message")
    user_role = data.get("role", "USER")

    if not user_message:
        return jsonify({"error": "No message provided"}), 400

    try:
        context = f"""
        You are CivicLink AI, a helpful and friendly assistant for a civic issue reporting platform.
        You are currently talking to a {user_role}.
        - If the user is a 'USER', you can help them understand how to report issues, check their issue history, or explain civic scores.
        - If the user is a 'WORKER', you can help them understand their assigned tasks or how to update the status of an issue.
        - Do not provide information outside of this scope. Be concise and helpful.
        """
        
        chat_session = model.start_chat(history=[])
        response = chat_session.send_message(f"{context}\n\nUser's message: {user_message}")
        
        return jsonify({"reply": response.text})

    except Exception as e:
        print(f"Error in chatbot endpoint: {e}")
        return jsonify({"error": "Sorry, I'm having trouble connecting to the AI service right now."}), 500