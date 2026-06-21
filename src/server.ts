import express, { Request, Response, NextFunction } from 'express';
import type { Server } from 'http';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import crypto from 'crypto';
import dotenv from 'dotenv';
// Load environment variables
if (process.env.NODE_ENV !== 'test') {
  dotenv.config();
}
import { getCorsOptions, assertProductionConfig } from './config';
import membersRoutes from './routes/members';


const app = express();
const PORT = process.env.PORT || 3001;

let httpServer: Server | undefined;
let mongoConnection: Promise<typeof mongoose> | undefined;

// Behind reverse proxies (Vercel, nginx, etc.) — disable with TRUST_PROXY=false
if (process.env.TRUST_PROXY === '0' || process.env.TRUST_PROXY === 'false') {
  // explicit: do not trust X-Forwarded-* 
} else if (
  process.env.NODE_ENV === 'production' ||
  process.env.TRUST_PROXY === '1' ||
  process.env.TRUST_PROXY === 'true'
) {
  app.set('trust proxy', 1);
}

// Keep Helmet API-friendly for JSON clients.
if (process.env.NODE_ENV !== 'test') {
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
}

app.use((req: Request, res: Response, next: NextFunction) => {
  const headerId = req.headers['x-request-id'];
  const id =
    typeof headerId === 'string' && headerId.trim()
      ? headerId.trim()
      : crypto.randomUUID();
  res.setHeader('X-Request-Id', id);
  next();
});

app.use(cors(getCorsOptions()));


app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const healthHandler = (_req: Request, res: Response) => {
  res.status(200).json({ 
    status: 'ok', 
    message: 'Members API is running',
    timestamp: new Date().toISOString()
  });
};

// Health check endpoints
app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// Database health check endpoint
app.get('/health/db', async (_req: Request, res: Response) => {
  try {
    const dbState = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    
    if (dbState === 1) {
      res.status(200).json({
        status: 'ok',
        database: 'connected',
        state: states[dbState as keyof typeof states]
      });
    } else {
      res.status(503).json({
        status: 'error',
        database: 'not connected',
        state: states[dbState as keyof typeof states]
      });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(503).json({
      status: 'error',
      message
    });
  }
});

// API Routes
app.use('/api/members', membersRoutes);
// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Global error handler:', err);
  res.status(500).json({ 
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

export const connectToDatabase = async (): Promise<typeof mongoose> => {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!mongoConnection) {
    const mongodbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/members';

    mongoConnection = mongoose.connect(mongodbUri, {
      serverSelectionTimeoutMS: 10_000,
      maxPoolSize: 10,
    });
  }

  return mongoConnection;
};

// Connect to MongoDB and start server
const startServer = async () => {
  try {
    assertProductionConfig();

    await connectToDatabase();
    console.log('✅ Connected to MongoDB');

    httpServer = app.listen(PORT, () => {
      console.log(`🚀 Members API server running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

async function shutdown(signal: string): Promise<void> {
  console.log(`${signal} received: closing HTTP server`);
  await new Promise<void>((resolve) => {
    if (!httpServer) {
      resolve();
      return;
    }
    httpServer.close(() => resolve());
  });
  await mongoose.connection.close();
  process.exit(0);
}

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

if (process.env.NODE_ENV !== 'test' && require.main === module) {
  startServer();
}

export default app;
