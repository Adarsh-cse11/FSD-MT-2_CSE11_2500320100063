import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({

    roomNumber: {
        type: Number,
        required: true,
        unique: true
    },

    roomType: {
        type: String,
        enum: ["Single", "Double", "Deluxe"],
        required: true
    },

    pricePerNight: {
        type: Number,
        required: true
    },

    capacity: {
        type: Number,
        required: true
    },

    amenities: {
        type: [String],
        default: []
    },

    status: {
        type: String,
        enum: ["Available", "Maintenance"],
        default: "Available"
    }

});

const Room = mongoose.model("Room", roomSchema);

export default Room;
