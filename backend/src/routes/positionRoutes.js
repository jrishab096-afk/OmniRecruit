import express from 'express';
import * as positionController from '../controllers/positionController.js';

const router = express.Router();

router.get('/', positionController.getPositions);
router.post('/', positionController.createPosition);
router.patch('/:id', positionController.updatePosition);
router.delete('/:id', positionController.deletePosition);

export default router;
