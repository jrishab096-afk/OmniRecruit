import express from 'express';
import * as driveController from '../controllers/driveController.js';

const router = express.Router();

router.get('/', driveController.getDrives);
router.post('/', driveController.createDrive);
router.patch('/:id', driveController.updateDrive);
router.delete('/:id', driveController.deleteDrive);

export default router;
