import * as github from '@actions/github';

type OctokitClient = ReturnType<typeof github.getOctokit>;

export class GitHubService {
  private octokit: OctokitClient;

  constructor(token: string) {
    this.octokit = github.getOctokit(token);
  }

  async reviewCode(
    owner: string, 
    repo: string, 
    pullNumber: number, 
    event: 'COMMENT' | 'APPROVE' | 'REQUEST_CHANGES', 
    body: string
  ): Promise<void> {
    try {
      // Buscar informações da PR para obter o SHA mais recente
      const pullRequest = await this.octokit.rest.pulls.get({
        owner,
        repo,
        pull_number: pullNumber,
      });

      const commitSha = pullRequest.data.head.sha;

      // Criar o review
      await this.octokit.rest.pulls.createReview({
        owner,
        repo,
        pull_number: pullNumber,
        commit_id: commitSha,
        body,
        event,
      });

    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to create code review: ${error.message}`);
      }
      throw new Error('Failed to create code review: Unknown error');
    }
  }
}
