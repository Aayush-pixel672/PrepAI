const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

async function connectDB() {
    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log('MongoDB connected');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        process.exit(1);// iska matlab hai database connection fail ho gaya toh application ko exit kar denge
    }
}



module.exports = connectDB;