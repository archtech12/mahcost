module.exports = {
  apps: [
    {
      name: 'macohst-api',
      cwd: './server',
      script: './server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
        PORT: 5000
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_file: './logs/combined.log',
      time: true,
      combine_logs: true,
      max_memory_restart: '500M',
      watch: false,
      ignore_watch: ['node_modules', 'logs', 'backups'],
      max_restarts: 10,
      restart_delay: 4000,
      min_uptime: 10000,
      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 10000,
      cron_restart: '0 2 * * *',
      exp_backoff_restart_delay: 100,
      max_old_space_size: 2048
    },
    {
      name: 'macohst-frontend',
      cwd: './client',
      script: 'server.js',
      instances: 1,
      env: {
        NODE_ENV: 'development',
        PORT: 5173
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5173
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_file: './logs/combined.log',
      time: true,
      combine_logs: true,
      max_memory_restart: '500M',
      watch: false,
      ignore_watch: ['node_modules', 'logs', 'dist'],
      max_restarts: 10,
      restart_delay: 4000,
      min_uptime: 10000,
      kill_timeout: 5000,
      cron_restart: '0 2 * * *',
      exp_backoff_restart_delay: 100,
      max_old_space_size: 2048
    }
  ]
};