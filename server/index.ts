import express, { type Request, type Response, type NextFunction } from "express";
import { setupVite, serveStatic } from "./vite";
import { registerRoutes } from "./routes-simple";

const app = express();

// Debug function for logging
const log = (message: string) => {
  console.log(`[${new Date().toISOString()}] ${message}`);
};

// Basic middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Request logging middleware (simple)
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

async function startServer() {
  try {
    log('Starting server initialization...');
    
    // Initialize routes and get HTTP server
    const server = await registerRoutes(app);
    log('Routes registered successfully');

    // Basic error handling middleware
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      
      console.error('Application error:', {
        status,
        message,
        stack: err.stack,
        url: _req.url,
        method: _req.method
      });

      res.status(status).json({ message });
    });

    // Setup Vite in development or serve static files in production
    if (app.get("env") === "development") {
      log('Setting up Vite for development...');
      await setupVite(app, server);
      log('Vite setup completed');
    } else {
      log('Setting up static file serving for production...');
      serveStatic(app);
      log('Static file serving configured');
    }

    // Parse and validate port
    const port = parseInt(process.env.PORT || '5000', 10);
    if (isNaN(port) || port < 1 || port > 65535) {
      throw new Error(`Invalid port number: ${process.env.PORT}`);
    }

    // Start the server with error handling
    return new Promise<void>((resolve, reject) => {
      const serverInstance = server.listen({
        port,
        host: "0.0.0.0",
        reusePort: true,
      }, () => {
        log(`Server successfully started on port ${port}`);
        log(`Environment: ${process.env.NODE_ENV || 'development'}`);
        log(`Health check available at: http://localhost:${port}/health`);
        resolve();
      });

      serverInstance.on('error', (error: any) => {
        console.error('Server startup error:', error);
        if (error.code === 'EADDRINUSE') {
          reject(new Error(`Port ${port} is already in use. Please choose a different port.`));
        } else {
          reject(error);
        }
      });

      // Graceful shutdown handling
      const gracefulShutdown = (signal: string) => {
        console.log(`Received ${signal}. Starting graceful shutdown...`);
        serverInstance.close(() => {
          console.log('Server closed successfully');
          process.exit(0);
        });
      };

      process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
      process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    });
  } catch (error) {
    console.error('Fatal server initialization error:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace available');
    
    // Log additional debugging information
    console.error('Environment variables:', {
      NODE_ENV: process.env.NODE_ENV,
      PORT: process.env.PORT,
      DATABASE_URL: process.env.DATABASE_URL ? '[SET]' : '[NOT SET]'
    });
    
    // Exit with error code
    process.exit(1);
  }
}

// Start the server
startServer().catch((error) => {
  console.error('Unhandled server startup error:', error);
  process.exit(1);
});