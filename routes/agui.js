const express = require('express');
const router = express.Router();
const bridge = require('../lib/bridge');

// Add default UI components
bridge.registerUIComponent({
  id: 'text-input',
  type: 'input',
  properties: {
    placeholder: 'Enter your message...',
    multiline: false
  }
});

bridge.registerUIComponent({
  id: 'response-display',
  type: 'display',
  properties: {
    supportMarkdown: true,
    supportCode: true
  }
});

// AG-UI protocol endpoints

// Register client
router.post('/register', (req, res) => {
  const { clientId, capabilities } = req.body;
  
  res.json({
    success: true,
    message: 'Client registered successfully',
    sessionId: `session-${Date.now()}`
  });
});

// User interaction events
router.post('/event', (req, res) => {
  const { eventType, data, sessionId } = req.body;
  
  // In a real implementation, we would:
  // 1. Validate the event
  // 2. Process the event
  // 3. Forward to the appropriate agent if needed

  res.json({
    success: true,
    eventId: `event-${Date.now()}`,
    received: true
  });
});

// Get UI components
router.get('/components', (req, res) => {
  res.json({
    components: bridge.getUIComponents()
  });
});

// Update UI state
router.post('/ui-state', (req, res) => {
  const { components, sessionId } = req.body;
  
  res.json({
    success: true,
    updated: true,
    timestamp: new Date().toISOString()
  });
});

// Register a new UI component
router.post('/components', (req, res) => {
  const componentDefinition = req.body;
  
  try {
    const component = bridge.registerUIComponent(componentDefinition);
    res.json({
      success: true,
      message: 'Component registered successfully',
      component
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Remove a UI component
router.delete('/components/:id', (req, res) => {
  const { id } = req.params;
  
  const removed = bridge.removeUIComponent(id);
  
  if (removed) {
    res.json({
      success: true,
      message: `Component ${id} removed successfully`
    });
  } else {
    res.status(404).json({
      success: false,
      error: `Component ${id} not found`
    });
  }
});

module.exports = router; 