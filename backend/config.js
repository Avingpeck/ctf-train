// Backend: Константы и конфигурация
module.exports = {
  // Server config
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // JWT config
  JWT_SECRET: process.env.JWT_SECRET || 'change_me_in_production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  
  // Database config
  DB: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'ctf_platform',
    port: Number(process.env.DB_PORT || 3306)
  },
  
  // Admin config
  ADMIN: {
    user: process.env.ADMIN_USER || 'admin',
    password: process.env.ADMIN_PASS || 'admin'
  },
  
  // SMTP config
  SMTP: {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  
  // File uploads
  UPLOAD_ROOT: 'uploads',
  MAX_FILE_SIZE: 30 * 1024 * 1024, // 30MB
  
  // Allowed mime types
  ALLOWED_IMAGE: [
    'image/png', 'image/jpeg', 'image/webp', 'image/gif'
  ],
  ALLOWED_GENERIC: [
    'image/png', 'image/jpeg', 'image/webp', 'image/gif',
    'application/zip', 'application/x-zip-compressed',
    'application/octet-stream', 'application/pdf',
    'text/plain', 'application/x-7z-compressed',
    'application/x-rar-compressed'
  ]
};