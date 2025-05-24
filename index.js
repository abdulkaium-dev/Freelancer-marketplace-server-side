const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.7ky75a3.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    const datasCollection = client.db('dataDB').collection('datas');

    // GET all data
    app.get('/datas', async (req, res) => {
      const result = await datasCollection.find().toArray();
      res.send(result);
    });

    // GET data by ID
    app.get('/datas/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await datasCollection.findOne(query);
      res.send(result);
    });

    // POST new data
    app.post('/datas', async (req, res) => {
      const newData = req.body;
      const result = await datasCollection.insertOne(newData);
      res.send(result);
    });

    // ✅ PUT to update data by ID
    app.put('/datas/:id', async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const update = req.body;
      const options = { upsert: true };
      const updateDoc = {
        $set: update,
      };
      const result = await datasCollection.updateOne(filter, updateDoc, options);
      res.send(result);
    });

    // DELETE data by ID
    app.delete('/datas/:id', async (req, res) => {
      const id = req.params.id;
      try {
        const result = await datasCollection.deleteOne({ _id: new ObjectId(id) });
        res.send(result);
      } catch (err) {
        console.error('Failed to delete:', err);
        res.status(500).send({ error: 'Failed to delete task' });
      }
    });

    await client.db('admin').command({ ping: 1 });
    console.log('✅ Connected to MongoDB!');
  } catch (err) {
    console.error('Connection error:', err);
  }
}

run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Server is running');
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
