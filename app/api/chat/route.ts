import { auth } from '@/auth';
import dbConnect from '@/lib/db';
import Message from '@/models/Message';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        // In a real app, you might paginate or filter by room/recipient
        // For now, fetching global chat or recent messages
        const messages = await Message.find()
            .populate('sender', 'name image') // get sender details
            .sort({ createdAt: 1 }) // oldest first
            .limit(50); // limit to last 50

        return NextResponse.json(messages);
    } catch (error) {
        console.error('Error fetching messages:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { content } = await req.json();

        if (!content?.trim()) {
            return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
        }

        await dbConnect();

        const newMessage = await Message.create({
            sender: session.user?.id,
            content,
        });

        const populatedMessage = await newMessage.populate('sender', 'name image');

        return NextResponse.json(populatedMessage, { status: 201 });
    } catch (error) {
        console.error('Error sending message:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
