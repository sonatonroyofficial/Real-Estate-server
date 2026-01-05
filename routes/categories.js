
const express = require('express');
const router = express.Router();
const Category = require('../models/Category');

const fs = require('fs');
const path = require('path');

// Load local data
const categoriesDataPath = path.join(__dirname, '../data/categories.json');
let categoriesData = [];

try {
    const rawData = fs.readFileSync(categoriesDataPath, 'utf8');
    categoriesData = JSON.parse(rawData);
    console.log(`Loaded ${categoriesData.length} categories from local file.`);
} catch (err) {
    console.error("Failed to load local categories.json:", err);
}

// Get all categories
router.get('/', async (req, res) => {
    try {
        console.log("GET /api/categories hit (Local Mode)");
        res.json(categoriesData);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
