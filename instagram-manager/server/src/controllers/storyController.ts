import { Request, Response } from 'express';
import prisma from '../prisma';

export const getStories = async (req: Request, res: Response) => {
    try {
        const stories = await prisma.story.findMany({
            include: { account: true },
            orderBy: { createdAt: 'desc' },
        });
        res.json(stories);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stories' });
    }
};

export const createStory = async (req: Request, res: Response) => {
    const { accountId, mediaUrl, scheduledAt } = req.body;

    if (!accountId || !mediaUrl) {
        return res.status(400).json({ error: 'AccountId and mediaUrl are required' });
    }

    try {
        const status = scheduledAt ? 'SCHEDULED' : 'DRAFT';

        const story = await prisma.story.create({
            data: {
                accountId,
                mediaUrl,
                status,
                scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
            },
        });
        res.json(story);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create story' });
    }
};
