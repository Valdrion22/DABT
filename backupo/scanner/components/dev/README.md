# Camera Composer - Dev Tool

Advanced visual QR code testing tool for desktop development. Compose realistic camera scenes with multiple QR codes to test multi-scan detection.

## Features

- 🎬 **Visual Canvas** - Realistic camera view simulation with effects
- 🎯 **Drag & Drop** - Drag student names from list to canvas
- 📐 **Position & Resize** - Move and scale QR codes freely
- 🔄 **Rotation** - Test angle-invariant detection (-45° to +45°)
- 🎨 **Multiple QR Codes** - Add as many as you want to test multi-scan
- 📤 **Send to Scanner** - Test real scanner detection logic
- 💻 **Desktop Only** - Optimized for development workflow

## Quick Start

### 1. Enable Camera Composer

Open browser console and run:

```javascript
window.enableCameraComposer()
```

You'll see:
```
🎬 Camera Composer Enabled
Usage:
  window.openCameraComposer()  - Open composer
  window.closeCameraComposer() - Close composer
  window.disableCameraComposer() - Disable tool
```

### 2. Open Composer

```javascript
window.openCameraComposer()
```

Or use the keyboard shortcut (if configured).

### 3. Compose Your Scene

1. **Drag students** from the left sidebar to the canvas
2. **Position QR codes** by dragging them around
3. **Resize** using the slider in the properties panel
4. **Rotate** to test angle detection
5. **Add more** QR codes to test multi-scan
6. **Click "Send to Scanner"** to test detection

## Console Commands

```javascript
// Enable/disable
window.enableCameraComposer()
window.disableCameraComposer()

// Open/close
window.openCameraComposer()
window.closeCameraComposer()
window.toggleCameraComposer()

// Help
window.cameraComposerHelp()
```

## Usage Workflow

### Testing Single Scan

1. Enable camera composer
2. Open composer
3. Drag one student to canvas
4. Position in center
5. Send to scanner
6. Verify scan detection

### Testing Multi-Scan

1. Enable camera composer
2. Open composer
3. Drag multiple students (e.g., 5-10)
4. Position them across the canvas
5. Vary sizes and rotations
6. Send to scanner
7. Verify all QR codes detected

### Testing Edge Cases

**Overlapping QR Codes:**
```
1. Add 2-3 students
2. Position them very close together
3. Test if scanner can distinguish
```

**Extreme Angles:**
```
1. Add student
2. Rotate to -45° or +45°
3. Test angle-invariant detection
```

**Small QR Codes:**
```
1. Add student
2. Reduce size to 5-10%
3. Test minimum detectable size
```

**Large QR Codes:**
```
1. Add student
2. Increase size to 35-40%
3. Test if scanner handles large codes
```

## Properties Panel

When a QR code is selected, you can adjust:

- **Size** - 5% to 40% of canvas
- **Rotation** - -45° to +45°
- **X Position** - 0 to 100 (percentage)
- **Y Position** - 0 to 100 (percentage)

## Canvas Features

### Visual Effects
- Gradient background (simulates lighting)
- Grid overlay (helps with positioning)
- Realistic camera view aesthetic
- Drop shadows on QR codes

### Interaction
- Click to select QR code
- Drag to reposition
- Purple border shows selection
- Stats overlay shows QR count

### Student Labels
Each QR code shows the student's first name below it for easy identification.

## Integration with Scanner

When you click "Send to Scanner":

1. Camera composer closes
2. QR instances sent to scanner page
3. Scanner simulates detecting each QR code
4. Scans are staggered by 500ms each
5. Scanner processes as if real camera detected them

## Development Tips

### Testing Scenarios

**Morning Attendance (Full Class):**
```javascript
// Add 25-30 students
// Position in grid pattern
// Test bulk scanning performance
```

**Late Arrivals:**
```javascript
// Add 2-3 students
// Test individual scans
// Verify duplicate detection
```

**Exit Management:**
```javascript
// Add students with Pulse cards
// Test privilege checking
// Verify exit authorization
```

### Performance Testing

```javascript
// Add maximum QR codes (e.g., 30)
// Send to scanner
// Monitor console for timing
// Check for dropped scans
```

### Visual Testing

```javascript
// Vary QR sizes (small, medium, large)
// Test different rotations
// Check detection accuracy
// Verify corner detection
```

## Keyboard Shortcuts (Future)

```
Ctrl/Cmd + K - Toggle camera composer
Ctrl/Cmd + D - Clear all QR codes
Ctrl/Cmd + Enter - Send to scanner
Delete/Backspace - Remove selected QR
Arrow keys - Move selected QR (fine control)
```

## Technical Details

### QR Data Format

Each QR code contains:
```json
{
  "person_id": 70001,
  "school_id": 1,
  "card_type": "standard",
  "timestamp": 1234567890
}
```

### Position System

- Positions are percentage-based (0-100)
- Relative to canvas dimensions
- Maintains aspect ratio
- Responsive to canvas resize

### Scan Simulation

```typescript
// Simulated corners based on position
const corners: Point[] = [
  { x: qr.x, y: qr.y },
  { x: qr.x + qr.size, y: qr.y },
  { x: qr.x + qr.size, y: qr.y + qr.size },
  { x: qr.x, y: qr.y + qr.size }
];
```

## Troubleshooting

### Camera Composer Not Appearing

```javascript
// Check if enabled
window.enableCameraComposer()

// Check if desktop
console.log(window.innerWidth >= 1024) // Should be true
```

### QR Codes Not Scanning

```javascript
// Check console for errors
// Verify QR data format
// Test with single QR first
```

### Performance Issues

```javascript
// Reduce number of QR codes
// Close other browser tabs
// Check browser console for errors
```

## Best Practices

1. **Start Simple** - Test with 1-2 QR codes first
2. **Incremental Testing** - Add complexity gradually
3. **Clear Between Tests** - Use "Clear All" button
4. **Monitor Console** - Watch for detection logs
5. **Desktop Only** - Don't use on mobile/tablet

## Examples

### Example 1: Basic Attendance Test

```javascript
// 1. Enable composer
window.enableCameraComposer()

// 2. Open composer
window.openCameraComposer()

// 3. Drag 5 students to canvas
// 4. Position in a row
// 5. Send to scanner
// 6. Verify all 5 detected
```

### Example 2: Angle Detection Test

```javascript
// 1. Add one student
// 2. Set rotation to -30°
// 3. Send to scanner
// 4. Verify detection works
// 5. Repeat with +30°
```

### Example 3: Multi-Scan Stress Test

```javascript
// 1. Add 20 students
// 2. Random positions
// 3. Various sizes (10-30%)
// 4. Random rotations
// 5. Send to scanner
// 6. Check detection rate
```

## Future Enhancements

- [ ] Keyboard shortcuts
- [ ] Save/load compositions
- [ ] Preset layouts (grid, circle, random)
- [ ] Animation playback
- [ ] Export as image
- [ ] Import real camera frames
- [ ] Lighting effects
- [ ] Motion blur simulation
- [ ] Distance/depth simulation

## Support

For issues or questions:
1. Check browser console for errors
2. Verify desktop resolution (1024px+)
3. Test with simple scenario first
4. Review scanner integration code

---

**Desktop Only** | **Development Tool** | **Not for Production**
