const path = require('node:path');

const localServiceUrl = (port) => `http://127.0.0.1:${port}`;
const serviceUrl = (name, port) => process.env[name] || localServiceUrl(port);

const managedApp = (name, directory, script, port, env = {}) => ({
  name,
  cwd: path.join(__dirname, directory),
  script,
  exec_mode: 'fork',
  autorestart: true,
  watch: false,
  min_uptime: '10s',
  exp_backoff_restart_delay: 100,
  kill_timeout: 10000,
  time: true,
  env: {
    NODE_ENV: 'production',
    ...(port ? { PORT: String(port) } : {}),
    ...env,
  },
});

module.exports = {
  apps: [
    managedApp('auth-service', 'services/auth-service', 'index.js', 5001, {
      USER_SERVICE_URL: serviceUrl('USER_SERVICE_URL', 5002),
    }),
    managedApp('user-service', 'services/user-service', 'index.js', 5002),
    managedApp('issue-service', 'services/issue-service', 'index.js', 5003, {
      USER_SERVICE_URL: serviceUrl('USER_SERVICE_URL', 5002),
    }),
    managedApp('department-service', 'services/department-service', 'index.js', 5004),
    managedApp('announcement-service', 'services/announcement-service', 'index.js', 5005),
    managedApp('notification-service', 'services/notification-service', 'index.js', 5006),
    managedApp(
      'notification-worker',
      'services/notification-service',
      'worker/worker.js',
      null
    ),
    managedApp('api-gateway', 'api-gateway', 'index.js', process.env.PORT || 8000, {
      AUTH_SERVICE_URL: serviceUrl('AUTH_SERVICE_URL', 5001),
      USER_SERVICE_URL: serviceUrl('USER_SERVICE_URL', 5002),
      ISSUE_SERVICE_URL: serviceUrl('ISSUE_SERVICE_URL', 5003),
      DEPARTMENT_SERVICE_URL: serviceUrl('DEPARTMENT_SERVICE_URL', 5004),
      ANNOUNCEMENT_SERVICE_URL: serviceUrl('ANNOUNCEMENT_SERVICE_URL', 5005),
      NOTIFICATION_SERVICE_URL: serviceUrl('NOTIFICATION_SERVICE_URL', 5006),
    }),
  ],
};
