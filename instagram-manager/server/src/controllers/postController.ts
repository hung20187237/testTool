import { Request, Response } from 'express';
import prisma from '../prisma';

export const getPosts = async (req: Request, res: Response) => {
    try {
        const posts = await prisma.post.findMany({
            include: { account: true },
            orderBy: { createdAt: 'desc' },
        });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch posts' });
    }
};

export const createPost = async (req: Request, res: Response) => {
    const { accountId, caption, mediaUrl, scheduledAt } = req.body;

    if (!accountId || !mediaUrl) {
        return res.status(400).json({ error: 'AccountId and mediaUrl are required' });
    }

    try {
        const status = scheduledAt ? 'SCHEDULED' : 'DRAFT'; // If scheduledAt is present, it's scheduled, else draft (or we could have a 'publish now' flag)
        // For "Post Now", the frontend might send scheduledAt = null and we might trigger immediate publish, 
        // but for simplicity let's assume "Post Now" is handled by a separate endpoint or just setting scheduledAt to now.
        // Let's stick to the requirement: "Post Now" calls API immediately. 
        // But to keep it unified, we can just create it as SCHEDULED with current time, and let the scheduler pick it up immediately.

        const post = await prisma.post.create({
            data: {
                accountId,
                caption,
                mediaUrl,
                status,
                scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
            },
        });
        res.json(post);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create post' });
    }
};

// Endpoint to trigger immediate publish (optional, if we want to bypass scheduler for "Post Now")
export const publishPostNow = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const post = await prisma.post.findUnique({ where: { id } });
        if (!post) return res.status(404).json({ error: 'Post not found' });

        // TODO: Call Instagram API here
        // For now, simulate success
        const updated = await prisma.post.update({
            where: { id },
            data: { status: 'PUBLISHED', publishedAt: new Date() }
        });

        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: 'Failed to publish post' });
    }
}
