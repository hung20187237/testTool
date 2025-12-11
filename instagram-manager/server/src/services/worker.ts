import cron from 'node-cron';
import prisma from '../prisma';

// Run every 10 seconds to pick up tasks
const workerTask = cron.schedule('*/10 * * * * *', async () => {
    // console.log('Worker checking for tasks...');

    // 1. Find active jobs (IN_PROGRESS)
    const activeJobs = await prisma.job.findMany({
        where: { status: 'IN_PROGRESS' },
    });

    if (activeJobs.length === 0) return;

    for (const job of activeJobs) {
        // 2. Get one pending task for this job
        // In a real system, we would respect rate limits here (e.g., check last executed task time)
        const task = await prisma.task.findFirst({
            where: {
                jobId: job.id,
                status: 'PENDING',
            },
            orderBy: { createdAt: 'asc' },
        });

        if (!task) {
            // No more pending tasks, mark job as COMPLETED
            await prisma.job.update({
                where: { id: job.id },
                data: { status: 'COMPLETED' },
            });
            console.log(`Job ${job.id} completed.`);
            continue;
        }

        // 3. Execute task
        console.log(`Executing task ${task.id} (${task.type}) for job ${job.name}`);

        // Mark as PROCESSING
        await prisma.task.update({
            where: { id: task.id },
            data: { status: 'PROCESSING' },
        });

        try {
            // Simulate work delay
            await new Promise((resolve) => setTimeout(resolve, 1000));

            // TODO: Actual logic based on task.type (LIKE, FOLLOW, etc.)
            // For now, simulate success

            await prisma.task.update({
                where: { id: task.id },
                data: {
                    status: 'SUCCESS',
                    executedAt: new Date(),
                },
            });
        } catch (error) {
            console.error(`Task ${task.id} failed:`, error);
            await prisma.task.update({
                where: { id: task.id },
                data: {
                    status: 'FAILED',
                    errorMessage: 'Simulation failed',
                    executedAt: new Date(),
                },
            });
        }
    }
});

export const startWorker = () => {
    workerTask.start();
    console.log('Worker started.');
};
