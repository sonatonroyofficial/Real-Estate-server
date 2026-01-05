
const express = require('express');
const router = express.Router();
const User = require('../models/User');

const fs = require('fs');
const path = require('path');

// Load local data
const usersDataPath = path.join(__dirname, '../data/users.json');
let usersData = [];
try {
    const rawData = fs.readFileSync(usersDataPath, 'utf8');
    usersData = JSON.parse(rawData);
} catch (err) {
    console.error("Failed to load local users.json:", err);
}

// Get all users
router.get('/', async (req, res) => {
    try {
        // Return local data
        res.json(usersData);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update user role/status
router.patch('/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(user);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete user
router.delete('/:id', async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'User deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
