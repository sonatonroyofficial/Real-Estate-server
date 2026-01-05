const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
    id: { type: Number }, // Original ID from imported data
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String
    },
    location: {
        type: String,
        required: true,
        index: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    image: {
        type: String // Single image URL as per new data
    },
    images: {
        type: [String] // Keep for backward compatibility or future expansion
    },
    category: {
        type: String,
        required: true,
        index: true
    },
    status: {
        type: String,
        default: 'Available',
        index: true
    },
    type: {
        type: String,
        required: true // 'sale' or 'rent'
    },
    agent: {
        type: String // Changed to String to match imported data
    },
    rating: {
        type: Number,
        default: 0
    },
    date: {
        type: String // As per data "Jan 15, 2024"
    },
    features: {
        bedrooms: { type: Number, default: 0 },
        bathrooms: { type: Number, default: 0 },
        sqft: { type: Number, default: 0 },
        parking: { type: Boolean, default: false },
        furnished: { type: Boolean, default: false }
    }
}, {
    timestamps: true,
    collection: 'Properties' // Explicitly set collection name to match Atlas
});

// Text index for search functionality
listingSchema.index({ title: 'text', location: 'text' });

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing;
