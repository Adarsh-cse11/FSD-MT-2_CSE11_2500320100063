import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./db.js";

import Room from "./model/Room.js";
import Customer from "./model/Customer.js";
import Booking from "./model/Booking.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors());

connectDB();

const PORT = process.env.PORT || 3000;


// HOME ROUTE

app.get("/", (req, res) => {
    res.send("Hotel Room Booking Management System API");
});


// =====================================
// ROOM MANAGEMENT
// =====================================


// CREATE ROOM

app.post("/rooms", async (req, res) => {
    try {
        const room = await Room.create(req.body);

        res.status(201).json({
            message: "Room created successfully",
            data: room
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// GET ALL ROOMS

app.get("/rooms", async (req, res) => {
    try {
        const rooms = await Room.find();

        res.status(200).json(rooms);
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// GET ROOM BY ID

app.get("/rooms/:id", async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.status(200).json(room);
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// UPDATE ROOM

app.put("/rooms/:id", async (req, res) => {
    try {
        const room = await Room.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.status(200).json({
            message: "Room updated successfully",
            data: room
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// DELETE ROOM

app.delete("/rooms/:id", async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        const booking = await Booking.findOne({
            room: req.params.id,
            status: "Confirmed"
        });

        if (booking) {
            return res.status(400).json({
                message: "Cannot delete room with active booking"
            });
        }

        await Room.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Room deleted successfully"
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// =====================================
// CUSTOMER MANAGEMENT
// =====================================


// CREATE CUSTOMER

app.post("/customers", async (req, res) => {
    try {
        const customer = await Customer.create(req.body);

        res.status(201).json({
            message: "Customer created successfully",
            data: customer
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// GET ALL CUSTOMERS

app.get("/customers", async (req, res) => {
    try {
        const customers = await Customer.find();

        res.status(200).json(customers);
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// GET CUSTOMER BY ID

app.get("/customers/:id", async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json(customer);
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// UPDATE CUSTOMER

app.put("/customers/:id", async (req, res) => {
    try {
        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer updated successfully",
            data: customer
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// DELETE CUSTOMER

app.delete("/customers/:id", async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        const booking = await Booking.findOne({
            customer: req.params.id,
            status: "Confirmed"
        });

        if (booking) {
            return res.status(400).json({
                message: "Customer has active bookings"
            });
        }

        await Customer.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Customer deleted successfully"
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// =====================================
// BOOKING MANAGEMENT
// =====================================


// CREATE BOOKING

app.post("/bookings", async (req, res) => {
    try {
        const {
            room,
            customer,
            checkIn,
            checkOut,
            guests
        } = req.body;

        // Check required fields

        if (!room || !customer || !checkIn || !checkOut || !guests) {
            return res.status(400).json({
                message: "All booking fields are required"
            });
        }

        // Find room

        const roomData = await Room.findById(room);

        if (!roomData) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        // Find customer

        const customerData = await Customer.findById(customer);

        if (!customerData) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        // Check room status

        if (roomData.status !== "Available") {
            return res.status(400).json({
                message: "Room is under maintenance"
            });
        }

        // Check guest capacity

        if (guests > roomData.capacity || guests < 1) {
            return res.status(400).json({
                message: "Invalid number of guests"
            });
        }

        // Check dates

        const startDate = new Date(checkIn);
        const endDate = new Date(checkOut);

        if (
            isNaN(startDate.getTime()) ||
            isNaN(endDate.getTime()) ||
            endDate <= startDate
        ) {
            return res.status(400).json({
                message: "Invalid booking dates"
            });
        }

        // Check room availability

        const existingBooking = await Booking.findOne({
            room: room,
            status: "Confirmed",
            checkIn: { $lt: endDate },
            checkOut: { $gt: startDate }
        });

        if (existingBooking) {
            return res.status(400).json({
                message: "Room is already booked for these dates"
            });
        }

        // Calculate total price

        const nights = Math.ceil(
            (endDate - startDate) / (1000 * 60 * 60 * 24)
        );

        const totalPrice = nights * roomData.pricePerNight;

        // Create booking

        const booking = await Booking.create({
            room,
            customer,
            checkIn: startDate,
            checkOut: endDate,
            guests,
            totalPrice
        });

        res.status(201).json({
            message: "Booking created successfully",
            data: booking
        });

    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// GET ALL BOOKINGS

app.get("/bookings", async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("room")
            .populate("customer");

        res.status(200).json(bookings);
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// GET BOOKING BY ID

app.get("/bookings/:id", async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate("room")
            .populate("customer");

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json(booking);
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// UPDATE BOOKING STATUS

app.put("/bookings/:id", async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Confirmed", "Cancelled"].includes(status)) {
            return res.status(400).json({
                message: "Invalid booking status"
            });
        }

        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json({
            message: "Booking updated successfully",
            data: booking
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// DELETE BOOKING

app.delete("/bookings/:id", async (req, res) => {
    try {
        const booking = await Booking.findByIdAndDelete(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json({
            message: "Booking deleted successfully"
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// START SERVER

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});