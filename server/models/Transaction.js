const { Schema, model } = require('mongoose');
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  amount: { type: Number, required: true, min: 0.01 },
  category: { type: String, required: true, trim: true },
  note: { type: String, trim: true, default: '' },
  date: { type: Date, default: Date.now }
}, { timestamps: true });
schema.index({ user: 1, date: -1 });
module.exports = model('Transaction', schema);
