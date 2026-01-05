
const express = require('express');
const router = express.Router();
const Listing = require('../models/Listing');

const fs = require('fs');
const path = require('path');

// Load local data
const listingsDataPath = path.join(__dirname, '../data/listings.json');
let listingsData = [];
try {
    const rawData = fs.readFileSync(listingsDataPath, 'utf8');
    listingsData = JSON.parse(rawData).map(item => ({ ...item, _id: item.id.toString() })); // Ensure _id exists
    console.log(`Loaded ${listingsData.length} listings from valid JSON source.`);
} catch (err) {
    console.error("Failed to load local listings.json:", err);
}

// Get all listings
router.get('/', async (req, res) => {
    try {
        console.log("GET /api/listings hit (Local Mode)");
        const { category, search } = req.query;
        let results = [...listingsData];

        if (category && category !== 'All') {
            results = results.filter(item => item.category === category);
        }

        if (search) {
            const searchLower = search.toLowerCase();
            results = results.filter(item =>
                item.title.toLowerCase().includes(searchLower) ||
                item.location.toLowerCase().includes(searchLower)
            );
        }

        console.log(`Returning ${results.length} listings from local file.`);
        res.json(results);
    } catch (err) {
        console.error("Error in GET /api/listings:", err);
        res.status(500).json({ message: err.message });
    }
});

// Get single listing
router.get('/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const listing = listingsData.find(item => item._id === id || item.id == id);

        if (!listing) {
            // Fallback: try to fetch from DB if not in local file (hybrid approach? or just fail)
            // User requested "json file thake dakhai dao", so strict local file.
            return res.status(404).json({ message: 'Listing not found in local data' });
        }
        res.json(listing);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create listing (Basic)
router.post('/', async (req, res) => {
    const listing = new Listing(req.body);
    try {
        const newListing = await listing.save();
        res.status(201).json(newListing);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete listing
router.delete('/:id', async (req, res) => {
    try {
        await Listing.findByIdAndDelete(req.params.id);
        res.json({ message: 'Listing deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
