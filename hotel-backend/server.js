const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect('mongodb://127.0.0.1:27017/kalyanStore')
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err));

// UPDATED SCHEMA
const OrderSchema = new mongoose.Schema({
    customerName: String,
    contact: String,
    items: [{ name: String, qty: Number, price: Number }],
    totalAmount: Number,
    address: String,
    shopName: String,
    orderDate: { type: Date, default: Date.now }
});

const Order = mongoose.model('Order', OrderSchema);

app.post('/api/orders', async (req, res) => {
    try {
        const newOrder = new Order(req.body);
        await newOrder.save();
        res.status(201).json({ message: "Order placed successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Server error" });
    }
});

app.listen(5000, '0.0.0.0', () => {
    console.log(`🚀 Server running on port 5000`);
});