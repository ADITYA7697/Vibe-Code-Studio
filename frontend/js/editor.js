(function () {
  const FILE_LABELS = {
    html: 'index.html',
    css: 'style.css',
    js: 'script.js'
  };

  class CodeEditorManager {
    constructor({ onCodeChange }) {
      this.onCodeChange = onCodeChange;
      this.activeFile = 'html';
      this.code = { html: '', css: '', js: '' };
      this.history = [];
      this.historyIndex = -1;
      this.debounceTimer = null;

      this.textarea = document.getElementById('codeEditor');
      this.lineNumbers = document.getElementById('lineNumbers');
      this.activeFileLabel = document.getElementById('activeFileLabel');
      this.cursorStats = document.getElementById('cursorStats');
      this.versionStats = document.getElementById('versionStats');
      this.undoBtn = document.getElementById('undoBtn');
      this.redoBtn = document.getElementById('redoBtn');
      this.tabs = document.querySelectorAll('.file-tab');

      this.bindEvents();
    }

    bindEvents() {
      this.tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          this.switchFile(tab.dataset.file);
        });
      });

      this.textarea.addEventListener('input', () => {
        this.code[this.activeFile] = this.textarea.value;
        this.updateLineNumbers();
        this.updateCursorStats();
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
          this.onCodeChange(this.getCode(), { source: 'manual' });
        }, 380);
      });

      this.textarea.addEventListener('scroll', () => {
        this.lineNumbers.scrollTop = this.textarea.scrollTop;
      });

      this.textarea.addEventListener('click', () => this.updateCursorStats());
      this.textarea.addEventListener('keyup', () => this.updateCursorStats());

      // Proper Tab indentation & Ctrl+Enter to Run
      this.textarea.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const start = this.textarea.selectionStart;
          const end = this.textarea.selectionEnd;
          const val = this.textarea.value;
          this.textarea.value = val.slice(0, start) + '  ' + val.slice(end);
          this.textarea.selectionStart = this.textarea.selectionEnd = start + 2;
          this.code[this.activeFile] = this.textarea.value;
          this.updateLineNumbers();
        } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          this.commitSnapshot();
          this.onCodeChange(this.getCode(), { source: 'run' });
        }
      });

      this.undoBtn.addEventListener('click', () => this.undo());
      this.redoBtn.addEventListener('click', () => this.redo());
    }

    switchFile(fileKey) {
      if (!FILE_LABELS[fileKey]) return;
      this.activeFile = fileKey;
      this.tabs.forEach((t) => {
        const isActive = t.dataset.file === fileKey;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });
      this.textarea.value = this.code[fileKey] || '';
      this.activeFileLabel.textContent = FILE_LABELS[fileKey];
      this.updateLineNumbers();
      this.updateCursorStats();
    }

    setCode(newCode, { recordHistory = true, silent = false } = {}) {
      this.code = {
        html: typeof newCode.html === 'string' ? newCode.html : this.code.html,
        css: typeof newCode.css === 'string' ? newCode.css : this.code.css,
        js: typeof newCode.js === 'string' ? newCode.js : this.code.js
      };
      this.textarea.value = this.code[this.activeFile] || '';
      this.updateLineNumbers();
      this.updateCursorStats();
      if (recordHistory) {
        this.commitSnapshot();
      }
      if (!silent) {
        this.onCodeChange(this.getCode(), { source: 'programmatic' });
      }
    }

    getCode() {
      return { ...this.code };
    }

    getActiveCode() {
      return this.code[this.activeFile] || '';
    }

    commitSnapshot() {
      const snap = JSON.stringify(this.code);
      if (this.history[this.historyIndex] === snap) {
        this.updateHistoryButtons();
        return;
      }
      this.history = this.history.slice(0, this.historyIndex + 1);
      this.history.push(snap);
      if (this.history.length > 30) {
        this.history.shift();
      }
      this.historyIndex = this.history.length - 1;
      this.updateHistoryButtons();
    }

    resetHistory(initialCode) {
      this.history = [];
      this.historyIndex = -1;
      this.setCode(initialCode, { recordHistory: true, silent: true });
    }

    undo() {
      if (this.historyIndex <= 0) return;
      this.historyIndex -= 1;
      const snap = JSON.parse(this.history[this.historyIndex]);
      this.setCode(snap, { recordHistory: false });
      this.updateHistoryButtons();
    }

    redo() {
      if (this.historyIndex >= this.history.length - 1) return;
      this.historyIndex += 1;
      const snap = JSON.parse(this.history[this.historyIndex]);
      this.setCode(snap, { recordHistory: false });
      this.updateHistoryButtons();
    }

    updateHistoryButtons() {
      this.undoBtn.disabled = this.historyIndex <= 0;
      this.redoBtn.disabled = this.historyIndex >= this.history.length - 1;
      this.versionStats.textContent = `Version ${Math.max(1, this.historyIndex + 1)}/${Math.max(1, this.history.length)}`;
    }

    updateLineNumbers() {
      const lines = (this.textarea.value || '').split('\n').length;
      const nums = [];
      for (let i = 1; i <= lines; i++) nums.push(i);
      this.lineNumbers.textContent = nums.join('\n');
    }

    updateCursorStats() {
      const pos = this.textarea.selectionStart || 0;
      const before = this.textarea.value.slice(0, pos);
      const lines = before.split('\n');
      const ln = lines.length;
      const col = lines[lines.length - 1].length + 1;
      this.cursorStats.textContent = `Ln ${ln}, Col ${col}`;
    }
  }

  window.CodeEditorManager = CodeEditorManager;
})();
