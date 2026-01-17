import { auth } from '@/auth';
import dbConnect from '@/lib/db';
import Thread from '@/models/Thread';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const parentId = searchParams.get('parentId');
        const category = searchParams.get('category');
        const search = searchParams.get('search');

        await dbConnect();

        let query: any = {};
        if (parentId) {
            query.parentId = parentId;
        } else {
            query.parentId = null;
        }

        if (category && category !== 'All') {
            query.category = category;
        }

        if (search) {
            query.$or = [
                { topic: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } }
            ];
        }

        const threads = await Thread.find(query)
            .populate('author', 'name image')
            .sort({ createdAt: -1 })
            .limit(50);

        return NextResponse.json(threads);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { topic, content, category, parentId } = await req.json();

        if (!content) {
            return NextResponse.json({ error: 'Content is required' }, { status: 400 });
        }

        // Topic is required only for new main threads
        if (!parentId && !topic) {
            return NextResponse.json({ error: 'Topic is required for new threads' }, { status: 400 });
        }

        await dbConnect();

        const newThread = await Thread.create({
            author: session.user?.id,
            topic: topic || 'Reply', // Fallback for replies
            content,
            category: category || 'General',
            parentId: parentId || null
        });

        if (parentId) {
            await Thread.findByIdAndUpdate(parentId, { $inc: { replyCount: 1 } });
        }

        return NextResponse.json(newThread, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
