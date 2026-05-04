import express from 'express';
import cors from 'cors';
import SHA256 from 'crypto-js/sha256.js';
import { v4 as uuidv4 } from 'uuid';

const app = express();
app.use(cors());
app.use(express.json());

/* =======================
   Blockchain Core
======================= */

class Block {
  constructor(index, timestamp, data, previousHash = "") {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return SHA256(
      this.index +
        this.previousHash +
        this.timestamp +
        JSON.stringify(this.data)
    ).toString();
  }
}

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
  }

  createGenesisBlock() {
    return new Block(0, Date.now(), { message: "Genesis Block" }, "0");
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(newData) {
    const newBlock = new Block(
      this.chain.length,
      Date.now(),
      newData,
      this.getLatestBlock().hash
    );
    this.chain.push(newBlock);
    return newBlock;
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];

      if (current.hash !== current.calculateHash()) return false;
      if (current.previousHash !== previous.hash) return false;
    }
    return true;
  }
}

const medChain = new Blockchain();

/* =======================
   API Endpoints
======================= */

// Health check
app.get("/", (req, res) => {
  res.send("MedChain Blockchain API Running");
});

// Add patient record (Transaction)
app.post("/addRecord", (req, res) => {
  const { name, symptoms, vitals, doctor } = req.body;

  const patientData = {
    id: uuidv4(),
    name,
    symptoms,
    vitals,
    doctor,
    createdAt: new Date().toISOString(),
  };

  const newBlock = medChain.addBlock(patientData);

  res.json({
    message: "Record added to blockchain",
    block: newBlock,
  });
});

// Get full blockchain
app.get("/chain", (req, res) => {
  res.json(medChain.chain);
});

// Verify blockchain integrity
app.get("/validate", (req, res) => {
  const isValid = medChain.isChainValid();
  res.json({ valid: isValid });
});

// Get single patient by ID
app.get("/patient/:id", (req, res) => {
  const id = req.params.id;

  const found = medChain.chain.find(
    (block) => block.data.id === id
  );

  if (!found) {
    return res.status(404).json({ message: "Patient not found" });
  }

  res.json(found);
});

/* =======================
   Start Server
======================= */

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Blockchain server running on http://localhost:${PORT}`);
});
