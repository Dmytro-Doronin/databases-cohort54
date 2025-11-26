import { client } from './db.js'

const createAuthorsTable = `
    CREATE TABLE IF NOT EXISTS authors (
        author_id     SERIAL PRIMARY KEY,
        author_name   TEXT NOT NULL,
        university    TEXT,
        date_of_birth DATE,
        h_index       INTEGER,
        gender        VARCHAR(10)
        )
`

const addMentorColumn = `
    ALTER TABLE authors
        ADD COLUMN IF NOT EXISTS mentor INTEGER
`

const addMentorForeignKey = `
    DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1
            FROM information_schema.table_constraints
            WHERE constraint_name = 'fk_authors_mentor'
            AND table_name = 'authors'
        ) THEN
            ALTER TABLE authors
            ADD CONSTRAINT fk_authors_mentor
            FOREIGN KEY (mentor)
            REFERENCES authors(author_id)
            ON DELETE SET NULL
        END IF
    END
    $$
`

async function main() {
    try {
        await client.connect()
        console.log('Connected to DB')

        await client.query(createAuthorsTable)

        await client.query(addMentorColumn)

        await client.query(addMentorForeignKey)
    } catch (err) {
        console.error('Error in exercise1_keys:', err)
    } finally {
        await client.end()
        console.log('Connection closed')
    }
}

main()
