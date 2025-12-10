import os
from dotenv import load_dotenv

# Load .env file
load_dotenv()

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "defaultsecret")
    # Make sure your .env has MONGO_URI and DB_NAME separate
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017") 
    DB_NAME = os.getenv("DB_NAME", "sih25") # <-- ADD THIS for clarity
    
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    FLASK_ENV = os.getenv("FLASK_ENV", "development")
    HOST = os.getenv("HOST", "0.0.0.0")
    PORT = int(os.getenv("PORT", 5000))
    MAIL_SERVER = os.getenv("MAIL_SERVER")
    MAIL_PORT = int(os.getenv("MAIL_PORT", 587))
    MAIL_USE_TLS = os.getenv("MAIL_USE_TLS", "True").lower() in ['true', '1']
    MAIL_USE_SSL = os.getenv("MAIL_USE_SSL", "False").lower() in ['true', '1']
    MAIL_USERNAME = os.getenv("MAIL_USERNAME")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")