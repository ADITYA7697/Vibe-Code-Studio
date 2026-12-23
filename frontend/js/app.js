(function () {
  const LOCAL_PROJECTS_KEY = 'vibecode_local_projects_v1';
  const ACTIVE_PROJECT_KEY = 'vibecode_active_project_id';

  const state = {
    currentProjectId: null,
    projects: [],
    chatHistory: [],
    isGenerating: false,
    authMode: 'login',
    health: null
  };

  let editor;
  let preview;

  // ---------- TOASTS ----------
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  // ---------- LOCAL STORAGE PROJECTS ----------
  function loadLocalProjects() {
    try {
      const raw = localStorage.getItem(LOCAL_PROJECTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function persistLocalProjects() {
    localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(state.projects));
  }

  function createProjectObject(title, code, chatHistory = []) {
    return {
      id: 'proj_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      title: title || 'Untitled Vibe App',
      html: code.html || '',
      css: code.css || '',
      js: code.js || '',
      chatHistory,
      updatedAt: new Date().toISOString()
    };
  }

  function saveCurrentProject() {
    const title = document.getElementById('projectTitleInput').value.trim() || 'Untitled Vibe App';
    const code = editor.getCode();
    const idx = state.projects.findIndex((p) => (p._id || p.id) === state.currentProjectId);

    if (idx >= 0) {
      state.projects[idx] = {
        ...state.projects[idx],
        title,
        html: code.html,
        css: code.css,
        js: code.js,
        chatHistory: state.chatHistory,
        updatedAt: new Date().toISOString()
      };
    } else {
      const fresh = createProjectObject(title, code, state.chatHistory);
      state.projects.unshift(fresh);
      state.currentProjectId = fresh.id;
    }

    persistLocalProjects();
    localStorage.setItem(ACTIVE_PROJECT_KEY, state.currentProjectId);
    const indicator = document.getElementById('saveIndicator');
    indicator.textContent = window.VibeAPI.getToken() && state.health?.database === 'connected'
      ? 'Syncing cloud...'
      : 'Saved locally';

    // Sync to MongoDB if logged in & backend DB is connected
    if (window.VibeAPI.getToken() && state.health?.database === 'connected') {
      const proj = state.projects.find((p) => (p._id || p.id) === state.currentProjectId);
      if (proj) {
        window.VibeAPI.saveCloudProject(proj)
          .then((saved) => {
            if (saved && saved._id) {
              proj._id = saved._id;
              state.currentProjectId = saved._id;
              persistLocalProjects();
              indicator.textContent = 'Saved to Cloud';
            }
          })
          .catch(() => {
            indicator.textContent = 'Saved locally';
          });
      }
    }
  }

  function openProjectById(projectId) {
    const proj = state.projects.find((p) => (p._id || p.id) === projectId);
    if (!proj) return;
    state.currentProjectId = proj._id || proj.id;
    localStorage.setItem(ACTIVE_PROJECT_KEY, state.currentProjectId);
    document.getElementById('projectTitleInput').value = proj.title;
    state.chatHistory = Array.isArray(proj.chatHistory) ? [...proj.chatHistory] : [];
    editor.resetHistory({ html: proj.html, css: proj.css, js: proj.js });
    preview.render(editor.getCode());
    renderChatHistory();
  }

  // ---------- CHAT UI ----------
  function appendChatBubble(role, text, isError = false) {
    const chatMessages = document.getElementById('chatMessages');
    const wrap = document.createElement('div');
    wrap.className = `chat-msg ${role}` + (isError ? ' error' : '');

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.textContent = role === 'user' ? 'YOU' : 'AI';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.textContent = text;

    wrap.append(avatar, bubble);
    chatMessages.appendChild(wrap);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return wrap;
  }

  function appendLoadingBubble(label = 'Generating code...') {
    const chatMessages = document.getElementById('chatMessages');
    const wrap = document.createElement('div');
    wrap.className = 'chat-msg assistant';
    wrap.innerHTML = `
      <div class="msg-avatar">AI</div>
      <div class="msg-bubble">
        <div class="typing-dots"><span></span><span></span><span></span></div>
        <span style="margin-left:8px;color:#94a3b8;">${label}</span>
      </div>`;
    chatMessages.appendChild(wrap);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return wrap;
  }

  function renderChatHistory() {
    const chatMessages = document.getElementById('chatMessages');
    // Keep the initial welcome message if history is empty
    if (state.chatHistory.length === 0) {
      chatMessages.innerHTML = `
        <div class="chat-msg assistant">
          <div class="msg-avatar">AI</div>
          <div class="msg-bubble">
            <p><strong>Welcome to VibeCode Studio!</strong> Describe any web app, landing page, game, or UI component, and I will generate live HTML, CSS, and JavaScript instantly.</p>
            <div class="quick-prompts">
              <button class="chip" data-prompt="Build a sleek dark-mode Pomodoro timer with start, pause, reset, and session counter">Pomodoro Timer</button>
              <button class="chip" data-prompt="Create an interactive expense tracker with category filter, total balance, and delete option">Expense Tracker</button>
              <button class="chip" data-prompt="Design a modern weather dashboard UI with mock city switcher and animated cards">Weather Dashboard</button>
              <button class="chip" data-prompt="Make a responsive quiz app with score tracking, progress bar, and instant feedback">Quiz App</button>
            </div>
          </div>
        </div>`;
      bindQuickPromptChips();
      return;
    }

    chatMessages.innerHTML = '';
    state.chatHistory.forEach((m) => {
      appendChatBubble(m.role === 'user' ? 'user' : 'assistant', m.content);
    });
  }

  function bindQuickPromptChips() {
    document.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const promptInput = document.getElementById('promptInput');
        promptInput.value = chip.dataset.prompt || '';
        promptInput.focus();
        handlePromptSubmit();
      });
    });
  }

  // ---------- AI GENERATION & AUTO-FIX ----------
  function setGeneratingUI(loading, label = 'Generate') {
    state.isGenerating = loading;
    const sendBtn = document.getElementById('sendPromptBtn');
    const sendBtnText = document.getElementById('sendBtnText');
    const autoFixBtn = document.getElementById('autoFixBtn');
    sendBtn.disabled = loading;
    sendBtnText.textContent = loading ? 'Working...' : label;
    if (autoFixBtn) autoFixBtn.disabled = loading;
  }

  async function handlePromptSubmit() {
    if (state.isGenerating) return;
    const promptInput = document.getElementById('promptInput');
    const prompt = promptInput.value.trim();
    if (!prompt) return;

    promptInput.value = '';
    appendChatBubble('user', prompt);
    state.chatHistory.push({ role: 'user', content: prompt });

    setGeneratingUI(true);
    const loader = appendLoadingBubble('Gemini is crafting your code...');

    try {
      const result = await window.VibeAPI.generateCode({
        prompt,
        currentCode: editor.getCode(),
        history: state.chatHistory
      });

      loader.remove();
      editor.setCode(
        { html: result.html, css: result.css, js: result.js },
        { recordHistory: true }
      );
      appendChatBubble('assistant', result.summary);
      state.chatHistory.push({ role: 'assistant', content: result.summary });
      saveCurrentProject();
      showToast('Code generated and preview updated!', 'success');
    } catch (err) {
      loader.remove();
      appendChatBubble('assistant', `Error: ${err.message}`, true);
      showToast(err.message, 'error');
    } finally {
      setGeneratingUI(false);
    }
  }

  async function handleAutoFix() {
    if (state.isGenerating) return;
    const errMsg = preview.getLastError();
    if (!errMsg) return;

    setGeneratingUI(true);
    const loader = appendLoadingBubble('Auto-fixing runtime error with Gemini...');

    try {
      const result = await window.VibeAPI.fixCode({
        errorMessage: errMsg,
        currentCode: editor.getCode()
      });
      loader.remove();
      editor.setCode(
        { html: result.html, css: result.css, js: result.js },
        { recordHistory: true }
      );
      appendChatBubble('assistant', `Fixed runtime error: ${result.summary}`);
      state.chatHistory.push({ role: 'assistant', content: `Fixed runtime error: ${result.summary}` });
      saveCurrentProject();
      showToast('Error fixed automatically!', 'success');
    } catch (err) {
      loader.remove();
      appendChatBubble('assistant', `Auto-fix failed: ${err.message}`, true);
      showToast(err.message, 'error');
    } finally {
      setGeneratingUI(false);
    }
  }

  // ---------- BACKEND HEALTH CHECK ----------
  async function checkBackendHealth(showNotification = false) {
    const badge = document.getElementById('statusBadge');
    const statusText = document.getElementById('statusText');
    const healthBox = document.getElementById('healthDetailsBox');

    badge.className = 'status-badge status-checking';
    statusText.textContent = 'Checking backend...';

    try {
      const health = await window.VibeAPI.checkHealth();
      state.health = health;
      const geminiReady = Boolean(health.geminiConfigured);
      const model = health.model || 'gemini-2.5-flash';

      if (geminiReady) {
        badge.className = 'status-badge status-online';
        statusText.textContent = `Connected • ${model}`;
      } else {
        badge.className = 'status-badge status-warning';
        statusText.textContent = 'Backend Live (Add API Key)';
      }

      healthBox.textContent = JSON.stringify(health, null, 2);
      if (showNotification) showToast('Backend connected!', 'success');
    } catch (err) {
      state.health = null;
      badge.className = 'status-badge status-offline';
      statusText.textContent = 'Backend Offline';
      healthBox.textContent = err.message;
      if (showNotification) showToast('Could not connect to backend', 'error');
    }
  }

  // ---------- AUTH UI ----------
  function refreshAuthButton() {
    const authBtn = document.getElementById('authBtn');
    const user = window.VibeAPI.getStoredUser();
    if (window.VibeAPI.getToken() && user) {
      authBtn.textContent = `${user.name || user.email} (Logout)`;
      authBtn.classList.remove('btn-primary');
      authBtn.classList.add('btn-secondary');
    } else {
      authBtn.textContent = 'Sign In';
      authBtn.classList.remove('btn-secondary');
      authBtn.classList.add('btn-primary');
    }
  }

  function setAuthMode(mode) {
    state.authMode = mode;
    document.getElementById('authLoginTab').classList.toggle('active', mode === 'login');
    document.getElementById('authRegisterTab').classList.toggle('active', mode === 'register');
    document.getElementById('authNameGroup').classList.toggle('hidden', mode !== 'register');
    document.getElementById('authSubmitBtn').textContent = mode === 'register' ? 'Create Account' : 'Sign In';
    document.getElementById('authErrorMsg').classList.add('hidden');
  }

  // ---------- PROJECTS MODAL ----------
  function renderProjectsModal() {
    const list = document.getElementById('projectsList');
    const modeEl = document.getElementById('projectsStorageMode');
    const isCloud = Boolean(window.VibeAPI.getToken() && state.health?.database === 'connected');
    modeEl.textContent = isCloud
      ? 'Storage: MongoDB Cloud + Local Backup'
      : 'Storage: Local Browser (Guest Mode)';

    list.innerHTML = '';
    if (state.projects.length === 0) {
      list.innerHTML = '<p class="help-text">No saved projects yet. Click "+ New Project" to start.</p>';
      return;
    }

    state.projects.forEach((proj) => {
      const pid = proj._id || proj.id;
      const item = document.createElement('div');
      item.className = 'project-item' + (pid === state.currentProjectId ? ' active' : '');

      const meta = document.createElement('div');
      meta.className = 'project-item-meta';
      const dateStr = proj.updatedAt ? new Date(proj.updatedAt).toLocaleString() : 'Just now';
      meta.innerHTML = `<h4></h4><p>Updated: ${dateStr}</p>`;
      meta.querySelector('h4').textContent = proj.title || 'Untitled Vibe App';

      const actions = document.createElement('div');
      actions.className = 'project-item-actions';

      const openBtn = document.createElement('button');
      openBtn.className = 'btn btn-secondary btn-sm';
      openBtn.textContent = pid === state.currentProjectId ? 'Active' : 'Open';
      openBtn.disabled = pid === state.currentProjectId;
      openBtn.onclick = () => {
        openProjectById(pid);
        closeModal('projectsModal');
        showToast(`Opened "${proj.title}"`, 'info');
      };

      const delBtn = document.createElement('button');
      delBtn.className = 'btn btn-danger btn-sm';
      delBtn.textContent = 'Delete';
      delBtn.onclick = async () => {
        if (state.projects.length === 1) {
          showToast('Keep at least one project in the workspace.', 'info');
          return;
        }
        if (proj._id && isCloud) {
          try { await window.VibeAPI.deleteCloudProject(proj._id); } catch (_) {}
        }
        state.projects = state.projects.filter((p) => (p._id || p.id) !== pid);
        persistLocalProjects();
        if (state.currentProjectId === pid) {
          openProjectById(state.projects[0]._id || state.projects[0].id);
        }
        renderProjectsModal();
        showToast('Project deleted', 'info');
      };

      actions.append(openBtn, delBtn);
      item.append(meta, actions);
      list.appendChild(item);
    });
  }

  // ---------- MODALS ----------
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  // ---------- INIT ----------
  function init() {
    preview = new window.LivePreviewManager({ onRuntimeError: () => {} });

    editor = new window.CodeEditorManager({
      onCodeChange(code) {
        preview.render(code);
        saveCurrentProject();
      }
    });

    // Load saved projects or initialize starter template
    state.projects = loadLocalProjects();
    if (state.projects.length === 0) {
      const starter = window.VibeTemplates.starter;
      const firstProj = createProjectObject(starter.title, starter, []);
      state.projects.push(firstProj);
      persistLocalProjects();
    }

    const lastActive = localStorage.getItem(ACTIVE_PROJECT_KEY);
    const initialProj = state.projects.find((p) => (p._id || p.id) === lastActive) || state.projects[0];
    openProjectById(initialProj._id || initialProj.id);

    // View switcher
    document.querySelectorAll('.view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.view-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('workspace').dataset.view = btn.dataset.view;
      });
    });

    // Chat form & Enter shortcut
    const promptInput = document.getElementById('promptInput');
    document.getElementById('chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      handlePromptSubmit();
    });
    promptInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handlePromptSubmit();
      }
    });

    // Quick prompt chips
    bindQuickPromptChips();

    // Templates selector
    document.getElementById('templateSelect').addEventListener('change', (e) => {
      const key = e.target.value;
      if (!key || !window.VibeTemplates[key]) return;
      const tpl = window.VibeTemplates[key];
      document.getElementById('projectTitleInput').value = tpl.title;
      editor.setCode(tpl, { recordHistory: true });
      saveCurrentProject();
      showToast(`Loaded "${tpl.title}" template`, 'info');
      e.target.value = '';
    });

    // Clear chat
    document.getElementById('clearChatBtn').addEventListener('click', () => {
      state.chatHistory = [];
      renderChatHistory();
      saveCurrentProject();
      showToast('Chat history cleared', 'info');
    });

    // Editor buttons
    document.getElementById('runCodeBtn').addEventListener('click', () => {
      editor.commitSnapshot();
      preview.render(editor.getCode());
      showToast('Preview updated', 'info');
    });

    document.getElementById('copyCodeBtn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(editor.getActiveCode());
        showToast('Copied active file to clipboard', 'success');
      } catch {
        showToast('Copy failed (clipboard blocked)', 'error');
      }
    });

    // Preview buttons
    document.getElementById('refreshPreviewBtn').addEventListener('click', () => {
      preview.render(editor.getCode());
    });

    document.getElementById('openNewTabBtn').addEventListener('click', () => {
      preview.openInNewTab(editor.getCode());
    });

    document.getElementById('autoFixBtn').addEventListener('click', handleAutoFix);

    // Project title change
    document.getElementById('projectTitleInput').addEventListener('input', () => {
      saveCurrentProject();
    });

    // Export ZIP
    document.getElementById('exportZipBtn').addEventListener('click', () => {
      const title = document.getElementById('projectTitleInput').value.trim();
      window.VibeExporter.exportProjectZip(title, editor.getCode());
      showToast('Project ZIP downloaded!', 'success');
    });

    // Backend Settings Modal
    document.getElementById('statusBadge').addEventListener('click', () => {
      document.getElementById('backendUrlInput').value = window.VibeConfig.getApiBaseUrl();
      openModal('settingsModal');
      checkBackendHealth(false);
    });

    document.getElementById('recheckHealthBtn').addEventListener('click', () => {
      checkBackendHealth(true);
    });

    document.getElementById('saveBackendUrlBtn').addEventListener('click', () => {
      const url = document.getElementById('backendUrlInput').value;
      window.VibeConfig.setApiBaseUrl(url);
      checkBackendHealth(true);
      closeModal('settingsModal');
    });

    // Projects Modal
    document.getElementById('projectsBtn').addEventListener('click', () => {
      renderProjectsModal();
      openModal('projectsModal');
    });

    document.getElementById('newProjectBtn').addEventListener('click', () => {
      const fresh = createProjectObject(
        `Vibe App #${state.projects.length + 1}`,
        window.VibeTemplates.starter,
        []
      );
      state.projects.unshift(fresh);
      persistLocalProjects();
      openProjectById(fresh.id);
      closeModal('projectsModal');
      showToast('Created new project', 'success');
    });

    // Auth Modal
    document.getElementById('authBtn').addEventListener('click', () => {
      if (window.VibeAPI.getToken()) {
        window.VibeAPI.clearSession();
        refreshAuthButton();
        showToast('Signed out', 'info');
        return;
      }
      setAuthMode('login');
      openModal('authModal');
    });

    document.getElementById('authLoginTab').addEventListener('click', () => setAuthMode('login'));
    document.getElementById('authRegisterTab').addEventListener('click', () => setAuthMode('register'));

    document.getElementById('authForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('authErrorMsg');
      errEl.classList.add('hidden');
      const name = document.getElementById('authNameInput').value.trim();
      const email = document.getElementById('authEmailInput').value.trim();
      const password = document.getElementById('authPasswordInput').value;

      try {
        if (state.authMode === 'register') {
          await window.VibeAPI.register(name || 'Developer', email, password);
        } else {
          await window.VibeAPI.login(email, password);
        }
        refreshAuthButton();
        closeModal('authModal');
        showToast('Authenticated successfully!', 'success');
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      }
    });

    // Close modals
    document.querySelectorAll('.modal-close').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.add('hidden');
      });
    });

    refreshAuthButton();
    checkBackendHealth(false);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
