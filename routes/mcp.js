const express = require('express');
const router = express.Router();
const bridge = require('../lib/bridge');

// Add default tools
bridge.registerMCPTool({
  name: 'file-reader',
  description: 'Read files from the filesystem',
  inputs: {
    type: 'object',
    properties: {
      filePath: {
        type: 'string',
        description: 'Path to the file to read'
      }
    },
    required: ['filePath']
  },
  outputs: {
    type: 'object',
    properties: {
      content: {
        type: 'string',
        description: 'Content of the file'
      }
    }
  },
  execute: async (parameters) => {
    // This is a mock implementation
    return {
      content: `Mock content for file: ${parameters.filePath}`
    };
  }
});

bridge.registerMCPTool({
  name: 'google-drive',
  description: 'Access files from Google Drive',
  inputs: {
    type: 'object',
    properties: {
      fileId: {
        type: 'string',
        description: 'ID of the file to access'
      }
    },
    required: ['fileId']
  },
  outputs: {
    type: 'object',
    properties: {
      content: {
        type: 'string',
        description: 'Content of the file'
      },
      metadata: {
        type: 'object',
        description: 'Metadata about the file'
      }
    }
  },
  execute: async (parameters) => {
    // This is a mock implementation
    return {
      content: 'Mock content for Google Drive file',
      metadata: {
        name: 'Sample File',
        type: 'document',
        lastModified: new Date().toISOString()
      }
    };
  }
});

// MCP protocol endpoints

// List available tools
router.get('/tools', (req, res) => {
  res.json({
    tools: bridge.getMCPTools()
  });
});

// Execute a tool
router.post('/execute', async (req, res) => {
  const { tool, parameters } = req.body;
  
  try {
    const result = await bridge.executeTool(tool, parameters);
    res.json({
      success: true,
      result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Register a new tool
router.post('/tools', (req, res) => {
  const toolDefinition = req.body;
  
  try {
    const tool = bridge.registerMCPTool(toolDefinition);
    res.json({
      success: true,
      message: 'Tool registered successfully',
      tool
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Delete a tool
router.delete('/tools/:name', (req, res) => {
  const { name } = req.params;
  
  const removed = bridge.removeMCPTool(name);
  
  if (removed) {
    res.json({
      success: true,
      message: `Tool ${name} removed successfully`
    });
  } else {
    res.status(404).json({
      success: false,
      error: `Tool ${name} not found`
    });
  }
});

module.exports = router; 