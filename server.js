import express from "express";
import "dotenv/config";
import { route } from "./routes/route.js";

const app = express();
const port = process.env.PORT
app.use(express.json());

app.use('/', route)


app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`server run`);
});
