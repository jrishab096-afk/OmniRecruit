import json

DATA_FILE = '/Users/baps/Documents/Vibe Coding/placement-automation-system/backend/data/data.json'

def reduce_data():
    with open(DATA_FILE, 'r') as f:
        data = json.load(f)

    keep_colleges = ["IIT Bombay", "BITS Pilani", "MIT Manipal", "VIT Vellore", "NIT Trichy"]
    
    # Filter drives
    new_drives = [d for d in data['drives'] if d['college'] in keep_colleges]
    new_drive_ids = {d['id'] for d in new_drives}
    
    # Filter candidates and limit to 500
    all_candidates = [c for c in data['candidates'] if c['driveId'] in new_drive_ids]
    
    # To keep it balanced, we'll take top 100 from each college if possible
    final_candidates = []
    for college in keep_colleges:
        college_drive_ids = {d['id'] for d in new_drives if d['college'] == college}
        college_cands = [c for c in all_candidates if c['driveId'] in college_drive_ids]
        final_candidates.extend(college_cands[:100]) # Take first 100 for each college
        
    data['drives'] = new_drives
    data['candidates'] = final_candidates[:500] # Final safety cap at 500

    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2)
    
    print(f"Reduced to {len(data['drives'])} drives across {len(keep_colleges)} colleges.")
    print(f"Reduced to {len(data['candidates'])} candidates.")

if __name__ == "__main__":
    reduce_data()
