const geminiService = require('../services/geminiService');

function extractCurrentCode(body) {
  const src = body.currentCode || body.code || {};
  return {
    html: typeof src.html === 'string' ? src.html : (typeof body.html === 'string' ? body.html : ''),
    css: typeof src.css === 'string' ? src.css : (typeof body.css === 'string' ? body.css : ''),
    js: typeof src.js === 'string' ? src.js : (typeof body.js === 'string' ? body.js : '')
  };
}

async function generate(req, res) {
  try {
    const prompt = String(req.body?.prompt || '').trim();
    if (!prompt) {
      return res.status(400).json({ success: false, error: 'Prompt is required.' });
    }
    if (prompt.length > 4000) {
      return res.status(400).json({ success: false, error: 'Prompt is too long (max 4000 characters).' });
    }

    const currentCode = extractCurrentCode(req.body || {});
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    const result = await geminiService.generateCode({ prompt, currentCode, history });

    return res.status(200).json({
      success: true,
      html: result.html,
      css: result.css,
      js: result.js,
      summary: result.summary,
      data: result
    });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({
      success: false,
      error: err.message || 'Failed to generate code.'
    });
  }
}

async function fix(req, res) {
  try {
    const errorMessage = String(req.body?.errorMessage || req.body?.error || '').trim();
    if (!errorMessage) {
      return res.status(400).json({ success: false, error: 'errorMessage is required.' });
    }

    const currentCode = extractCurrentCode(req.body || {});
    const result = await geminiService.fixCode({ errorMessage, currentCode });

    return res.status(200).json({
      success: true,
      html: result.html,
      css: result.css,
      js: result.js,
      summary: result.summary,
      data: result
    });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({
      success: false,
      error: err.message || 'Failed to auto-fix code.'
    });
  }
}

module.exports = { generate, fix };
