// Main JavaScript for Nexo UI

document.addEventListener('DOMContentLoaded', () => {
  // Initialize tabs
  const tabEls = document.querySelectorAll('button[data-bs-toggle="tab"]');
  tabEls.forEach(tabEl => {
    tabEl.addEventListener('shown.bs.tab', event => {
      // Load data when tab is shown
      const targetId = event.target.getAttribute('data-bs-target').substring(1);
      if (targetId === 'mcp') {
        loadMCPTools();
      } else if (targetId === 'a2a') {
        loadA2AAgents();
      } else if (targetId === 'agui') {
        loadAGUIComponents();
      } else if (targetId === 'llm') {
        loadLLMProviders();
      }
    });
  });

  // Set up event listeners for refresh buttons
  document.getElementById('refreshMcpToolsBtn').addEventListener('click', loadMCPTools);
  document.getElementById('refreshA2aAgentsBtn').addEventListener('click', loadA2AAgents);
  document.getElementById('refreshAguiComponentsBtn').addEventListener('click', loadAGUIComponents);
  document.getElementById('refreshLlmProvidersBtn').addEventListener('click', loadLLMProviders);

  // Set up form submissions
  document.getElementById('mcp-tool-form').addEventListener('submit', addMCPTool);
  document.getElementById('a2a-agent-form').addEventListener('submit', addA2AAgent);
  document.getElementById('agui-component-form').addEventListener('submit', addAGUIComponent);
  document.getElementById('llm-apikey-form').addEventListener('submit', saveLLMApiKey);
  document.getElementById('llm-delete-key-form').addEventListener('submit', deleteLLMApiKey);
  document.getElementById('llm-test-form').addEventListener('submit', testLLMPrompt);

  // Load initial data
  loadMCPTools();
});

// LLM Functions
async function loadLLMProviders() {
  try {
    // Get available providers
    const providersResponse = await fetch('/api/llm/providers');
    const providersData = await providersResponse.json();
    
    // Get configured providers
    const configuredResponse = await fetch('/api/llm/configured-providers');
    const configuredData = await configuredResponse.json();
    
    // Update providers list in UI
    const providersList = document.getElementById('llm-providers-list');
    providersList.innerHTML = '';
    
    if (providersData.providers && providersData.providers.length > 0) {
      providersData.providers.forEach(provider => {
        const isConfigured = configuredData.providers.includes(provider);
        
        const listItem = document.createElement('div');
        listItem.className = 'list-group-item';
        
        listItem.innerHTML = `
          <div class="d-flex justify-content-between align-items-center">
            <h5 class="mb-1">${provider}</h5>
            <span class="badge ${isConfigured ? 'bg-success' : 'bg-secondary'}">
              ${isConfigured ? 'Configured' : 'Not Configured'}
            </span>
          </div>
        `;
        
        providersList.appendChild(listItem);
      });
    } else {
      providersList.innerHTML = '<div class="list-group-item">No LLM providers available</div>';
    }
    
    // Update provider selects
    const testSelect = document.getElementById('llm-provider');
    const deleteSelect = document.getElementById('delete-provider');
    
    // Clear options
    testSelect.innerHTML = '';
    deleteSelect.innerHTML = '';
    
    // Add options for test form (only configured providers)
    if (configuredData.providers && configuredData.providers.length > 0) {
      configuredData.providers.forEach(provider => {
        const option = document.createElement('option');
        option.value = provider;
        option.textContent = provider;
        testSelect.appendChild(option);
      });
    } else {
      const option = document.createElement('option');
      option.value = '';
      option.textContent = 'No configured providers';
      option.disabled = true;
      option.selected = true;
      testSelect.appendChild(option);
    }
    
    // Add options for delete form
    if (configuredData.providers && configuredData.providers.length > 0) {
      configuredData.providers.forEach(provider => {
        const option = document.createElement('option');
        option.value = provider;
        option.textContent = provider;
        deleteSelect.appendChild(option);
      });
    } else {
      const option = document.createElement('option');
      option.value = '';
      option.textContent = 'No configured providers';
      option.disabled = true;
      option.selected = true;
      deleteSelect.appendChild(option);
    }
  } catch (error) {
    console.error('Error loading LLM providers:', error);
    alert('Failed to load LLM providers');
  }
}

async function saveLLMApiKey(e) {
  e.preventDefault();
  
  const provider = document.getElementById('api-provider').value;
  const apiKey = document.getElementById('api-key').value;
  
  try {
    const response = await fetch('/api/llm/api-key', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        provider,
        apiKey
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      alert(`API key for ${provider} saved successfully`);
      document.getElementById('llm-apikey-form').reset();
      loadLLMProviders();
    } else {
      alert(`Failed to save API key: ${result.error || result.message}`);
    }
  } catch (error) {
    console.error('Error saving API key:', error);
    alert('Failed to save API key');
  }
}

async function deleteLLMApiKey(e) {
  e.preventDefault();
  
  const provider = document.getElementById('delete-provider').value;
  
  if (!confirm(`Are you sure you want to delete the API key for ${provider}?`)) {
    return;
  }
  
  try {
    const response = await fetch(`/api/llm/api-key/${provider}`, {
      method: 'DELETE'
    });
    
    const result = await response.json();
    
    if (result.success) {
      alert(`API key for ${provider} deleted successfully`);
      loadLLMProviders();
    } else {
      alert(`Failed to delete API key: ${result.error || result.message}`);
    }
  } catch (error) {
    console.error('Error deleting API key:', error);
    alert('Failed to delete API key');
  }
}

async function testLLMPrompt(e) {
  e.preventDefault();
  
  const provider = document.getElementById('llm-provider').value;
  const prompt = document.getElementById('llm-prompt').value;
  const resultDiv = document.getElementById('llm-result');
  
  if (!provider) {
    alert('Please configure an LLM provider first');
    return;
  }
  
  try {
    // Show loading state
    resultDiv.innerHTML = '<p class="text-muted">Loading response...</p>';
    
    const response = await fetch('/api/llm/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        provider,
        prompt
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      resultDiv.innerHTML = `
        <div class="mb-2">
          <span class="badge bg-info">${result.result.provider}</span>
        </div>
        <p>${result.result.text}</p>
      `;
    } else {
      resultDiv.innerHTML = `<p class="text-danger">Error: ${result.error}</p>`;
    }
  } catch (error) {
    console.error('Error testing LLM:', error);
    resultDiv.innerHTML = `<p class="text-danger">Error: Failed to connect to LLM service</p>`;
  }
}

// MCP Functions
async function loadMCPTools() {
  try {
    const response = await fetch('/api/mcp/tools');
    const data = await response.json();
    
    const toolsList = document.getElementById('mcp-tools-list');
    toolsList.innerHTML = '';
    
    if (data.tools && data.tools.length > 0) {
      data.tools.forEach(tool => {
        const listItem = document.createElement('div');
        listItem.className = 'list-group-item';
        
        listItem.innerHTML = `
          <div class="d-flex justify-content-between align-items-center">
            <h5 class="mb-1">${tool.name}</h5>
            <button class="btn btn-sm btn-danger delete-tool" data-name="${tool.name}">Delete</button>
          </div>
          <p class="mb-1">${tool.description}</p>
          <small>Endpoint: ${tool.endpoint || 'Built-in'}</small>
        `;
        
        toolsList.appendChild(listItem);
      });
      
      // Add delete event listeners
      document.querySelectorAll('.delete-tool').forEach(button => {
        button.addEventListener('click', async (e) => {
          const toolName = e.target.getAttribute('data-name');
          await deleteMCPTool(toolName);
        });
      });
    } else {
      toolsList.innerHTML = '<div class="list-group-item">No tools registered</div>';
    }
  } catch (error) {
    console.error('Error loading MCP tools:', error);
    alert('Failed to load MCP tools');
  }
}

async function addMCPTool(e) {
  e.preventDefault();
  
  try {
    const toolData = {
      name: document.getElementById('tool-name').value,
      description: document.getElementById('tool-description').value,
      endpoint: document.getElementById('tool-endpoint').value || null,
      inputs: JSON.parse(document.getElementById('tool-inputs').value),
      outputs: JSON.parse(document.getElementById('tool-outputs').value)
    };
    
    const response = await fetch('/api/mcp/tools', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toolData)
    });
    
    const result = await response.json();
    
    if (result.success) {
      alert('Tool added successfully');
      document.getElementById('mcp-tool-form').reset();
      loadMCPTools();
    } else {
      alert(`Failed to add tool: ${result.error}`);
    }
  } catch (error) {
    console.error('Error adding MCP tool:', error);
    alert('Failed to add tool. Check your input JSON format.');
  }
}

async function deleteMCPTool(toolName) {
  if (!confirm(`Are you sure you want to delete the tool "${toolName}"?`)) {
    return;
  }
  
  try {
    const response = await fetch(`/api/mcp/tools/${toolName}`, {
      method: 'DELETE'
    });
    
    const result = await response.json();
    
    if (result.success) {
      alert('Tool deleted successfully');
      loadMCPTools();
    } else {
      alert(`Failed to delete tool: ${result.error}`);
    }
  } catch (error) {
    console.error('Error deleting MCP tool:', error);
    alert('Failed to delete tool');
  }
}

// A2A Functions - Using JSON-RPC 2.0

// Helper function for JSON-RPC 2.0 calls
async function callJsonRpc(method, params) {
  try {
    const response = await fetch('/api/a2a/rpc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method,
        params,
        id: Date.now()
      })
    });
    
    const rpcResponse = await response.json();
    
    if (rpcResponse.error) {
      throw new Error(rpcResponse.error.message || 'RPC Error');
    }
    
    return rpcResponse.result;
  } catch (error) {
    console.error(`Error in RPC call to ${method}:`, error);
    throw error;
  }
}

async function loadA2AAgents() {
  try {
    // Using JSON-RPC 2.0 call
    const agents = await callJsonRpc('getAgents');
    
    const agentsList = document.getElementById('a2a-agents-list');
    agentsList.innerHTML = '';
    
    if (agents && agents.length > 0) {
      agents.forEach(agent => {
        const listItem = document.createElement('div');
        listItem.className = 'list-group-item';
        
        listItem.innerHTML = `
          <div class="d-flex justify-content-between align-items-center">
            <h5 class="mb-1">${agent.name}</h5>
            <button class="btn btn-sm btn-danger delete-agent" data-id="${agent.id}">Delete</button>
          </div>
          <p class="mb-1">${agent.description}</p>
          <small>Capabilities: ${agent.capabilities.join(', ')}</small>
        `;
        
        agentsList.appendChild(listItem);
      });
      
      // Add delete event listeners
      document.querySelectorAll('.delete-agent').forEach(button => {
        button.addEventListener('click', async (e) => {
          const agentId = e.target.getAttribute('data-id');
          await deleteA2AAgent(agentId);
        });
      });
    } else {
      agentsList.innerHTML = '<div class="list-group-item">No agents registered</div>';
    }
  } catch (error) {
    console.error('Error loading A2A agents:', error);
    alert('Failed to load A2A agents');
  }
}

async function addA2AAgent(e) {
  e.preventDefault();
  
  try {
    const capabilities = document.getElementById('agent-capabilities').value
      .split(',')
      .map(cap => cap.trim())
      .filter(cap => cap.length > 0);
    
    const agentData = {
      id: document.getElementById('agent-id').value,
      name: document.getElementById('agent-name').value,
      description: document.getElementById('agent-description').value,
      capabilities: capabilities,
      endpoints: JSON.parse(document.getElementById('agent-endpoints').value)
    };
    
    // Using JSON-RPC 2.0 call
    await callJsonRpc('registerAgent', { agent: agentData });
    
    alert('Agent added successfully');
    document.getElementById('a2a-agent-form').reset();
    loadA2AAgents();
  } catch (error) {
    console.error('Error adding A2A agent:', error);
    alert(`Failed to add agent: ${error.message}`);
  }
}

async function deleteA2AAgent(agentId) {
  if (!confirm(`Are you sure you want to delete the agent with ID "${agentId}"?`)) {
    return;
  }
  
  try {
    // Using JSON-RPC 2.0 call
    const result = await callJsonRpc('removeAgent', { agentId });
    
    if (result.removed) {
      alert('Agent deleted successfully');
      loadA2AAgents();
    } else {
      alert(`Failed to delete agent: Agent not found`);
    }
  } catch (error) {
    console.error('Error deleting A2A agent:', error);
    alert(`Failed to delete agent: ${error.message}`);
  }
}

// AG-UI Functions
async function loadAGUIComponents() {
  try {
    const response = await fetch('/api/agui/components');
    const data = await response.json();
    
    const componentsList = document.getElementById('agui-components-list');
    componentsList.innerHTML = '';
    
    if (data.components && data.components.length > 0) {
      data.components.forEach(component => {
        const listItem = document.createElement('div');
        listItem.className = 'list-group-item';
        
        listItem.innerHTML = `
          <div class="d-flex justify-content-between align-items-center">
            <h5 class="mb-1">${component.id}</h5>
            <button class="btn btn-sm btn-danger delete-component" data-id="${component.id}">Delete</button>
          </div>
          <p class="mb-1">Type: ${component.type}</p>
          <small>Properties: ${JSON.stringify(component.properties)}</small>
        `;
        
        componentsList.appendChild(listItem);
      });
      
      // Add delete event listeners
      document.querySelectorAll('.delete-component').forEach(button => {
        button.addEventListener('click', async (e) => {
          const componentId = e.target.getAttribute('data-id');
          await deleteAGUIComponent(componentId);
        });
      });
    } else {
      componentsList.innerHTML = '<div class="list-group-item">No components registered</div>';
    }
  } catch (error) {
    console.error('Error loading AG-UI components:', error);
    alert('Failed to load AG-UI components');
  }
}

async function addAGUIComponent(e) {
  e.preventDefault();
  
  try {
    const componentData = {
      id: document.getElementById('component-id').value,
      type: document.getElementById('component-type').value,
      properties: JSON.parse(document.getElementById('component-properties').value)
    };
    
    const response = await fetch('/api/agui/components', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(componentData)
    });
    
    const result = await response.json();
    
    if (result.success) {
      alert('Component added successfully');
      document.getElementById('agui-component-form').reset();
      loadAGUIComponents();
    } else {
      alert(`Failed to add component: ${result.error}`);
    }
  } catch (error) {
    console.error('Error adding AG-UI component:', error);
    alert('Failed to add component. Check your input JSON format.');
  }
}

async function deleteAGUIComponent(componentId) {
  if (!confirm(`Are you sure you want to delete the component with ID "${componentId}"?`)) {
    return;
  }
  
  try {
    const response = await fetch(`/api/agui/components/${componentId}`, {
      method: 'DELETE'
    });
    
    const result = await response.json();
    
    if (result.success) {
      alert('Component deleted successfully');
      loadAGUIComponents();
    } else {
      alert(`Failed to delete component: ${result.error}`);
    }
  } catch (error) {
    console.error('Error deleting AG-UI component:', error);
    alert('Failed to delete component');
  }
} 