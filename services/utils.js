import { mongoDB } from "../db/connectMongoDB.js";

const dbNameMnogoDB = process.env.MONGO_DB_NAME;

export const checkUser = async (username, password) => {
  const user = await mongoDB
    .collection(dbNameMnogoDB)
    .find({ username: username })
    .toArray();
  if (user.length === 0) {
    return `user not found !`;
  } else {
    if (user[0].password !== password) {
      return `wrong password!`;
    } else {
      return `userFound!`;
    }
  }
};

export const reversMessage = (message) => {
  const reversedStr =  message.split("").reverse().join("");
  return reversedStr.toUpperCase();
};

export const decryptedMessage = (message) => {
  const reversedStr =  message.split("").reverse().join("");
  return reversedStr.toLowerCase();
};


