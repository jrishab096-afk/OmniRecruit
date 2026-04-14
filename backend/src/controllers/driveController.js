import { v4 as uuidv4 } from 'uuid';
import { getData, saveData } from '../services/dataService.js';

export const getDrives = async (req, res) => {
    try {
        const data = await getData();
        const drivesWithStats = (data.drives || []).map(drive => {
            const driveCandidates = data.candidates.filter(c => c.driveId === drive.id);
            return {
                ...drive,
                studentsCount: driveCandidates.length,
                offersCount: driveCandidates.filter(c => c.status === 'Offered' || c.status === 'Passed').length
            };
        });
        res.json(drivesWithStats);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch drives' });
    }
};

export const createDrive = async (req, res) => {
    try {
        const { name, college, date, status } = req.body;
        const data = await getData();
        const newDrive = { 
            id: `drive-${uuidv4()}`, 
            name, college, date, 
            status: status || 'Upcoming',
            studentsCount: 0,
            createdAt: new Date().toISOString()
        };
        data.drives.push(newDrive);
        await saveData(data);
        res.json(newDrive);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create drive' });
    }
};

export const updateDrive = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, college, date, status } = req.body;
        const data = await getData();
        const index = data.drives.findIndex(d => d.id === id);
        if (index === -1) return res.status(404).json({ error: 'Drive not found' });
        
        if (name) data.drives[index].name = name;
        if (college) data.drives[index].college = college;
        if (date) data.drives[index].date = date;
        if (status) data.drives[index].status = status;
        
        await saveData(data);
        res.json(data.drives[index]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update drive' });
    }
};

export const deleteDrive = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await getData();
        data.drives = data.drives.filter(d => d.id !== id);
        data.candidates = data.candidates.map(c => {
            if (c.driveId === id) delete c.driveId;
            return c;
        });
        await saveData(data);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete drive' });
    }
};
