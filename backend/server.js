const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("DB Error:", err));

const MeetingSchema = new mongoose.Schema({
  roomId: { type: String, required: true, unique: true },
  participants: [
    {
      name: String,
      joinedAt: { type: Date, default: Date.now },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

const MessageSchema = new mongoose.Schema({
  roomId: String,
  sender: String,
  text: String,
  createdAt: { type: Date, default: Date.now },
});

const Meeting = mongoose.model("Meeting", MeetingSchema);
const Message = mongoose.model("Message", MessageSchema);

app.get("/", (req, res) => {
  res.send("Backend is running");
});

app.post("/api/meetings", async (req, res) => {
  try {
    const { roomId, name } = req.body;
    let meeting = await Meeting.findOne({ roomId });
    if (!meeting) {
      meeting = await Meeting.create({
        roomId,
        participants: [{ name }],
      });
    } else {
      meeting.participants.push({ name });
      await meeting.save();
    }
    res.json(meeting);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/messages/:roomId", async (req, res) => {
  try {
    const messages = await Message.find({ roomId: req.params.roomId }).sort(
      "createdAt"
    );
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/messages", async (req, res) => {
  try {
    const msg = await Message.create(req.body);
    res.json(msg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
