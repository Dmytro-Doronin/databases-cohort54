import { client } from './db.js'

const queryAuthorsWithMentors = `
    SELECT
        a.author_name AS author,
        m.author_name AS mentor
    FROM authors a
    LEFT JOIN authors m
        ON a.mentor = m.author_id
    ORDER BY a.author_id
`

const queryAuthorsWithPapers = `
    SELECT
        a.author_id,
        a.author_name,
        a.university,
        a.date_of_birth,
        a.h_index,
        a.gender,
        rp.paper_title
    FROM authors a
    LEFT JOIN authors_papers ap
        ON ap.author_id = a.author_id
    LEFT JOIN research_papers rp
        ON rp.paper_id = ap.paper_id
    ORDER BY a.author_id, rp.paper_title
`

async function main() {
    try {
        await client.connect()
        console.log('Connected to DB')

        const res1 = await client.query(queryAuthorsWithMentors)
        console.table(res1.rows)

        const res2 = await client.query(queryAuthorsWithPapers)
        console.table(res2.rows)
    } catch (err) {
        console.error('Error in exercise3_joins:', err)
    } finally {
        await client.end()
        console.log('Connection closed')
    }
}

main()
