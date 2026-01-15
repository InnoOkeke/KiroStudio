import { CommitMetadata, CommitPattern } from './git.service';

/**
 * Commit analysis service for pattern detection and suggestions
 * Analyzes commit history to identify patterns and provide recommendations
 */

export interface CommitAnalysis {
  totalCommits: number;
  commitsByType: Map<string, number>;
  averageCommitSize: number;
  mostActiveFiles: string[];
  commitFrequency: {
    daily: number;
    weekly: number;
    monthly: number;
  };
  patterns: CommitPattern[];
  suggestions: string[];
}

export interface FileActivity {
  path: string;
  commitCount: number;
  totalChanges: number;
  lastModified: Date;
}

class CommitAnalysisService {
  /**
   * Analyze commit history comprehensively
   */
  public analyzeCommits(commits: CommitMetadata[]): CommitAnalysis {
    if (commits.length === 0) {
      return this.getEmptyAnalysis();
    }

    const commitsByType = this.categorizeCommits(commits);
    const averageCommitSize = this.calculateAverageCommitSize(commits);
    const mostActiveFiles = this.getMostActiveFiles(commits, 10);
    const commitFrequency = this.calculateCommitFrequency(commits);
    const patterns = this.detectPatterns(commits);
    const suggestions = this.generateSuggestions(commits, patterns);

    return {
      totalCommits: commits.length,
      commitsByType,
      averageCommitSize,
      mostActiveFiles,
      commitFrequency,
      patterns,
      suggestions,
    };
  }

  /**
   * Categorize commits by type
   */
  private categorizeCommits(commits: CommitMetadata[]): Map<string, number> {
    const categories = new Map<string, number>();

    commits.forEach((commit) => {
      const type = this.categorizeCommitMessage(commit.message);
      categories.set(type, (categories.get(type) || 0) + 1);
    });

    return categories;
  }

  /**
   * Categorize a single commit message
   */
  private categorizeCommitMessage(message: string): string {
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
    } else if (lowerMessage.startsWith('style')) {
      return 'style';
    } else if (lowerMessage.startsWith('perf')) {
      return 'performance';
    }

    return 'other';
  }

  /**
   * Calculate average commit size (additions + deletions)
   */
  private calculateAverageCommitSize(commits: CommitMetadata[]): number {
    if (commits.length === 0) return 0;

    const totalSize = commits.reduce(
      (sum, commit) => sum + commit.additions + commit.deletions,
      0
    );

    return Math.round(totalSize / commits.length);
  }

  /**
   * Get most frequently modified files
   */
  private getMostActiveFiles(commits: CommitMetadata[], limit: number = 10): string[] {
    const fileActivity = new Map<string, number>();

    commits.forEach((commit) => {
      commit.changedFiles.forEach((file) => {
        fileActivity.set(file, (fileActivity.get(file) || 0) + 1);
      });
    });

    return Array.from(fileActivity.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([file]) => file);
  }

  /**
   * Calculate commit frequency
   */
  private calculateCommitFrequency(commits: CommitMetadata[]): {
    daily: number;
    weekly: number;
    monthly: number;
  } {
    if (commits.length === 0) {
      return { daily: 0, weekly: 0, monthly: 0 };
    }

    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const daily = commits.filter((c) => c.timestamp >= oneDayAgo).length;
    const weekly = commits.filter((c) => c.timestamp >= oneWeekAgo).length;
    const monthly = commits.filter((c) => c.timestamp >= oneMonthAgo).length;

    return { daily, weekly, monthly };
  }

  /**
   * Detect patterns in commit history
   */
  private detectPatterns(commits: CommitMetadata[]): CommitPattern[] {
    const patternMap = new Map<string, CommitPattern>();

    commits.forEach((commit) => {
      const type = this.categorizeCommitMessage(commit.message) as CommitPattern['type'];
      const existing = patternMap.get(type);
      const commitSize = commit.additions + commit.deletions;

      if (existing) {
        existing.frequency++;
        existing.averageSize =
          (existing.averageSize * (existing.frequency - 1) + commitSize) / existing.frequency;
        
        // Add unique files to commonFiles
        commit.changedFiles.forEach((file) => {
          if (!existing.commonFiles.includes(file)) {
            existing.commonFiles.push(file);
          }
        });
      } else {
        patternMap.set(type, {
          type,
          frequency: 1,
          averageSize: commitSize,
          commonFiles: [...commit.changedFiles],
        });
      }
    });

    return Array.from(patternMap.values());
  }

  /**
   * Generate suggestions based on commit analysis
   */
  private generateSuggestions(
    commits: CommitMetadata[],
    patterns: CommitPattern[]
  ): string[] {
    const suggestions: string[] = [];

    // Check commit size
    const avgSize = this.calculateAverageCommitSize(commits);
    if (avgSize > 500) {
      suggestions.push(
        `Average commit size is ${avgSize} lines. Consider making smaller, more focused commits.`
      );
    }

    // Check test coverage
    const testPattern = patterns.find((p) => p.type === 'test');
    const fixPattern = patterns.find((p) => p.type === 'fix');
    if (fixPattern && (!testPattern || fixPattern.frequency > testPattern.frequency * 2)) {
      suggestions.push(
        'Fix commits outnumber test commits. Consider writing more tests to catch bugs early.'
      );
    }

    // Check documentation
    const docsPattern = patterns.find((p) => p.type === 'docs');
    if (!docsPattern || docsPattern.frequency < commits.length * 0.1) {
      suggestions.push(
        'Low documentation commit frequency. Consider documenting changes more regularly.'
      );
    }

    // Check commit frequency
    const frequency = this.calculateCommitFrequency(commits);
    if (frequency.daily === 0 && frequency.weekly < 5) {
      suggestions.push('Low commit frequency. Consider committing more frequently with smaller changes.');
    }

    // Check for large refactors
    const refactorPattern = patterns.find((p) => p.type === 'refactor');
    if (refactorPattern && refactorPattern.averageSize > 1000) {
      suggestions.push(
        'Large refactoring commits detected. Consider breaking refactors into smaller steps.'
      );
    }

    // Check commit message quality
    const poorMessages = commits.filter(
      (c) => c.message.length < 10 || c.message.toLowerCase() === 'update'
    );
    if (poorMessages.length > commits.length * 0.2) {
      suggestions.push(
        'Many commits have vague messages. Use descriptive commit messages following conventional commits format.'
      );
    }

    return suggestions;
  }

  /**
   * Get file activity analysis
   */
  public getFileActivity(commits: CommitMetadata[]): FileActivity[] {
    const fileMap = new Map<string, FileActivity>();

    commits.forEach((commit) => {
      commit.changedFiles.forEach((file) => {
        const existing = fileMap.get(file);
        const changes = commit.additions + commit.deletions;

        if (existing) {
          existing.commitCount++;
          existing.totalChanges += changes;
          if (commit.timestamp > existing.lastModified) {
            existing.lastModified = commit.timestamp;
          }
        } else {
          fileMap.set(file, {
            path: file,
            commitCount: 1,
            totalChanges: changes,
            lastModified: commit.timestamp,
          });
        }
      });
    });

    return Array.from(fileMap.values()).sort((a, b) => b.commitCount - a.commitCount);
  }

  /**
   * Identify hotspots (frequently changed files)
   */
  public identifyHotspots(commits: CommitMetadata[], threshold: number = 5): FileActivity[] {
    const fileActivity = this.getFileActivity(commits);
    return fileActivity.filter((file) => file.commitCount >= threshold);
  }

  /**
   * Get empty analysis for no commits
   */
  private getEmptyAnalysis(): CommitAnalysis {
    return {
      totalCommits: 0,
      commitsByType: new Map(),
      averageCommitSize: 0,
      mostActiveFiles: [],
      commitFrequency: { daily: 0, weekly: 0, monthly: 0 },
      patterns: [],
      suggestions: ['No commits found. Start committing your changes!'],
    };
  }

  /**
   * Compare two time periods
   */
  public compareTimePeriods(
    recentCommits: CommitMetadata[],
    olderCommits: CommitMetadata[]
  ): {
    commitCountChange: number;
    avgSizeChange: number;
    typeDistributionChange: Map<string, number>;
  } {
    const recentAnalysis = this.analyzeCommits(recentCommits);
    const olderAnalysis = this.analyzeCommits(olderCommits);

    const commitCountChange =
      recentCommits.length - olderCommits.length;

    const avgSizeChange =
      recentAnalysis.averageCommitSize - olderAnalysis.averageCommitSize;

    const typeDistributionChange = new Map<string, number>();
    recentAnalysis.commitsByType.forEach((count, type) => {
      const oldCount = olderAnalysis.commitsByType.get(type) || 0;
      typeDistributionChange.set(type, count - oldCount);
    });

    return {
      commitCountChange,
      avgSizeChange,
      typeDistributionChange,
    };
  }
}

// Singleton instance
let commitAnalysisService: CommitAnalysisService | null = null;

/**
 * Get commit analysis service instance
 */
export function getCommitAnalysisService(): CommitAnalysisService {
  if (!commitAnalysisService) {
    commitAnalysisService = new CommitAnalysisService();
  }
  return commitAnalysisService;
}

export default CommitAnalysisService;
