import json
import random
import uuid
from datetime import datetime

DATA_FILE = '/Users/baps/Documents/Vibe Coding/placement-automation-system/backend/data/data.json'

def generate_data():
    with open(DATA_FILE, 'r') as f:
        data = json.load(f)

    colleges = [
        "IIT Bombay", "BITS Pilani", "MIT Manipal", "DTU Delhi", 
        "NSUT Delhi", "RVCE Bangalore", "VIT Vellore", "SRM Chennai", 
        "NIT Trichy", "IIIT Hyderabad", "Delhi Technological University"
    ]
    
    years = [2023, 2024, 2025]
    positions = data['positions']
    
    new_drives = []
    new_candidates = []
    
    # Existing IDs to avoid duplicates
    existing_drive_ids = {d['id'] for d in data['drives']}
    existing_candidate_ids = {c['id'] for c in data['candidates']}

    for college in colleges:
        for year in years:
            drive_id = f"dr-{college.lower().replace(' ', '-')}-{year}"
            if drive_id in existing_drive_ids:
                continue
                
            drive = {
                "id": drive_id,
                "name": f"Drive {year} - {college}",
                "college": college,
                "date": f"{year}-06-15",
                "status": "Completed"
            }
            new_drives.append(drive)
            
            # Generate 40-60 students per drive
            count = random.randint(40, 60)
            for i in range(count):
                pos = random.choice(positions)
                status = random.choice(["Offered", "Rejected", "Failed", "Offered", "Failed"]) # Weighted towards Offered/Failed
                
                c_id = f"c-{drive_id}-{i}"
                if c_id in existing_candidate_ids:
                    continue
                    
                candidate = {
                    "id": c_id,
                    "name": f"Student {random.randint(1000, 9999)}",
                    "email": f"std{random.randint(100, 999)}@{college.lower().replace(' ', '')}.edu",
                    "phone": f"9{random.randint(100000000, 999999999)}",
                    "positionId": pos['id'],
                    "positionTitle": pos['title'],
                    "resumeUrl": "#",
                    "driveId": drive_id,
                    "status": status,
                    "rounds": [
                        {"name": "Aptitude", "status": "Passed"},
                        {"name": "Technical", "status": "Passed" if status == "Offered" else random.choice(["Passed", "Failed"])},
                        {"name": "HR", "status": "Passed" if status == "Offered" else "Pending"}
                    ]
                }
                new_candidates.append(candidate)

    data['drives'].extend(new_drives)
    data['candidates'].extend(new_candidates)
    
    # Sort drives by date desc
    data['drives'].sort(key=lambda x: x['date'], reverse=True)

    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2)
    
    print(f"Added {len(new_drives)} drives and {len(new_candidates)} candidates.")

if __name__ == "__main__":
    generate_data()
