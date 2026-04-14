import json
import random
import uuid

colleges = [
    "IIT Bombay", "BITS Pilani", "MIT Manipal", 
    "DTU Delhi", "NSUT Delhi", "RVCE Bangalore"
]

years = [2023, 2024, 2025]

drives = []
candidates = []
positions = [
    {"id": "pos-1", "title": "Software Developer"},
    {"id": "pos-2", "title": "Data Scientist"},
    {"id": "pos-3", "title": "Quality Analyst"},
    {"id": "pos-4", "title": "Business Analyst"}
]

for col in colleges:
    for year in years:
        drive_id = f"dr-{col.lower().replace(' ', '-')}-{year}"
        drives.append({
            "id": drive_id,
            "name": f"Drive {year} - {col}",
            "college": col,
            "date": f"{year}-06-15",
            "status": "Completed"
        })
        
        # Add 20-30 students per drive
        num_students = random.randint(20, 35)
        for i in range(num_students):
            pos = random.choice(positions)
            status = random.choice(["Offered", "Rejected", "Rejected", "Offered", "Failed"])
            
            candidates.append({
                "id": f"c-{drive_id}-{i}",
                "name": f"Student {random.randint(1000, 9999)}",
                "email": f"std{random.randint(100, 999)}@{col.lower().replace(' ', '')}.edu",
                "phone": f"9{random.randint(100000000, 999999999)}",
                "positionId": pos["id"],
                "positionTitle": pos["title"],
                "resumeUrl": "#",
                "driveId": drive_id,
                "status": status,
                "rounds": [
                    {"name": "Aptitude", "status": "Passed"},
                    {"name": "Technical", "status": "Passed" if status == "Offered" else "Failed"},
                    {"name": "HR", "status": "Passed" if status == "Offered" else "Pending"}
                ]
            })

# Keep active drives too
drives.append({
    "id": "dr-bits-2026",
    "name": "Drive 2026 - BITS Pilani",
    "college": "BITS Pilani",
    "date": "2026-04-20",
    "status": "Active"
})

interviewers = [
    {"id": "int-1", "name": "Sarah Connor", "email": "sarah.c@company.com", "department": "Engineering"},
    {"id": "int-2", "name": "John Wick", "email": "john.w@company.com", "department": "Engineering"},
    {"id": "int-3", "name": "Ada Lovelace", "email": "ada.l@company.com", "department": "Engineering"},
    {"id": "int-4", "name": "Michael Scott", "email": "michael.s@company.com", "department": "Management"},
    {"id": "int-5", "name": "Leslie Knope", "email": "leslie.k@company.com", "department": "Management"},
    {"id": "int-6", "name": "Dwight Schrute", "email": "dwight.s@company.com", "department": "QA"},
    {"id": "int-7", "name": "Hermione Granger", "email": "hermione.g@company.com", "department": "QA"}
]

full_positions = [
    {
      "id": "pos-1", "title": "Software Developer", "department": "Engineering", "isActive": True,
      "rounds": ["Aptitude", "Technical 1", "Technical 2", "Managerial", "HR"]
    },
    {
      "id": "pos-2", "title": "Data Scientist", "department": "Engineering", "isActive": True,
      "rounds": ["Math Screening", "ML Concept", "Coding", "Managerial"]
    },
    {
      "id": "pos-3", "title": "Quality Analyst", "department": "QA", "isActive": True,
      "rounds": ["Aptitude", "Automation Test", "HR"]
    },
    {
      "id": "pos-4", "title": "Business Analyst", "department": "Management", "isActive": True,
      "rounds": ["Case Study", "Strategy", "HR"]
    }
]

data = {
    "drives": drives,
    "interviewers": interviewers,
    "positions": full_positions,
    "candidates": candidates
}

with open("backend/data/data.json", "w") as f:
    json.dump(data, f, indent=2)

print(f"Generated {len(drives)} drives and {len(candidates)} candidates.")
