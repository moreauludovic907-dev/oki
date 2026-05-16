const env = (import.meta as any).env || {};

export const config = {
  supabaseUrl: env.VITE_SUPABASE_URL || '',
  supabaseKey: env.VITE_SUPABASE_ANON_KEY || '',
  anthropicKey: env.VITE_ANTHROPIC_API_KEY || '',
  useRealBackend: env.VITE_USE_REAL_BACKEND === 'true',
};

export const isSupabaseConfigured = () =>
  config.useRealBackend && !!config.supabaseUrl && !!config.supabaseKey;

export const isAnthropicConfigured = () =>
  config.useRealBackend && !!config.anthropicKey;
