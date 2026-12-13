import dotenv from 'dotenv';
import http from 'http';
import { buildApp } from './app';
import { connectDB } from './config/db';

dotenv.config();

const start = async () => {
  await connectDB();
  const app = buildApp();
  const port = process.env.PORT || 5000;

  http.createServer(app).listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

start();