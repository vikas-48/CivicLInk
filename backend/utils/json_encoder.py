import json
from bson import ObjectId
from datetime import datetime # <-- IMPORT the datetime class

class MongoJSONEncoder(json.JSONEncoder):
    def default(self, o):
        # First, check for ObjectId
        if isinstance(o, ObjectId):
            return str(o)
        
        # NEW: Now, also check for datetime objects
        if isinstance(o, datetime):
            return o.isoformat() # Convert datetime to a standard string format

        # If it's neither, let the default encoder handle it
        return super().default(o)

def mongo_to_json(data):
    """ Helper function to convert MongoDB documents to JSON serializable format. """
    return json.loads(MongoJSONEncoder().encode(data))