const { GoogleGenAI } = require('@google/genai');

const SYSTEM_INSTRUCTION = `You are VibeCode Studio's expert frontend engineer.
Generate clean, self-contained, responsive, modern HTML, CSS, and vanilla JavaScript.

STRICT OUTPUT RULES:
1. Return ONLY a valid JSON object with exact keys: "html", "css", "js", "summary".
2. "html" must contain ONLY the inner body markup (no <!DOCTYPE>, no <html>, no <head>, no <style>, no <script> tags).
3. "css" must contain all styling with modern typography, spacing, and responsive layout.
4. "js" must contain clean, bug-free vanilla JavaScript that checks DOM elements safely and runs without external libraries.
5. "summary" must be a brief 1-2 sentence explanation of what was built or changed.
6. Never wrap the JSON inside markdown backticks if JSON mode is active.`;

function isGeminiConfigured() {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  return Boolean(key && key !== 'your_gemini_api_key_here');
}

function getModelName() {
  return (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
}

function parseJsonResponse(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty response received from Gemini.');
  }

  let cleaned = rawText.trim();
  // Strip markdown code fences if present
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim();
  }

  // Fallback: locate outer JSON braces
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  const parsed = JSON.parse(cleaned);
  return {
    html: typeof parsed.html === 'string' ? parsed.html : '',
    css: typeof parsed.css === 'string' ? parsed.css : '',
    js: typeof parsed.js === 'string' ? parsed.js : '',
    summary: typeof parsed.summary === 'string' && parsed.summary.trim()
      ? parsed.summary.trim()
      : 'Code updated successfully!'
  };
}

async function callGemini(userPrompt) {
  if (!isGeminiConfigured()) {
    const err = new Error('GEMINI_API_KEY is not configured in backend .env file.');
    err.statusCode = 503;
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });
  const response = await ai.models.generateContent({
    model: getModelName(),
    contents: userPrompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      temperature: 0.35
    }
  });

  const text = typeof response.text === 'function' ? response.text() : response.text;
  return parseJsonResponse(text);
}

async function generateCode({ prompt, currentCode = {}, history = [] }) {
  const recentHistory = Array.isArray(history)
    ? history.slice(-6).map((m) => `${m.role}: ${m.content}`).join('\n')
    : '';

  const composedPrompt = [
    `USER REQUEST:\n${prompt}`,
    recentHistory ? `\nRECENT CONVERSATION:\n${recentHistory}` : '',
    `\nCURRENT CODE (modify iteratively if relevant, or replace if user asks for a brand new app):`,
    `--- HTML ---\n${currentCode.html || ''}`,
    `--- CSS ---\n${currentCode.css || ''}`,
    `--- JS ---\n${currentCode.js || ''}`
  ].join('\n');

  return callGemini(composedPrompt);
}

async function fixCode({ errorMessage, currentCode = {} }) {
  const composedPrompt = [
    `FIX THIS RUNTIME ERROR:\n${errorMessage}`,
    `\nCURRENT CODE:`,
    `--- HTML ---\n${currentCode.html || ''}`,
    `--- CSS ---\n${currentCode.css || ''}`,
    `--- JS ---\n${currentCode.js || ''}`,
    `\nReturn the complete fixed html, css, js, and a short summary explaining the fix.`
  ].join('\n');

  return callGemini(composedPrompt);
}

module.exports = {
  isGeminiConfigured,
  getModelName,
  parseJsonResponse,
  generateCode,
  fixCode
};
