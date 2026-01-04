const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const uri = process.env.MONGODB_URI;

mongoose.connect(uri)
    .then(() => {
        console.log("MongoDB database connection established successfully");
        // Optional: Ping logic/validation could go here if using raw driver, 
        // but mongoose.connect promise resolution confirms connection.
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error);
    });

// Connection Events
mongoose.connection.on('error', err => {
    console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
});

// Import Models (just to ensure they register)
const User = require('./models/User');
const Listing = require('./models/Listing');
const Review = require('./models/Review');

// Basic Route
app.get('/', (req, res) => {
    res.send('BrandBay Real Estate Server is Running');
});

// Start Server
app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
});
