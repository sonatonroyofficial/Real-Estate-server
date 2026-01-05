const mongoose = require('mongoose');
const Listing = require('./models/Listing');

const uri = "mongodb+srv://sonatonroy072_db_user:sRQ3DA9ySHi3EegF@cluster2.qdfdlhb.mongodb.net/?appName=Cluster2";

async function run() {
    try {
        await mongoose.connect(uri, { dbName: 'BrandBay' });
        console.log("Connected to Mongoose!");

        // Count documents
        const count = await Listing.countDocuments();
        console.log("Document Count in 'Properties' collection:", count);

        // Fetch one
        if (count > 0) {
            const doc = await Listing.findOne();
            console.log("Sample Document:", JSON.stringify(doc, null, 2));
        } else {
            // Debug: check what collections exist
            const collections = await mongoose.connection.db.listCollections().toArray();
            console.log("Available Collections:", collections.map(c => c.name));
        }

    } catch (err) {
        console.error("Error:", err);
    } finally {
        await mongoose.disconnect();
    }
}
run();
