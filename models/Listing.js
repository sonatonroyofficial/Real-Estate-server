const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true,
        index: true // For easier searching
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    currency: {
        type: String,
        default: 'USD'
    },
    category: {
        type: String,
        required: true,
        enum: ['Apartment', 'House', 'Villa', 'Condo', 'Office', 'Land'],
        index: true
    },
    status: {
        type: String,
        enum: ['Available', 'Sold', 'Rented', 'Pending'],
        default: 'Available',
        index: true
    },
    images: {
        type: [String], // Array of image URLs
        validate: [arrayLimit, '{PATH} exceeds the limit of 10']
    },
    features: {
        bedrooms: { type: Number, default: 0 },
        bathrooms: { type: Number, default: 0 },
        sqft: { type: Number, default: 0 },
        parking: { type: Boolean, default: false },
        furnished: { type: Boolean, default: false }
    },
    agent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    totalReviews: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

function arrayLimit(val) {
    return val.length <= 10;
}

// Text index for search functionality
listingSchema.index({ title: 'text', description: 'text', location: 'text' });

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing;
