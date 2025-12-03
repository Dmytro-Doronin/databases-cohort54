const mysql = require("mysql2/promise")

async function main() {
    const connection = await mysql.createConnection({
        host: "localhost",
        user: "root",
        password: "1234",
        database: "dbweek3",
    })

    try {
        await connection.execute("DELETE FROM account_changes")
        await connection.execute("DELETE FROM account")

        await connection.execute(
            `
        INSERT INTO account (account_number, balance)
        VALUES
            (101, 5000.00),
            (102, 2000.00),
            (103, 3000.00)
        `
        )

        await connection.execute(
            `
            INSERT INTO account_changes (account_number, amount, remark)
            VALUES
                (101, 5000.00, 'Initial deposit'),
                (102, 2000.00, 'Initial deposit'),
                (103, 3000.00, 'Initial deposit')
        `
        )

        console.log("Sample data inserted into 'account' and 'account_changes'.")
    } catch (err) {
        console.error("Error inserting sample data:", err)
    } finally {
        await connection.end()
    }
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})