const { MongoClient } = require("mongodb");

const uri = "mongodb://127.0.0.1:27017";
const dbName = "databaseWeek4";
const collectionName = "population";

async function getTotalPopulationByCountryPerYear(db, countryName) {
    const collection = db.collection(collectionName);

    const pipeline = [
        {
            $match: { Country: countryName }
        },
        {
            $group: {
                _id: "$Year",
                countPopulation: {
                    $sum: {
                        $add: ["$M", "$F"]
                    }
                }
            }
        },
        {
            $sort: { _id: 1 }
        }
    ];

    return await collection.aggregate(pipeline).toArray();
}

async function getPopulationByContinentYearAndAge(db, year, age) {
    const collection = db.collection(collectionName);

    const pipeline = [
        {
            $match: {
                Year: year,
                Age: age
            }
        },
        {
            $addFields: {
                TotalPopulation: {
                    $add: ["$M", "$F"]
                }
            }
        }
    ];

    return await collection.aggregate(pipeline).toArray();
}

async function main() {
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db(dbName);

        const netherlands = await getTotalPopulationByCountryPerYear(
            db,
            "Netherlands"
        );
        console.log("Total population per year for Netherlands:");
        console.log(JSON.stringify(netherlands, null, 2));

        const continents = await getPopulationByContinentYearAndAge(
            db,
            2020,
            "100+"
        );
        console.log('Continents for year 2020 and age "100+":');
        console.log(JSON.stringify(continents, null, 2));
    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

if (require.main === module) {
    main();
}

module.exports = {
    getTotalPopulationByCountryPerYear,
    getPopulationByContinentYearAndAge
};
