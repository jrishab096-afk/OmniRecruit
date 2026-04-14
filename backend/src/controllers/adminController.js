import { v4 as uuidv4 } from 'uuid';
import { getData, saveData } from '../services/dataService.js';

export const getInterviewers = async (req, res) => {
    try {
        const data = await getData();
        res.json(data.interviewers || []);
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
};

export const createInterviewer = async (req, res) => {
    try {
        const { name, email, department } = req.body;
        const data = await getData();
        const newInt = { id: `int-${uuidv4()}`, name, email, department };
        data.interviewers.push(newInt);
        await saveData(data);
        res.json(newInt);
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
};

export const updateInterviewer = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, department } = req.body;
        const data = await getData();
        const index = data.interviewers.findIndex(i => i.id === id);
        if (index === -1) return res.status(404).json({ error: 'Not found' });
        if (name) data.interviewers[index].name = name;
        if (email) data.interviewers[index].email = email;
        if (department) data.interviewers[index].department = department;
        await saveData(data);
        res.json(data.interviewers[index]);
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
};

export const deleteInterviewer = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await getData();
        data.interviewers = data.interviewers.filter(i => i.id !== id);
        await saveData(data);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
};

export const getAnalytics = async (req, res) => {
    try {
        const { driveId, positionId } = req.query;
        const data = await getData();
        let { positions, candidates } = data;

        if (driveId && driveId !== 'all') candidates = candidates.filter(c => c.driveId === driveId);
        if (positionId && positionId !== 'all') candidates = candidates.filter(c => c.positionId === positionId);

        const totalCandidates = candidates.length;
        const totalPositions = positions.length;
        const totalOffered = candidates.filter(c => c.status === 'Offered').length;
        const totalRejected = candidates.filter(c => c.status === 'Rejected').length;
        const inProgress = totalCandidates - (totalOffered + totalRejected);

        const byPosition = positions.map(p => ({
            name: p.title,
            count: candidates.filter(c => c.positionId === p.id).length
        })).filter(p => !driveId || p.count > 0);

        const statusMap = {};
        candidates.forEach(c => statusMap[c.status] = (statusMap[c.status] || 0) + 1);
        const byStatus = Object.keys(statusMap).map(k => ({ name: k, value: statusMap[k] }));

        res.json({ metrics: { totalCandidates, totalPositions, totalOffered, totalRejected, inProgress }, byPosition, byStatus });
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
};
