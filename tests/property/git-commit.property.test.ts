import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { execSync } from 'child_process';
import GitService from '../../backend/services/git.service';

/**
 * Feature: kiro-studio, Property 7: Git Commit Extraction Completeness
 * Validates: Requirements 3.1, 11.1, 11.2
 * 
 * For any git repository with N commits in a time range, the Dev Journal
 * should extract exactly N journal entries for that time range.
 */

describe('Feature: kiro-studio, Property 7: Git Commit Extraction Completeness', () => {
  let testDir: string;
  let gitService: GitService;

  beforeEach(() => {
    // Create a temporary directory for testing
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kiro-studio-git-test-'));
    
    // Initialize git repository
    execSync('git init', { cwd: testDir, stdio: 'pipe' });
    execSync('git config user.name "Test User"', { cwd: testDir, stdio: 'pipe' });
    execSync('git config user.email "test@example.com"', { cwd: testDir, stdio: 'pipe' });
    
    gitService = new GitService(testDir);
  });

  afterEach(() => {
    // Clean up test directory
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it('should extract all commits from repository', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }), // Number of commits to create
        async (commitCount) => {
          // Arrange: Create commits
          for (let i = 0; i < commitCount; i++) {
            const fileName = `file${i}.txt`;
            const filePath = path.join(testDir, fileName);
            fs.writeFileSync(filePath, `Content ${i}`, 'utf-8');
            execSync(`git add ${fileName}`, { cwd: testDir, stdio: 'pipe' });
            execSync(`git commit -m "Commit ${i}"`, { cwd: testDir, stdio: 'pipe' });
          }

          // Act: Extract commits
          const commits = await gitService.getCommitHistory(commitCount);

          // Assert: Should extract exactly N commits
          expect(commits.length).toBe(commitCount);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should extract complete metadata for each commit', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 5, maxLength: 50 }), // Commit message
        fc.string({ minLength: 3, maxLength: 20 }), // File name
        fc.string({ minLength: 1, maxLength: 100 }), // File content
        async (message, fileName, content) => {
          // Arrange: Create a commit
          const safeFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_') + '.txt';
          const filePath = path.join(testDir, safeFileName);
          fs.writeFileSync(filePath, content, 'utf-8');
          execSync(`git add ${safeFileName}`, { cwd: testDir, stdio: 'pipe' });
          execSync(`git commit -m "${message.replace(/"/g, '\\"')}"`, {
            cwd: testDir,
            stdio: 'pipe',
          });

          // Act: Extract commit metadata
          const commits = await gitService.getCommitHistory(1);
          const commit = commits[0];

          // Assert: All metadata fields should be present
          expect(commit).toBeDefined();
          expect(commit.hash).toBeDefined();
          expect(commit.hash.length).toBeGreaterThan(0);
          expect(commit.author).toBe('Test User');
          expect(commit.email).toBe('test@example.com');
          expect(commit.message).toContain(message);
          expect(commit.timestamp).toBeInstanceOf(Date);
          expect(commit.changedFiles).toContain(safeFileName);
          expect(commit.additions).toBeGreaterThanOrEqual(0);
          expect(commit.deletions).toBeGreaterThanOrEqual(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should track all changed files in a commit', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 3, maxLength: 15 }), { minLength: 1, maxLength: 5 }), // File names
        async (fileNames) => {
          // Arrange: Create multiple files and commit them
          const safeFileNames = fileNames.map((name) => name.replace(/[^a-zA-Z0-9.-]/g, '_') + '.txt');
          const uniqueFileNames = [...new Set(safeFileNames)];

          uniqueFileNames.forEach((fileName) => {
            const filePath = path.join(testDir, fileName);
            fs.writeFileSync(filePath, `Content for ${fileName}`, 'utf-8');
          });

          execSync('git add .', { cwd: testDir, stdio: 'pipe' });
          execSync('git commit -m "Add multiple files"', { cwd: testDir, stdio: 'pipe' });

          // Act: Extract commit
          const commits = await gitService.getCommitHistory(1);
          const commit = commits[0];

          // Assert: Should track all changed files
          expect(commit.changedFiles.length).toBe(uniqueFileNames.length);
          uniqueFileNames.forEach((fileName) => {
            expect(commit.changedFiles).toContain(fileName);
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should correctly count additions and deletions', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 20 }), // Number of lines to add
        async (lineCount) => {
          // Arrange: Create a file with specific number of lines
          const fileName = 'test.txt';
          const filePath = path.join(testDir, fileName);
          const content = Array(lineCount).fill('line').join('\n');
          fs.writeFileSync(filePath, content, 'utf-8');
          execSync(`git add ${fileName}`, { cwd: testDir, stdio: 'pipe' });
          execSync('git commit -m "Add lines"', { cwd: testDir, stdio: 'pipe' });

          // Act: Extract commit
          const commits = await gitService.getCommitHistory(1);
          const commit = commits[0];

          // Assert: Additions should match line count
          expect(commit.additions).toBeGreaterThanOrEqual(lineCount);
          expect(commit.deletions).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain commit order (newest first)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 2, max: 10 }), // Number of commits
        async (commitCount) => {
          // Arrange: Create commits with delays
          const commitHashes: string[] = [];
          for (let i = 0; i < commitCount; i++) {
            const fileName = `file${i}.txt`;
            const filePath = path.join(testDir, fileName);
            fs.writeFileSync(filePath, `Content ${i}`, 'utf-8');
            execSync(`git add ${fileName}`, { cwd: testDir, stdio: 'pipe' });
            execSync(`git commit -m "Commit ${i}"`, { cwd: testDir, stdio: 'pipe' });
            
            // Get commit hash
            const hash = execSync('git rev-parse HEAD', { cwd: testDir, encoding: 'utf-8' }).trim();
            commitHashes.push(hash);
          }

          // Act: Extract commits
          const commits = await gitService.getCommitHistory(commitCount);

          // Assert: Commits should be in reverse chronological order (newest first)
          for (let i = 0; i < commits.length - 1; i++) {
            expect(commits[i].timestamp.getTime()).toBeGreaterThanOrEqual(
              commits[i + 1].timestamp.getTime()
            );
          }

          // First commit should be the most recent
          expect(commits[0].hash).toBe(commitHashes[commitHashes.length - 1]);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle commits with no file changes', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 5, maxLength: 50 }), // Commit message
        async (message) => {
          // Arrange: Create an empty commit
          execSync(`git commit --allow-empty -m "${message.replace(/"/g, '\\"')}"`, {
            cwd: testDir,
            stdio: 'pipe',
          });

          // Act: Extract commit
          const commits = await gitService.getCommitHistory(1);
          const commit = commits[0];

          // Assert: Should handle empty commit
          expect(commit).toBeDefined();
          expect(commit.message).toContain(message);
          expect(commit.changedFiles.length).toBe(0);
          expect(commit.additions).toBe(0);
          expect(commit.deletions).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should extract commits within date range', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5 }), // Commits before cutoff
        fc.integer({ min: 1, max: 5 }), // Commits after cutoff
        async (beforeCount, afterCount) => {
          // Arrange: Create commits before cutoff
          for (let i = 0; i < beforeCount; i++) {
            const fileName = `before${i}.txt`;
            const filePath = path.join(testDir, fileName);
            fs.writeFileSync(filePath, `Before ${i}`, 'utf-8');
            execSync(`git add ${fileName}`, { cwd: testDir, stdio: 'pipe' });
            execSync(`git commit -m "Before ${i}"`, { cwd: testDir, stdio: 'pipe' });
          }

          // Mark cutoff time
          const cutoffDate = new Date();

          // Small delay to ensure timestamp difference
          await new Promise((resolve) => setTimeout(resolve, 100));

          // Create commits after cutoff
          for (let i = 0; i < afterCount; i++) {
            const fileName = `after${i}.txt`;
            const filePath = path.join(testDir, fileName);
            fs.writeFileSync(filePath, `After ${i}`, 'utf-8');
            execSync(`git add ${fileName}`, { cwd: testDir, stdio: 'pipe' });
            execSync(`git commit -m "After ${i}"`, { cwd: testDir, stdio: 'pipe' });
          }

          // Act: Extract commits since cutoff
          const recentCommits = await gitService.getCommitsSince(cutoffDate);

          // Assert: Should only get commits after cutoff
          expect(recentCommits.length).toBeGreaterThanOrEqual(afterCount);
          recentCommits.forEach((commit) => {
            expect(commit.timestamp.getTime()).toBeGreaterThanOrEqual(cutoffDate.getTime());
          });
        }
      ),
      { numRuns: 50 } // Reduced runs due to async delays
    );
  });
});
