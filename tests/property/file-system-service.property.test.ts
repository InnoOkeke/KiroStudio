import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import FileSystemService from '../../backend/services/file-system.service';

/**
 * Feature: kiro-studio, Property 8: File System Sync Consistency
 * Validates: Requirements 7.1, 7.2, 7.3
 * 
 * For any specification saved to the file system, reading it back immediately
 * should yield the same content that was written.
 */

describe('Feature: kiro-studio, Property 8: File System Sync Consistency', () => {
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

  it('should maintain spec content through write-read cycle', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => !s.includes('/')), // Feature name
        fc.constantFrom('requirements', 'design', 'tasks'), // File type
        fc.string({ minLength: 10, maxLength: 1000 }), // Content
        (featureName, fileName, content) => {
          // Act: Write spec
          fileSystemService.writeSpec(featureName, fileName as any, content);

          // Read spec back
          const readContent = fileSystemService.readSpec(featureName, fileName as any);

          // Assert: Content should be identical
          expect(readContent).toBe(content);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain steering file content with frontmatter', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => !s.includes('/')), // File name
        fc.constantFrom('always', 'conditional', 'manual'), // Inclusion type
        fc.string({ minLength: 10, maxLength: 500 }), // Content
        (name, inclusion, content) => {
          // Arrange: Create steering file
          const steeringFile = {
            name,
            content,
            inclusion: inclusion as 'always' | 'conditional' | 'manual',
          };

          // Act: Write steering file
          fileSystemService.writeSteeringFile(steeringFile);

          // Read steering file back
          const readContent = fileSystemService.readSteeringFile(`${name}.md`);

          // Assert: Content should include frontmatter and original content
          expect(readContent).toContain(`inclusion: ${inclusion}`);
          expect(readContent).toContain(content);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain DEVLOG content through write-read cycle', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 50, maxLength: 2000 }), // DEVLOG content
        (content) => {
          // Act: Write DEVLOG
          fileSystemService.writeDevLog(content);

          // Read DEVLOG back
          const readContent = fileSystemService.readDevLog();

          // Assert: Content should be identical
          expect(readContent).toBe(content);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should correctly parse file references', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 30 }).filter((s) => !s.includes(']')), {
          minLength: 1,
          maxLength: 5,
        }), // File paths
        (filePaths) => {
          // Arrange: Create content with file references
          const content = filePaths.map((p) => `#[[file:${p}]]`).join('\n');

          // Act: Parse file references
          const references = fileSystemService.parseFileReferences(content);

          // Assert: Should extract all file paths
          expect(references).toEqual(filePaths);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should detect conflicts correctly', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => !s.includes('/')), // File path
        fc.string({ minLength: 10, maxLength: 200 }), // Existing content
        fc.string({ minLength: 10, maxLength: 200 }), // New content
        (filePath, existingContent, newContent) => {
          // Arrange: Write existing file
          const fullPath = path.join(testDir, filePath);
          fs.writeFileSync(fullPath, existingContent, 'utf-8');

          // Act: Detect conflict
          const conflict = fileSystemService.detectConflict(filePath, newContent);

          // Assert: Should detect conflict if content differs
          if (existingContent === newContent) {
            expect(conflict).toBeNull();
          } else {
            expect(conflict).not.toBeNull();
            expect(conflict?.existingContent).toBe(existingContent);
            expect(conflict?.newContent).toBe(newContent);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should list specs correctly', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.string({ minLength: 1, maxLength: 20 }).filter((s) => !s.includes('/')),
          { minLength: 1, maxLength: 10 }
        ), // Feature names
        (featureNames) => {
          // Arrange: Create specs
          const uniqueFeatures = [...new Set(featureNames)];
          uniqueFeatures.forEach((feature) => {
            fileSystemService.writeSpec(feature, 'requirements', '# Test');
          });

          // Act: List specs
          const specs = fileSystemService.listSpecs();

          // Assert: Should list all created specs
          expect(specs.sort()).toEqual(uniqueFeatures.sort());
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain directory structure integrity', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.string({ minLength: 1, maxLength: 20 }).filter((s) => !s.includes('/')),
          { minLength: 1, maxLength: 5 }
        ), // Directory segments
        (segments) => {
          // Arrange: Create nested directory path
          const dirPath = path.join(testDir, ...segments);

          // Act: Ensure directory exists
          fileSystemService.ensureDirectory(dirPath);

          // Assert: Directory should exist
          expect(fs.existsSync(dirPath)).toBe(true);
          expect(fs.statSync(dirPath).isDirectory()).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });
});
