import { v4 as uuidv4 } from 'uuid';
import { getData, saveData } from '../services/dataService.js';

export const getCandidates = async (req, res) => {
    try {
        const { positionId, status, driveId } = req.query;
        let { candidates } = await getData();

        if (positionId) candidates = candidates.filter(c => c.positionId === positionId);
        if (status) candidates = candidates.filter(c => c.status === status);
        if (driveId) candidates = candidates.filter(c => c.driveId === driveId);

        res.json(candidates);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch candidates' });
    }
};

export const applyCandidate = async (req, res) => {
    try {
        const { name, email, phone, positionId, resumeUrl, driveId } = req.body;
        const data = await getData();
        
        const targetEmail = (email || '').toLowerCase();
        const existing = data.candidates.find(c => (c.email || '').toLowerCase() === targetEmail);

        if (existing) {
            const lastApplied = new Date(existing.appliedAt || 0);
            const sixMonthsLater = new Date(lastApplied);
            sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);
            if (new Date() < sixMonthsLater) {
                return res.status(403).json({ error: 'Applied recently. Please wait 6 months between applications.' });
            }
        }

        const position = data.positions.find(p => p.id === positionId);
        if (!position) return res.status(404).json({ error: 'Position not found' });

        const newCandidate = {
            id: `cand-${uuidv4()}`,
            name, email, phone, positionId,
            positionTitle: position.title,
            resumeUrl, driveId,
            status: 'Applied',
            currentRoundIndex: -1,
            rounds: position.rounds.map(r => ({ name: r, status: 'Pending', date: null, notes: '' })),
            appliedAt: new Date().toISOString()
        };

        data.candidates.push(newCandidate);
        await saveData(data);
        res.json(newCandidate);
    } catch (error) {
        res.status(500).json({ error: 'Failed to apply' });
    }
};

export const bulkApply = async (req, res) => {
    try {
        const { candidates, driveId } = req.body;
        const data = await getData();
        const newCandidates = [];
        const errors = [];

        for (const c of candidates) {
            const existing = data.candidates.find(cand => cand.email && cand.email.toLowerCase() === (c.email || '').toLowerCase());
            if (existing) {
                const sixMonthsLater = new Date(existing.appliedAt);
                sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);
                if (new Date() < sixMonthsLater) {
                    errors.push(`${c.name} applied recently.`);
                    continue;
                }
            }

            const position = data.positions.find(p => p.title.toLowerCase() === (c.position || '').toLowerCase() || p.id === c.position);
            if (!position) {
                errors.push(`Position "${c.position}" not found for ${c.name}.`);
                continue;
            }

            newCandidates.push({
                id: `cand-${uuidv4()}`,
                name: c.name, email: c.email, phone: c.phone,
                positionId: position.id, positionTitle: position.title,
                resumeUrl: c.resumeUrl, driveId: driveId || null,
                status: 'Applied', currentRoundIndex: -1,
                rounds: position.rounds.map(r => ({ name: r, status: 'Pending', date: null, notes: '' })),
                appliedAt: new Date().toISOString()
            });
        }

        if (newCandidates.length > 0) {
            data.candidates.push(...newCandidates);
            await saveData(data);
        }

        res.json({ message: `${newCandidates.length} added`, added: newCandidates.length, errors });
    } catch (error) {
        res.status(500).json({ error: 'Bulk import failed' });
    }
};

export const updateCandidate = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, roundIndex, roundStatus, interviewDate, interviewTime, notes, interviewerId } = req.body;
        const data = await getData();
        const index = data.candidates.findIndex(c => c.id === id);
        if (index === -1) return res.status(404).json({ error: 'Candidate not found' });

        const candidate = data.candidates[index];
        if (status) candidate.status = status;
        
        if (roundIndex !== undefined && candidate.rounds[roundIndex]) {
            const r = candidate.rounds[roundIndex];
            if (roundStatus) r.status = roundStatus;
            if (interviewDate !== undefined) r.date = interviewDate;
            if (interviewTime !== undefined) r.time = interviewTime;
            if (notes !== undefined) r.notes = notes;
            if (interviewerId !== undefined) r.interviewerId = interviewerId;
            
            if (roundStatus === 'Passed') {
                candidate.currentRoundIndex = roundIndex;
                candidate.status = roundIndex === candidate.rounds.length - 1 ? 'Offered' : `${r.name} Passed`;
            } else if (roundStatus === 'Failed') {
                candidate.status = 'Rejected';
            }
        }

        await saveData(data);
        res.json(candidate);
    } catch (error) {
        res.status(500).json({ error: 'Update failed' });
    }
};
