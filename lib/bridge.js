const axios = require('axios');

// Bridge service to connect different protocols
class ProtocolBridge {
  constructor() {
    this.tools = {};
    this.agents = {};
    this.uiComponents = {};
  }

  // Register custom tools for MCP
  registerMCPTool(tool) {
    if (!tool.name || !tool.description) {
      throw new Error('Tool must have a name and description');
    }
    
    this.tools[tool.name] = tool;
    return tool;
  }

  // Remove a registered MCP tool
  removeMCPTool(toolName) {
    if (this.tools[toolName]) {
      delete this.tools[toolName];
      return true;
    }
    return false;
  }

  // Get all registered MCP tools
  getMCPTools() {
    return Object.values(this.tools);
  }

  // Register an agent for A2A
  registerA2AAgent(agent) {
    if (!agent.id || !agent.name) {
      throw new Error('Agent must have an id and name');
    }
    
    this.agents[agent.id] = agent;
    return agent;
  }

  // Remove a registered A2A agent
  removeA2AAgent(agentId) {
    if (this.agents[agentId]) {
      delete this.agents[agentId];
      return true;
    }
    return false;
  }

  // Get all registered A2A agents
  getA2AAgents() {
    return Object.values(this.agents);
  }

  // Register a UI component for AG-UI
  registerUIComponent(component) {
    if (!component.id || !component.type) {
      throw new Error('Component must have an id and type');
    }
    
    this.uiComponents[component.id] = component;
    return component;
  }

  // Remove a registered UI component
  removeUIComponent(componentId) {
    if (this.uiComponents[componentId]) {
      delete this.uiComponents[componentId];
      return true;
    }
    return false;
  }

  // Get all registered UI components
  getUIComponents() {
    return Object.values(this.uiComponents);
  }

  // Execute a tool with parameters
  async executeTool(toolName, parameters) {
    const tool = this.tools[toolName];
    
    if (!tool) {
      throw new Error(`Tool not found: ${toolName}`);
    }
    
    // If the tool has a custom execute function, use it
    if (tool.execute && typeof tool.execute === 'function') {
      try {
        return await tool.execute(parameters);
      } catch (error) {
        throw new Error(`Error executing tool ${toolName}: ${error.message}`);
      }
    }
    
    // Otherwise, if the tool has an endpoint, call it
    if (tool.endpoint) {
      try {
        const response = await axios.post(tool.endpoint, parameters);
        return response.data;
      } catch (error) {
        throw new Error(`Error calling tool endpoint ${toolName}: ${error.message}`);
      }
    }
    
    throw new Error(`Tool ${toolName} has no execution mechanism`);
  }
}

// Create a singleton instance
const bridge = new ProtocolBridge();

module.exports = bridge; 