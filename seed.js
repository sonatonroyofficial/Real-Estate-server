
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Listing = require('./models/Listing');
const Category = require('./models/Category');

const users = require('./data/users.json');
const listings = require('./data/listings.json');
const categories = require('./data/categories.json');

dotenv.config();

mongoose.connect(process.env.DB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/brandbay')
    .then(() => console.log('DB Connected'))
    .catch((err) => console.log(err));

const seedDB = async () => {
    try {
        await User.deleteMany({});
        await Listing.deleteMany({});
        await Category.deleteMany({});

        // Seed Categories
        await Category.insertMany(categories);
        console.log('Categories Seeded');

        // Seed Users
        // Note: In a real app, you should hash passwords for users. 
        // For this mock seed, we assume the schema might strip passwords or handled otherwise.
        // We'll map the mock users to match your schema requirements if needed.
        const createdUsers = await User.insertMany(users.map(u => ({
            ...u,
            password: 'password123', // Default dummy password
            role: u.role || 'user'
        })));
        console.log('Users Seeded');

        // Seed Listings
        // We need to attach an agent (User) to each listing.
        // We'll take the first agent we find or random user.
        const agentUser = createdUsers.find(u => u.role === 'agent') || createdUsers[0];

        const formattedListings = listings.map(l => ({
            ...l,
            agent: agentUser._id, // Assign a real MongoDB ObjectId
            features: {
                bedrooms: Math.floor(Math.random() * 5) + 1,
                bathrooms: Math.floor(Math.random() * 3) + 1,
                sqft: Math.floor(Math.random() * 2000) + 500,
                parking: true,
                furnished: true
            },
            images: [l.image] // Ensure it's an array as per schema
        }));

        await Listing.insertMany(formattedListings);
        console.log('Listings Seeded');

        console.log('Database seeded successfully');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedDB();
