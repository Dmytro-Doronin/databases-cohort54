const { MongoClient } = require("mongodb");

const uri = "mongodb://127.0.0.1:27017";
const dbName = "databaseWeek4";
const collectionName = "accounts";

async function setupAccounts() {
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db(dbName);
        const accounts = db.collection(collectionName);

        await accounts.deleteMany({});
        console.log(`Collection "${collectionName}" cleared.`);

        const now = new Date();

        const sampleAccounts = [
            {
                account_number: 101,
                balance: 5000,
                account_changes: [
                    {
                        change_number: 1,
                        amount: 5000,
                        changed_date: now,
                        remark: "Initial deposit"
                    }
                ]
            },
            {
                account_number: 102,
                balance: 2000,
                account_changes: [
                    {
                        change_number: 1,
                        amount: 2000,
                        changed_date: now,
                        remark: "Initial deposit"
                    }
                ]
            },
            {
                account_number: 103,
                balance: 10000,
                account_changes: [
                    {
                        change_number: 1,
                        amount: 10000,
                        changed_date: now,
                        remark: "Initial deposit"
                    }
                ]
            }
        ];

        await accounts.insertMany(sampleAccounts);
        console.log("Sample accounts inserted.");
    } catch (err) {
        console.error("Error in setupAccounts:", err);
    } finally {
        await client.close();
        console.log("MongoDB connection closed.");
    }
}

if (require.main === module) {
    setupAccounts();
}

module.exports = { setupAccounts };
