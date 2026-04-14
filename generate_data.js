import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

const colleges = [
    { name: 'IIT Bombay', base: 'iitb' },
    { name: 'BITS Pilani', base: 'bits' },
    { name: 'MIT Manipal', base: 'mit' },
    { name: 'DTU Delhi', base: 'dtu' }
];

const positions = [
    { id: 'pos-1', title: 'Software Developer', dept: 'Engineering', rounds: ["Aptitude", "Technical 1", "Technical 2", "Managerial", "HR"] },
    { id: 'pos-2', title: 'Data Scientist', dept: 'Engineering', rounds: ["Math Screening", "ML Concept", "Coding", "Managerial"] },
    { id: 'pos-3', title: 'Quality Analyst', dept: 'QA', rounds: ["Aptitude", "Automation Test", "HR"] },
    { id: 'pos-4', title: 'Business Analyst', dept: 'Management', rounds: ["Case Study", "Strategy", "HR"] }
];

const drives = [];
const candidates = [];
const years = [2023, 2024, 2025, 2026];

colleges.forEach(col => {
    years.forEach(year => {
        const id = `drive-${col.base}-${year}`;
        drives.push({
            id,
            name: `Drive ${year} - ${col.name}`,
            college: col.name,
            date: `${year}-04-${Math.floor(Math.random() * 20) + 10}`,
            status: year < 2026 ? "Completed" : (year === 2026 && col.base === 'bits' ? "Active" : "Upcoming"),
            studentsCount: 0,
            createdAt: `${year}-01-15T10:00:00Z`
        });

        // 15 students per drive
        for (let i = 1; i <= 15; i++) {
            const pos = positions[Math.floor(Math.random() * positions.length)];
            const statusRoll = Math.random();
            const status = year < 2026 ? (statusRoll > 0.4 ? "Offered" : "Rejected") : (statusRoll > 0.7 ? "Offered" : "In Progress");
            
            candidates.push({
                id: `cand-${id}-${i}`,
                name: `Student ${i} (${col.base.toUpperCase()} ${year})`,
                email: `student${i}.${year}@${col.base}.edu`,
                phone: `90000${Math.floor(Math.random()*90000)+10000}`,
                positionId: pos.id,
                positionTitle: pos.title,
                resumeUrl: "https://linkedin.com/in/student",
                driveId: id,
                status: status,
                currentRoundIndex: status === "Offered" ? pos.rounds.length - 1 : (status === "Rejected" ? 0 : 1),
                rounds: pos.rounds.map((r, rIdx) => ({
                    name: r,
                    status: status === "Offered" ? "Passed" : (status === "Rejected" && rIdx === 0 ? "Failed" : "Pending"),
                    date: `${year}-04-12`,
                    notes: status === "Rejected" && rIdx === 0 ? "Interview criteria not met." : ""
                })),
                appliedAt: `${year}-03-01T10:00:00Z`
            });
        }
    });
});

const interviewers = [
    { "id": "int-1", "name": "Sarah Connor", "email": "sarah.c@company.com", "department": "Engineering" },
    { "id": "int-2", "name": "John Wick", "email": "john.w@company.com", "department": "Engineering" },
    { "id": "int-3", "name": "Ada Lovelace", "email": "ada.l@company.com", "department": "Engineering" },
    { "id": "int-4", "name": "Michael Scott", "email": "michael.s@company.com", "department": "Management" },
    { "id": "int-5", "name": "Leslie Knope", "email": "leslie.k@company.com", "department": "Management" },
    { "id": "int-6", "name": "Dwight Schrute", "email": "dwight.s@company.com", "department": "QA" },
    { "id": "int-7", "name": "Hermione Granger", "email": "hermione.g@company.com", "department": "QA" }
];

const posData = [
    { id: 'pos-1', title: 'Software Developer', department: 'Engineering', isActive: true, rounds: ["Aptitude", "Technical 1", "Technical 2", "Managerial", "HR"], description: "Full-stack development." },
    { id: 'pos-2', title: 'Data Scientist', department: 'Engineering', isActive: true, rounds: ["Math Screening", "ML Concept", "Coding", "Managerial"], description: "ML focus." },
    { id: 'pos-3', title: 'Quality Analyst', department: 'QA', isActive: true, rounds: ["Aptitude", "Automation Test", "HR"], description: "Testing focus." },
    { id: 'pos-4', title: 'Business Analyst', department: 'Management', isActive: true, rounds: ["Case Study", "Strategy", "HR"], description: "Strategy focus." }
];

const data = { drives, interviewers, positions: posData, candidates };
fs.writeFileSync('backend/data/data.json', JSON.stringify(data, null, 2));
