import 'dotenv/config';
import app from './app.js';

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`AI Sprint Planning Assistant API is running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});

// Clean shutdown handlers
const shutdown = () => {
  console.log('Shutting down API server gracefully...');
  server.close(() => {
    console.log('Server process terminated.');
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
