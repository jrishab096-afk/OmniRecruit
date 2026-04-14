import { v4 as uuidv4 } from 'uuid';
import { getData, saveData } from '../services/dataService.js';

export const getPositions = async (req, res) => {
    try {
        const { positions } = await getData();
        const isAdmin = req.query.admin === 'true';
        res.json(isAdmin ? positions : positions.filter(p => p.isActive !== false));
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch positions' });
    }
};

export const createPosition = async (req, res) => {
    try {
        const { title, department, rounds, description } = req.body;
        const data = await getData();
        const newPosition = { id: `pos-${uuidv4()}`, title, department, rounds, description, isActive: true };
        data.positions.push(newPosition);
        await saveData(data);
        res.json(newPosition);
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
};

export const updatePosition = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive, title, department, description, rounds } = req.body;
        const data = await getData();
        const index = data.positions.findIndex(p => p.id === id);
        if (index === -1) return res.status(404).json({ error: 'Not found' });
        
        Object.assign(data.positions[index], { isActive, title, department, description, rounds });
        await saveData(data);
        res.json(data.positions[index]);
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
};

export const deletePosition = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await getData();
        data.positions = data.positions.filter(p => p.id !== id);
        await saveData(data);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
};
