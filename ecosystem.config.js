require('dotenv').config({ path: __dirname + '/.env' })

module.exports = {
  apps: [
    {
      name: 'aeo-api',
      script: 'dist/index.js',
      cwd: '/root/ankit/code/aeo-api',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '256M',
      env: {
        NODE_ENV: 'production',
        PORT: process.env.PORT || '4000',
        SLACK_WEBHOOK_URL: process.env.SLACK_WEBHOOK_URL || '',
        CORS_ORIGIN: process.env.CORS_ORIGIN || 'https://makecited.com',
        DB_PATH: process.env.DB_PATH || './leads.db',
      },
    },
  ],
}
