import cron from 'node-cron';
import prisma from '../prisma';

// Run every minute
const scheduleTask = cron.schedule('* * * * *', async () => {
    console.log('Running scheduler...');
    const now = new Date();

    // Find posts scheduled for now or in the past that are still SCHEDULED
    const postsToPublish = await prisma.post.findMany({
        where: {
            status: 'SCHEDULED',
            scheduledAt: {
                lte: now,
            },
        },
        include: { account: true },
    });

    for (const post of postsToPublish) {
        console.log(`Publishing post ${post.id} for account ${post.account.username}`);
        try {
            // TODO: Call Instagram Graph API to publish media
            // For simulation:
            await prisma.post.update({
                where: { id: post.id },
                data: { status: 'PUBLISHED', publishedAt: new Date() },
            });
            console.log(`Post ${post.id} published successfully.`);
        } catch (error) {
            console.error(`Failed to publish post ${post.id}:`, error);
            await prisma.post.update({
                where: { id: post.id },
                data: { status: 'FAILED' }, // We could add error message field to Post model later
            });
        }
    }
});

export const startScheduler = () => {
    scheduleTask.start();
    console.log('Scheduler started.');
};
