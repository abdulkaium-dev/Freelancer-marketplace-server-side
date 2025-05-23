const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ✅ Corrected URI string with backticks
// const uri = `mongodb+srv:${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.7ky75a3.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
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

    app.get('/datas',async (req,res) =>{
      // const cursor =datasCollection.find ();
      //  const result = await cursor.toArray();
      const result = await datasCollection.find().toArray();
      res.send (result);
    })

    app.post('/datas', async (req, res) => {
      const newData = req.body;
      console.log(newData);
      const result = await datasCollection.insertOne(newData);
      res.send(result);
    });

    await client.db('admin').command({ ping: 1 });
    console.log('Pinged your deployment. You successfully connected to MongoDB!');
  } finally {
    // Optional: Keep the connection open while server is running
    // await client.close();
  }
}

run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Server is running');
});

// ✅ Corrected log syntax
app.listen(port, () => {
  console.log(`Server running on ${port}`);
});