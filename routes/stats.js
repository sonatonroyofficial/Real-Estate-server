
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Listing = require('../models/Listing');
const Category = require('../models/Category');

router.get('/', async (req, res) => {
    try {
        const fs = require('fs');
        const path = require('path');

        // Load all data files
        let listingsData = [], usersData = [], bookingsData = [];
        try {
            listingsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/listings.json')));
            usersData = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/users.json')));

            // Bookings
            if (fs.existsSync(path.join(__dirname, '../data/bookings.json'))) {
                bookingsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/bookings.json')));
            }
        } catch (err) {
            console.error("Failed to load local data files:", err);
        }

        // 1. User Stats
        const totalUsers = usersData.length;

        // 2. Listing Stats
        const totalListings = listingsData.length;
        const totalCategories = new Set(listingsData.map(l => l.category)).size;
        const totalListingValue = listingsData.reduce((sum, item) => sum + (item.price || 0), 0);

        // Count listings by category
        const categoryCounts = {};
        listingsData.forEach(l => {
            categoryCounts[l.category] = (categoryCounts[l.category] || 0) + 1;
        });
        const listingsByCategory = Object.keys(categoryCounts).map(key => ({ _id: key, count: categoryCounts[key] }));

        // Count listings by status
        const statusCounts = {};
        listingsData.forEach(l => {
            const status = l.status || 'Available';
            statusCounts[status] = (statusCounts[status] || 0) + 1;
        });
        const listingsByStatus = Object.keys(statusCounts).map(key => ({ _id: key, count: statusCounts[key] }));

        // Recent Listings
        const recentListings = [...listingsData].reverse().slice(0, 5);

        // 3. Chart Data: Bookings over time
        // Aggregate bookings by month (using createdAt field in standard ISO format)
        const monthCounts = {};
        bookingsData.forEach(b => {
            const date = new Date(b.createdAt);
            if (!isNaN(date)) {
                const monthIndex = date.getMonth(); // 0-11
                monthCounts[monthIndex] = (monthCounts[monthIndex] || 0) + 1;
            }
        });

        // Transform for frontend
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthlyBookings = months.map((m, idx) => ({
            name: m,
            bookings: monthCounts[idx] || 0
        }));

        res.json({
            totalUsers,
            totalListings,
            totalCategories,
            totalListingValue,
            listingsByCategory,
            listingsByStatus,
            recentListings,
            monthlyBookings
        });
    } catch (err) {
        console.error("Stats Error:", err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
