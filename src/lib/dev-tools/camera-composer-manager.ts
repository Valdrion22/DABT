/**
 * Camera Composer Manager
 * Global dev tools accessible from browser console
 * Desktop only - for testing multi-scan QR detection
 */

type CameraComposerState = {
  isEnabled: boolean;
  isOpen: boolean;
  listeners: Set<() => void>;
};

const state: CameraComposerState = {
  isEnabled: false,
  isOpen: false,
  listeners: new Set()
};

export const CameraComposerManager = {
  /**
   * Enable camera composer dev tool
   * Usage in console: window.enableCameraComposer()
   */
  enable() {
    if (typeof window === 'undefined') return;
    
    state.isEnabled = true;
    console.log(
      '%c🎬 Camera Composer Enabled',
      'background: #8B5CF6; color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold;'
    );
    console.log(
      '%cUsage:\n' +
      '  window.openCameraComposer()  - Open composer\n' +
      '  window.closeCameraComposer() - Close composer\n' +
      '  window.disableCameraComposer() - Disable tool',
      'color: #8B5CF6; font-family: monospace;'
    );
    
    this.notifyListeners();
  },

  /**
   * Disable camera composer
   */
  disable() {
    state.isEnabled = false;
    state.isOpen = false;
    console.log(
      '%c🎬 Camera Composer Disabled',
      'background: #71717A; color: white; padding: 8px 16px; border-radius: 4px;'
    );
    this.notifyListeners();
  },

  /**
   * Open camera composer
   */
  open() {
    if (!state.isEnabled) {
      console.warn('Camera Composer is not enabled. Run window.enableCameraComposer() first.');
      return;
    }
    
    state.isOpen = true;
    console.log(
      '%c🎬 Camera Composer Opened',
      'background: #10B981; color: white; padding: 4px 8px; border-radius: 4px;'
    );
    this.notifyListeners();
  },

  /**
   * Close camera composer
   */
  close() {
    state.isOpen = false;
    console.log(
      '%c🎬 Camera Composer Closed',
      'background: #71717A; color: white; padding: 4px 8px; border-radius: 4px;'
    );
    this.notifyListeners();
  },

  /**
   * Toggle camera composer
   */
  toggle() {
    if (state.isOpen) {
      this.close();
    } else {
      this.open();
    }
  },

  /**
   * Get current state
   */
  getState() {
    return {
      isEnabled: state.isEnabled,
      isOpen: state.isOpen
    };
  },

  /**
   * Subscribe to state changes
   */
  subscribe(callback: () => void) {
    state.listeners.add(callback);
    return () => {
      state.listeners.delete(callback);
    };
  },

  /**
   * Notify all listeners
   */
  notifyListeners() {
    state.listeners.forEach(listener => listener());
  },

  /**
   * Check if desktop (required for camera composer)
   */
  isDesktop() {
    if (typeof window === 'undefined') return false;
    return window.innerWidth >= 1024;
  },

  /**
   * Show help in console
   */
  help() {
    console.log(
      '%c🎬 Camera Composer - Dev Tool Help',
      'background: #8B5CF6; color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold; font-size: 14px;'
    );
    console.log(
      '%cCamera Composer is a visual QR code testing tool for desktop.\n\n' +
      'Features:\n' +
      '  • Drag student names to canvas\n' +
      '  • Position multiple QR codes in frame\n' +
      '  • Resize and rotate QR codes\n' +
      '  • Test multi-scan detection\n' +
      '  • Realistic camera view simulation\n\n' +
      'Commands:\n' +
      '  window.enableCameraComposer()  - Enable the tool\n' +
      '  window.openCameraComposer()    - Open composer window\n' +
      '  window.closeCameraComposer()   - Close composer window\n' +
      '  window.disableCameraComposer() - Disable the tool\n' +
      '  window.cameraComposerHelp()    - Show this help\n\n' +
      'Requirements:\n' +
      '  • Desktop only (1024px+ width)\n' +
      '  • Development mode recommended',
      'color: #71717A; font-family: monospace; line-height: 1.6;'
    );
  }
};

/**
 * Initialize global window methods
 */
export function initCameraComposerGlobals() {
  if (typeof window === 'undefined') return;

  // Add to window object
  (window as any).enableCameraComposer = () => CameraComposerManager.enable();
  (window as any).disableCameraComposer = () => CameraComposerManager.disable();
  (window as any).openCameraComposer = () => CameraComposerManager.open();
  (window as any).closeCameraComposer = () => CameraComposerManager.close();
  (window as any).toggleCameraComposer = () => CameraComposerManager.toggle();
  (window as any).cameraComposerHelp = () => CameraComposerManager.help();

  // Show welcome message in development
  if (process.env.NODE_ENV === 'development') {
    console.log(
      '%c🎬 Camera Composer Available',
      'background: #8B5CF6; color: white; padding: 4px 8px; border-radius: 4px;'
    );
    console.log(
      '%cType window.cameraComposerHelp() for usage instructions',
      'color: #8B5CF6;'
    );
  }
}

// TypeScript declarations for window methods
declare global {
  interface Window {
    enableCameraComposer: () => void;
    disableCameraComposer: () => void;
    openCameraComposer: () => void;
    closeCameraComposer: () => void;
    toggleCameraComposer: () => void;
    cameraComposerHelp: () => void;
  }
}
