import express from 'express';
import * as adminController from '../controllers/adminController.js';

const router = express.Router();

router.get('/interviewers', adminController.getInterviewers);
router.post('/interviewers', adminController.createInterviewer);
router.patch('/interviewers/:id', adminController.updateInterviewer);
router.delete('/interviewers/:id', adminController.deleteInterviewer);

router.get('/analytics', adminController.getAnalytics);

export default router;
