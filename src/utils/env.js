/**
 * Environment Configuration Helper
 *
 * Reads Vite client-side environment variables (VITE_* prefix)
 * with safe production defaults so the app works even without a .env file.
 */
export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'SkillForge',
  appEnv: import.meta.env.VITE_APP_ENV || import.meta.env.MODE || 'development',
  studentName: import.meta.env.VITE_STUDENT_NAME || 'Keshav',
  quotesApiUrl:
    import.meta.env.VITE_QUOTES_API_URL || 'https://dummyjson.com/quotes/random',
  enableDebugLogs: import.meta.env.VITE_ENABLE_DEBUG_LOGS === 'true',
  isProduction: import.meta.env.PROD,
};
