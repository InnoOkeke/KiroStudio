import chokidar, { FSWatcher } from 'chokidar';
import * as path from 'path';

/**
 * File system watcher service for monitoring .kiro/ directory changes
 * Implements debouncing to handle rapid file changes
 */

export interface FileChangeEvent {
  type: 'add' | 'change' | 'unlink' | 'addDir' | 'unlinkDir';
  path: string;
  timestamp: Date;
}

export type FileChangeHandler = (event: FileChangeEvent) => void;

class FileWatcherService {
  private watcher: FSWatcher | null = null;
  private handlers: FileChangeHandler[] = [];
  private debounceTimers: Map<string, NodeJS.Timeout> = new Map();
  private debounceDelay: number;

  constructor(debounceDelay: number = 300) {
    this.debounceDelay = debounceDelay;
  }

  /**
   * Start watching the .kiro/ directory
   */
  public watch(projectPath: string): void {
    if (this.watcher) {
      console.warn('⚠️  File watcher already running');
      return;
    }

    const kiroPath = path.join(projectPath, '.kiro');

    this.watcher = chokidar.watch(kiroPath, {
      ignored: /(^|[\/\\])\../, // Ignore dotfiles except .kiro
      persistent: true,
      ignoreInitial: true,
      awaitWriteFinish: {
        stabilityThreshold: 100,
        pollInterval: 50,
      },
    });

    // Set up event handlers
    this.watcher
      .on('add', (filePath) => this.handleChange('add', filePath))
      .on('change', (filePath) => this.handleChange('change', filePath))
      .on('unlink', (filePath) => this.handleChange('unlink', filePath))
      .on('addDir', (dirPath) => this.handleChange('addDir', dirPath))
      .on('unlinkDir', (dirPath) => this.handleChange('unlinkDir', dirPath))
      .on('error', (error) => console.error('❌ File watcher error:', error));

    console.log(`👀 Watching for changes in: ${kiroPath}`);
  }

  /**
   * Stop watching files
   */
  public async stop(): Promise<void> {
    if (this.watcher) {
      await this.watcher.close();
      this.watcher = null;
      
      // Clear all debounce timers
      this.debounceTimers.forEach((timer) => clearTimeout(timer));
      this.debounceTimers.clear();
      
      console.log('✅ File watcher stopped');
    }
  }

  /**
   * Register a handler for file change events
   */
  public onFileChange(handler: FileChangeHandler): void {
    this.handlers.push(handler);
  }

  /**
   * Remove a handler
   */
  public removeHandler(handler: FileChangeHandler): void {
    const index = this.handlers.indexOf(handler);
    if (index > -1) {
      this.handlers.splice(index, 1);
    }
  }

  /**
   * Handle file change with debouncing
   */
  private handleChange(
    type: 'add' | 'change' | 'unlink' | 'addDir' | 'unlinkDir',
    filePath: string
  ): void {
    // Clear existing timer for this file
    const existingTimer = this.debounceTimers.get(filePath);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    // Set new debounce timer
    const timer = setTimeout(() => {
      const event: FileChangeEvent = {
        type,
        path: filePath,
        timestamp: new Date(),
      };

      // Notify all handlers
      this.handlers.forEach((handler) => {
        try {
          handler(event);
        } catch (error) {
          console.error('❌ Error in file change handler:', error);
        }
      });

      // Remove timer from map
      this.debounceTimers.delete(filePath);
    }, this.debounceDelay);

    this.debounceTimers.set(filePath, timer);
  }

  /**
   * Check if watcher is active
   */
  public isWatching(): boolean {
    return this.watcher !== null;
  }
}

// Singleton instance
let fileWatcherService: FileWatcherService | null = null;

/**
 * Get file watcher service instance
 */
export function getFileWatcherService(): FileWatcherService {
  if (!fileWatcherService) {
    const debounceDelay = parseInt(process.env.FILE_WATCH_DEBOUNCE_MS || '300', 10);
    fileWatcherService = new FileWatcherService(debounceDelay);
  }
  return fileWatcherService;
}

export default FileWatcherService;
