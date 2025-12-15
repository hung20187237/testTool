import client from './client';

export interface IPSettings {
    method: 'NONE' | 'DCOM' | 'HMA' | 'PROXY' | '4G_PROXY' | 'KEY_PROXY';
    config: any;
}

export const getIPSettings = async (): Promise<IPSettings> => {
    const response = await client.get('/settings/ip_rotation');
    return response.data;
};

export const updateIPSettings = async (settings: IPSettings): Promise<IPSettings> => {
    const response = await client.post('/settings/ip_rotation', settings);
    return response.data;
};
