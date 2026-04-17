# Translation System - Testing Guide

## 🎯 Quick Start Testing

### Step 1: Verify Files Created ✅
Check that these files exist:
```
public/translations/en/common.json
public/translations/ar/common.json
public/translations/en/dashboard.json
public/translations/ar/dashboard.json
src/app/translation-test/page.tsx
```

### Step 2: Start Your Dev Server
```bash
npm run dev
```

### Step 3: Open Test Page
Navigate to: **http://localhost:3000/translation-test**

---

## 🧪 What to Test

### Test 1: Language Switching ✅
**What to do**:
1. Click "Toggle Language" button
2. Watch all text change from English to Arabic
3. Notice the page direction changes (LTR ↔ RTL)

**Expected Result**:
- ✅ All text translates instantly
- ✅ Page direction flips for Arabic (RTL)
- ✅ Current language shows "ar" or "en"
- ✅ RTL shows "Yes" for Arabic, "No" for English

---

### Test 2: Basic Translations ✅
**What to check**:
- Buttons show translated text
- Labels show translated text
- Messages show translated text
- Navigation items show translated text

**Expected Result**:
- ✅ All buttons translate (Save → حفظ, Cancel → إلغاء, etc.)
- ✅ All labels translate (Name → الاسم, Email → البريد الإلكتروني, etc.)
- ✅ All messages translate
- ✅ All navigation items translate

---

### Test 3: Variable Interpolation ✅
**What to do**:
1. Type your name in the input field
2. Watch the welcome message update in real-time
3. Switch language and see it work in Arabic too

**Expected Result**:
- ✅ English: "Welcome, [Your Name]!"
- ✅ Arabic: "أهلاً بك، [Your Name]!"
- ✅ Updates instantly as you type

---

### Test 4: Multiple Namespaces ✅
**What to check**:
- Text from 'common' namespace works
- Text from 'dashboard' namespace works
- Both work simultaneously

**Expected Result**:
- ✅ Common namespace: "Save" button works
- ✅ Dashboard namespace: "Dashboard" title works
- ✅ Stats cards show translated labels

---

### Test 5: Cache Statistics ✅
**What to do**:
1. Click "Refresh" button
2. Watch the numbers update
3. Switch language multiple times
4. See cache hits increase

**Expected Result**:
- ✅ Cache size increases as you use more translations
- ✅ Hits increase when you reuse translations
- ✅ Hit rate should be high (>90%)
- ✅ Memory usage stays reasonable

---

## 🎨 Visual Tests

### RTL Layout Test
**Switch to Arabic and verify**:
- ✅ Text aligns to the right
- ✅ Buttons flow right-to-left
- ✅ Input fields align right
- ✅ Overall layout mirrors correctly

### Performance Test
**Check speed**:
- ✅ Language switch is instant (< 100ms)
- ✅ No flickering or loading delays
- ✅ Smooth transitions
- ✅ No console errors

---

## 🔧 Advanced Testing

### Test in Browser Console

```javascript
// 1. Check translation function
import { t } from '@/lib/i18n';
console.log(t('buttons.save')); // Should show "Save" or "حفظ"

// 2. Check cache stats
import { getCacheStats } from '@/lib/i18n/cache';
console.log(getCacheStats());
// Should show: { size, hits, misses, hitRate, etc. }

// 3. Test interpolation
console.log(t('common.welcome', { name: 'Test' }));
// Should show: "Welcome, Test!" or "أهلاً بك، Test!"
```

### Test Language Persistence

1. Switch to Arabic
2. Refresh the page (F5)
3. **Expected**: Page should stay in Arabic
4. Check localStorage: `localStorage.getItem('app_language')`
5. **Expected**: Should show "ar"

### Test Loading States

1. Open Network tab in DevTools
2. Throttle to "Slow 3G"
3. Refresh page
4. **Expected**: Should see "Loading translations..." briefly
5. **Expected**: Then content appears

---

## 🐛 Troubleshooting

### Problem: Translations not loading
**Solution**:
1. Check console for errors
2. Verify JSON files exist in `public/translations/`
3. Check file paths are correct
4. Restart dev server

### Problem: Language not switching
**Solution**:
1. Check if TranslationProvider is wrapping your app
2. Verify you're using `useLanguage()` hook
3. Check console for errors

### Problem: Variables not interpolating
**Solution**:
1. Check variable syntax: `{{variableName}}`
2. Verify you're passing variables: `t('key', { variableName: 'value' })`
3. Check JSON file has the placeholder

### Problem: RTL not working
**Solution**:
1. Check if `dir` attribute is set on container
2. Use `isRTL` from `useLanguage()` hook
3. Verify CSS supports RTL

---

## ✅ Success Checklist

After testing, you should see:

- [x] ✅ Language switches instantly
- [x] ✅ All text translates correctly
- [x] ✅ Variables interpolate properly
- [x] ✅ RTL layout works for Arabic
- [x] ✅ Cache statistics update
- [x] ✅ No console errors
- [x] ✅ Language persists after refresh
- [x] ✅ Loading states work
- [x] ✅ Multiple namespaces work
- [x] ✅ Performance is smooth

---

## 📸 Expected Screenshots

### English View
- Buttons: "Save", "Cancel", "Delete", etc.
- Welcome: "Welcome, [Name]!"
- Direction: Left-to-right
- Language indicator: "en"

### Arabic View
- Buttons: "حفظ", "إلغاء", "حذف", etc.
- Welcome: "أهلاً بك، [Name]!"
- Direction: Right-to-left
- Language indicator: "ar"

---

## 🎯 Next Steps After Testing

### If Everything Works ✅
**Congratulations!** Your translation system is working!

**Next steps**:
1. Add more translation files for other pages
2. Replace hardcoded text in your app
3. Continue to Phase 2 for advanced features

### If Something Doesn't Work ❌
**Don't worry!** Let me know what's not working:
- What error do you see?
- Which test failed?
- What's in the console?

I'll help you fix it!

---

## 🚀 Quick Commands

```bash
# Start dev server
npm run dev

# Open test page
# Navigate to: http://localhost:3000/translation-test

# Check for errors
# Open browser console (F12)

# Test in different browsers
# Chrome, Firefox, Safari, Edge
```

---

## 📝 Testing Checklist

Copy this and check off as you test:

```
□ Files created successfully
□ Dev server running
□ Test page loads
□ Language switch works
□ English translations show
□ Arabic translations show
□ RTL layout works
□ Variable interpolation works
□ Multiple namespaces work
□ Cache statistics update
□ No console errors
□ Language persists after refresh
□ Performance is smooth
```

---

## 🎉 Success!

If all tests pass, you have a working translation system!

**What you can do now**:
1. ✅ Use translations in any component
2. ✅ Add more translation files
3. ✅ Switch languages anywhere
4. ✅ Support RTL languages
5. ✅ Track performance with cache stats

**Ready for more?**
- Continue to Phase 2 for advanced features
- Start translating your entire app
- Add more languages

---

**Need help? Just ask!** 🚀
