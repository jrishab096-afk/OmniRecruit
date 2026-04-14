import express from 'express';
import * as candidateController from '../controllers/candidateController.js';

const router = express.Router();

router.get('/', candidateController.getCandidates);
router.post('/', candidateController.applyCandidate);
router.post('/bulk', candidateController.bulkApply);
router.patch('/:id', candidateController.updateCandidate);

export default router;
