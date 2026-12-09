require('dotenv').config();
const { MongoClient } = require('mongodb');

const client = new MongoClient(process.env.MONGO_URI);

async function connectToDatabase() {

    try {
        await client.connect();

        return client.db('issue-tracker');
    } catch (err) {
        console.error('MongoDB error:', err);
        throw err;
    }
}

module.exports = connectToDatabase;