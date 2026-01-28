module.exports = {
  apps: [{
    name: 'macohst-api',
    script: './server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 5002
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5002
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    combine_logs: true,
    max_memory_restart: '500M',
    watch: false,
    ignore_watch: ['node_modules', 'logs'],
    max_restarts: 10,
    restart_delay: 4000,
    min_uptime: 10000,
    // Add these for better stability
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 10000,
    // Add monitoring
    cron_restart: '0 2 * * *', // Restart daily at 2 AM
    // Add better error handling
    exp_backoff_restart_delay: 100,
    // Add resource limits
    max_old_space_size: 2048
  }]
};