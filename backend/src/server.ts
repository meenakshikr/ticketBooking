import http from 'http';
import { buildApp } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';

const start = async () => {
  await connectDB();
  const app = buildApp();
  const port = env.PORT;

  http.createServer(app).listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

start();