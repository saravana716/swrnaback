const mongoose = require('mongoose');

/**
 * App news / announcements (CMS-style). Not related to Augmont.
 */
const newsSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        slug: { type: String, unique: true, sparse: true, index: true },
        content: { type: String, default: '' },
        imageUrl: { type: String },
        isPublished: { type: Boolean, default: false, index: true },
        publishedAt: { type: Date },
        sortOrder: { type: Number, default: 0 },
    },
    { timestamps: true, collection: 'news' },
);

module.exports = mongoose.model('News', newsSchema);
