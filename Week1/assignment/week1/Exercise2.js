import pkg from 'pg'
const { Client } = pkg

const client = new Client({
    user: 'hyfuser',
    host: 'localhost',
    database: 'world',
    password: '123456',
    port: 5432,    
})

async function runQueries() {
    try {
        await client.connect()

        let result = await client.query(`
            SELECT name, population
            FROM country
            WHERE population > 8000000
            ORDER BY population DESC
        `)
        console.table(result.rows)

        result = await client.query(`
            SELECT name
            FROM country
            WHERE name ILIKE '%land%'
            ORDER BY name
        `)
        console.table(result.rows)

        result = await client.query(`
            SELECT name, population
            FROM city
            WHERE population BETWEEN 500000 AND 1000000
            ORDER BY population
        `)
        console.table(result.rows)

        result = await client.query(`
            SELECT name
            FROM country
            WHERE continent = 'Europe'
            ORDER BY name
        `)
        console.table(result.rows)

        result = await client.query(`
            SELECT name, surfacearea
            FROM country
            ORDER BY surfacearea DESC
        `)
        console.table(result.rows)

        result = await client.query(`
            SELECT c.name, c.population
            FROM city c
            JOIN country co ON c.countrycode = co.code
            WHERE co.name = 'Netherlands'
            ORDER BY c.name
        `)
        console.table(result.rows)

        result = await client.query(`
            SELECT name, population
            FROM city
            WHERE name = 'Rotterdam'
        `)
        console.table(result.rows)

        result = await client.query(`
            SELECT name, surfacearea
            FROM country
            ORDER BY surfacearea DESC
            LIMIT 10
        `)
        console.table(result.rows)

        result = await client.query(`
            SELECT name, population
            FROM city
            ORDER BY population DESC
            LIMIT 10
        `)
        console.table(result.rows)

        result = await client.query(`
            SELECT SUM(population) AS world_population
            FROM country
        `)
        console.table(result.rows)

    } catch (err) {
        console.error('Error running queries:', err.message)
    } finally {
        await client.end()
    }
}

runQueries()
