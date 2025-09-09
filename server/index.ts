import express, { Request, Response, NextFunction } from "express";
import bodyParser from "body-parser";
import { registerRoutes } from "./routes-simple";
import { setupVite, serveStatic, log } from "./vite";

const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Enhanced startup with comprehensive error handling
async function startServer() {
  try {
    log('Starting server initialization...');
    
    // Initialize routes and get HTTP server
    const server = await registerRoutes(app);
    log('Routes registered successfully');

    // Enhanced error handling middleware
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

    // Start monitoring service in background with delay
    setTimeout(async () => {
      try {
        const { monitoringService } = await import('./monitoring');
        monitoringService.startPeriodicChecks();
        log('Automated monitoring service started');
      } catch (error) {
        console.warn('Could not start monitoring service:', error);
      }
    }, 10000); // Wait 10 seconds after server start

    // Auto-sync Stripe products and prices
    try {
      const { stripeAutomation } = await import('./services/stripe-automation');
      await stripeAutomation.ensurePricesSync();
      log('Stripe products synchronized');
      
      // Schedule periodic sync
      setInterval(async () => {
        try {
          await stripeAutomation.scheduledSync();
        } catch (error) {
          console.warn('Scheduled Stripe sync failed:', error);
        }
      }, 60 * 60 * 1000); // Every hour
      
    } catch (error) {
      console.warn('Could not sync Stripe prices:', error);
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
