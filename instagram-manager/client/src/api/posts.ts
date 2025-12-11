import client from './client';
import { Account } from './accounts';

export interface Post {
    id: string;
    accountId: string;
    account?: Account;
    caption?: string;
    mediaUrl: string;
    status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED';
    scheduledAt?: string;
    publishedAt?: string;
    createdAt: string;
}

export const getPosts = async (): Promise<Post[]> => {
    const response = await client.get('/posts');
    return response.data;
};

export const createPost = async (data: { accountId: string; caption: string; mediaUrl: string; scheduledAt?: string }): Promise<Post> => {
    const response = await client.post('/posts', data);
    return response.data;
};
