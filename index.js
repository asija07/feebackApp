// index.js
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { Firestore } = require("@google-cloud/firestore");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Firestore init
const db = new Firestore();

// Routes
app.get("/", (req, res) => {
  res.send("Feedback API running!");
});

// Submit feedback
app.post("/submit", async (req, res) => {
  try {
    const { name, email, feedback } = req.body;
    if (!name || !email || !feedback) {
      return res.status(400).json({ error: "All fields required" });
    }
    const docRef = await db.collection("feedbacks").add({
      name,
      email,
      feedback,
      timestamp: new Date(),
    });
    res.json({ success: true, id: docRef.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// List feedbacks
app.get("/list", async (req, res) => {
  try {
    const snapshot = await db.collection("feedbacks").orderBy("timestamp", "desc").get();
    const feedbacks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(feedbacks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch feedbacks" });
  }
});

// Start server (for local testing)
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
