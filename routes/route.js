import express from "express";
import { mongoDB } from "../db/connectMongoDB.js";
import "dotenv/config";
import {
  authenticateUser,
  authenticateMessageCipherType,
  authenticateGetUser,
} from "../middleware/authentication.js";
import supabase from "../db/conncetSupabase.js";
import { reversMessage, decryptedMessage } from "../services/utils.js";

const dbNameMnogoDB = process.env.MONGO_DB_NAME;

export const route = express();

route.post("/api/auth/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (
      !username ||
      !password ||
      typeof username !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(401).json({ error: "syntex error" });
    }
    if (
      (
        await mongoDB
          .collection(dbNameMnogoDB)
          .find({ username: username })
          .toArray()
      ).length !== 0
    ) {
      return res
        .status(401)
        .json({ error: "username exist - try another user" });
    }
    const collection = await mongoDB.collection(dbNameMnogoDB).insertOne({
      username: username,
      password: password,
      encryptedMessagesCount: 0,
      createdAt: new Date(),
    });
    res.status(201).json({ id: collection.insertedId, username: username });
  } catch (err) {
    console.error("error", err);
    return res.status(500).json({ error: err });
  }
});

route.post(
  "/api/messages/encrypt",
  authenticateUser,
  authenticateMessageCipherType,
  async (req, res) => {
    try {
      const { username, message, cipherType } = req.body;
      const encrypted_text = reversMessage(message);
      const { data, error } = await supabase
        .from("messages")
        .insert({
          username: username,
          cipher_type: cipherType,
          encrypted_text: encrypted_text,
        })
        .select();
      if (error) {
        return res.status(400).json({ error: error });
      } else {
        const collection = await mongoDB
          .collection(dbNameMnogoDB)
          .find({ username: username })
          .toArray();
        const messagesCount = collection[0].encryptedMessagesCount;
        await mongoDB
          .collection(dbNameMnogoDB)
          .updateOne(
            { username: username },
            { $set: { encryptedMessagesCount: messagesCount + 1 } }
          );

        return res.status(201).json({
          id: data[0].id,
          cipherType: data[0].cipher_type,
          encryptedText: data[0].encrypted_text,
        });
      }
    } catch (err) {
      console.error("error", err);
      return res.status(500).json({ error: err });
    }
  }
);

route.post("/api/messages/decrypt", authenticateUser, async (req, res) => {
  try {
    const { messageId } = req.body;
    const { data } = await supabase
      .from("messages")
      .select()
      .eq("id", messageId);
    if (data.length === 0) {
      return res.status(200).json({
        id: messageId,
        decryptedText: null,
        error: "CANNOT_DECRYPT",
      });
    } else {
      const decryptedText = await decryptedMessage(data[0].encrypted_text);
      return res.status(200).json({
        id: data[0].id,
        decryptedText: decryptedText,
      });
    }
  } catch (err) {
    console.error("error", err);
    return res.status(500).json({ error: err });
  }
});

route.get("/api/users/me", authenticateGetUser, async (req, res) => {
  try {
    const username = req.headers["x-username"];
    const collection = await mongoDB
      .collection(dbNameMnogoDB)
      .find({ username: username })
      .toArray();
    return res.status(200).json({
      id: collection[0].username,
      encryptedMessagesCount: collection[0].encryptedMessagesCount,
    });
  } catch (err) {
    console.error("error", err);
    return res.status(500).json({ error: err });
  }
});

route.get("/api/messages", authenticateGetUser, async (req, res) => {
  try {
    const username = req.headers["x-username"];
    const { data, error } = await supabase
      .from("messages")
      .select()
      .eq("username", username);
    if (error) {
      res.send(error);
    } else {
      return res.status(200).json({
        items: data,
      });
    }
  } catch (err) {
    console.error("error", err);
    return res.status(500).json({ error: err });
  }
});
