const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const User = require('../models/User');

const fs = require('fs');
const path = require('path');

// Load local data (same as in listings.js)
const listingsDataPath = path.join(__dirname, '../data/listings.json');
let listingsData = [];
try {
    const rawData = fs.readFileSync(listingsDataPath, 'utf8');
    listingsData = JSON.parse(rawData).map(item => ({ ...item, _id: item.id.toString() }));
} catch (err) {
    console.error("Failed to load local listings.json in bookings:", err);
}

// Load local bookings data
const bookingsDataPath = path.join(__dirname, '../data/bookings.json');
let bookingsData = [];
try {
    const rawData = fs.readFileSync(bookingsDataPath, 'utf8');
    bookingsData = JSON.parse(rawData);
} catch (err) {
    console.error("Failed to load local bookings.json:", err);
}

// Get bookings (filtered by email if provided)
// Get bookings (filtered by email if provided)
router.get('/', async (req, res) => {
    try {
        // RELOAD bookings data to ensure we have the latest (including just-added ones)
        let currentBookings = [];
        try {
            if (fs.existsSync(bookingsDataPath)) {
                const rawData = fs.readFileSync(bookingsDataPath, 'utf8');
                currentBookings = JSON.parse(rawData);
            }
        } catch (e) {
            console.error("Error reloading bookings for GET:", e);
            currentBookings = [];
        }

        let results = [...currentBookings];
        if (req.query.email) {
            // In local mode, we might not have user ID linkage perfectly, but let's filter by user.email if it exists in the user object
            results = results.filter(b => b.user && b.user.email === req.query.email);
        }

        // Manually attach listing details
        const enrichedBookings = results.map(booking => {
            const listingDetails = listingsData.find(l => l._id == booking.listing || l.id == booking.listing);
            return {
                ...booking,
                listing: listingDetails || { title: "Listing Unavailable", image: "https://placehold.co/100" }
            };
        });

        res.json(enrichedBookings);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a new booking
router.post('/', async (req, res) => {
    try {
        const { listingId, email, notes, name } = req.body;

        // Create new booking object
        const newBooking = {
            _id: "bk-" + Date.now(),
            user: {
                name: name || "User",
                email: email
            },
            listing: listingId,
            notes: notes,
            status: "Pending",
            createdAt: new Date().toISOString()
        };

        // Load existing bookings
        let currentBookings = [];
        try {
            if (fs.existsSync(bookingsDataPath)) {
                currentBookings = JSON.parse(fs.readFileSync(bookingsDataPath, 'utf8'));
            }
        } catch (e) { }

        // Add new booking
        currentBookings.push(newBooking);

        // Write back to file
        fs.writeFileSync(bookingsDataPath, JSON.stringify(currentBookings, null, 4));
        console.log("New booking saved to file:", newBooking._id);

        res.status(201).json(newBooking);
    } catch (err) {
        console.error("Booking Error:", err);
        res.status(400).json({ message: err.message });
    }
});

// Delete a booking
router.delete('/:id', async (req, res) => {
    try {
        await Booking.findByIdAndDelete(req.params.id);
        res.json({ message: 'Booking cancelled successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
