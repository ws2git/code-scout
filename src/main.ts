import * as core from '@actions/core';
import { ConfigManager } from './config';
import { GitHubService } from './services/github.service';

/**
 * Main asynchronous function.
 * @returns {Promise<void>}
 */
async function run(): Promise<void> {
  try {
    core.info('-> Initializing action...');
    
    const inputs = ConfigManager.getInputs();
    core.info('✅ Inputs validated.');

    const gitService = new GitHubService(inputs.githubToken);

    core.info(`-> Review code: PR #${inputs.pullNumber}`);
    await gitService.reviewCode(inputs.owner, inputs.repo, inputs.pullNumber, inputs.event, inputs.body);

    core.setOutput('success-message', `Code review of PR #${inputs.pullNumber} made successfully.`);
    core.info('✅ Operation completed successfully!');

  } catch (error: unknown) {
    if (error instanceof Error) {
      core.setFailed(`Action failed with error: ${error.message}`);
    } else {
      core.setFailed('Action failed with unknown error.');
    }
  }
}

void run();
