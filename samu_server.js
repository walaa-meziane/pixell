import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

let emergencyCases = [];

// Health check
app.get("/", (req, res) => {
  res.send("SAMU Emergency Dispatch Server Running");
});

// Broadcast a new emergency case
app.post("/dispatch", (req, res) => {
  const emergencyCase = {
    id: Date.now(),
    ...req.body,
    status: 'dispatched',
    timestamp: new Date().toISOString()
  };
  
  emergencyCases.push(emergencyCase);
  console.log(`[DISPATCH] New emergency case for: ${emergencyCase.patient_name}`);
  
  res.json({
    message: "Emergency case dispatched to all units",
    case: emergencyCase
  });
});

// Get all active dispatch cases
app.get("/cases", (req, res) => {
  res.json(emergencyCases);
});

// Clear cases (Reset for testing)
app.post("/clear", (req, res) => {
  emergencyCases = [];
  res.json({ message: "Dispatch board cleared" });
});

const PORT = 5001;
app.listen(PORT, () => {
  console.log(`SAMU Dispatch server running on http://localhost:${PORT}`);
});
