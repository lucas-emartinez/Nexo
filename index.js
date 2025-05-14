require('dotenv').config();
const express = require('express');
const cors = require('cors');
const a2aRoutes = require('./routes/a2a');
const mcpRoutes = require('./routes/mcp');
const aguiRoutes = require('./routes/agui');
const llmRoutes = require('./routes/llm');
const { setupMiddleware } = require('./middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
setupMiddleware(app);

// Routes
app.use('/api/a2a', a2aRoutes);
app.use('/api/mcp', mcpRoutes);
app.use('/api/agui', aguiRoutes);
app.use('/api/llm', llmRoutes);

// Serve static frontend
app.use(express.static('public'));

// Default route
app.get('/', (req, res) => {
  res.sendFile('index.html', { root: './public' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Nexo server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to access the dashboard`);
}); 