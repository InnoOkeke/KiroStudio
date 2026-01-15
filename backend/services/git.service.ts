import simpleGit, { SimpleGit, LogResult, DefaultLogFields, DiffResult } from 'simple-git';
import * as path from 'path';

/**
 * Git integration service for Kiro Studio
 * Monitors repository, extracts commit metadata, and tracks branches
 */

export interface CommitMetadata {
  hash: string;
  author: string;
  email: string;
  timestamp: Date;
  message: string;
  changedFiles: string[];
  additions: number;
  deletions: number;
  branch: string;
}

export interface BranchInfo {
  name: string;
  current: boolean;
  commit: string;
}

export interface CommitPattern {
  type: 'feature' | 'fix' | 'refactor' | 'docs' | 'test' | 'chore' | 'other';
  frequency: number;
  averageSize: number;
  commonFiles: string[];
}

class GitService {
  private git: SimpleGit;
  private repoPath: string;

  constructor(repoPath: string = process.cwd()) {
    this.repoPath = repoPath;
    this.git = simpleGit(repoPath);
  }

  /**
   * Check if directory is a git repository
   */
  public async isRepository(): Promise<boolean> {
    try {
      await this.git.status();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get current branch name
   */
  public async getCurrentBranch(): Promise<string> {
    try {
      const status = await this.git.status();
      return status.current || 'unknown';
    } catch (error) {
      console.error('❌ Failed to get current branch:', error);
      throw error;
    }
  }

  /**
   * Get all branches
   */
  public async getBranches(): Promise<BranchInfo[]> {
    try {
      const branchSummary = await this.git.branch();
      const branches: BranchInfo[] = [];

      for (const [name, branch] of Object.entries(branchSummary.branches)) {
        branches.push({
          name,
          current: name === branchSummary.current,
          commit: branch.commit,
        });
      }

      return branches;
    } catch (error) {
      console.error('❌ Failed to get branches:', error);
      throw error;
    }
  }

  /**
   * Get commit history with metadata
   */
  public async getCommitHistory(limit: number = 50): Promise<CommitMetadata[]> {
    try {
      const log: LogResult<DefaultLogFields> = await this.git.log({ maxCount: limit });
      const commits: CommitMetadata[] = [];

      for (const commit of log.all) {
        const metadata = await this.extractCommitMetadata(commit.hash);
        commits.push(metadata);
      }

      return commits;
    } catch (error) {
      console.error('❌ Failed to get commit history:', error);
      throw error;
    }
  }

  /**
   * Extract detailed metadata from a commit
   */
  public async extractCommitMetadata(commitHash: string): Promise<CommitMetadata> {
    try {
      const log = await this.git.log({ maxCount: 1, from: commitHash, to: commitHash });
      const commit = log.latest;

      if (!commit) {
        throw new Error(`Commit not found: ${commitHash}`);
      }

      // Get changed files and stats
      const diff: DiffResult = await this.git.diffSummary([`${commitHash}^`, commitHash]);
      const changedFiles = diff.files.map((file) => file.file);

      // Get current branch
      const branch = await this.getCurrentBranch();

      return {
        hash: commit.hash,
        author: commit.author_name,
        email: commit.author_email,
        timestamp: new Date(commit.date),
        message: commit.message,
        changedFiles,
        additions: diff.insertions,
        deletions: diff.deletions,
        branch,
      };
    } catch (error) {
      console.error(`❌ Failed to extract metadata for commit ${commitHash}:`, error);
      throw error;
    }
  }

  /**
   * Get commits since a specific date
   */
  public async getCommitsSince(since: Date): Promise<CommitMetadata[]> {
    try {
      const sinceStr = since.toISOString().split('T')[0];
      const log = await this.git.log({ '--since': sinceStr });
      const commits: CommitMetadata[] = [];

      for (const commit of log.all) {
        const metadata = await this.extractCommitMetadata(commit.hash);
        commits.push(metadata);
      }

      return commits;
    } catch (error) {
      console.error('❌ Failed to get commits since date:', error);
      throw error;
    }
  }

  /**
   * Get commits for a specific file
   */
  public async getFileHistory(filePath: string, limit: number = 20): Promise<CommitMetadata[]> {
    try {
      const log = await this.git.log({ maxCount: limit, file: filePath });
      const commits: CommitMetadata[] = [];

      for (const commit of log.all) {
        const metadata = await this.extractCommitMetadata(commit.hash);
        commits.push(metadata);
      }

      return commits;
    } catch (error) {
      console.error(`❌ Failed to get file history for ${filePath}:`, error);
      throw error;
    }
  }

  /**
   * Categorize commit by type based on message
   */
  public categorizeCommit(message: string): CommitPattern['type'] {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.startsWith('feat') || lowerMessage.includes('feature')) {
      return 'feature';
    } else if (lowerMessage.startsWith('fix') || lowerMessage.includes('bug')) {
      return 'fix';
    } else if (lowerMessage.startsWith('refactor')) {
      return 'refactor';
    } else if (lowerMessage.startsWith('docs') || lowerMessage.includes('documentation')) {
      return 'docs';
    } else if (lowerMessage.startsWith('test')) {
      return 'test';
    } else if (lowerMessage.startsWith('chore')) {
      return 'chore';
    }

    return 'other';
  }

  /**
   * Analyze commit patterns
   */
  public analyzeCommitPatterns(commits: CommitMetadata[]): Map<string, CommitPattern> {
    const patterns = new Map<string, CommitPattern>();

    commits.forEach((commit) => {
      const type = this.categorizeCommit(commit.message);
      const existing = patterns.get(type);

      if (existing) {
        existing.frequency++;
        existing.averageSize =
          (existing.averageSize * (existing.frequency - 1) +
            commit.additions +
            commit.deletions) /
          existing.frequency;
        commit.changedFiles.forEach((file) => {
          if (!existing.commonFiles.includes(file)) {
            existing.commonFiles.push(file);
          }
        });
      } else {
        patterns.set(type, {
          type,
          frequency: 1,
          averageSize: commit.additions + commit.deletions,
          commonFiles: [...commit.changedFiles],
        });
      }
    });

    return patterns;
  }

  /**
   * Get suggestions based on commit patterns
   */
  public getSuggestions(patterns: Map<string, CommitPattern>): string[] {
    const suggestions: string[] = [];

    patterns.forEach((pattern, type) => {
      if (pattern.frequency > 10 && pattern.averageSize > 500) {
        suggestions.push(
          `Consider breaking down ${type} commits - average size is ${Math.round(pattern.averageSize)} lines`
        );
      }

      if (type === 'fix' && pattern.frequency > patterns.get('test')?.frequency! * 2) {
        suggestions.push('Consider writing more tests - fix commits outnumber test commits 2:1');
      }

      if (type === 'docs' && pattern.frequency < 5) {
        suggestions.push('Consider documenting your changes more frequently');
      }
    });

    return suggestions;
  }

  /**
   * Watch for new commits (polling-based)
   */
  public async watchForNewCommits(
    callback: (commit: CommitMetadata) => void,
    intervalMs: number = 5000
  ): Promise<NodeJS.Timeout> {
    let lastCommitHash: string | null = null;

    const checkForNewCommits = async () => {
      try {
        const log = await this.git.log({ maxCount: 1 });
        const latestCommit = log.latest;

        if (latestCommit && latestCommit.hash !== lastCommitHash) {
          lastCommitHash = latestCommit.hash;
          const metadata = await this.extractCommitMetadata(latestCommit.hash);
          callback(metadata);
        }
      } catch (error) {
        console.error('❌ Error checking for new commits:', error);
      }
    };

    // Initial check
    await checkForNewCommits();

    // Set up polling
    return setInterval(checkForNewCommits, intervalMs);
  }

  /**
   * Stop watching for commits
   */
  public stopWatching(intervalId: NodeJS.Timeout): void {
    clearInterval(intervalId);
  }

  /**
   * Get repository remote URL
   */
  public async getRemoteUrl(): Promise<string | null> {
    try {
      const remotes = await this.git.getRemotes(true);
      const origin = remotes.find((remote) => remote.name === 'origin');
      return origin?.refs.fetch || null;
    } catch (error) {
      console.error('❌ Failed to get remote URL:', error);
      return null;
    }
  }

  /**
   * Get repository status
   */
  public async getStatus() {
    try {
      return await this.git.status();
    } catch (error) {
      console.error('❌ Failed to get repository status:', error);
      throw error;
    }
  }
}

// Singleton instance
let gitService: GitService | null = null;

/**
 * Get git service instance
 */
export function getGitService(repoPath?: string): GitService {
  if (!gitService || repoPath) {
    gitService = new GitService(repoPath);
  }
  return gitService;
}

export default GitService;
