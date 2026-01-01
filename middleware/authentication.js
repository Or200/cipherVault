import { checkUser } from "../services/utils.js";

export async function authenticateUser(req, res, next) {
  try {
    const { username, password } = req.body;
    if (
      !username ||
      !password ||
      typeof username !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({ error: "syntex error" });
    }
    const checkUsername = await checkUser(username, password);
    if (checkUsername === "userFound!") {
      next();
    } else {
      res.status(400).json({ msg: "failure login" });
    }
  } catch (err) {
    console.error("error", err);
    res.status(400).json({ error: err });
  }
}

export async function authenticateMessageCipherType(req, res, next) {
  const cipherList = ["reverse"];
  try {
    const { message, cipherType } = req.body;
    if (
      !message ||
      !cipherType ||
      typeof message !== "string" ||
      typeof cipherType !== "string"
    ) {
      return res.status(400).json({ error: "syntex error" });
    }
    if (!cipherList.includes(cipherType)) {
      return res.status(400).json({ error: "unknown cipherType" });
    }
    next();
  } catch (err) {
    console.error("error", err);
    res.status(400).json({ error: err });
  }
}

export async function authenticateGetUser(req, res, next) {
  try {
    const username = req.headers["x-username"];
    const password = req.headers["x-password"];
    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Unauthorized: Missing credentials" });
    }
    const checkUsername = await checkUser(username, password);
    if (checkUsername === "userFound!") {
      next();
    } else {
      res.status(400).json({ error: "failure login" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error:error });
  }
}
