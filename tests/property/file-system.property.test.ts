import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

/**
 * Feature: kiro-studio, Property 8: File System Sync Consistency
 * Validates: Requirements 7.1, 7.2, 7.3
 * 
 * For any specification saved to the file system, reading it back immediately
 * should yield the same content that was written.
 */

describe('Feature: kiro-studio, Property 8: File System Sync Consistency', () => {
  let testDir: string;

  beforeEach(() => {
    // Create a temporary directory for testing
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kiro-studio-test-'));
  });

  afterEach(() => {
    // Clean up test directory
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it('should maintain content consistency through write-read cycle', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 1000 }), // Generate random content
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => !s.includes('/')), // Generate valid filename
        (content, filename) => {
          // Arrange: Create file path
          const filePath = path.join(testDir, `${filename}.md`);

          // Act: Write content to file
          fs.writeFileSync(filePath, content, 'utf-8');

          // Read content back
          const readContent = fs.readFileSync(filePath, 'utf-8');

          // Assert: Content should be identical
          expect(readContent).toBe(content);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain directory structure through create-verify cycle', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 20 }).filter((s) => !s.includes('/')), {
          minLength: 1,
          maxLength: 5,
        }), // Generate directory path segments
        (segments) => {
          // Arrange: Create nested directory path
          const dirPath = path.join(testDir, ...segments);

          // Act: Create directory structure
          fs.mkdirSync(dirPath, { recursive: true });

          // Assert: Directory should exist
          expect(fs.existsSync(dirPath)).toBe(true);
          expect(fs.statSync(dirPath).isDirectory()).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain Kiro spec directory structure', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => !s.includes('/')), // Feature name
        fc.string({ minLength: 10, maxLength: 500 }), // Requirements content
        (featureName, content) => {
          // Arrange: Create Kiro spec directory structure
          const specDir = path.join(testDir, '.kiro', 'specs', featureName);
          const requirementsPath = path.join(specDir, 'requirements.md');

          // Act: Create directory and write file
          fs.mkdirSync(specDir, { recursive: true });
          fs.writeFileSync(requirementsPath, content, 'utf-8');

          // Assert: Structure and content should be correct
          expect(fs.existsSync(specDir)).toBe(true);
          expect(fs.existsSync(requirementsPath)).toBe(true);
          expect(fs.readFileSync(requirementsPath, 'utf-8')).toBe(content);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle special characters in content', () => {
    fc.assert(
      fc.property(
        fc.unicodeString({ minLength: 1, maxLength: 500 }), // Generate content with special chars
        (content) => {
          // Arrange: Create file path
          const filePath = path.join(testDir, 'test-special-chars.md');

          // Act: Write and read content
          fs.writeFileSync(filePath, content, 'utf-8');
          const readContent = fs.readFileSync(filePath, 'utf-8');

          // Assert: Content should be preserved exactly
          expect(readContent).toBe(content);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain multiple files independently', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            name: fc
              .string({ minLength: 1, maxLength: 20 })
              .filter((s) => !s.includes('/') && !s.includes('\\')),
            content: fc.string({ minLength: 0, maxLength: 200 }),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (files) => {
          // Arrange & Act: Write all files
          const writtenFiles = files.map((file) => {
            const filePath = path.join(testDir, `${file.name}.md`);
            fs.writeFileSync(filePath, file.content, 'utf-8');
            return { path: filePath, expectedContent: file.content };
          });

          // Assert: Each file should have correct content
          writtenFiles.forEach(({ path: filePath, expectedContent }) => {
            const actualContent = fs.readFileSync(filePath, 'utf-8');
            expect(actualContent).toBe(expectedContent);
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});
