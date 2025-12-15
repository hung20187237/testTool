import { Request, Response } from 'express';
import prisma from '../prisma';

export const getAccounts = async (req: Request, res: Response) => {
    try {
        const accounts = await prisma.account.findMany({
            orderBy: { createdAt: 'desc' },
        });
        res.json(accounts);
    } catch (error) {
        console.error('Error fetching accounts:', error);
        res.status(500).json({ error: 'Failed to fetch accounts' });
    }
};

export const addAccountManual = async (req: Request, res: Response) => {
    const { username, accessToken } = req.body;

    if (!username || !accessToken) {
        return res.status(400).json({ error: 'Username and accessToken are required' });
    }

    try {
        const account = await prisma.account.create({
            data: {
                username,
                accessToken,
                status: 'ACTIVE',
            },
        });
        res.json(account);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create account' });
    }
};

// Placeholder for OAuth callback
export const authCallback = async (req: Request, res: Response) => {
    // TODO: Implement Instagram OAuth exchange
    res.status(501).json({ error: 'Not implemented yet' });
}
