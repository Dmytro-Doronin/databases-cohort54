
const mysql = require("mysql2/promise")

async function main() {
    const connection = await mysql.createConnection({
        host: "localhost",
        user: "root",
        password: "1234",
        database: "dbweek3",
    })

    try {
        await connection.execute("SET FOREIGN_KEY_CHECKS = 0")
        await connection.execute("DROP TABLE IF EXISTS account_changes")
        await connection.execute("DROP TABLE IF EXISTS account")
        await connection.execute("SET FOREIGN_KEY_CHECKS = 1")

        await connection.execute(`
            CREATE TABLE account (
                account_number INT PRIMARY KEY,
                balance DECIMAL(10, 2) NOT NULL DEFAULT 0
            )
    `)

        await connection.execute(`
            CREATE TABLE account_changes (
                change_number INT AUTO_INCREMENT PRIMARY KEY,
                account_number INT NOT NULL,
                amount DECIMAL(10, 2) NOT NULL,
                changed_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                remark VARCHAR(255),
                FOREIGN KEY (account_number) REFERENCES account(account_number)
            )
    `)

        console.log("Tables 'account' and 'account_changes' created successfully.")
    } catch (err) {
        console.error("Error creating tables:", err)
    } finally {
        await connection.end()
    }
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})