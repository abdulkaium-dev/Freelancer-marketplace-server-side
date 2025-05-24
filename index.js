const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb'); // ✅ ObjectId added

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

    //  GET all data
    app.get('/datas', async (req, res) => {
      const result = await datasCollection.find().toArray();
      res.send(result);
    });
 //  GET id data
    app.get('/datas/:id',async (req,res) =>{
      const id = req.params.id;
      const query = {_id: new ObjectId(id)}
      const result = await datasCollection .findOne(query);
      res.send (result);
    })

    //  POST new data
    app.post('/datas', async (req, res) => {
      const newData = req.body;
      console.log(newData);
      const result = await datasCollection.insertOne(newData);
      res.send(result);
    });
    //  PuT new data
    app.use('/datas',async(req,res) =>{
      const id = req.params.id;
      const filter ={_id: new ObjectId(id)}
      const options = {upsert: true };
      const update = req.body;
      const updateDoc = {
        $set :update
      }
      const result = await datasCollection .updateOne(filter,updateDoc,options);
      res.send (result);
    })

    //  DELETE a task by _id
    app.delete('/datas/:id', async (req, res) => {
      const id = req.params.id;
      try {
        const result = await datasCollection.deleteOne({ _id: new ObjectId(id) });
        res.send(result); // result.deletedCount > 0 means successful deletion
      } catch (err) {
        console.error('Failed to delete:', err);
        res.status(500).send({ error: 'Failed to delete task' });
      }
    });

    // Ping confirmation
    await client.db('admin').command({ ping: 1 });
    console.log('✅ Connected to MongoDB!');
  } finally {
    // Leave client open to serve continuously
  }
}

run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Server is running');
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
