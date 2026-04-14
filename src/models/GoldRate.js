const mongoose = require('mongoose');

const goldRateSchema = new mongoose.Schema({
    baseRate: { type: Number, required: true }, // Rate from external API
    adminMargin: { type: Number, default: 0 }, // Margin in INR per gram
    buyRate: { type: Number, required: true }, // baseRate + adminMargin (approx)
    sellRate: { type: Number, required: true }, // baseRate (approx)
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GoldRate', goldRateSchema);
