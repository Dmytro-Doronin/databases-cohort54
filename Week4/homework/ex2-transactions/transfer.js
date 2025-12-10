const { MongoClient } = require("mongodb");

const uri = "mongodb://127.0.0.1:27017";
const dbName = "databaseWeek4";
const collectionName = "accounts";

/**
 * @param {MongoClient} client
 * @param {number} fromAccountNumber
 * @param {number} toAccountNumber
 * @param {number} amount
 * @param {string} remark
 */
async function transfer(client, fromAccountNumber, toAccountNumber, amount, remark) {
    const session = client.startSession();

    try {
        const db = client.db(dbName);
        const accounts = db.collection(collectionName);

        await session.withTransaction(async () => {
            const fromAccount = await accounts.findOne(
                { account_number: fromAccountNumber },
                { session }
            );
            const toAccount = await accounts.findOne(
                { account_number: toAccountNumber },
                { session }
            );

            if (!fromAccount) {
                throw new Error(`Account ${fromAccountNumber} not found`);
            }

            if (!toAccount) {
                throw new Error(`Account ${toAccountNumber} not found`);
            }

            if (fromAccount.balance < amount) {
                throw new Error("Insufficient funds");
            }

            const lastChangeFrom =
                fromAccount.account_changes?.[fromAccount.account_changes.length - 1];
            const lastChangeTo =
                toAccount.account_changes?.[toAccount.account_changes.length - 1];

            const nextChangeNumberFrom = (lastChangeFrom?.change_number || 0) + 1;
            const nextChangeNumberTo = (lastChangeTo?.change_number || 0) + 1;

            const now = new Date();

            await accounts.updateOne(
                { account_number: fromAccountNumber },
                {
                    $inc: { balance: -amount },
                    $push: {
                        account_changes: {
                            change_number: nextChangeNumberFrom,
                            amount: -amount,
                            changed_date: now,
                            remark
                        }
                    }
                },
                { session }
            );

            await accounts.updateOne(
                { account_number: toAccountNumber },
                {
                    $inc: { balance: amount },
                    $push: {
                        account_changes: {
                            change_number: nextChangeNumberTo,
                            amount: amount,
                            changed_date: now,
                            remark
                        }
                    }
                },
                { session }
            );
        });

        console.log(
            `Transfer of ${amount} from account ${fromAccountNumber} to account ${toAccountNumber} completed successfully.`
        );
    } catch (err) {
        console.error("Error during transfer:", err);
        throw err;
    } finally {
        await session.endSession();
    }
}

async function main() {
    const client = new MongoClient(uri);

    try {
        await client.connect();

        await transfer(client, 101, 102, 1000, "Test transfer 101 -> 102");

        const db = client.db(dbName);
        const accounts = db.collection(collectionName);
        const allAccounts = await accounts.find({}).toArray();
        console.log("Accounts after transfer:");
        console.log(JSON.stringify(allAccounts, null, 2));
    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
        console.log("MongoDB connection closed.");
    }
}

if (require.main === module) {
    main();
}

module.exports = { transfer };
