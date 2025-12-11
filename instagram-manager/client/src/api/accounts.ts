import client from './client';

export interface Account {
    id: string;
    username: string;
    status: string;
    followersCount: number;
    createdAt: string;
}

export const getAccounts = async (): Promise<Account[]> => {
    const response = await client.get('/accounts');
    return response.data;
};

export const addAccountManual = async (username: string, accessToken: string): Promise<Account> => {
    const response = await client.post('/accounts/manual', { username, accessToken });
    return response.data;
};
