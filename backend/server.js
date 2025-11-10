
import express from "express";
import "dotenv/config";
import cors from "cors";
import mongoose from "mongoose";
import chatRoutes from "./routes/chat.js";

const app = express();
const PORT =8080;

app.use("/api", chatRoutes);
app.use(cors());
app.use(express.json());

app.listen(PORT , () => {
    console.log(`server running on ${PORT}`);
    connectDB();
});

   const connectDB = async() => {
    try{
     await mongoose.connect(process.env.MONGO_URI);
    console.log(" DB Connection Successfull");
    }catch(err){
    console.log("Failed to Connect DB ", err);
    }
}

