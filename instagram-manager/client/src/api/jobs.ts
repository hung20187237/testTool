import client from './client';

export interface Task {
    id: string;
    type: string;
    target: string;
    status: string;
    executedAt?: string;
    errorMessage?: string;
}

export interface Job {
    id: string;
    name: string;
    source: string;
    status: string;
    config?: string;
    createdAt: string;
    tasks?: Task[];
    _count?: {
        tasks: number;
    };
}

export const getJobs = async (): Promise<Job[]> => {
    const response = await client.get('/jobs');
    return response.data;
};

export const getJobDetails = async (id: string): Promise<Job> => {
    const response = await client.get(`/jobs/${id}`);
    return response.data;
};

export const createJob = async (data: { name: string; source: string; tasks: { type: string; target: string }[] }): Promise<Job> => {
    const response = await client.post('/jobs', data);
    return response.data;
};

export const updateJobStatus = async (id: string, status: string): Promise<Job> => {
    const response = await client.patch(`/jobs/${id}/status`, { status });
    return response.data;
};
