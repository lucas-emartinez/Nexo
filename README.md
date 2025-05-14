# Nexo

Nexo es una plataforma de integración unificada que simplifica la conexión de protocolos de agentes de IA:

- **A2A (Agent-to-Agent Protocol)**: Para comunicación y colaboración entre agentes
- **MCP (Model Context Protocol)**: Para conectar modelos con herramientas y recursos
- **AG-UI**: Para interacción usuario-agente

## Características Principales

- Punto de conexión único para múltiples estándares de protocolos
- Configuración y setup simplificados
- Traducción y mapeo de protocolos
- Interfaz visual para monitorear interacciones
- Generadores de código boilerplate para integración rápida
- Definición y gestión de herramientas personalizadas
- Soporte para JSON-RPC 2.0 en el protocolo A2A

## Primeros Pasos

```bash
npm install
npm run dev
```

Visita http://localhost:3000 para acceder al dashboard

## Configuración

Crea un archivo `.env` con las siguientes variables:

```
PORT=3000
NODE_ENV=development
```

## Herramientas Personalizadas

Nexo te permite definir tus propias herramientas personalizadas para cada protocolo:

### Herramientas MCP

Define herramientas MCP personalizadas a través de la interfaz web o vía API:

```json
POST /api/mcp/tools
{
  "name": "my-custom-tool",
  "description": "A custom tool that does X",
  "inputs": {
    "type": "object",
    "properties": {
      "param1": {
        "type": "string",
        "description": "Description of parameter 1"
      }
    },
    "required": ["param1"]
  },
  "outputs": {
    "type": "object",
    "properties": {
      "result": {
        "type": "string",
        "description": "The result of the tool execution"
      }
    }
  },
  "endpoint": "https://my-api.com/tool-endpoint"
}
```

### Agentes A2A (usando JSON-RPC 2.0)

Define agentes A2A personalizados:

#### Usando JSON-RPC 2.0 (recomendado)

```json
POST /api/a2a/rpc
{
  "jsonrpc": "2.0",
  "method": "registerAgent",
  "params": {
    "agent": {
      "id": "my-agent",
      "name": "My Custom Agent",
      "description": "An agent that specializes in task X",
      "capabilities": ["capability1", "capability2"],
      "endpoints": {
        "task": "/api/custom/task",
        "status": "/api/custom/status/:id"
      }
    }
  },
  "id": 1
}
```

Métodos JSON-RPC 2.0 disponibles:
- `getAgents`: Obtiene todos los agentes registrados
- `createTask`: Crea una nueva tarea para un agente
- `getTaskStatus`: Obtiene el estado de una tarea
- `updateTask`: Actualiza una tarea existente
- `registerAgent`: Registra un nuevo agente
- `removeAgent`: Elimina un agente registrado

#### Usando la API REST (para compatibilidad)

```json
POST /api/a2a/agents
{
  "id": "my-agent",
  "name": "My Custom Agent",
  "description": "An agent that specializes in task X",
  "capabilities": ["capability1", "capability2"],
  "endpoints": {
    "task": "/api/custom/task",
    "status": "/api/custom/status/:id"
  }
}
```

### Componentes AG-UI

Define componentes UI personalizados:

```json
POST /api/agui/components
{
  "id": "my-component",
  "type": "input",
  "properties": {
    "placeholder": "Enter your data...",
    "multiline": true
  }
}
```

## Arquitectura

Nexo funciona como un puente entre los tres protocolos:

1. **Integración A2A**: Facilita el descubrimiento y comunicación entre agentes
2. **Integración MCP**: Gestiona el acceso a herramientas y manejo de contexto
3. **Integración AG-UI**: Maneja eventos de interacción con usuarios

La arquitectura modular permite usar cualquier combinación de los tres protocolos. # Nexo
