import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name'],
        maxlength: [60, 'Name cannot be more than 60 characters'],
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        maxlength: [100, 'Email cannot be more than 100 characters'],
    },
    password: {
        type: String,
        required: [false, 'Please provide a password'], // Optional for OAuth
        select: false, // Don't return password by default
    },
    image: {
        type: String,
    },
    role: {
        type: String,
        enum: ['employee', 'admin', 'hr', 'manager'],
        default: 'employee',
    },
    department: {
        type: String,
    },
    bio: {
        type: String,
        maxlength: [200, 'Bio cannot be more than 200 characters'],
    },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', UserSchema);
