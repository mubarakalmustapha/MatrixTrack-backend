import express from "express";
import auth from "./routes/auth";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

app.use("/api/auth", auth);

app.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}`);
});
