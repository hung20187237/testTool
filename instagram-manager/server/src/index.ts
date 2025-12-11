import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import accountRoutes from './routes/accountRoutes';
import postRoutes from './routes/postRoutes';
import storyRoutes from './routes/storyRoutes';
import jobRoutes from './routes/jobRoutes';
import { startScheduler } from './services/scheduler';
import { startWorker } from './services/worker';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/accounts', accountRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/jobs', jobRoutes);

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
