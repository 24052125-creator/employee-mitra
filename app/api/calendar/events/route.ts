import { auth } from '@/auth';
import dbConnect from '@/lib/db';
import Event from '@/models/Event';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const events = await Event.find({ userId: session.user.id }).sort({ startDate: 1 });
        return NextResponse.json(events);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { title, description, startDate, endDate, type, status, participants } = body;

        await dbConnect();
        const newEvent = await Event.create({
            userId: session.user.id,
            title,
            description,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            type: type || 'event',
            status: status || 'pending',
            participants: participants || [],
        });

        return NextResponse.json(newEvent, { status: 201 });
    } catch (error) {
        console.error('Error creating event:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
