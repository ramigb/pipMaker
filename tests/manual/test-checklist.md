# Manual Test Checklist: Picture-in-Picture Web App

**Feature**: 001-create-a-single  
**Purpose**: Validate core PiP functionality through manual testing  
**Prerequisites**: Chrome 116+, Node.js 18+, npm dependencies installed

## Test Execution Instructions

1. Start development server: `npm run dev`
2. Open application in Chrome 116+: `http://localhost:3000`
3. Complete tests in order (each test builds on previous context)
4. Mark checkbox [x] when test passes
5. Document any failures in Notes section at bottom

---

## Test 1: Browser Compatibility Detection

**Status**: [ ] Pass / [ ] Fail

**Given**: Application loaded in browser  
**When**: Page loads  
**Then**: 
- [ ] Chrome 116+: No warning message shown
- [ ] "Enter Picture-in-Picture" button is visible and enabled
- [ ] (Optional) Test in Firefox/Safari: Warning message displayed

**Steps**:
1. Open app in Chrome 116+ at `http://localhost:3000`
2. Verify no warning message appears
3. Verify "Enter Picture-in-Picture" button is visible and clickable

**Expected Results**:
- ✅ No browser compatibility warning
- ✅ PiP button present and enabled
- ✅ Console has no errors (F12)

**Actual Results**:
- _[To be filled during test execution]_

---

## Test 2: HTML Content Editing

**Status**: [ ] Pass / [ ] Fail

**Given**: Application loaded successfully  
**When**: User types in the editor  
**Then**: 
- [ ] Content appears in real-time
- [ ] Changes auto-save after 500ms pause
- [ ] No console errors appear

**Steps**:
1. Click in editor area (contenteditable div)
2. Type: `<h1>Test Heading</h1>`
3. Wait 1+ second for auto-save
4. Open DevTools Console (F12)
5. Verify no errors
6. Type more: `<p>This is a test paragraph.</p>`
7. Verify content renders in editor

**Expected Results**:
- ✅ Content editable immediately (cursor appears)
- ✅ HTML tags visible while typing
- ✅ No lag or stuttering
- ✅ Auto-save triggers silently (check console for confirmation if logging enabled)
- ✅ No JavaScript errors in console

**Actual Results**:
- _[To be filled during test execution]_

---

## Test 3: Enter Picture-in-Picture Mode

**Status**: [ ] Pass / [ ] Fail

**Given**: Editor has HTML content (from Test 2)  
**When**: User clicks "Enter Picture-in-Picture" button  
**Then**: 
- [ ] New floating window opens (~400x300px)
- [ ] Window displays RENDERED HTML (not raw tags)
- [ ] Window stays on top when switching tabs
- [ ] Main page remains visible

**Steps**:
1. Ensure editor has content from Test 2
2. Click "Enter Picture-in-Picture" button
3. Verify floating window appears
4. Verify content is rendered:
   - Heading text visible (not `<h1>` tags)
   - Paragraph text visible (not `<p>` tags)
5. Window dimensions approximately 400x300 pixels
6. Switch to another Chrome tab briefly
7. Verify PiP window stays visible

**Expected Results**:
- ✅ PiP window opens immediately (<200ms)
- ✅ Content properly rendered (formatted HTML, not source)
- ✅ Window has OS controls (minimize, close)
- ✅ Window floats above all other windows
- ✅ CSS styles applied correctly

**Actual Results**:
- _[To be filled during test execution]_

---

## Test 4: PiP Window Persistence Across Tabs

**Status**: [ ] Pass / [ ] Fail

**Given**: PiP window is open (from Test 3)  
**When**: User switches browser tabs or windows  
**Then**: 
- [ ] PiP window remains visible
- [ ] PiP window stays on top
- [ ] Content displays correctly

**Steps**:
1. With PiP window open, press Ctrl+T (new tab)
2. Navigate to any website (e.g., google.com)
3. Verify PiP window still visible
4. Switch to different application (e.g., Notepad, File Explorer)
5. Verify PiP window still visible and on top
6. Return to application tab

**Expected Results**:
- ✅ PiP window visible across all tab switches
- ✅ PiP window always on top
- ✅ Content continues to display correctly
- ✅ Window does not minimize or hide

**Actual Results**:
- _[To be filled during test execution]_

---

## Test 5: Exit Picture-in-Picture Mode

**Status**: [ ] Pass / [ ] Fail

**Given**: PiP window is open  
**When**: User closes the PiP window  
**Then**: 
- [ ] PiP window closes immediately
- [ ] Main page remains functional
- [ ] Editor content is preserved
- [ ] No console errors

**Steps**:
1. With PiP window open, click close button (X) on PiP window
2. Verify window closes immediately
3. Return to application tab
4. Verify editor still contains the HTML content
5. Open DevTools Console (F12)
6. Verify no errors logged

**Expected Results**:
- ✅ Window closes instantly on click
- ✅ No delay or hanging
- ✅ Editor content unchanged
- ✅ Application still responsive
- ✅ No JavaScript errors

**Actual Results**:
- _[To be filled during test execution]_

---

## Test 6: Content Persistence After PiP Close

**Status**: [ ] Pass / [ ] Fail

**Given**: User has entered and exited PiP mode (Tests 3-5)  
**When**: User edits content and re-enters PiP  
**Then**: 
- [ ] Original content still visible after PiP close
- [ ] Can edit content again
- [ ] Can re-enter PiP mode
- [ ] Updated content appears in new PiP window

**Steps**:
1. After closing PiP (Test 5), verify content in editor
2. Add new content: `<p>More content after PiP</p>`
3. Wait 1 second for auto-save
4. Click "Enter Picture-in-Picture" again
5. Verify new content appears in PiP window (should see 3 elements now)
6. Close PiP window again

**Expected Results**:
- ✅ Content preserved after first PiP close
- ✅ Editor remains editable
- ✅ New content successfully added
- ✅ Re-entering PiP works without issues
- ✅ All content (old + new) visible in second PiP window

**Actual Results**:
- _[To be filled during test execution]_

---

## Test 7: Multiple PiP Attempts (Edge Case)

**Status**: [ ] Pass / [ ] Fail

**Given**: PiP window is already open  
**When**: User clicks "Enter Picture-in-Picture" again  
**Then**: 
- [ ] Browser prevents second window
- [ ] Error in console (InvalidStateError expected)
- [ ] First PiP window remains unaffected

**Steps**:
1. Open PiP window (click button)
2. Return to main application tab (don't close PiP)
3. Click "Enter Picture-in-Picture" button again
4. Open DevTools Console (F12)
5. Check for error message (InvalidStateError is expected Chrome behavior)
6. Verify first PiP window still open and functional

**Expected Results**:
- ✅ Second PiP request fails (browser restriction)
- ✅ Console shows InvalidStateError or similar
- ✅ First PiP window unaffected
- ✅ Application doesn't crash or hang
- ✅ Button remains clickable (no UI breaking)

**Actual Results**:
- _[To be filled during test execution]_

---

## Performance Validation

Measure and record:
- [ ] **Initial Load**: < 2 seconds _____ (actual: _____ seconds)
- [ ] **Editor Response**: < 50ms typing latency _____ (actual: _____ ms)
- [ ] **Auto-save Delay**: ~500ms after typing _____ (actual: _____ ms)
- [ ] **PiP Open**: < 200ms click to window _____ (actual: _____ ms)
- [ ] **Memory Usage**: < 50MB typical _____ (actual: _____ MB)

**Check via DevTools**:
1. Performance tab for timing measurements
2. Memory tab for memory usage
3. Network tab for load times

---

## Overall Test Summary

**Total Tests**: 7  
**Tests Passed**: ___ / 7  
**Tests Failed**: ___ / 7  
**Performance Checks**: ___ / 5 within targets

**Critical Issues Found**: 
- _[List any critical bugs that prevent core functionality]_

**Minor Issues Found**:
- _[List any minor bugs or UX improvements needed]_

**PoC Hypothesis Validation**:
- [ ] ✅ Can Chrome's Document PiP API render editable HTML content?
- [ ] ✅ Does PiP window persist across tabs/windows?
- [ ] ✅ Is content properly rendered (not just raw HTML)?
- [ ] ✅ Does browser compatibility detection work?

---

## Notes & Observations

_[Add any additional observations, unexpected behaviors, or suggestions here]_

---

---

## Browser Compatibility Matrix

### Supported Browsers

| Browser | Version | PiP API Support | Status | Notes |
|---------|---------|----------------|--------|-------|
| Chrome | 116+ | ✅ Full | **Required** | Document Picture-in-Picture API available |
| Edge | 116+ | ✅ Full | Supported | Chromium-based, same API as Chrome |
| Firefox | Any | ❌ None | Unsupported | Document PiP API not implemented |
| Safari | Any | ❌ None | Unsupported | Document PiP API not implemented |
| Opera | 102+ | ✅ Full | Supported | Chromium-based, same API as Chrome |

### Fallback Behavior

**When browser does not support Document PiP API**:
1. Application detects lack of `documentPictureInPicture` in window object
2. Browser compatibility warning displayed prominently
3. "Enter Picture-in-Picture" button disabled or hidden
4. Warning message: "This feature requires Chrome 116+ or Edge 116+ with Picture-in-Picture API support."

### Feature Detection Code

```javascript
// Check if Document PiP API is available
const isPiPSupported = 'documentPictureInPicture' in window;

if (!isPiPSupported) {
  // Show warning, disable button
  console.warn('Document Picture-in-Picture API not supported');
}
```

### Testing Browser Compatibility

**To test fallback behavior**:
1. Open application in Firefox or Safari
2. Verify warning message appears
3. Verify PiP button is disabled
4. Attempt to click button (should do nothing or show error)
5. Verify application doesn't crash

**Version Checking**:
```javascript
// Check browser version (Chrome/Edge)
const userAgent = navigator.userAgent;
const chromeMatch = userAgent.match(/Chrome\/(\d+)/);
const edgeMatch = userAgent.match(/Edg\/(\d+)/);

if (chromeMatch && parseInt(chromeMatch[1]) < 116) {
  // Chrome version too old
}
```

---

**Test Checklist Status**: ✅ Ready for execution
**Last Updated**: 2025-10-01