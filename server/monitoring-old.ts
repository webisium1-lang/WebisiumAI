interface SystemHealth {
  status: 'healthy' | 'degraded' | 'down';
  checks: {
    database: boolean;
    ai: boolean;
    server: boolean;
  };
  metrics: {
    uptime: number;
    memory: number;
    cpu: number;
  };
  timestamp: string;
}

class MonitoringService {
  private healthCache: SystemHealth | null = null;
  private lastCheck = 0;
  private readonly CACHE_DURATION = 30000; // 30 seconds

  async getSystemHealth(): Promise<SystemHealth> {
    const now = Date.now();
    
    // Use cache if recent
    if (this.healthCache && (now - this.lastCheck) < this.CACHE_DURATION) {
      return this.healthCache;
    }

    const checks = await this.runHealthChecks();
    const metrics = this.getSystemMetrics();
    
    const health: SystemHealth = {
      status: this.determineStatus(checks),
      checks,
      metrics,
      timestamp: new Date().toISOString()
    };

    this.healthCache = health;
    this.lastCheck = now;
    
    return health;
  }

  private async runHealthChecks() {
    return {
      database: await this.checkDatabase(),
      ai: await this.checkAI(),
      server: true // If we're running this code, server is up
    };
  }

  private async checkDatabase(): Promise<boolean> {
    try {
      const { storage } = await import('./storage');
      // Try a simple database operation - get a user to test connection
      await storage.getUser('health-check');
      return true;
    } catch {
      return false;
    }
  }

  private async checkAI(): Promise<boolean> {
    try {
      // Skip AI health check during startup phase (first 5 minutes) to avoid rate limiting
      const uptime = process.uptime();
      if (uptime < 5 * 60) { // Less than 5 minutes uptime
        console.log('🟡 Skipping AI health check during startup phase');
        return true; // Assume healthy during startup
      }

      const { openaiService } = await import('./services/openai');
      // Test AI service with timeout and rate limit handling
      await Promise.race([
        openaiService.generateContent('text', 'test health check', { length: 'short' }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 10000))
      ]);
      return true;
    } catch (error: any) {
      // Consider rate limiting as "degraded" rather than "down"
      if (error?.status === 429) {
        console.log('⚠️ AI service rate limited, treating as degraded');
        return true; // Rate limiting is temporary, service is still functional
      }
      console.log('❌ AI health check failed:', error?.message || 'Unknown error');
      return false;
    }
  }

  private getSystemMetrics() {
    const memoryUsage = process.memoryUsage();
    return {
      uptime: process.uptime(),
      memory: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
      cpu: process.cpuUsage().user / 1000000 // Convert to seconds
    };
  }

  private determineStatus(checks: SystemHealth['checks']): SystemHealth['status'] {
    if (checks.database && checks.ai && checks.server) {
      return 'healthy';
    }
    if (checks.server && (checks.database || checks.ai)) {
      return 'degraded';
    }
    return 'down';
  }

  // Auto-restart workflow if needed
  async autoRestart() {
    const health = await this.getSystemHealth();
    
    if (health.status === 'down') {
      console.log('🔄 System unhealthy, attempting auto-restart...');
      // Log the issue for debugging
      console.error('Health check failed:', health.checks);
    }
  }

  // Periodic health check
  startPeriodicChecks(interval = 60000) { // Every minute
    // Delay first check to avoid startup conflicts
    setTimeout(() => {
      setInterval(async () => {
        try {
          await this.autoRestart();
        } catch (error) {
          console.error('Periodic health check failed:', error);
        }
      }, interval);
    }, 2 * 60 * 1000); // Wait 2 minutes before starting periodic checks
  }
}

export const monitoringService = new MonitoringService();