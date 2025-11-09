const mongoose = require('mongoose');

const GrocerySchema = new mongoose.Schema({
  name: { type: mongoose.SchemaTypes.String, required: true },
  quantity: { type: mongoose.SchemaTypes.Number, required: true, default: 1 },
  createdAt: { type: mongoose.SchemaTypes.Date, required: true, default: new Date() }
});

module.exports = mongoose.model('Grocery', GrocerySchema);
