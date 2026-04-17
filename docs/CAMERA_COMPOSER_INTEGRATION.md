# Camera Composer Integration - Complete Guide

## Overview

The Camera Composer is a powerful desktop-only dev tool that allows developers to visually test multi-scan QR detection without needing physical QR cards or a real camera. It's fully integrated with the scanner page and works seamlessly with all existing components.

## Features

### 1. Visual QR Code Composition
- Drag students from the sidebar to the canvas
- Position multiple QR codes anywhere in the frame
- Resize QR codes (5% to 40% of canvas)
- Rotate QR codes (-45° to 45°)
- Real-time visual feedback with selection states

### 2. Seamless Scanner Integration
- Automatically hides dockbar when composer is open
- Hides header and scanner overlays for clean workspace
- Sends QR codes to scanner with staggered timing (300ms between scans)
- Realistic multi-scan simulation
- Visual feedback during send operation

### 3. Smart Camera Fallback
- Automatically uses simulator on desktop without camera
- Falls back to Camera Composer when enabled
- Real camera on mobile devices
- Graceful error handling for missing camera API

### 4. Keyboard Shortcuts
- `Ctrl/Cmd + K` - Toggle Camera Composer (when enabled)
- Quick access button in top-right corner
- Shows keyboard hint on hover

## How to Use

### Step 1: Enable Camera Composer

Open your browser console and type:

```javascript
window.enableCameraComposer()
```

You'll see a confirmation message with available commands.

### Step 2: Open the Composer

Either:
- Type `window.openCameraComposer()` in console
- Press `Ctrl/Cmd + K` on the scanner page
- Click the "Camera Composer" button in top-right corner

### Step 3: Compose Your Scene

1. **Drag Students**: Drag student cards from the left sidebar onto the canvas
2. **Position QR Codes**: Click and drag QR codes to position them
3. **Adjust Properties**: Select a QR code to adjust size, rotation, and position
4. **Add Multiple**: Add as many QR codes as you want to test multi-scan

### Step 4: Send to Scanner

Click the "Send to Scanner" button. The composer will:
- Send each QR code to the scanner with realistic timing
- Show a loading state during transmission
- Automatically close when complete
- Scanner processes each QR code as if it was scanned

## Console Commands

```javascript
// Enable the tool
window.enableCameraComposer()

// Open composer window
window.openCameraComposer()

// Close composer window
window.closeCameraComposer()

// Toggle composer (open/close)
window.toggleCameraComposer()

// Disable the tool
window.disableCameraComposer()

// Show help
window.cameraComposerHelp()
```

## Technical Details

### Architecture

```
Scanner Page
├── Camera Viewport (real camera on mobile)
├── Camera Simulator (desktop without camera)
└── Camera Composer (dev tool overlay)
    ├── Student List Sidebar
    ├── Canvas Area
    │   └── QR Instances (draggable, resizable, rotatable)
    └── Properties Panel
```

### Integration Points

1. **Scanner Page** (`apps/web/src/app/scanner/page.tsx`)
   - Detects Camera Composer state
   - Hides UI elements when composer is open
   - Handles QR data from composer
   - Keyboard shortcut integration

2. **Camera Composer** (`apps/web/src/components/scanner/dev/camera-composer.tsx`)
   - Full-screen overlay with glassmorphic design
   - Drag-and-drop QR positioning
   - Real-time property editing
   - Staggered QR transmission

3. **Camera Composer Manager** (`apps/web/src/lib/dev-tools/camera-composer-manager.ts`)
   - Global state management
   - Console command registration
   - Event subscription system

4. **QR Decoder** (`apps/web/src/lib/scanner/qr-decoder.ts`)
   - Input validation for safety
   - Error QR detection
   - Student ID extraction

### Data Flow

```
Camera Composer
  └─> onSendToScanner([QRInstance])
      └─> handleComposerQRs(qrInstances)
          └─> handleQRDetected(qrData, corners)
              └─> Scanner Session Store
                  └─> UI Updates (dockbar, student list, etc.)
```

## UI States

### When Composer is Disabled
- Normal scanner operation
- Real camera or simulator based on device
- All UI elements visible

### When Composer is Enabled (but closed)
- "Camera Composer" button visible in top-right
- Keyboard shortcut active
- Simulator mode indicator shown
- All scanner UI visible

### When Composer is Open
- Full-screen composer overlay
- Scanner UI hidden (header, dockbar, overlays)
- Camera feed still running in background
- Focus on QR composition

## Error Handling

### Invalid QR Data
```typescript
// Validates input before processing
if (!data || typeof data !== 'string') {
  console.error('Invalid QR data received:', data);
  return;
}
```

### Camera API Missing
```typescript
// Graceful fallback to simulator
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
  console.warn('Camera API not supported - using simulator');
  setUseSimulator(true);
}
```

### Composer State Errors
```typescript
// Safe state checks
if (!composerEnabled) {
  console.log('Enable Camera Composer first: window.enableCameraComposer()');
  return;
}
```

## Best Practices

### For Development
1. Always enable composer at start of session
2. Use keyboard shortcuts for quick access
3. Test with multiple QR codes to simulate real scenarios
4. Check console for scan feedback

### For Testing
1. Test single-scan mode with one QR code
2. Test multi-scan with 3-5 QR codes
3. Test different positions and rotations
4. Verify duplicate detection works
5. Test error QR codes (if implemented)

### For Debugging
1. Check console for detailed logs
2. Verify QR data format matches expected
3. Test with different student types (regular, pulse)
4. Monitor session store state changes

## Troubleshooting

### Composer Won't Open
- Check if it's enabled: `window.enableCameraComposer()`
- Verify you're on desktop (1024px+ width)
- Check console for errors

### QR Codes Not Scanning
- Verify QR data format is correct
- Check if student ID extraction works
- Look for validation errors in console
- Ensure session is initialized

### UI Elements Not Hiding
- Check `composerOpen` state
- Verify conditional rendering logic
- Look for z-index conflicts

### Keyboard Shortcut Not Working
- Ensure composer is enabled
- Check for conflicting browser shortcuts
- Verify event listener is attached

## Future Enhancements

### Planned Features
- [ ] Save/load QR compositions
- [ ] Preset layouts (classroom, hallway, etc.)
- [ ] Bulk import from CSV
- [ ] Export compositions as images
- [ ] Animation timeline for sequential scans
- [ ] Error QR code generator
- [ ] HMAC validation testing

### Potential Improvements
- [ ] Touch support for tablets
- [ ] Undo/redo functionality
- [ ] Snap-to-grid option
- [ ] Alignment guides
- [ ] Duplicate QR code detection
- [ ] Performance metrics overlay

## Related Files

- `apps/web/src/app/scanner/page.tsx` - Main scanner page
- `apps/web/src/components/scanner/dev/camera-composer.tsx` - Composer component
- `apps/web/src/hooks/use-camera-composer.ts` - React hook
- `apps/web/src/lib/dev-tools/camera-composer-manager.ts` - State manager
- `apps/web/src/lib/scanner/qr-decoder.ts` - QR validation
- `apps/web/src/components/dev-tools-initializer.tsx` - Global initialization

## Support

For issues or questions:
1. Check console for error messages
2. Review this documentation
3. Check related files for implementation details
4. Test with simplified scenarios first

---

**Note**: Camera Composer is a development tool and should not be enabled in production builds. It's designed for desktop testing only and requires a minimum screen width of 1024px.
