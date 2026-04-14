import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';

import driveRoutes from './src/routes/driveRoutes.js';
import candidateRoutes from './src/routes/candidateRoutes.js';
import positionRoutes from './src/routes/positionRoutes.js';
import adminRoutes from './src/routes/adminRoutes.js';

const app = express();
const PORT = 5001;

app.use(cors());
app.use(bodyParser.json());

// Routes
app.use('/api/drives', driveRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/positions', positionRoutes);
app.use('/api', adminRoutes); // for /api/analytics and /api/interviewers

app.listen(PORT, () => {
    console.log(`Backend specialized services running on http://localhost:${PORT}`);
});
