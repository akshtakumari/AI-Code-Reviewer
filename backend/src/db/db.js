import mongoose from "mongoose";
import config from "../config/config.js";

function connectToDb(){
    mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
       
    })
    .catch((err) => {
       
    });
} 
export default connectToDb;