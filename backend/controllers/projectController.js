const Project = require('../models/Project');
const { isDatabaseConnected } = require('../config/db');

function ensureDb(res) {
  if (!isDatabaseConnected()) {
    res.status(503).json({
      success: false,
      error: 'Database is not connected (Guest Mode active). Projects are saved locally in your browser.'
    });
    return false;
  }
  return true;
}

async function listProjects(req, res) {
  if (!ensureDb(res)) return;
  try {
    const projects = await Project.find({ user: req.user.id }).sort({ updatedAt: -1 });
    return res.status(200).json({ success: true, projects });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

async function createProject(req, res) {
  if (!ensureDb(res)) return;
  try {
    const { title, html, css, js, chatHistory } = req.body || {};
    const project = await Project.create({
      user: req.user.id,
      title: String(title || 'Untitled Vibe App').trim(),
      html: String(html || ''),
      css: String(css || ''),
      js: String(js || ''),
      chatHistory: Array.isArray(chatHistory) ? chatHistory : []
    });
    return res.status(201).json({ success: true, project });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

async function updateProject(req, res) {
  if (!ensureDb(res)) return;
  try {
    const { title, html, css, js, chatHistory } = req.body || {};
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      {
        ...(title !== undefined ? { title: String(title).trim() } : {}),
        ...(html !== undefined ? { html: String(html) } : {}),
        ...(css !== undefined ? { css: String(css) } : {}),
        ...(js !== undefined ? { js: String(js) } : {}),
        ...(Array.isArray(chatHistory) ? { chatHistory } : {})
      },
      { new: true }
    );
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found.' });
    }
    return res.status(200).json({ success: true, project });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

async function deleteProject(req, res) {
  if (!ensureDb(res)) return;
  try {
    const deleted = await Project.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Project not found.' });
    }
    return res.status(200).json({ success: true, message: 'Project deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = { listProjects, createProject, updateProject, deleteProject };
