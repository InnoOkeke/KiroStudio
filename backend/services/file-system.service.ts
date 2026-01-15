import * as fs from 'fs';
import * as path from 'path';

/**
 * File system operations service for Kiro Studio
 * Handles reading/writing Kiro spec files and directory management
 */

export interface KiroSpec {
  featureName: string;
  requirements?: string;
  design?: string;
  tasks?: string;
}

export interface SteeringFile {
  name: string;
  content: string;
  inclusion: 'always' | 'conditional' | 'manual';
  fileMatchPattern?: string;
}

export interface FileConflict {
  path: string;
  existingContent: string;
  newContent: string;
}

class FileSystemService {
  private projectRoot: string;

  constructor(projectRoot: string = process.cwd()) {
    this.projectRoot = projectRoot;
  }

  /**
   * Read a Kiro specification file
   */
  public readSpec(featureName: string, fileName: 'requirements' | 'design' | 'tasks'): string {
    const specPath = path.join(
      this.projectRoot,
      '.kiro',
      'specs',
      featureName,
      `${fileName}.md`
    );

    if (!fs.existsSync(specPath)) {
      throw new Error(`Spec file not found: ${specPath}`);
    }

    return fs.readFileSync(specPath, 'utf-8');
  }

  /**
   * Write a Kiro specification file
   */
  public writeSpec(
    featureName: string,
    fileName: 'requirements' | 'design' | 'tasks',
    content: string,
    overwrite: boolean = false
  ): void {
    const specDir = path.join(this.projectRoot, '.kiro', 'specs', featureName);
    const specPath = path.join(specDir, `${fileName}.md`);

    // Check for conflicts
    if (!overwrite && fs.existsSync(specPath)) {
      throw new Error(`File already exists: ${specPath}. Use overwrite=true to replace.`);
    }

    // Ensure directory exists
    this.ensureDirectory(specDir);

    // Write file
    fs.writeFileSync(specPath, content, 'utf-8');
  }

  /**
   * Read a steering file
   */
  public readSteeringFile(fileName: string): string {
    const steeringPath = path.join(this.projectRoot, '.kiro', 'steering', fileName);

    if (!fs.existsSync(steeringPath)) {
      throw new Error(`Steering file not found: ${steeringPath}`);
    }

    return fs.readFileSync(steeringPath, 'utf-8');
  }

  /**
   * Write a steering file with frontmatter
   */
  public writeSteeringFile(steeringFile: SteeringFile, overwrite: boolean = false): void {
    const steeringDir = path.join(this.projectRoot, '.kiro', 'steering');
    const steeringPath = path.join(steeringDir, `${steeringFile.name}.md`);

    // Check for conflicts
    if (!overwrite && fs.existsSync(steeringPath)) {
      throw new Error(
        `Steering file already exists: ${steeringPath}. Use overwrite=true to replace.`
      );
    }

    // Ensure directory exists
    this.ensureDirectory(steeringDir);

    // Build frontmatter
    let frontmatter = '---\n';
    frontmatter += `inclusion: ${steeringFile.inclusion}\n`;
    if (steeringFile.fileMatchPattern) {
      frontmatter += `fileMatchPattern: '${steeringFile.fileMatchPattern}'\n`;
    }
    frontmatter += '---\n\n';

    // Write file with frontmatter
    const fullContent = frontmatter + steeringFile.content;
    fs.writeFileSync(steeringPath, fullContent, 'utf-8');
  }

  /**
   * Read DEVLOG.md
   */
  public readDevLog(): string {
    const devlogPath = path.join(this.projectRoot, 'DEVLOG.md');

    if (!fs.existsSync(devlogPath)) {
      throw new Error('DEVLOG.md not found');
    }

    return fs.readFileSync(devlogPath, 'utf-8');
  }

  /**
   * Write DEVLOG.md
   */
  public writeDevLog(content: string): void {
    const devlogPath = path.join(this.projectRoot, 'DEVLOG.md');
    fs.writeFileSync(devlogPath, content, 'utf-8');
  }

  /**
   * Parse Kiro-specific syntax including file references #[[file:path]]
   */
  public parseFileReferences(content: string): string[] {
    const fileRefPattern = /#\[\[file:([^\]]+)\]\]/g;
    const references: string[] = [];
    let match;

    while ((match = fileRefPattern.exec(content)) !== null) {
      references.push(match[1]);
    }

    return references;
  }

  /**
   * Resolve file references and read their content
   */
  public resolveFileReferences(content: string): string {
    const references = this.parseFileReferences(content);
    let resolvedContent = content;

    references.forEach((ref) => {
      const refPath = path.join(this.projectRoot, ref);
      if (fs.existsSync(refPath)) {
        const refContent = fs.readFileSync(refPath, 'utf-8');
        const placeholder = `#[[file:${ref}]]`;
        resolvedContent = resolvedContent.replace(placeholder, refContent);
      }
    });

    return resolvedContent;
  }

  /**
   * Ensure directory exists, create if necessary
   */
  public ensureDirectory(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  /**
   * Check if file exists
   */
  public fileExists(filePath: string): boolean {
    return fs.existsSync(path.join(this.projectRoot, filePath));
  }

  /**
   * Detect file conflicts
   */
  public detectConflict(filePath: string, newContent: string): FileConflict | null {
    const fullPath = path.join(this.projectRoot, filePath);

    if (!fs.existsSync(fullPath)) {
      return null;
    }

    const existingContent = fs.readFileSync(fullPath, 'utf-8');

    if (existingContent !== newContent) {
      return {
        path: filePath,
        existingContent,
        newContent,
      };
    }

    return null;
  }

  /**
   * List all specs in the project
   */
  public listSpecs(): string[] {
    const specsDir = path.join(this.projectRoot, '.kiro', 'specs');

    if (!fs.existsSync(specsDir)) {
      return [];
    }

    return fs
      .readdirSync(specsDir, { withFileTypes: true })
      .filter((dirent) => dirent.isDirectory())
      .map((dirent) => dirent.name);
  }

  /**
   * List all steering files
   */
  public listSteeringFiles(): string[] {
    const steeringDir = path.join(this.projectRoot, '.kiro', 'steering');

    if (!fs.existsSync(steeringDir)) {
      return [];
    }

    return fs
      .readdirSync(steeringDir)
      .filter((file) => file.endsWith('.md'))
      .map((file) => file.replace('.md', ''));
  }

  /**
   * Create Kiro directory structure
   */
  public initializeKiroStructure(): void {
    const directories = [
      '.kiro',
      '.kiro/specs',
      '.kiro/steering',
      '.kiro/prompts',
    ];

    directories.forEach((dir) => {
      this.ensureDirectory(path.join(this.projectRoot, dir));
    });

    console.log('✅ Kiro directory structure initialized');
  }
}

// Singleton instance
let fileSystemService: FileSystemService | null = null;

/**
 * Get file system service instance
 */
export function getFileSystemService(projectRoot?: string): FileSystemService {
  if (!fileSystemService || projectRoot) {
    fileSystemService = new FileSystemService(projectRoot);
  }
  return fileSystemService;
}

export default FileSystemService;
