(function () {
  const TOKEN_KEY = 'vibecode_auth_token';
  const USER_KEY = 'vibecode_auth_user';

  function getHeaders(includeAuth = true) {
    const headers = { 'Content-Type': 'application/json' };
    if (includeAuth) {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }

  function extractCodeFromMarkdown(text) {
    if (typeof text !== 'string') return null;
    const htmlMatch = text.match(/```html\s*([\s\S]*?)```/i);
    const cssMatch = text.match(/```css\s*([\s\S]*?)```/i);
    const jsMatch = text.match(/```(?:js|javascript)\s*([\s\S]*?)```/i);
    if (htmlMatch || cssMatch || jsMatch) {
      return {
        html: htmlMatch ? htmlMatch[1].trim() : '',
        css: cssMatch ? cssMatch[1].trim() : '',
        js: jsMatch ? jsMatch[1].trim() : ''
      };
    }
    return null;
  }

  function normalizeAiResponse(payload, fallbackCode) {
    const root = payload?.data || payload?.result || payload?.code || payload || {};
    const filesObj = root.files || payload?.files;

    let html = root.html ?? root.indexHtml ?? filesObj?.['index.html'] ?? filesObj?.html;
    let css = root.css ?? root.styleCss ?? filesObj?.['style.css'] ?? filesObj?.css;
    let js = root.js ?? root.javascript ?? root.scriptJs ?? filesObj?.['script.js'] ?? filesObj?.js;

    if (html === undefined && css === undefined && js === undefined) {
      const rawText = root.text || root.output || payload?.text || (typeof root === 'string' ? root : '');
      const parsed = extractCodeFromMarkdown(rawText);
      if (parsed) {
        html = parsed.html;
        css = parsed.css;
        js = parsed.js;
      }
    }

    if (html === undefined && css === undefined && js === undefined) {
      throw new Error('Backend returned an unexpected AI response format.');
    }

    return {
      html: typeof html === 'string' ? html : (fallbackCode?.html || ''),
      css: typeof css === 'string' ? css : (fallbackCode?.css || ''),
      js: typeof js === 'string' ? js : (fallbackCode?.js || ''),
      summary:
        root.summary ||
        root.explanation ||
        root.message ||
        payload?.summary ||
        payload?.explanation ||
        payload?.message ||
        'Code updated successfully!'
 
     };
  }

  async function requestJson(path, options = {}) {
    const base = window.VibeConfig.getApiBaseUrl();
    const res = await fetch(`${base}${path}`, {
      ...options,
      headers: {
        ...getHeaders(options.auth !== false),
        ...(options.headers || {})
      }
    });

    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : { message: await res.text() };

    if (!res.ok) {
      const errMsg = data?.error || data?.message || `Request failed (${res.status})`;
      const err = new Error(errMsg);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  window.VibeAPI = {
    getToken() {
      return localStorage.getItem(TOKEN_KEY);
    },
    getStoredUser() {
      try {
        const raw = localStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },
    saveSession(token, user) {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    },
    clearSession() {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    },

    async checkHealth() {
      const base = window.VibeConfig.getApiBaseUrl();
      // Try /api/health first (unified backend), fall back to / (standalone backend)
      for (const endpoint of ['/api/health', '/']) {
        try {
          const res = await fetch(`${base}${endpoint}`, { method: 'GET' });
          const ct = res.headers.get('content-type') || '';
          if (res.ok && ct.includes('application/json')) {
            const json = await res.json();
            if (json && (json.status === 'running' || json.status === 'ok' || json.app)) {
              return json;
            }
          }
        } catch {
          // continue to next endpoint
        }
      }
      throw new Error(`Cannot reach backend at ${base}. Make sure "npm run dev" is running.`);
    },

    async generateCode({ prompt, currentCode, history }) {
      const payload = {
        prompt,
        currentCode,
        code: currentCode,
        html: currentCode.html,
        css: currentCode.css,
        js: currentCode.js,
        history: Array.isArray(history) ? history.slice(-8) : []
      };
      const data = await requestJson('/api/ai/generate', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return normalizeAiResponse(data, currentCode);
    },

    async fixCode({ errorMessage, currentCode }) {
      const payload = {
        error: errorMessage,
        errorMessage,
        currentCode,
        code: currentCode,
        html: currentCode.html,
        css: currentCode.css,
        js: currentCode.js
      };
      const data = await requestJson('/api/ai/fix', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return normalizeAiResponse(data, currentCode);
    },

    async login(email, password) {
      const data = await requestJson('/api/auth/login', {
        method: 'POST',
        auth: false,
        body: JSON.stringify({ email, password })
      });
      const token = data.token || data.data?.token;
      const user = data.user || data.data?.user || { email };
      this.saveSession(token, user);
      return { token, user };
    },

    async register(name, email, password) {
      const data = await requestJson('/api/auth/register', {
        method: 'POST',
        auth: false,
        body: JSON.stringify({ name, email, password })
      });
      const token = data.token || data.data?.token;
      const user = data.user || data.data?.user || { name, email };
      this.saveSession(token, user);
      return { token, user };
    },

    async listCloudProjects() {
      const data = await requestJson('/api/projects', { method: 'GET' });
      return data.projects || data.data || (Array.isArray(data) ? data : []);
    },

    async saveCloudProject(project) {
      if (project._id) {
        const data = await requestJson(`/api/projects/${project._id}`, {
          method: 'PUT',
          body: JSON.stringify(project)
        });
        return data.project || data.data || data;
      }
      const data = await requestJson('/api/projects', {
        method: 'POST',
        body: JSON.stringify(project)
      });
      return data.project || data.data || data;
    },

    async deleteCloudProject(id) {
      return requestJson(`/api/projects/${id}`, { method: 'DELETE' });
    }
  };
})();
