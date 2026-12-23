(function () {
  class LivePreviewManager {
    constructor({ onRuntimeError }) {
      this.onRuntimeError = onRuntimeError;
      this.iframe = document.getElementById('previewFrame');
      this.consoleDrawer = document.getElementById('consoleDrawer');
      this.consoleLogs = document.getElementById('consoleLogs');
      this.consoleCount = document.getElementById('consoleCount');
      this.errorBanner = document.getElementById('errorBanner');
      this.errorBannerMsg = document.getElementById('errorBannerMsg');
      this.lastError = null;
      this.logTotal = 0;

      this.bindEvents();
    }

    bindEvents() {
      window.addEventListener('message', (event) => {
        const msg = event.data;
        if (!msg || msg.source !== 'vibecode-preview') return;

        if (msg.type === 'console') {
          this.appendConsole(msg.level || 'log', msg.payload);
          if (msg.level === 'error') {
            this.showErrorBanner(msg.payload);
          }
        } else if (msg.type === 'runtime-error') {
          this.appendConsole('error', msg.payload);
          this.showErrorBanner(msg.payload);
        }
      });

      document.querySelectorAll('.vp-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.vp-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.iframe.className = `preview-iframe vp-${btn.dataset.vp}`;
        });
      });

      document.getElementById('toggleConsoleBtn').addEventListener('click', () => {
        this.consoleDrawer.classList.toggle('hidden');
      });

      document.getElementById('clearConsoleBtn').addEventListener('click', () => {
        this.clearConsole();
      });

      document.getElementById('dismissErrorBtn').addEventListener('click', () => {
        this.hideErrorBanner();
      });
    }

    buildSrcDoc(code) {
      const safeCss = (code.css || '').replace(/<\/style>/gi, '<\\/style>');
      const safeJs = (code.js || '').replace(/<\/script>/gi, '<\\/script>');
      const rawHtml = code.html || '';

      const bridgeScript = `
<script>
(function() {
  function send(type, level, args) {
    try {
      const text = args.map(a => {
        if (a instanceof Error) return a.stack || a.message;
        if (typeof a === 'object' && a !== null) {
          try { return JSON.stringify(a); } catch { return String(a); }
        }
        return String(a);
      }).join(' ');
      window.parent.postMessage({ source: 'vibecode-preview', type, level, payload: text }, '*');
    } catch (_) {}
  }
  ['log', 'warn', 'error'].forEach(function(level) {
    const orig = console[level];
    console[level] = function() {
      send('console', level, Array.from(arguments));
      if (orig) orig.apply(console, arguments);
    };
  });
  window.addEventListener('error', function(e) {
    send('runtime-error', 'error', [e.message + (e.lineno ? ' (Line ' + e.lineno + ')' : '')]);
  });
  window.addEventListener('unhandledrejection', function(e) {
    const reason = e.reason && e.reason.message ? e.reason.message : String(e.reason);
    send('runtime-error', 'error', ['Unhandled Promise Rejection: ' + reason]);
  });
})();
<\/script>`;

      if (/<html[\s>]/i.test(rawHtml)) {
        // Inject CSS, bridge, and JS cleanly into a full HTML document
        let doc = rawHtml;
        const headInject = `${bridgeScript}<style>${safeCss}</style>`;
        doc = /<\/head>/i.test(doc)
          ? doc.replace(/<\/head>/i, `${headInject}</head>`)
          : headInject + doc;
        const scriptInject = `<script>${safeJs}<\/script>`;
        doc = /<\/body>/i.test(doc)
          ? doc.replace(/<\/body>/i, `${scriptInject}</body>`)
          : doc + scriptInject;
        return doc;
      }

      return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${bridgeScript}
  <style>${safeCss}</style>
</head>
<body>
  ${rawHtml}
  <script>${safeJs}<\/script>
</body>
</html>`;
    }

    render(code) {
      this.clearConsole();
      this.hideErrorBanner();
      this.iframe.srcdoc = this.buildSrcDoc(code);
    }

    openInNewTab(code) {
      const html = this.buildSrcDoc(code);
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }

    appendConsole(level, message) {
      const entry = document.createElement('div');
      entry.className = `console-entry ${level}`;
      entry.textContent = `[${level.toUpperCase()}] ${message}`;
      this.consoleLogs.appendChild(entry);
      this.consoleLogs.scrollTop = this.consoleLogs.scrollHeight;
      this.logTotal += 1;
      this.consoleCount.textContent = String(this.logTotal);
      this.consoleCount.classList.remove('hidden');
    }

    clearConsole() {
      this.consoleLogs.innerHTML = '';
      this.logTotal = 0;
      this.consoleCount.textContent = '0';
      this.consoleCount.classList.add('hidden');
    }

    showErrorBanner(message) {
      this.lastError = message;
      this.errorBannerMsg.textContent = message;
      this.errorBanner.classList.remove('hidden');
      if (this.onRuntimeError) this.onRuntimeError(message);
    }

    hideErrorBanner() {
      this.lastError = null;
      this.errorBanner.classList.add('hidden');
    }

    getLastError() {
      return this.lastError;
    }
  }

  window.LivePreviewManager = LivePreviewManager;
})();
