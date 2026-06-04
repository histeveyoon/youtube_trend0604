import { Command } from 'commander';
import { Orchestrator } from './agents/orchestrator';
import * as dotenv from 'dotenv';

dotenv.config();

const program = new Command();

program
    .name('yt-trend-agent')
    .description('YouTube Trend Research Agent CLI')
    .version('0.1.0');

program
    .command('analyze')
    .description('Analyze YouTube trends for a specific keyword')
    .requiredOption('-k, --keyword <string>', 'Keyword to search on YouTube')
    .action(async (options) => {
        try {
            if (!process.env.YOUTUBE_API_KEY || !process.env.GEMINI_API_KEY) {
                console.error('Error: YOUTUBE_API_KEY and GEMINI_API_KEY must be set in .env file.');
                process.exit(1);
            }

            const orchestrator = new Orchestrator();
            const result = await orchestrator.run(options.keyword);
            console.log(`\n✅ Analysis complete. Report generated at: ${result.filepath}`);
        } catch (error) {
            console.error('\n❌ An error occurred during analysis:');
            console.error(error);
            process.exit(1);
        }
    });

program.parse(process.argv);
