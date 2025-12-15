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

    // Check IP Rotation Settings
    try {
        const ipSettings = await prisma.settings.findUnique({ where: { key: 'ip_rotation' } });
        if (ipSettings) {
            const config = JSON.parse(ipSettings.value);
            if (config.method && config.method !== 'NONE') {
                console.log(`[IP ROTATION] Rotating IP via ${config.method}...`);
                // Simulate rotation delay
                await new Promise((resolve) => setTimeout(resolve, 2000));
            }
        }
    } catch (error) {
        console.error('Error checking IP settings:', error);
    }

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
            // Execute logic based on task type
            switch (task.type) {
                // Interaction - Messaging
                case 'INTERACT_NEWSFEED':
                    console.log(`[${task.type}] Scrolling newsfeed and interacting...`);
                    break;
                case 'INTERACT_FOLLOWERS':
                    console.log(`[${task.type}] Visiting followers of target...`);
                    break;
                case 'INTERACT_FOLLOWING':
                    console.log(`[${task.type}] Visiting following of target...`);
                    break;
                case 'INTERACT_LOCATION':
                    console.log(`[${task.type}] Searching location and interacting...`);
                    break;
                case 'INTERACT_HASHTAG':
                    console.log(`[${task.type}] Searching hashtag and interacting...`);
                    break;
                case 'MESSAGE_USER':
                    console.log(`[${task.type}] Sending DM to user...`);
                    break;
                case 'MESSAGE_FOLLOWERS':
                    console.log(`[${task.type}] Sending DMs to followers...`);
                    break;
                case 'MESSAGE_FOLLOWING':
                    console.log(`[${task.type}] Sending DMs to following...`);
                    break;
                case 'VIEW_STORY':
                    console.log(`[${task.type}] Viewing stories...`);
                    break;
                case 'SHARE_POST':
                    console.log(`[${task.type}] Sharing post...`);
                    break;

                // Spam - Seeding - Follow
                case 'SPAM_POSTS':
                    console.log(`[${task.type}] Spamming likes/comments...`);
                    break;
                case 'INTERACT_SPECIFIC_POST':
                    console.log(`[${task.type}] Interacting with specific post...`);
                    break;
                case 'FOLLOW_SUGGESTED':
                    console.log(`[${task.type}] Following suggested users...`);
                    break;
                case 'FOLLOW_KEYWORD':
                    console.log(`[${task.type}] Searching keyword and following...`);
                    break;
                case 'FOLLOW_USER':
                    console.log(`[${task.type}] Following target user...`);
                    break;
                case 'FOLLOW_BACK':
                    console.log(`[${task.type}] Following back...`);
                    break;
                case 'FOLLOW_LIKED_POST':
                    console.log(`[${task.type}] Following users who liked post...`);
                    break;
                case 'FOLLOW_USER_FOLLOWERS':
                    console.log(`[${task.type}] Following followers of target...`);
                    break;
                case 'FOLLOW_USER_FOLLOWING':
                    console.log(`[${task.type}] Following following of target...`);
                    break;
                case 'FOLLOW_LOCATION':
                    console.log(`[${task.type}] Following users at location...`);
                    break;
                case 'UNFOLLOW':
                    console.log(`[${task.type}] Unfollowing users...`);
                    break;

                // Other Functions
                case 'BREAK':
                    console.log(`[${task.type}] Taking a break...`);
                    break;
                case 'POST_LDPLAYER':
                    console.log(`[${task.type}] Posting via LDPlayer...`);
                    break;
                case 'POST_CHROME':
                    console.log(`[${task.type}] Posting via Chrome...`);
                    break;
                case 'UP_AVATAR':
                    console.log(`[${task.type}] Uploading avatar...`);
                    break;
                case 'VIEW_DISCOVER':
                    console.log(`[${task.type}] Browsing discover feed...`);
                    break;
                case 'CHANGE_PROFILE':
                    console.log(`[${task.type}] Changing profile info...`);
                    break;
                case 'REPLY_COMMENT':
                    console.log(`[${task.type}] Replying to comments...`);
                    break;

                default:
                    console.log(`[${task.type}] Unknown task type. Executing default logic.`);
                    // Default logic (e.g. LIKE_POST)
                    break;
            }

            // Simulate work delay
            await new Promise((resolve) => setTimeout(resolve, 2000));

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
