# Camera Composer - Quick Start Guide

Visual QR code testing tool for desktop development.

## 🚀 Quick Start (3 Steps)

### Step 1: Enable
Open browser console (F12) and run:
```javascript
window.enableCameraComposer()
```

### Step 2: Open
```javascript
window.openCameraComposer()
```

### Step 3: Test
1. Drag student names from left sidebar to canvas
2. Position and resize QR codes
3. Click "Send to Scanner" button
4. Watch scanner detect them!

## 📋 Console Commands

```javascript
// Show help
window.cameraComposerHelp()

// Enable/disable
window.enableCameraComposer()
window.disableCameraComposer()

// Open/close
window.openCameraComposer()
window.closeCameraComposer()
window.toggleCameraComposer()
```

## 🎯 Common Use Cases

### Test Single Scan
```
1. window.enableCameraComposer()
2. window.openCameraComposer()
3. Drag one student to center
4. Click "Send to Scanner"
```

### Test Multi-Scan (5 students)
```
1. Drag 5 students to canvas
2. Spread them across the frame
3. Resize to different sizes
4. Click "Send to Scanner"
```

### Test Angle Detection
```
1. Add one student
2. Select it (click on QR)
3. Use rotation slider (-45° to +45°)
4. Send to scanner
```

### Test Overlapping QR Codes
```
1. Add 3 students
2. Position them very close together
3. Test if scanner distinguishes them
```

## 🎨 Canvas Controls

- **Drag from list** - Add QR code to canvas
- **Click QR** - Select for editing
- **Drag QR** - Reposition
- **Properties panel** - Resize, rotate, fine-tune position
- **Remove button** - Delete selected QR
- **Clear All** - Reset canvas

## 📊 Properties Panel

When QR code is selected:
- **Size slider** - 5% to 40%
- **Rotation slider** - -45° to +45°
- **X/Y inputs** - Precise positioning
- **Remove button** - Delete QR code

## 💡 Tips

- Start with 1-2 QR codes to test basic detection
- Use grid overlay for alignment
- Watch console for scan detection logs
- Desktop only (1024px+ width required)
- Clear canvas between different test scenarios

## 🐛 Troubleshooting

**Composer not opening?**
```javascript
// Make sure it's enabled first
window.enableCameraComposer()
window.openCameraComposer()
```

**QR codes not scanning?**
- Check browser console for errors
- Try with just one QR code first
- Verify scanner page is open

**Performance slow?**
- Reduce number of QR codes
- Close other browser tabs
- Use Chrome/Edge for best performance

## 📸 Example Workflow

```javascript
// 1. Enable tool
window.enableCameraComposer()

// 2. Open composer
window.openCameraComposer()

// 3. In the UI:
//    - Drag "أحمد بن سالم الحارثي" to canvas
//    - Drag "محمد بن خالد البلوشي" to canvas
//    - Drag "عبدالله بن راشد المعمري" to canvas
//    - Position them in different areas
//    - Resize to different sizes
//    - Click "Send to Scanner (3)"

// 4. Watch scanner detect all 3 QR codes!
```

## 🎓 Grade 7 Students Available

All 30 Grade 7 students are available:
- 27 standard cards
- 3 Pulse cards (special privileges)
- Realistic Omani names
- Unique person IDs (70001-70030)

## 🔗 Related Pages

- `/scanner` - Scanner page (where QR codes are sent)
- `/dashboard/grade7` - Class dashboard
- `/qr-print` - Print QR cards

## ⚙️ Technical Details

**QR Data Format:**
```json
{
  "person_id": 70001,
  "school_id": 1,
  "card_type": "standard",
  "timestamp": 1234567890
}
```

**Scan Simulation:**
- Each QR sent with 500ms delay
- Simulates real camera detection
- Includes corner coordinates
- Triggers scanner's detection logic

---

**Desktop Only** | **Development Tool** | **F12 Console Required**
