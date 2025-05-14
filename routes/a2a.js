const express = require('express');
const router = express.Router();
const bridge = require('../lib/bridge');

// Add a default agent
bridge.registerA2AAgent({
  id: 'sample-agent-1',
  name: 'Sample Agent 1',
  description: 'A sample agent that demonstrates A2A protocol integration',
  capabilities: ['text-processing', 'data-analysis'],
  endpoints: {
    task: '/api/a2a/task',
    status: '/api/a2a/task/:id'
  }
});

// A2A protocol endpoints using JSON-RPC 2.0

// JSON-RPC 2.0 handler
router.post('/rpc', (req, res) => {
  const rpcRequest = req.body;
  
  // Validate JSON-RPC 2.0 request
  if (!rpcRequest.jsonrpc || rpcRequest.jsonrpc !== '2.0' || !rpcRequest.method) {
    return res.json({
      jsonrpc: '2.0',
      error: {
        code: -32600,
        message: 'Invalid Request'
      },
      id: rpcRequest.id || null
    });
  }
  
  // Process the RPC method
  let result;
  let error;
  
  try {
    switch (rpcRequest.method) {
      case 'getAgents':
        result = bridge.getA2AAgents();
        break;
      case 'createTask':
        if (!rpcRequest.params || !rpcRequest.params.task || !rpcRequest.params.agentId) {
          throw { code: -32602, message: 'Invalid params' };
        }
        result = {
          taskId: `task-${Date.now()}`,
          status: 'created'
        };
        break;
      case 'getTaskStatus':
        if (!rpcRequest.params || !rpcRequest.params.taskId) {
          throw { code: -32602, message: 'Invalid params' };
        }
        result = {
          taskId: rpcRequest.params.taskId,
          status: 'in_progress',
          progress: 0.5,
          estimatedCompletion: new Date(Date.now() + 60000).toISOString()
        };
        break;
      case 'updateTask':
        if (!rpcRequest.params || !rpcRequest.params.taskId) {
          throw { code: -32602, message: 'Invalid params' };
        }
        result = {
          taskId: rpcRequest.params.taskId,
          status: rpcRequest.params.status || 'updated',
          data: rpcRequest.params.data || {}
        };
        break;
      case 'registerAgent':
        if (!rpcRequest.params || !rpcRequest.params.agent) {
          throw { code: -32602, message: 'Invalid params' };
        }
        result = bridge.registerA2AAgent(rpcRequest.params.agent);
        break;
      case 'removeAgent':
        if (!rpcRequest.params || !rpcRequest.params.agentId) {
          throw { code: -32602, message: 'Invalid params' };
        }
        result = { removed: bridge.removeA2AAgent(rpcRequest.params.agentId) };
        break;
      default:
        throw { code: -32601, message: 'Method not found' };
    }
  } catch (err) {
    error = {
      code: err.code || -32603,
      message: err.message || 'Internal error'
    };
  }
  
  // Return JSON-RPC 2.0 response
  if (error) {
    return res.json({
      jsonrpc: '2.0',
      error,
      id: rpcRequest.id || null
    });
  }
  
  return res.json({
    jsonrpc: '2.0',
    result,
    id: rpcRequest.id || null
  });
});

// REST API endpoints (maintained for backward compatibility)

// Get agent cards - Discovery mechanism
router.get('/agents', (req, res) => {
  res.json({
    agents: bridge.getA2AAgents()
  });
});

// Create a new task
router.post('/task', (req, res) => {
  // Process task creation request
  const { task, agentId } = req.body;
  
  // In a real implementation, we would:
  // 1. Validate the task
  // 2. Create a task in the system
  // 3. Forward to the appropriate agent

  res.json({
    success: true,
    taskId: `task-${Date.now()}`,
    status: 'created'
  });
});

// Get task status
router.get('/task/:id', (req, res) => {
  res.json({
    taskId: req.params.id,
    status: 'in_progress',
    progress: 0.5,
    estimatedCompletion: new Date(Date.now() + 60000).toISOString()
  });
});

// Update task
router.put('/task/:id', (req, res) => {
  const { status, data } = req.body;
  
  res.json({
    taskId: req.params.id,
    status: status || 'updated',
    data: data || {}
  });
});

// Register a new agent
router.post('/agents', (req, res) => {
  const agentDefinition = req.body;
  
  try {
    const agent = bridge.registerA2AAgent(agentDefinition);
    res.json({
      success: true,
      message: 'Agent registered successfully',
      agent
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Remove an agent
router.delete('/agents/:id', (req, res) => {
  const { id } = req.params;
  
  const removed = bridge.removeA2AAgent(id);
  
  if (removed) {
    res.json({
      success: true,
      message: `Agent ${id} removed successfully`
    });
  } else {
    res.status(404).json({
      success: false,
      error: `Agent ${id} not found`
    });
  }
});

// Agent Card endpoint (A2A discovery mechanism)
router.get('/agent-card', (req, res) => {
  // Example agent card structure
  res.json({
    id: 'sample-agent-1',
    name: 'Sample Agent 1',
    description: 'A sample agent that demonstrates A2A protocol integration',
    capabilities: ['text-processing', 'data-analysis'],
    endpoints: {
      rpc: '/a2a/rpc',
      task: '/a2a/task',
      status: '/a2a/task/:id',
      stream: '/a2a/stream'
    },
    authentication: {
      required: false, // set to true if you require auth
      methods: ['Bearer'],
      instructions: 'Send a Bearer token in the Authorization header.'
    },
    version: '0.1.0',
    protocol: 'A2A'
  });
});

// SSE streaming endpoint for async task updates
router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Example: send a sample event every 2 seconds, close after 3 events
  let count = 0;
  const interval = setInterval(() => {
    count++;
    res.write(`event: taskUpdate\ndata: {\"taskId\":\"task-123\",\"status\":\"in_progress\",\"progress\":${count * 0.33}}\n\n`);
    if (count >= 3) {
      clearInterval(interval);
      res.write('event: end\ndata: {"message":"Stream closed"}\n\n');
      res.end();
    }
  }, 2000);

  req.on('close', () => {
    clearInterval(interval);
  });
});

module.exports = router; 