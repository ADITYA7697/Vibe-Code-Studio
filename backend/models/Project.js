const mongoose = require('mongoose');

const chatEntrySchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true }
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      default: 'Untitled Vibe App',
      trim: true,
      maxlength: 100
    },
    html: { type: String, default: '' },
    css: { type: String, default: '' },
    js: { type: String, default: '' },
    chatHistory: { type: [chatEntrySchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
