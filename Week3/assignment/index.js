require("dotenv").config()
const { MongoClient, ObjectId } = require("mongodb")

const uri = process.env.MONGODB_URI

if (!uri) {
    throw new Error("Please set MONGODB_URI in your .env file")
}

async function main() {
    const client = new MongoClient(uri)

    try {
        await client.connect()
        console.log("Connected to MongoDB Atlas")

        const db = client.db("databaseWeek3")
        const episodes = db.collection("bob_ross_episodes")

        const newEpisode = {
            title: "My Custom Joy of Painting Episode",
            season: 100,
            episode: 1,
            elements: ["happy little trees", "mountain", "lake"],
            aired_on: new Date("2025-01-01"),
        }

        const insertResult = await episodes.insertOne(newEpisode)
        console.log("Inserted new episode with _id:", insertResult.insertedId)


        const insertedId = insertResult.insertedId
        const foundById = await episodes.findOne({ _id: insertedId })

        const cursor = episodes.find({ elements: "happy little trees" })
        const episodesWithTrees = await cursor.toArray()

        console.log(
            `Episodes with "happy little trees": ${episodesWithTrees.length}`
        )

        const updateResult = await episodes.updateOne(
            { _id: insertedId },
            {
                $set: {
                    title: "Updated Custom Joy of Painting Episode",
                    updated_at: new Date(),
                },
            }
        )

        console.log(
            `Updated episodes: matched ${updateResult.matchedCount}, modified ${updateResult.modifiedCount}`
        )

        const updatedDoc = await episodes.findOne({ _id: insertedId })

        const deleteResult = await episodes.deleteOne({ _id: insertedId })
        console.log(`Deleted documents: ${deleteResult.deletedCount}`)
    } catch (err) {
        console.error("MongoDB error:", err)
    } finally {
        await client.close()
        console.log("Connection to MongoDB closed")
    }
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})