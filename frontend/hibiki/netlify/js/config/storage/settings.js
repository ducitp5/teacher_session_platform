/**
 * Cloud & Source Settings Service (js/config/storage/settings.js)
 *
 * Manages active data source (`firebase` vs `local`) and cloud endpoint URLs.
 */
const CONFIG_OVERRIDE_KEY = 'hibiki_cloud_config_override';
const DATA_SOURCE_KEY = 'hibiki_data_source'; // 'firebase' | 'local'

export function getDataSource() {
  try {
    const saved = localStorage.getItem(DATA_SOURCE_KEY);
    if (saved === 'local' || saved === 'firebase') return saved;
  } catch (error) {
    console.error('getDataSource error:', error);
  }
  return 'firebase';
}

export function setDataSource(source) {
  const next = source === 'local' ? 'local' : 'firebase';
  try {
    localStorage.setItem(DATA_SOURCE_KEY, next);
  } catch (error) {
    console.error('setDataSource error:', error);
  }
  return next;
}

export function getCloudConfig() {
  const base = window.CLOUD_CONFIG || {
    firebaseDatabaseUrl: '',
    cloudflareWorkerApiUrl: '',
    apiSecret: ''
  };

  try {
    const saved = localStorage.getItem(CONFIG_OVERRIDE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        firebaseDatabaseUrl: (parsed.firebaseDatabaseUrl ?? base.firebaseDatabaseUrl ?? '').trim(),
        cloudflareWorkerApiUrl: (parsed.cloudflareWorkerApiUrl ?? base.cloudflareWorkerApiUrl ?? '').trim(),
        apiSecret: (parsed.apiSecret ?? base.apiSecret ?? '').trim()
      };
    }
  } catch (error) {
    console.error('getCloudConfig error:', error);
  }

  return {
    firebaseDatabaseUrl: (base.firebaseDatabaseUrl || '').trim(),
    cloudflareWorkerApiUrl: (base.cloudflareWorkerApiUrl || '').trim(),
    apiSecret: (base.apiSecret || '').trim()
  };
}

export function saveCloudConfigOverride(cfg) {
  try {
    localStorage.setItem(CONFIG_OVERRIDE_KEY, JSON.stringify(cfg));
  } catch (error) {
    console.error('saveCloudConfigOverride error:', error);
  }
}
