import { client } from './db.js'

const createResearchPapersTable = `
    CREATE TABLE IF NOT EXISTS research_papers (
        paper_id     SERIAL PRIMARY KEY,
        paper_title  TEXT NOT NULL,
        conference   TEXT,
        publish_date DATE
    )
`

const createAuthorsPapersTable = `
    CREATE TABLE IF NOT EXISTS authors_papers (
        author_id INTEGER NOT NULL,
        paper_id  INTEGER NOT NULL,
        PRIMARY KEY (author_id, paper_id),
        CONSTRAINT fk_authors_papers_author
            FOREIGN KEY (author_id)
            REFERENCES authors(author_id)
            ON DELETE CASCADE,
        CONSTRAINT fk_authors_papers_paper
            FOREIGN KEY (paper_id)
            REFERENCES research_papers(paper_id)
            ON DELETE CASCADE
    )
`

const insertAuthors = `
    INSERT INTO authors (author_name, university, date_of_birth, h_index, gender, mentor)
    VALUES
        ('Dasha',    'MIT',      '1980-01-01', 25, 'female', NULL),
        ('Rim',      'MIT',      '1975-05-10', 35, 'male',   1),
        ('Karim',    'Stanford', '1982-03-15', 18, 'female', 2),
        ('Ivan',     'Stanford', '1978-07-21', 40, 'male',   2),
        ('Dima',     'Harvard',  '1985-11-05', 15, 'female', 4)
    ON CONFLICT DO NOTHING
`

const insertResearchPapers = `
    INSERT INTO research_papers (paper_title, conference, publish_date)
    VALUES
        ('Angular',        'NeurIPS', '2020-12-01'),
        ('React',          'CVPR',    '2019-06-15'),
        ('CSS',            'QIP',     '2021-02-10'),
        ('HTML',           'SIGCOMM', '2018-08-20'),
        ('Database',       'ACL',     '2022-05-05'),
        ('GraphQl',        'ICML',    '2021-07-18'),
        ('REST API',       'ICRA',    '2020-05-30'),
        ('Q&A',            'CCS',     '2019-11-12')
    ON CONFLICT DO NOTHING
`

const insertAuthorsPapers = `
    INSERT INTO authors_papers (author_id, paper_id) VALUES
        (1, 1),
        (2, 1),
        (1, 2),
        (3, 2),
        (2, 3),
        (4, 3),
        (3, 4),
        (4, 5),
        (5, 5),
        (1, 6),
        (3, 6),
        (5, 7),
        (2, 8),
        (4, 8)
    ON CONFLICT DO NOTHING
`

async function main() {
    try {
        await client.connect()
        console.log('Connected to DB')

        await client.query(createResearchPapersTable)

        await client.query(createAuthorsPapersTable)

        await client.query(insertAuthors)

        await client.query(insertResearchPapers)

        await client.query(insertAuthorsPapers)
    } catch (err) {
        console.error('Error in exercise2_relationships:', err)
    } finally {
        await client.end()
        console.log('Connection closed')
    }
}

main()
