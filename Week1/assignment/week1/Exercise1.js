import pkg from 'pg'
const { Client } = pkg

const USER = "hyfuser"
const PASSWORD = '123456'
const HOST = "localhost"
const PORT = 5432

async function setupDatabase() {
    let adminClient
    let client

    try {
        adminClient = new Client({
            user: USER,
            password: PASSWORD,
            host: HOST,
            port: PORT,
            database: "postgres"
        })

        await adminClient.connect()

        await adminClient.query("DROP DATABASE IF EXISTS meetup")
        await adminClient.query("CREATE DATABASE meetup")

        client = new Client({
            user: USER,
            password: PASSWORD,
            host: HOST,
            port: PORT,
            database: "meetup"
        })

        await client.connect()

        await client.query(`
            CREATE TABLE Invitee (
                invitee_no SERIAL PRIMARY KEY,
                invitee_name VARCHAR(255),
                invited_by VARCHAR(255)
            )
        `)

        await client.query(`
            CREATE TABLE Room (
                room_no SERIAL PRIMARY KEY,
                room_name VARCHAR(255),
                floor_number INTEGER
            )
        `)

        await client.query(`
            CREATE TABLE Meeting (
                 meeting_no SERIAL PRIMARY KEY,
                 meeting_title VARCHAR(255),
                 starting_time TIMESTAMP,
                 ending_time TIMESTAMP,
                 room_no INTEGER REFERENCES Room(room_no)
            )
        `)

        await client.query(`
            INSERT INTO Invitee (invitee_name, invited_by)
            VALUES
                ('Dima', 'Dasha'),
                ('Rim', 'Karim'),
                ('Karim', 'Alaa'),
                ('Ivan', 'Dima'),
                ('Dasha', 'Ivan')
        `)

        await client.query(`
            INSERT INTO Room (room_name, floor_number)
            VALUES
                ('Room 1', 1),
                ('Room 2', 1),
                ('Room 3', 2),
                ('Room 4', 3),
                ('Room 5', 4)
        `)

        await client.query(`
            INSERT INTO Meeting (meeting_title, starting_time, ending_time, room_no)
            VALUES
                ('React', NOW(), NOW() + INTERVAL '1 hour', 1),
                ('Angular', NOW(), NOW() + INTERVAL '30 min', 2),
                ('NodeJs', NOW(), NOW() + INTERVAL '45 min', 3),
                ('CSS', NOW(), NOW() + INTERVAL '1 hour', 4),
                ('HTML', NOW(), NOW() + INTERVAL '2 hour', 5)
        `)

        console.log("Database setup completed successfully")

    } catch (err) {
        console.error("Error with db:", err.message)

    } finally {
        if (client) {
            await client.end()
        }
        if (adminClient) {
            await adminClient.end()
        }
    }
}

setupDatabase()
