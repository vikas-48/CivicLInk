from pymongo import MongoClient
from config import Config  # <-- Import the Config CLASS, not the variables

# Connect using the attributes from the Config class
client = MongoClient(Config.MONGO_URI)
db = client[Config.DB_NAME]

# Collections
users_col = db["users"]
workers_col = db["workers"]
issues_col = db["issues"]
actions_col = db["actions"] # I've kept this line from your version