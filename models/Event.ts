import mongoose from 'mongoose';

const EventSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
    },
    title: {
        type: String,
        required: [true, 'Please provide a title'],
    },
    description: {
        type: String,
    },
    startDate: {
        type: Date,
        required: [true, 'Please provide a start date'],
    },
    endDate: {
        type: Date,
        required: [true, 'Please provide an end date'],
    },
    type: {
        type: String,
        enum: ['meeting', 'leave', 'event'],
        default: 'event',
    },
    status: {
        type: String,
        enum: ['scheduled', 'approved', 'pending'],
        default: 'pending',
    },
    participants: [{
        type: String,
    }],
}, { timestamps: true });

export default mongoose.models.Event || mongoose.model('Event', EventSchema);
