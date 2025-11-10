import express from "express";
import Thread from "../models/Thread.js";
import status from "http-status";
import { Content } from "openai/resources/containers/files.js";
import getopenAIAPIResponse from "../utils/openai.js";

const router = express.Router();

router.post("/test", async (req, res) => {
  try {
    const thread = new Thread({
      threadId: "1212 ",
      title: "Testing New Thread",
    });
    const response = await thread.save();
    console.log(response);
  } catch (err) {
    console.log(err);
  }
});

router.get("/thread", async (req, res) => {
  try {
    const threads = await Thread.find({}).sort({ updatedAt: -1 });
    res.json(threads);
  } catch (err) {
    console.log(err);
    res.status(status[500]).json({ error: "Failed to save in Database" });
  }
});

router.get("/thread/:threadId", async (req, res) => {
  const { ThreadId } = req.params;
  try {
    const thread = await Thread.findOne({ ThreadId });
    if (!thread) {
      res.status(404).json({ error: "Chat not found" });
    }
    res.json(thread.messages);
  } catch (err) {
    console.log(err);
    res.status(500).json({ Error: "Failed to fetch chat" });
  }
});

router.delete("/thread/:threadId", async (req, res) => {
  const { threadId } = req.params;
  try {
    const deletedthread = await Thread.findOneAndDelete({ threadId });
    if (!deletedthread) {
      res.status(404).json({ error: "Chat not found" });
    }
    res.status(200).json({ success: "Chat deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to fetch chat" });
  }
});

router.post("/chat", async (req, res) => {
  const { threadId, message } = req.body;

  if (!threadId || !message) {
    res.status(400).json({ error: "Missing required fields" });
  }

  try {
    let thread = await Thread.findOne({ threadId });

    if (!thread) {
      thread = new Thread({
        threadId,
        title: message,
        messages: [{ role: "user", content: message }],
      });
    } else {
      thread.messages.push({ role: "user", content: message });
    }

    const assistantReply = await getopenAIAPIResponse(message);
   
   
    thread.messages.push({ role: "assistant", content: assistantReply });
    thread.updatedAt = new Date();
    
    await thread.save();

    res.json({reply:assistantReply});

  } catch (err) {
    console.log(err);
  }
});

export default router;
