(function () {
  const STORAGE_KEY = 'vibecode_backend_url';

  function inferDefaultBackendUrl() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && saved.trim()) {
      return saved.trim().replace(/\/+$/, '');
    }
    // If served directly from Express backend (e.g., http://localhost:5000), use same origin
    if (window.location.protocol.startsWith('http') && window.location.port === '5000') {
      return window.location.origin;
    }
    return 'http://localhost:5000';
  }

  window.VibeConfig = {
    STORAGE_KEY,
    getApiBaseUrl() {
      return inferDefaultBackendUrl();
    },
    setApiBaseUrl(url) {
      const cleaned = String(url || '').trim().replace(/\/+$/, '');
      if (!cleaned) {
        localStorage.removeItem(STORAGE_KEY);
        return inferDefaultBackendUrl();
      }
      localStorage.setItem(STORAGE_KEY, cleaned);
      return cleaned;
    }
  };
})();
