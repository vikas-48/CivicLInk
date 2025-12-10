# Simple helpers. Optionally use geopy or reverse geocoding
from geopy.distance import distance

def distance_km(a, b):
    # a and b: {"lat":.., "lng":..}
    return distance((a["lat"], a["lng"]), (b["lat"], b["lng"])).km
