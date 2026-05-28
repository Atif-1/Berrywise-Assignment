const db = require('../models/index');
const axios = require('axios');
require('dotenv').config();


// Create analysis request
exports.createAnalysis = async (req, res) => {
  try {
    const { query, data } = req.body;
    const userId = req.headers['user-id'] || 'anonymous';

    // Validate input
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    // Create record in MySQL via Sequelize
    const analysis = await db.Analysis.create({
      userId: userId,
      query: query,
      inputData: data || null,
      status: 'pending'
    });

    // Send to Jetro AI (async - don't wait for response)
    jetroAnalyze(analysis.id, query, data).catch(err => {
      console.error('Jetro AI error:', err.message);
    });

    res.status(201).json({
      success: true,
      analysisId: analysis.id,
      message: 'Analysis request created',
      analysis: {
        id: analysis.id,
        userId: analysis.userId,
        query: analysis.query,
        status: analysis.status,
        createdAt: analysis.createdAt
      }
    });
  } catch (error) {
    console.error('Error creating analysis:', error);
    res.status(500).json({ 
      error: 'Failed to create analysis',
      details: error.message 
    });
  }
};

// Get single analysis with results
exports.getResults = async (req, res) => {
  try {
    const { id } = req.params;

    const analysis = await db.Analysis.findByPk(id);

    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    res.json({
      success: true,
      analysis: {
        id: analysis.id,
        userId: analysis.userId,
        query: analysis.query,
        inputData: analysis.inputData,
        results: analysis.results,
        status: analysis.status,
        createdAt: analysis.createdAt,
        updatedAt: analysis.updatedAt
      }
    });
  } catch (error) {
    console.error('Error fetching results:', error);
    res.status(500).json({ 
      error: 'Failed to fetch results',
      details: error.message 
    });
  }
};

// Get all analyses
exports.getAllAnalyses = async (req, res) => {
  try {
    const analyses = await db.Analysis.findAll({
      attributes: ['id', 'userId', 'query', 'status', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: 50
    });

    res.json({
      success: true,
      count: analyses.length,
      analyses: analyses
    });
  } catch (error) {
    console.error('Error fetching analyses:', error);
    res.status(500).json({ 
      error: 'Failed to fetch analyses',
      details: error.message 
    });
  }
};

// Get analyses by user
exports.getAnalysesByUser = async (req, res) => {
  try {
    const userId = req.headers['user-id'] || 'anonymous';

    const analyses = await db.Analysis.findAll({
      where: { userId: userId },
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      userId: userId,
      count: analyses.length,
      analyses: analyses
    });
  } catch (error) {
    console.error('Error fetching user analyses:', error);
    res.status(500).json({ 
      error: 'Failed to fetch analyses',
      details: error.message 
    });
  }
};

// Update analysis status
exports.updateAnalysis = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, results } = req.body;

    const analysis = await db.Analysis.findByPk(id);

    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    await db.analysis.update({
      status: status || analysis.status,
      results: results || analysis.results
    });

    res.json({
      success: true,
      message: 'Analysis updated',
      analysis: analysis
    });
  } catch (error) {
    console.error('Error updating analysis:', error);
    res.status(500).json({ 
      error: 'Failed to update analysis',
      details: error.message 
    });
  }
};

// Helper function: Call Jetro AI
async function jetroAnalyze(analysisId, query, data) {
  try {
    const jetroResponse = await axios.post(
      'https://api.jetro.ai/analyze', // Replace with actual Jetro endpoint
      {
        query: query,
        data: data,
        analysisId: analysisId
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.JETRO_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    // Update record with results
    await db.Analysis.update(
      {
        results: jetroResponse.data,
        status: 'completed'
      },
      { where: { id: analysisId } }
    );

    console.log(`Analysis ${analysisId} completed successfully`);
  } catch (error) {
    console.error(`Jetro AI error for analysis ${analysisId}:`, error.message);
    
    // Update as failed
    await db.Analysis.update(
      { status: 'failed' },
      { where: { id: analysisId } }
    );
  }
}
