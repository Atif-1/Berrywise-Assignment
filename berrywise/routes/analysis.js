const express = require('express');
const router = express.Router();
const analysisController = require('../controllers/analysisController');

// Create new analysis
router.post('/create', analysisController.createAnalysis);

// Get single analysis by ID
router.get('/results/:id', analysisController.getResults);

// Get all analyses
router.get('/all', analysisController.getAllAnalyses);

// Get analyses by user
router.get('/user', analysisController.getAnalysesByUser);

// Update analysis
router.put('/update/:id', analysisController.updateAnalysis);

module.exports = router;
