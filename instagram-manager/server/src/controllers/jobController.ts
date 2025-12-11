import { Request, Response } from 'express';
import prisma from '../prisma';

export const getJobs = async (req: Request, res: Response) => {
    try {
        const jobs = await prisma.job.findMany({
            include: {
                _count: {
                    select: { tasks: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch jobs' });
    }
};

export const getJobDetails = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const job = await prisma.job.findUnique({
            where: { id },
            include: {
                tasks: {
                    orderBy: { createdAt: 'asc' },
                },
            },
        });
        if (!job) return res.status(404).json({ error: 'Job not found' });
        res.json(job);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch job details' });
    }
};

export const createJob = async (req: Request, res: Response) => {
    const { name, source, config, tasks } = req.body;

    // tasks is an array of { type: string, target: string }

    try {
        const job = await prisma.job.create({
            data: {
                name,
                source,
                status: 'NEW',
                config: config ? JSON.stringify(config) : null,
                tasks: {
                    create: tasks,
                },
            },
        });
        res.json(job);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create job' });
    }
};

export const updateJobStatus = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body; // NEW, IN_PROGRESS, PAUSED, STOPPED

    try {
        const job = await prisma.job.update({
            where: { id },
            data: { status },
        });
        res.json(job);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update job status' });
    }
};
