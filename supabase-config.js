window.THAIBA_SUPABASE_CONFIG = {
  url: 'https://cxwxyxbelihzergigzms.supabase.co',
  anonKey: 'sb_publishable_d22sOSuxer83-QvGiCcLhg_D36fasfD'
};

window.getSupabaseClient = function getSupabaseClient() {
  const cfg = window.THAIBA_SUPABASE_CONFIG;
  if (!cfg || !cfg.url || !cfg.anonKey || !window.supabase || typeof window.supabase.createClient !== 'function') {
    return null;
  }
  if (!window._thaibaSupabaseClient) {
    window._thaibaSupabaseClient = window.supabase.createClient(cfg.url, cfg.anonKey);
  }
  return window._thaibaSupabaseClient;
};
