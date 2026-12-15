const { Schema, model } = require('mongoose');
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true, trim: true },
  limit: { type: Number, required: true, min: 1 }
}, { timestamps: true });
schema.index({ user: 1, category: 1 }, { unique: true });
module.exports = model('Budget', schema);
