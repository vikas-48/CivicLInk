import random # <-- Import the 'random' library
from services.db import workers_col
from services.geolocation import distance_km

def find_best_worker(issue_doc):
    """
    Finds the best available worker by identifying a pool of top candidates
    and randomly selecting one to ensure fair work distribution.
    """
    required_roles = issue_doc.get("required_roles") or ["GeneralWorker"]
    
    # --- Step 1: Find all qualified and active workers ---
    query = {
        "status": "ACTIVE",
        "roles": { "$in": required_roles }
    }
    candidate_workers = list(workers_col.find(query))
    
    if not candidate_workers:
        print(f"No specialized workers found for roles {required_roles}. Falling back to GeneralWorker.")
        fallback_query = {"status": "ACTIVE", "roles": "GeneralWorker"}
        candidate_workers = list(workers_col.find(fallback_query))

    if not candidate_workers:
        print("No active workers found at all.")
        return None

    # --- Step 2: Score ALL candidates ---
    scored_workers = []
    for worker in candidate_workers:
        if "location" not in worker or not worker["location"].get("lat"):
            continue
            
        dist_score = distance_km(issue_doc["location"], worker["location"])
        load_score = worker.get("active_tasks", 0)
        
        # Final score where lower is better
        final_score = (dist_score * 2) + (load_score * 1.5)
        scored_workers.append((final_score, worker))
    
    if not scored_workers:
        print("No workers with location data found.")
        return None

    # --- Step 3: Identify the 'Top Tier' pool ---
    # Sort workers by score, from best (lowest) to worst
    scored_workers.sort(key=lambda x: x[0])
    
    best_score = scored_workers[0][0]
    
    # Define a threshold for being "good enough". Here, anyone within 25% of the best score.
    # You can adjust this percentage to make the pool larger or smaller.
    score_threshold = best_score * 1.25 
    
    top_tier_candidates = [worker for score, worker in scored_workers if score <= score_threshold]

    # --- Step 4: Randomly select one worker from the top tier ---
    if not top_tier_candidates:
        # This should not happen if scored_workers is not empty, but it's a safe fallback
        return scored_workers[0][1]

    selected_worker = random.choice(top_tier_candidates)
    
    print(f"Identified {len(top_tier_candidates)} top-tier workers. Randomly selected: {selected_worker.get('_id')}")
        
    return selected_worker