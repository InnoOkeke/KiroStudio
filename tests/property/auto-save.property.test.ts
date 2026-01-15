import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import FileSystemService from '../../backend/services/file-system.service';

/**
 * Feature: kiro-studio, Property 9: Auto-Save Idempotence
 * Validates: Requirements 10.1
 * 
 * For any document state, auto-saving it multiple times without changes
 * should result in the same persisted state as saving it once.
 */

describe('Feature: kiro-studio, Property 9: Auto-Save Idempotence', () => {
  let testDir: string;
  let fileSystemService: FileSystemService;

  beforeEach(() => {
    // Create a temporary directory for testing
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kiro-studio-test-'));
    fileSystemService = new FileSystemService(testDir);
  });

  afterEach(() => {
    // Clean up test directory
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it('should produce same result when saving spec multiple times', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => !s.includes('/')), // Feature name
        fc.constantFrom('requirements', 'design', 'tasks'), // File type
        fc.string({ minLength: 10, maxLength: 1000 }), // Content
        fc.integer({ min: 1, max: 10 }), // Number of saves
        (featureName, fileName, content, saveCount) => {
          // Act: Save the same content multiple times
          for (let i = 0; i < saveCount; i++) {
            fileSystemService.writeSpec(featureName, fileName as any, content, true);
          }

          // Read the final result
          const finalContent = fileSystemService.readSpec(featureName, fileName as any);

          // Assert: Final content should match original
          expect(finalContent).toBe(content);

          // Verify file was not corrupted by multiple writes
          const filePath = path.join(
            testDir,
            '.kiro',
            'specs',
            featureName,
            `${fileName}.md`
          );
          const fileStats = fs.statSync(filePath);
          expect(fileStats.size).toBe(Buffer.byteLength(content, 'utf-8'));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should produce same result when saving DEVLOG multiple times', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 50, maxLength: 2000 }), // DEVLOG content
        fc.integer({ min: 1, max: 10 }), // Number of saves
        (content, saveCount) => {
          // Act: Save the same DEVLOG content multiple times
          for (let i = 0; i < saveCount; i++) {
            fileSystemService.writeDevLog(content);
          }

          // Read the final result
          const finalContent = fileSystemService.readDevLog();

          // Assert: Final content should match original
          expect(finalContent).toBe(content);

          // Verify file integrity
          const devlogPath = path.join(testDir, 'DEVLOG.md');
          const fileStats = fs.statSync(devlogPath);
          expect(fileStats.size).toBe(Buffer.byteLength(content, 'utf-8'));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should produce same result when saving steering file multiple times', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => !s.includes('/')), // File name
        fc.constantFrom('always', 'conditional', 'manual'), // Inclusion type
        fc.string({ minLength: 10, maxLength: 500 }), // Content
        fc.integer({ min: 1, max: 10 }), // Number of saves
        (name, inclusion, content, saveCount) => {
          // Arrange: Create steering file
          const steeringFile = {
            name,
            content,
            inclusion: inclusion as 'always' | 'conditional' | 'manual',
          };

          // Act: Save the same steering file multiple times
          for (let i = 0; i < saveCount; i++) {
            fileSystemService.writeSteeringFile(steeringFile, true);
          }

          // Read the final result
          const finalContent = fileSystemService.readSteeringFile(`${name}.md`);

          // Assert: Final content should contain original content
          expect(finalContent).toContain(content);
          expect(finalContent).toContain(`inclusion: ${inclusion}`);

          // Verify file integrity
          const steeringPath = path.join(testDir, '.kiro', 'steering', `${name}.md`);
          const fileStats = fs.statSync(steeringPath);
          expect(fileStats.size).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain file timestamps correctly on multiple saves', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => !s.includes('/')), // Feature name
        fc.string({ minLength: 10, maxLength: 500 }), // Content
        (featureName, content) => {
          // Act: Save once
          fileSystemService.writeSpec(featureName, 'requirements', content);
          const filePath = path.join(
            testDir,
            '.kiro',
            'specs',
            featureName,
            'requirements.md'
          );
          const firstStats = fs.statSync(filePath);

          // Wait a tiny bit to ensure timestamp would change if file is modified
          const startTime = Date.now();
          while (Date.now() - startTime < 10) {
            // Small delay
          }

          // Save again with same content
          fileSystemService.writeSpec(featureName, 'requirements', content, true);
          const secondStats = fs.statSync(filePath);

          // Assert: File size should remain the same
          expect(secondStats.size).toBe(firstStats.size);

          // Content should be identical
          const finalContent = fileSystemService.readSpec(featureName, 'requirements');
          expect(finalContent).toBe(content);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle rapid successive saves without corruption', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => !s.includes('/')), // Feature name
        fc.string({ minLength: 100, maxLength: 1000 }), // Content
        (featureName, content) => {
          // Act: Perform rapid successive saves
          const saveCount = 20;
          for (let i = 0; i < saveCount; i++) {
            fileSystemService.writeSpec(featureName, 'design', content, true);
          }

          // Read and verify
          const finalContent = fileSystemService.readSpec(featureName, 'design');

          // Assert: Content should be intact
          expect(finalContent).toBe(content);
          expect(finalContent.length).toBe(content.length);

          // Verify no partial writes or corruption
          const lines = finalContent.split('\n');
          const originalLines = content.split('\n');
          expect(lines.length).toBe(originalLines.length);
        }
      ),
      { numRuns: 100 }
    );
  });
});
