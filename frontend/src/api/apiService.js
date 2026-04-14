const API_BASE = 'http://localhost:5001/api';

export const api = {
    getDrives: () => fetch(`${API_BASE}/drives`).then(r => r.json()),
    createDrive: (data) => fetch(`${API_BASE}/drives`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(r => r.json()),
    updateDrive: (id, data) => fetch(`${API_BASE}/drives/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(r => r.json()),
    deleteDrive: (id) => fetch(`${API_BASE}/drives/${id}`, { method: 'DELETE' }).then(r => r.json()),

    getCandidates: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return fetch(`${API_BASE}/candidates?${query}`).then(r => r.json());
    },
    updateCandidate: (id, data) => fetch(`${API_BASE}/candidates/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(r => r.json()),
    bulkImport: (candidates, driveId) => fetch(`${API_BASE}/candidates/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidates, driveId })
    }).then(r => r.json()),

    getInterviewers: () => fetch(`${API_BASE}/interviewers`).then(r => r.json()),
    addInterviewer: (data) => fetch(`${API_BASE}/interviewers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(r => r.json()),
    updateInterviewer: (id, data) => fetch(`${API_BASE}/interviewers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(r => r.json()),
    deleteInterviewer: (id) => fetch(`${API_BASE}/interviewers/${id}`, { method: 'DELETE' }).then(r => r.json()),

    getAnalytics: (driveId, positionId) => {
        const params = new URLSearchParams();
        if (driveId && driveId !== 'all') params.append('driveId', driveId);
        if (positionId && positionId !== 'all') params.append('positionId', positionId);
        return fetch(`${API_BASE}/analytics?${params.toString()}`).then(r => r.json());
    },
    getPositions: (admin = false) => fetch(`${API_BASE}/positions${admin ? '?admin=true' : ''}`).then(r => r.json()),
};
