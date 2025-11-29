import * as core from '@actions/core';

export interface ActionInputs {
  readonly owner: string;
  readonly repo: string;
  readonly pullNumber: number;
  readonly event: 'COMMENT' | 'APPROVE' | 'REQUEST_CHANGES';
  readonly body: string;
  readonly githubToken: string;
}

export class ConfigManager {
  static getInputs(): ActionInputs {
    const pullRequestUrl = core.getInput('pull_request_url', { required: true }).trim();
    const event = core.getInput('event', { required: true }).trim().toUpperCase();
    const body = core.getInput('body', { required: true }).trim();
    const githubToken = core.getInput('github-token', { required: true }).trim();

    // Extrair owner, repo e pull number da URL
    const { owner, repo, pullNumber } = this.parsePullRequestUrl(pullRequestUrl);
    
    // Validar e tipar o evento
    const validEvent = this.validateEvent(event);

    const inputs: ActionInputs = {
      owner,
      repo,
      pullNumber,
      event: validEvent,
      body,
      githubToken,
    };

    this.validate(inputs);
    return inputs;
  }

  private static parsePullRequestUrl(url: string): { owner: string; repo: string; pullNumber: number } {
    const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)\/pull\/(\d+)/i);
    
    if (!match) {
      throw new Error('Invalid pull request URL format. Expected: https://github.com/owner/repo/pull/123');
    }

    return {
      owner: match[1],
      repo: match[2],
      pullNumber: parseInt(match[3], 10)
    };
  }

  private static validateEvent(event: string): ActionInputs['event'] {
    if (!['COMMENT', 'APPROVE', 'REQUEST_CHANGES'].includes(event)) {
      throw new Error('Event must be: comment, approve or request_changes');
    }
    return event as ActionInputs['event'];
  }

  private static validate(inputs: ActionInputs): void {
    const { owner, repo, pullNumber, body, githubToken } = inputs;

    if (!owner || !repo || !body || !githubToken) {
      throw new Error('All inputs are required and cannot be empty.');
    }

    if (pullNumber <= 0) {
      throw new Error('Pull request number must be positive.');
    }

    if (body.length > 65536) {
      throw new Error('Review body is too long (max 65536 characters).');
    }
  }
}
