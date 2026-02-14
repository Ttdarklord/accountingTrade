import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import runMigrations from './database/migrate';
import runSimpleMigrations from './database/migrate-simple';
import db from './database/connection';

// Import routes
import tradesRouter from './routes/trades';
import partiesRouter from './routes/parties';
import accountsRouter from './routes/accounts';
import receiptsRouter from './routes/receipts';
import counterpartsRouter from './routes/counterparts';
import dashboardRouter from './routes/dashboard';
import journalRouter from './routes/journal';
import settlementsRouter from './routes/settlements';
import authRouter from './routes/auth';
import notificationsRouter from './routes/notifications';

const app = express();
const PORT = process.env.PORT || 5001;

// Initialize database migrations
if (process.env.NODE_ENV === 'production') {
  runSimpleMigrations();
} else {
  runMigrations();
}

// Security middleware
app.use(helmet());

// Global rate limiting (S8)
const globalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute per IP
  message: {
    success: false,
    error: 'Too many requests. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

// CORS configuration
const corsOptions = {
  origin: (origin: string | undefined, callback: Function) => {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173'
    ];

    if (process.env.FRONTEND_URL) {
      allowedOrigins.push(process.env.FRONTEND_URL);
    }

    // Allow requests with no origin (same-origin, mobile apps, server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
};

app.use(cors(corsOptions));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API routes (auth enforced at the router level)
app.use('/api/auth', authRouter);
app.use('/api/trades', tradesRouter);
app.use('/api/parties', partiesRouter);
app.use('/api/accounts', accountsRouter);
app.use('/api/receipts', receiptsRouter);
app.use('/api/counterparts', counterpartsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/journal', journalRouter);
app.use('/api/settlements', settlementsRouter);
app.use('/api/notifications', notificationsRouter);

// Health check with database connectivity verification (D3)
app.get('/api/health', (req, res) => {
  try {
    // Verify database is accessible
    db.prepare('SELECT 1').get();
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: 'connected'
    });
  } catch {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      database: 'disconnected'
    });
  }
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err.code === 'SQLITE_CONSTRAINT') {
    return res.status(400).json({
      error: 'Database constraint violation',
      details: err.message
    });
  }

  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Agrivex Currency Trading API running on port ${PORT}`);
});
