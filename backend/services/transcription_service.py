import speech_recognition as sr
from pydub import AudioSegment
import os

def transcribe_audio_with_google_api(audio_file_path: str):
    """
    Converts an audio file to WAV and transcribes it. It NO LONGER handles file deletion.
    """
    file_name, file_extension = os.path.splitext(audio_file_path)
    wav_path = f"{file_name}.wav"

    try:
        print(f"Converting {audio_file_path} to WAV format...")
        sound = AudioSegment.from_file(audio_file_path)
        sound.export(wav_path, format="wav")
        print("Conversion successful.")
    except Exception as e:
        print(f"Error during audio conversion: {e}")
        # If conversion fails, we still need to clean up the original file, but the route will handle that.
        # We also need to clean up the (potentially empty) wav file if it was created.
        if os.path.exists(wav_path):
             os.remove(wav_path)
        return None

    r = sr.Recognizer()
    with sr.AudioFile(wav_path) as source:
        print("Reading WAV audio file for transcription...")
        audio_data = r.record(source)
    
    # Now that the 'with' block is closed, the file lock on wav_path is released.
    # We can now safely delete the wav file.
    os.remove(wav_path)
        
    try:
        print("Sending audio to Google Web Speech API...")
        text = r.recognize_google(audio_data)
        print(f"Transcription successful: '{text}'")
        return text
    except sr.UnknownValueError:
        print("Google Web Speech API could not understand the audio")
        return None
    except sr.RequestError as e:
        print(f"Could not request results from Google Web Speech API; {e}")
        return None