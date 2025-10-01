# Quick Start Guide: Picture-in-Picture Web App

**Feature**: 001-create-a-single  
**Purpose**: Get the PiP web app running and test core functionality  
**Time**: 5-10 minutes

## Prerequisites

- **Chrome Browser**: Version 116 or later (required for Document PiP API)
- **Node.js**: Version 18+ (for Vite development server)
- **Terminal**: Command line access

## Installation

### 1. Install Dependencies

```bash
# From project root
npm install
```

**Expected Dependencies**:
- `vite@^5.0.0` - Development server and build tool
- `sql.js@^1.10.3` - SQLite WebAssembly library

### 2. Verify Installation

```bash
# Check Vite is installed
npx vite --version

# Expected output: vite/5.x.x
```

## Running the Application

### Start Development Server

```bash
npm run dev
```

**Expected Output**:
```
VITE v5.x.x  ready in 200ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
```

### Open in Browser

1. Chrome will automatically open to `http://localhost:3000`
2. If not, manually navigate to: `http://localhost:3000`

**Browser Compatibility Check**:
- ✅ If Chrome 116+: Full functionality available
- ❌ If other browser: Warning message displayed

## Manual Testing Checklist

### Test 1: Browser Compatibility Detection

**Given**: Application loaded in browser  
**When**: Page loads  
**Then**: 
- Chrome 116+: No warning, PiP button enabled
- Other browsers: Warning message "This feature requires Chrome 116+..." displayed
- PiP button disabled or hidden on unsupported browsers

**How to Test**:
1. Open app in Chrome 116+
2. Verify no warning message
3. Verify "Enter Picture-in-Picture" button is visible and enabled

---

### Test 2: HTML Content Editing

**Given**: Application loaded successfully  
**When**: User types in the editor  
**Then**: 
- Content appears in real-time
- Changes are auto-saved after 500ms of no typing
- No console errors

**How to Test**:
1. Click in the editor area (looks like a text box)
2. Type: `<h1>Test Heading</h1>`
3. Wait 1 second (auto-save should trigger)
4. Open browser DevTools Console (F12)
5. Verify no errors
6. Type more content: `<p>This is a test paragraph.</p>`
7. Verify content renders properly in editor

**Expected Editor Behavior**:
- Content is immediately editable (cursor appears on click)
- HTML tags are visible as you type
- No lag or stuttering during typing
- Auto-save happens silently (no UI feedback in PoC)

---

### Test 3: Enter Picture-in-Picture Mode

**Given**: Editor has HTML content  
**When**: User clicks "Enter Picture-in-Picture" button  
**Then**: 
- New floating window opens (approximately 400x300px)
- Window displays the rendered HTML content (not the raw HTML)
- Window stays on top when switching tabs
- Main page remains visible

**How to Test**:
1. Ensure editor has content (e.g., from Test 2)
2. Click "Enter Picture-in-Picture" button
3. Verify floating window appears
4. Verify content is rendered (heading and paragraph visible)
5. Switch to another Chrome tab
6. Verify PiP window stays visible

**Expected PiP Window**:
- Window is separate from main browser window
- Content is properly styled (CSS applied)
- Window has standard OS controls (minimize, close)
- Window floats above all other windows

---

### Test 4: PiP Window Persistence Across Tabs

**Given**: PiP window is open  
**When**: User switches browser tabs or windows  
**Then**: 
- PiP window remains visible
- PiP window stays on top
- Content continues to display correctly

**How to Test**:
1. With PiP window open, create new Chrome tab (Ctrl+T)
2. Navigate to any website (e.g., google.com)
3. Verify PiP window still visible
4. Switch to a different application (e.g., text editor)
5. Verify PiP window still visible
6. Return to application tab

---

### Test 5: Exit Picture-in-Picture Mode

**Given**: PiP window is open  
**When**: User closes the PiP window  
**Then**: 
- PiP window closes
- Main page remains functional
- Editor content is preserved
- No console errors

**How to Test**:
1. With PiP window open, click the close button (X) on PiP window
2. Verify window closes immediately
3. Return to application tab
4. Verify editor still has content
5. Open DevTools Console
6. Verify no errors logged

---

### Test 6: Content Persistence After PiP Close

**Given**: User has entered and exited PiP mode  
**When**: User looks at the editor  
**Then**: 
- Original content still visible
- Can edit content again
- Can re-enter PiP mode

**How to Test**:
1. After closing PiP (Test 5), verify content in editor
2. Add new content: `<p>More content after PiP</p>`
3. Wait 1 second (auto-save)
4. Click "Enter Picture-in-Picture" again
5. Verify new content appears in PiP window

---

### Test 7: Multiple PiP Attempts (Edge Case)

**Given**: PiP window is already open  
**When**: User clicks "Enter Picture-in-Picture" again  
**Then**: 
- Browser prevents second window (expected Chrome behavior)
- Error message may appear in console (expected)
- First PiP window remains open

**How to Test**:
1. Open PiP window
2. Return to main tab
3. Click "Enter Picture-in-Picture" again
4. Open DevTools Console
5. Verify error logged (InvalidStateError expected)
6. Verify first PiP window unaffected

---

## Expected Performance

- **Initial Load**: <2 seconds on modern hardware
- **Editor Response**: <50ms typing latency
- **Auto-save Trigger**: 500ms after last keypress
- **PiP Open**: <200ms from button click to window display
- **Memory Usage**: <50MB typical (includes sql.js WASM)

## Common Issues & Solutions

### Issue: "Enter PiP" Button Disabled

**Cause**: Browser doesn't support Document PiP API  
**Solution**: Update to Chrome 116+ or Edge 116+

```bash
# Check Chrome version
chrome://version/
```

---

### Issue: PiP Window Opens But Content Not Rendered

**Cause**: Styles not copied to PiP window  
**Solution**: 
1. Check browser console for CSS loading errors
2. Verify `vite.config.js` has correct CSS handling
3. Hard refresh (Ctrl+F5)

---

### Issue: Database Save Errors in Console

**Cause**: localStorage quota exceeded or sql.js not loaded  
**Solution**:
1. Clear browser localStorage: DevTools → Application → Local Storage → Clear
2. Verify sql.js WASM file loads: Network tab should show `sql-wasm.wasm`
3. Refresh page

---

### Issue: PiP Window Opens But Stays Behind Other Windows

**Cause**: Not actually using Document PiP API (possible fallback issue)  
**Solution**:
1. Verify Chrome version 116+
2. Check console for API errors
3. Ensure `documentPictureInPicture.requestWindow()` is called correctly

---

## Debugging Tips

### Enable Verbose Logging

Open DevTools Console and enable verbose logging:

```javascript
// In console
localStorage.setItem('debug', 'true');
location.reload();
```

### Check PiP API Availability

```javascript
// In console
console.log('PiP supported:', 'documentPictureInPicture' in window);
console.log('Window ref:', window.documentPictureInPicture);
```

### Inspect Database Contents

```javascript
// In console (requires db.js module)
// View saved content
await getRecentContent(10);

// Check active content
await getActiveContent();
```

---

## Build for Production (Optional)

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

**Output**: `dist/` directory with static files

---

## Next Steps After Testing

If all tests pass:
1. ✅ Core PiP functionality validated
2. ✅ Browser API integration confirmed
3. ✅ Ready for stakeholder demo

If issues found:
1. Document specific failure scenarios
2. Check browser console for detailed errors
3. Review implementation against contracts in `/specs/001-create-a-single/contracts/`

---

## Validation Checklist

- [ ] Application loads without errors
- [ ] Browser compatibility detection works
- [ ] Editor is editable and responsive
- [ ] Auto-save triggers after typing
- [ ] PiP window opens on button click
- [ ] Content renders correctly in PiP
- [ ] PiP window persists across tabs
- [ ] PiP window closes properly
- [ ] Editor content persists after PiP close
- [ ] Can re-enter PiP mode multiple times

**PoC Success Criteria**: All 10 items checked = Hypothesis validated ✅

---

**Quick Start Status**: ✅ Complete - Ready for testing