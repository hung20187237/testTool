import { Request, Response } from 'express';
import prisma from '../prisma';

export const getSettings = async (req: Request, res: Response) => {
    const { key } = req.params;
    try {
        const setting = await prisma.settings.findUnique({
            where: { key },
        });
        if (!setting) {
            return res.json({}); // Return empty object if not found
        }
        res.json(JSON.parse(setting.value));
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
};

export const updateSettings = async (req: Request, res: Response) => {
    const { key } = req.params;
    const value = req.body;

    try {
        const setting = await prisma.settings.upsert({
            where: { key },
            update: { value: JSON.stringify(value) },
            create: { key, value: JSON.stringify(value) },
        });
        res.json(JSON.parse(setting.value));
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({ error: 'Failed to update settings' });
    }
};
