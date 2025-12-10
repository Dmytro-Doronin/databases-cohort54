const fs = require("fs");
const path = require("path");
const readline = require("readline");
const { MongoClient } = require("mongodb");

const uri = "mongodb://127.0.0.1:27017";
const dbName = "databaseWeek4";
const collectionName = "population";

const csvFilePath = path.join(__dirname, "population.csv");

async function importCsv() {
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db(dbName);
        const collection = db.collection(collectionName);

        console.log("Connected to MongoDB");

        await collection.deleteMany({});
        console.log(`Collection "${collectionName}" cleared.`);

        const fileStream = fs.createReadStream(csvFilePath);

        const rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity
        });

        let isFirstLine = true;
        const docs = [];

        for await (const line of rl) {
            if (isFirstLine) {
                isFirstLine = false;
                continue;
            }

            const trimmed = line.trim();
            if (!trimmed) {
                continue;

            }
            const [Country, Year, Age, M, F] = trimmed.split(",");

            const doc = {
                Country: Country,
                Year: Number(Year),
                Age: Age,
                M: Number(M),
                F: Number(F)
            };

            docs.push(doc);
        }

        if (docs.length > 0) {
            const result = await collection.insertMany(docs);
            console.log(
                `Imported ${result.insertedCount} documents into "${collectionName}" collection.`
            );
        } else {
            console.log("No data found in CSV file.");
        }
    } catch (err) {
        console.error("Error during CSV import:", err);
    } finally {
        await client.close();
        console.log("MongoDB connection closed.");
    }
}

if (require.main === module) {
    importCsv();
}

module.exports = { importCsv };
