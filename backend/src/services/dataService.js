import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// Assuming data is in backend/data/data.json relative to backend/src/services/dataService.js
const DATA_FILE = join(__dirname, '..', '..', 'data', 'data.json');

export const getData = async () => {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading data file:', error);
        return { drives: [], candidates: [], positions: [], interviewers: [] };
    }
};

export const saveData = async (data) => {
    try {
        await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error saving data file:', error);
        throw error;
    }
};
