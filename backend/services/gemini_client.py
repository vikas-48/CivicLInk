import google.generativeai as genai
from config import Config
import json
import re
from PIL import Image
from datetime import datetime
import time

genai.configure(api_key=Config.GEMINI_API_KEY)

def analyze_issue_text_and_image(description: str, image_path: str, location: dict):
    try:
        img = Image.open(image_path)
        model = genai.GenerativeModel('gemini-1.5-flash-latest')
        
        current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        prompt = f"""
        You are an expert civic issue classification system for Hyderabad, India.
        Analyze the following issue based on the user's description and image.
        Consider the context: the current time is {current_time} and the location is approximately at latitude {location['lat']}, longitude {location['lng']}.

        Respond ONLY with a valid JSON object in the following format, with no other text or explanations:
        {{
          "predicted_category": "Municipal",
          "predicted_subcategory": "Pothole",
          "priority_score": 0.8,
          "worker_roles": ["RoadWorker"]
        }}
        """

        response = model.generate_content([prompt, description, img])
        
        json_match = re.search(r'\{.*\}', response.text, re.DOTALL)
        if not json_match:
            raise ValueError("Gemini response did not contain a valid JSON object.")
        
        json_response_text = json_match.group(0)
        analysis_result = json.loads(json_response_text)
        
        print("Gemini Analysis Successful:", analysis_result)
        return analysis_result

    except Exception as e:
        print(f"Error during Gemini API call: {e}")
        return {
            "predicted_category": "Other",
            "predicted_subcategory": "Uncategorized",
            "priority_score": 0.2,
            "worker_roles": ["GeneralWorker"]
        }
def transcribe_audio(audio_file_path: str):
    """
    Uploads an audio file to the Gemini File API, waits for it to become ACTIVE,
    and then transcribes it.
    """
    try:
        print(f"Uploading audio file: {audio_file_path}")
        # First, upload the file to the Gemini File API
        audio_file = genai.upload_file(path=audio_file_path)
        print(f"Completed upload: {audio_file.name}. Initial state: {audio_file.state.name}")

        # --- NEW: Wait for the file to be processed ---
        while audio_file.state.name == "PROCESSING":
            print("File is processing, waiting...")
            time.sleep(2)  # Wait for 2 seconds before checking again
            # Re-fetch the file object to get the updated status
            audio_file = genai.get_file(name=audio_file.name)

        if audio_file.state.name == "FAILED":
            print(f"File processing failed: {audio_file.state}")
            return None # Or you could raise an exception
        
        print(f"File is now {audio_file.state.name}. Proceeding with transcription.")
        
        model = genai.GenerativeModel('gemini-1.5-flash-latest')
        
        prompt = "Transcribe the following audio recording of a person reporting a civic issue. Return only the transcribed text, with no extra formatting or commentary."
        
        response = model.generate_content([prompt, audio_file])
        
        transcribed_text = response.text.strip().strip('"')
        
        print(f"Transcription successful: '{transcribed_text}'")
        return transcribed_text

    except Exception as e:
        print(f"Error during Gemini audio transcription: {e}")
        return None