const mysql = require("mysql2/promise")

async function main() {
    const connection = await mysql.createConnection({
        host: "localhost",
        user: "root",
        password: "1234",
        database: "dbweek3",
    })

    const FROM_ACCOUNT = 101
    const TO_ACCOUNT = 102
    const AMOUNT = 1000.0

    try {
        await connection.beginTransaction()

        const [rowsFrom] = await connection.execute(
            "SELECT balance FROM account WHERE account_number = ? FOR UPDATE",
            [FROM_ACCOUNT]
        )
        const [rowsTo] = await connection.execute(
            "SELECT balance FROM account WHERE account_number = ? FOR UPDATE",
            [TO_ACCOUNT]
        )

        if (rowsFrom.length === 0 || rowsTo.length === 0) {
            throw new Error("One of the accounts does not exist.")
        }

        const fromBalance = parseFloat(rowsFrom[0].balance)

        if (fromBalance < AMOUNT) {
            throw new Error("Insufficient funds on source account.")
        }

        await connection.execute(
            "UPDATE account SET balance = balance - ? WHERE account_number = ?",
            [AMOUNT, FROM_ACCOUNT]
        )

        await connection.execute(
            "UPDATE account SET balance = balance + ? WHERE account_number = ?",
            [AMOUNT, TO_ACCOUNT]
        )

        await connection.execute(
            `
                INSERT INTO account_changes (account_number, amount, remark)
                VALUES (?, ?, ?), (?, ?, ?)
            `,
            [
                FROM_ACCOUNT,
                -AMOUNT,
                `Transfer to account ${TO_ACCOUNT}`,
                TO_ACCOUNT,
                AMOUNT,
                `Transfer from account ${FROM_ACCOUNT}`,
            ]
        )

        await connection.commit()
        console.log(
            `Transferred ${AMOUNT} from ${FROM_ACCOUNT} to ${TO_ACCOUNT} successfully.`
        )
    } catch (err) {
        console.error("Error during transaction, rolling back:", err.message)
        try {
            await connection.rollback()
        } catch (rollbackErr) {
            console.error("Error during rollback:", rollbackErr.message)
        }
    } finally {
        await connection.end()
    }
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})