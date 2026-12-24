/**
 * Cloud & Source Settings Service (js/config/storage/settings.js)
 */
const CONFIG_OVERRIDE_KEY = 'wasabi_cloud_config_override';
const DATA_SOURCE_KEY = 'wasabi_data_source';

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
    apiSecret: '',
    imageHostProvider: 'cloudinary',
    cloudinaryCloudName: '',
    cloudinaryUploadPreset: '',
    cloudinaryFolder: 'wasabi',
    imgbbApiKey: ''
  };

  let parsed = {};
  try {
    const saved = localStorage.getItem(CONFIG_OVERRIDE_KEY);
    if (saved) parsed = JSON.parse(saved) || {};
  } catch (error) {
    console.error('getCloudConfig error:', error);
  }

  return {
    firebaseDatabaseUrl: (parsed.firebaseDatabaseUrl ?? base.firebaseDatabaseUrl ?? '').trim(),
    cloudflareWorkerApiUrl: (parsed.cloudflareWorkerApiUrl ?? base.cloudflareWorkerApiUrl ?? '').trim(),
    apiSecret: (parsed.apiSecret ?? base.apiSecret ?? '').trim(),
    imageHostProvider: (parsed.imageHostProvider ?? base.imageHostProvider ?? '').trim(),
    cloudinaryCloudName: (parsed.cloudinaryCloudName ?? base.cloudinaryCloudName ?? '').trim(),
    cloudinaryUploadPreset: (parsed.cloudinaryUploadPreset ?? base.cloudinaryUploadPreset ?? '').trim(),
    cloudinaryFolder: (parsed.cloudinaryFolder ?? base.cloudinaryFolder ?? 'wasabi').trim(),
    imgbbApiKey: (parsed.imgbbApiKey ?? base.imgbbApiKey ?? '').trim()
  };
}

export function saveCloudConfigOverride(cfg) {
  try {
    const merged = { ...getCloudConfig(), ...(cfg || {}) };
    localStorage.setItem(CONFIG_OVERRIDE_KEY, JSON.stringify(merged));
  } catch (error) {
    console.error('saveCloudConfigOverride error:', error);
  }
}
