import { auth } from '@/auth';
import dbConnect from '@/lib/db';
import Thread from '@/models/Thread';
import { NextResponse } from 'next/server';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await dbConnect();
        const thread = await Thread.findById(id).populate('author', 'name image');
        if (!thread) {
            return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
        }
        return NextResponse.json(thread);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { content, topic, category } = await req.json();
        await dbConnect();

        const thread = await Thread.findById(id);
        if (!thread) {
            return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
        }

        // Only author can edit
        if (thread.author.toString() !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const updatedThread = await Thread.findByIdAndUpdate(
            id,
            { content, topic, category },
            { new: true }
        );

        return NextResponse.json(updatedThread);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const thread = await Thread.findById(id);
        if (!thread) {
            return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
        }

        // Only author can delete
        if (thread.author.toString() !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // If it's a child, decrement parent replyCount
        if (thread.parentId) {
            await Thread.findByIdAndUpdate(thread.parentId, { $inc: { replyCount: -1 } });
        }

        // Delete the thread
        await Thread.findByIdAndDelete(id);

        return NextResponse.json({ message: 'Deleted successfully' });
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
    // This POST is for liking/upvoting
    try {
        const { id } = await params;
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { action } = await req.json();
        await dbConnect();

        const thread = await Thread.findById(id);
        if (!thread) {
            return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
        }

        if (action === 'like') {
            const userId = session.user.id;
            const hasLiked = thread.likes.some((id: any) => id.toString() === userId);

            if (hasLiked) {
                // Unlike
                await Thread.findByIdAndUpdate(id, {
                    $pull: { likes: userId },
                    $inc: { upvotes: -1 }
                });
            } else {
                // Like
                await Thread.findByIdAndUpdate(id, {
                    $addToSet: { likes: userId },
                    $inc: { upvotes: 1 }
                });
            }
        }

        const updatedThread = await Thread.findById(id);
        return NextResponse.json(updatedThread);
    } catch (error) {
        console.error('Like error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
