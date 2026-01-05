const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion } = require('mongodb');
mongoose.set('debug', true); // Enable debugging to see what's happening

// Database Connection URI from user request
const uri = "mongodb+srv://sonatonroy072_db_user:sRQ3DA9ySHi3EegF@cluster2.qdfdlhb.mongodb.net/?appName=Cluster2";

// Client Options - Simplest working set
const clientOptions = {
    dbName: 'BrandBay',
    family: 4, // Force IPv4
};

// Connect using Mongoose
mongoose.connect(uri, clientOptions)
    .then(() => {
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
        console.log("Connected to DB:", mongoose.connection.name);
    })
    .catch((error) => {
        console.error("------------------------------------------------");
        console.error("MongoDB connection error:", error.code, error.message);
        console.error("Please check your Network Access (IP Whitelist) in MongoDB Atlas.");
        console.error("------------------------------------------------");
    });

// Connection Events
mongoose.connection.on('error', err => {
    console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
});

// Import Models
const User = require('./models/User');
const Listing = require('./models/Listing');
const Review = require('./models/Review');
// Ensure Booking model is imported if it exists, or create it/use it in routes
require('./models/Booking'); // If this file exists

// Import Routes
const listingRoutes = require('./routes/listings');
const userRoutes = require('./routes/users');
const categoryRoutes = require('./routes/categories');
const statsRoutes = require('./routes/stats');
const bookingRoutes = require('./routes/bookings');

// Use Routes
app.use('/api/listings', listingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/bookings', bookingRoutes);

// Health Check Route
app.get('/health', (req, res) => {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    res.json({
        status: 'ok',
        dbState: states[mongoose.connection.readyState] || mongoose.connection.readyState,
        connectionName: mongoose.connection.name
    });
});

// Basic Route
app.get('/', (req, res) => {
    res.send('BrandBay Real Estate Server is Running');
});

// Start Server
// Start Server
if (process.env.NODE_ENV !== 'production') {
    app.listen(port, () => {
        console.log(`Server is running on port: ${port}`);
    });
}

module.exports = app;
