const mongoose = require('mongoose');

const CircularSchema = new mongoose.Schema({
  title: { type: String, required: true },
  body: { type: String, required: true },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Circular', CircularSchema);
