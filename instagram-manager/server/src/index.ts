import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import accountRoutes from './routes/accountRoutes';
import postRoutes from './routes/postRoutes';
import storyRoutes from './routes/storyRoutes';
import jobRoutes from './routes/jobRoutes';
import settingsRoutes from './routes/settingsRoutes';
import { startScheduler } from './services/scheduler';
import { startWorker } from './services/worker';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/accounts', accountRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/settings', settingsRoutes);

// Start background services
startScheduler();
startWorker();

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

console.log('Configured PORT:', PORT);

app.listen(parseInt(String(PORT), 10), '0.0.0.0', () => {
    console.log(`Server running on port ${parseInt(String(PORT), 10)}`);
});
