import mongoose from 'mongoose';

const ThreadSchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    topic: {
        type: String,
        // Topic is required for top-level threads, but maybe optional for replies? 
        // Let's keep it simple: Replies trigger a "Reply to: [Topic]" or just inherit context.
        // For DB constraint: "required" might block replies if we don't send topic.
        // Let's allow topic to be optional if parentId is present, but Mongoose validation is simple.
        // We'll require topic for now, generic "Reply" can be the topic for replies.
        required: false,
    },
    content: {
        type: String,
        required: true,
    },
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Thread',
        default: null,
    },
    replyCount: {
        type: Number,
        default: 0,
    },
    category: {
        type: String,
        enum: ['General', 'Technical', 'HR', 'Social', 'Ideas', 'IT Support', 'Developer'],
        default: 'General',
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    }],
    upvotes: {
        type: Number,
        default: 0,
    }
}, { timestamps: true });

export default mongoose.models.Thread || mongoose.model('Thread', ThreadSchema);
