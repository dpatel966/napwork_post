const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  postName: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  uploadTime: { type: Date, default: Date.now },
  tags: { type: [String], default: [] },
  imageUrl: { type: String, default: '' }
}, {
  timestamps: true
});

postSchema.index({ postName: 'text', description: 'text' });

module.exports = mongoose.model('Post', postSchema);
