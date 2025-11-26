import { client } from './db.js'

const papersWithAuthorsCount = `
    SELECT
        rp.paper_id,
        rp.paper_title,
        COUNT(ap.author_id) AS authors_count
    FROM research_papers rp
    LEFT JOIN authors_papers ap
        ON rp.paper_id = ap.paper_id
    GROUP BY rp.paper_id, rp.paper_title
    ORDER BY rp.paper_id
`

const totalPapersByFemaleAuthors = `
    SELECT
        COUNT(DISTINCT ap.paper_id) AS total_papers_by_female_authors
    FROM authors a
    JOIN authors_papers ap
        ON a.author_id = ap.author_id
    WHERE a.gender = 'female'
`

const avgHIndexPerUniversity = `
    SELECT
        university,
        AVG(h_index) AS avg_h_index
    FROM authors
    GROUP BY university
    ORDER BY university
`

const totalPapersPerUniversity = `
    SELECT
        a.university,
        COUNT(DISTINCT ap.paper_id) AS total_papers
    FROM authors a
    LEFT JOIN authors_papers ap
        ON a.author_id = ap.author_id
    GROUP BY a.university
    ORDER BY a.university
`

const minMaxHIndexPerUniversity = `
    SELECT
        university,
        MIN(h_index) AS min_h_index,
        MAX(h_index) AS max_h_index
    FROM authors
    GROUP BY university
    ORDER BY university
`

async function main() {
    try {
        await client.connect()
        console.log('Connected to DB')

        const res1 = await client.query(papersWithAuthorsCount)
        console.table(res1.rows)

        const res2 = await client.query(totalPapersByFemaleAuthors)
        console.table(res2.rows)

        const res3 = await client.query(avgHIndexPerUniversity)
        console.table(res3.rows)

        const res4 = await client.query(totalPapersPerUniversity)
        console.table(res4.rows)

        const res5 = await client.query(minMaxHIndexPerUniversity)
        console.table(res5.rows)
    } catch (err) {
        console.error('Error in exercise4_aggregates:', err)
    } finally {
        await client.end()
        console.log('Connection closed')
    }
}

main()
