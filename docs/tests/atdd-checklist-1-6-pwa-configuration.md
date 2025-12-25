# ATDD Checklist: Story 1.6 - PWA Configuration & Service Worker

## Story Reference
- **Story ID:** 1.6
- **Story File:** docs/sprint-artifacts/1-6-pwa-configuration-service-worker.md
- **Status:** ready-for-dev → RED phase (writing failing tests)

## Acceptance Criteria to Test Coverage Mapping

### AC1: Offline Access to Previously Loaded Pages
**Priority:** [P1] High - Core offline functionality

**Test Scenarios:**
- [ ] E2E: Visit page while online, go offline, verify page still loads from cache
- [ ] E2E: Navigate between cached pages while offline without errors
- [ ] E2E: Cached static assets (CSS, JS, images) load successfully when offline

**Test Files:**
- `tests/e2e/pwa-offline-access.spec.ts`

**Expected Behavior:**
- Previously visited pages load from cache when offline
- No network errors in console for cached resources
- Page functionality works with cached assets

---

### AC2: Offline Indicator Display
**Priority:** [P1] High - User awareness

**Test Scenarios:**
- [ ] Unit: useOnlineStatus hook returns true when online
- [ ] Unit: useOnlineStatus hook returns false when offline
- [ ] Unit: useOnlineStatus hook updates when online/offline events fire
- [ ] Unit: useOnlineStatus hook cleans up event listeners on unmount
- [ ] E2E: Offline indicator appears when network disconnected
- [ ] E2E: Offline indicator disappears when network reconnected
- [ ] E2E: "Back online" notification shows when connection restored

**Test Files:**
- `tests/unit/hooks/use-online-status.test.ts`
- `tests/e2e/pwa-offline-indicator.spec.ts`

**Expected Behavior:**
- Hook returns current online/offline status
- UI shows warning badge/toast when offline
- UI updates immediately when connection state changes

---

### AC3: Navigate Using Cached Assets Without Errors
**Priority:** [P1] High - Core offline functionality

**Test Scenarios:**
- [ ] E2E: Navigate to multiple cached routes while offline
- [ ] E2E: Verify no JavaScript errors in console when offline
- [ ] E2E: Verify all cached CSS loads correctly offline
- [ ] E2E: Verify app shell renders correctly when offline

**Test Files:**
- `tests/e2e/pwa-offline-access.spec.ts`

**Expected Behavior:**
- All navigation works for cached routes
- Service worker intercepts requests and serves from cache
- No network errors for cached assets

---

### AC4: Offline Fallback Page for Uncached Routes
**Priority:** [P1] High - User experience

**Test Scenarios:**
- [ ] E2E: Access uncached route while offline, verify fallback page loads
- [ ] E2E: Fallback page shows friendly "You are offline" message
- [ ] E2E: Fallback page includes navigation links to cached routes
- [ ] E2E: Fallback page matches app design (dark mode, violet theme)

**Test Files:**
- `tests/e2e/pwa-offline-fallback.spec.ts`

**Expected Behavior:**
- Offline fallback page (~/offline) loads for uncached routes
- Page shows helpful message and navigation options
- Design matches UX specification

---

### AC5: Install Prompt on Supported Browsers
**Priority:** [P2] Medium - Browser-dependent feature

**Test Scenarios:**
- [ ] E2E: Verify beforeinstallprompt event fires on supported browsers
- [ ] Manual: Test install prompt appears in Chrome/Edge
- [ ] Manual: Test installed app launches as standalone
- [ ] Manual: Verify app icon appears in app drawer after installation

**Test Files:**
- `tests/e2e/pwa-installability.spec.ts` (automated checks only)
- Manual testing checklist for install flow

**Expected Behavior:**
- beforeinstallprompt event available in browser
- Install criteria met (manifest + service worker + HTTPS)
- App installs and launches successfully

---

### AC6: Valid Manifest.json with Proper Metadata
**Priority:** [P0] Critical - PWA requirement

**Test Scenarios:**
- [ ] E2E: Verify manifest.json exists at /manifest.json
- [ ] E2E: Verify manifest has name: "PuzzleTrainer"
- [ ] E2E: Verify manifest has short_name defined
- [ ] E2E: Verify manifest has description
- [ ] E2E: Verify manifest has theme_color: "#8b5cf6"
- [ ] E2E: Verify manifest has background_color: "#0c0a1d"
- [ ] E2E: Verify manifest has display: "standalone"
- [ ] E2E: Verify manifest has start_url: "/"
- [ ] E2E: Verify manifest has scope: "/"
- [ ] E2E: Verify manifest has icons array with 2 entries

**Test Files:**
- `tests/e2e/pwa-manifest.spec.ts`

**Expected Behavior:**
- Manifest is valid JSON
- All required fields present with correct values
- Manifest accessible at public path

---

### AC7: PWA Icons in Required Sizes
**Priority:** [P0] Critical - PWA requirement

**Test Scenarios:**
- [ ] E2E: Verify /icons/icon-192x192.png exists and is accessible
- [ ] E2E: Verify /icons/icon-512x512.png exists and is accessible
- [ ] E2E: Verify 192x192 icon is exactly 192x192 pixels
- [ ] E2E: Verify 512x512 icon is exactly 512x512 pixels
- [ ] E2E: Verify icons are PNG format
- [ ] E2E: Verify icons referenced correctly in manifest.json

**Test Files:**
- `tests/e2e/pwa-manifest.spec.ts`

**Expected Behavior:**
- Both icon files exist in public/icons/ directory
- Icons are correct dimensions and format
- Icons are optimized and under 100KB each

---

### AC8: Service Worker Caches with Appropriate Strategies
**Priority:** [P0] Critical - Core PWA functionality

**Test Scenarios:**
- [ ] E2E: Verify service worker registered in production build
- [ ] E2E: Verify service worker active and controlling page
- [ ] E2E: Verify static assets cached (JS, CSS, images)
- [ ] E2E: Verify cache-first strategy for static assets
- [ ] E2E: Verify network-first strategy for API routes
- [ ] E2E: Verify app shell cached on first visit

**Test Files:**
- `tests/e2e/pwa-service-worker.spec.ts`

**Expected Behavior:**
- Service worker registers successfully
- Cache strategies applied correctly
- Offline functionality works as expected

---

## Test Execution Plan

### Phase 1: RED - Write Failing Tests (Current Phase)
**Objective:** Create all test files with tests that fail because features don't exist yet

**Steps:**
1. Create `tests/unit/hooks/use-online-status.test.ts` - Unit tests for online status hook
2. Create `tests/e2e/pwa-manifest.spec.ts` - E2E tests for manifest and icons (AC6, AC7)
3. Create `tests/e2e/pwa-service-worker.spec.ts` - E2E tests for service worker (AC8)
4. Create `tests/e2e/pwa-offline-access.spec.ts` - E2E tests for offline access (AC1, AC3)
5. Create `tests/e2e/pwa-offline-fallback.spec.ts` - E2E tests for offline fallback (AC4)
6. Create `tests/e2e/pwa-offline-indicator.spec.ts` - E2E tests for offline indicator UI (AC2)
7. Create `tests/e2e/pwa-installability.spec.ts` - E2E tests for installability (AC5)
8. Run all tests: `npm run test && npm run test:e2e`
9. Verify all new tests FAIL (expected state)

**Success Criteria:**
- All test files created with comprehensive test cases
- All tests fail with clear error messages
- Test priorities tagged correctly ([P0], [P1], [P2])

### Phase 2: GREEN - Implement Features
**Objective:** Implement PWA features to make all tests pass

**Steps:**
1. Configure Serwist in next.config.ts
2. Create public/manifest.json
3. Generate PWA icons (192x192, 512x512)
4. Create src/app/~offline/page.tsx
5. Create src/hooks/use-online-status.ts
6. Add offline indicator to UI
7. Link manifest in layout.tsx
8. Run tests iteratively until all pass

**Success Criteria:**
- All tests pass
- No TypeScript errors
- Production build succeeds

### Phase 3: REFACTOR - Optimize and Clean Up
**Objective:** Improve code quality while keeping tests green

**Steps:**
1. Optimize icon file sizes
2. Review and improve service worker cache rules
3. Enhance offline fallback page UX
4. Add accessibility improvements
5. Run all tests to ensure still passing

**Success Criteria:**
- All tests still pass
- Code quality improved
- Lighthouse PWA audit score > 90

---

## Test Data and Fixtures

### Mock Data for useOnlineStatus Hook
```typescript
// No fixtures needed - uses browser navigator.onLine API
// Tests will mock window.addEventListener and navigator.onLine
```

### Expected Manifest Structure
```json
{
  "name": "PuzzleTrainer",
  "short_name": "PuzzleTrainer",
  "description": "Cognitive training app for speed puzzlers",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "theme_color": "#8b5cf6",
  "background_color": "#0c0a1d",
  "icons": [
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### Test Routes for Offline Testing
- Cached routes: `/`, `/dev/design-system`
- Uncached routes: `/nonexistent`, `/api/test`
- Fallback route: `/~offline`

---

## Testing Tools and Utilities

### Playwright Network Simulation
```typescript
// Simulate offline state
await page.context().setOffline(true);

// Simulate online state
await page.context().setOffline(false);
```

### Service Worker Inspection
```typescript
// Check if service worker registered
const swRegistration = await page.evaluate(() =>
  navigator.serviceWorker?.getRegistration()
);
expect(swRegistration).toBeTruthy();
```

### Image Dimension Verification
```typescript
// Verify icon dimensions
const img = await page.locator('img[src="/icons/icon-192x192.png"]');
const dimensions = await img.evaluate((el: HTMLImageElement) => ({
  width: el.naturalWidth,
  height: el.naturalHeight
}));
expect(dimensions).toEqual({ width: 192, height: 192 });
```

---

## Dependencies and Prerequisites

### Required Packages
- `@serwist/next` - Already installed (Story 1.1)
- `serwist` (dev) - Already installed (Story 1.1)
- No additional packages needed

### Prerequisites
- Story 1.1 (Project Setup) - Complete
- Story 1.2 (Design System) - Complete
- Story 1.3 (Core Layout) - Complete
- Story 1.5 (Zustand Stores) - Complete
- Testing infrastructure (Vitest, Playwright) - Ready

---

## Success Metrics

### Test Coverage
- **Unit Tests:** 4+ tests for useOnlineStatus hook
- **E2E Tests:** 30+ tests covering all PWA functionality
- **Total New Tests:** 35+ test scenarios

### Quality Gates
- [ ] All [P0] tests passing (manifest, icons, service worker)
- [ ] All [P1] tests passing (offline access, fallback, indicator)
- [ ] Production build succeeds with service worker generated
- [ ] Lighthouse PWA audit score > 90
- [ ] No TypeScript errors
- [ ] No ESLint errors

### Performance Targets
- Service worker registration: < 100ms
- Cache reads: < 50ms
- Offline detection: Immediate (< 100ms)

---

## Notes and Constraints

### Browser Compatibility
- Service workers require HTTPS (except localhost)
- Install prompt only on Chrome/Edge (not Safari)
- Test offline behavior across Chrome, Firefox, Safari

### Development vs Production
- Service worker disabled in development mode
- Must test with production build: `npm run build && npm run start`
- Use `npm run dev` for faster iteration on UI components

### Known Limitations
- Install prompt timing is browser-controlled
- Offline detection depends on browser navigator.onLine accuracy
- Some network states may not trigger online/offline events immediately

---

## References

- Story file: `docs/sprint-artifacts/1-6-pwa-configuration-service-worker.md`
- Architecture: `docs/architecture.md` (lines 23-25, 48-49, 325)
- UX Spec: `docs/ux-design-specification.md` (Section 9.3, 7.1)
- Test framework: `tests/README.md`
- Serwist docs: https://serwist.pages.dev/
- PWA checklist: https://web.dev/pwa-checklist/

---

## Change Log

- **2025-12-24 14:30**: ATDD checklist created for Story 1.6
  - Mapped all 8 acceptance criteria to test scenarios
  - Created 3-phase execution plan (RED-GREEN-REFACTOR)
  - Defined 35+ test scenarios across unit and E2E tests
  - Tagged test priorities: [P0], [P1], [P2]
  - Ready for RED phase: writing failing tests
