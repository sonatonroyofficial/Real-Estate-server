const { MongoClient } = require('mongodb');

// Try 1: User provided URI with serverApi options
const uri = "mongodb+srv://sonatonroy072_db_user:sRQ3DA9ySHi3EegF@cluster2.qdfdlhb.mongodb.net/?appName=Cluster2";

async function run() {
    console.log("Attempting to connect with simplified settings...");
    // Try WITHOUT separate options, just the URI
    const client = new MongoClient(uri);

    try {
        await client.connect();
        await client.db("admin").command({ ping: 1 });
        console.log("SUCCESS: Connected with simplified settings!");
        const count = await client.db("BrandBay").collection("Properties").countDocuments();
        console.log(`Found ${count} Properties.`);
    } catch (err) {
        console.error("FAILED with simplified settings:", err.message);

        // Try with strict SSL disabled (Dangerous but diagnostic)
        console.log("\nAttempting with tlsAllowInvalidCertificates: true...");
        const clientInsecure = new MongoClient(uri, { tlsAllowInvalidCertificates: true });
        try {
            await clientInsecure.connect();
            await clientInsecure.db("admin").command({ ping: 1 });
            console.log("SUCCESS: Connected with Invalid Certs Allowed (Check your network/firewall/antivirus)");
        } catch (err2) {
            console.error("FAILED completely:", err2.message);
            console.error("Full Error:", err2);
        } finally {
            await clientInsecure.close();
        }

    } finally {
        await client.close();
    }
}
run().catch(console.dir);
