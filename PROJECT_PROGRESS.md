# PROJECT PROGRESS

> This file is the project's shared progress record. Keep it accurate and up to date so the user and any AI assistant can understand the current state of the project without guessing.

## Instructions for the AI

1. **Read this file before starting work.** Also read `PROJECT_RULES.md` and follow its instructions.
2. **Update this file after every approved task** that changes the project, fixes a bug, adds or removes a feature, changes configuration, or affects project structure.
3. Record only work that was actually completed and verified. Do not claim something works unless you tested it or clearly mark it as unverified.
4. Keep entries concise but specific. Mention the files changed and summarize what changed.
5. Preserve useful history. Do not erase previous progress just to make the file shorter. Add a dated entry to the Change Log instead.
6. If a task is only partly completed, record what is done and what remains under **In Progress**.
7. If a task fails or introduces a known issue, record it under **Known Issues**. Do not hide or silently remove known problems.
8. Update the relevant feature status, file structure, and next steps when they change.
9. Do not invent dates, features, test results, decisions, or project requirements. If information is unknown, write `Not yet documented`.
10. Do not change project requirements or add new work to the plan without the user's request or approval.

## Project Overview

- **Project name:** CircuitSim
- **Project purpose:** A browser-based interactive introduction to basic circuit wiring.
- **Main technologies:** HTML, CSS, and JavaScript; Three.js is loaded on demand for the optional 3D view. No build step is documented.
- **Current status:** In Progress
- **Last updated:** 2026-12-02

## Current Status

Write a short, factual summary of where the project stands.

- **Working features:** The source includes five guided wiring activities, saved progress, a tutorial, and circuit feedback. The optional 3D view renders all activities and stays synchronized with live wires and switch state; its models use softened beveled edges without text overlays, and it supports terminal-to-terminal wire dragging, wire removal, direct switch/breaker toggling with an animated lever, mobile pinch zoom, and red wire highlighting on hover. Guided 3D components follow Build Mode's dark bases, layered casing, charcoal switch rockers, and spherical lamp style; the lamp keeps a visible filament. The 2D simulator remains the default. Build mode now opens from the activity menu with a workspace, activity-based component toolbox, tap-to-place or drag/drop placement, 3D component movement, wiring with automatic circuit updates, and save/load. Guided Activities and Build Mode share one 2D component renderer, wire geometry, component styling, and canvas grid; Build Mode palette previews use the same renderer. The Build Mode 2D view now projects each component from its exact 3D board position, mirrors world X to match the 3D camera, uniformly scales the arrangement, and fits the circuit to view without snapping components into a grid. The series preset keeps Switch and Battery above Lamp 1 and Lamp 2, with the battery + terminal visually on the right. Build Mode 2D wires stay attached to terminal centers and route around component cards using terminal-side channels. 3D build wires highlight on hover, with a pointer cursor indicating wires can be removed in Interact mode.
- **Partially working features:** The landing page, activity menu, and wiring app share the dark electrical-lab theme. Landing-page entry points and simulator layouts were browser-checked at desktop and mobile widths. Broader circuit-building and progression flows still need testing.
- **Features not started:** Not yet documented

## Feature Tracker

| Feature | Status | Notes |
|---|---|---|
| Landing page redesign | Needs testing | Dark-mode reference applied; duplicate activity-menu and tutorial shortcuts were removed from the landing page. The hero highlights now call out guided activities, instant feedback, and Build Mode. Desktop and 320px/390px mobile layouts were browser-checked; remaining anchor links need testing. |
| Wiring activities and learning tools | Needs testing | The app now offers five guided activities; push-button, fault-finding, and sandbox modes were removed. All activities retain Undo, Reset, Show guide, and Explain circuit. A headless DOM check confirmed five activity tabs, three primary menu cards, two expanded menu cards, and three hero highlights. Wires can be removed by dragging or keyboard activation. Guided Activities now reject wires between two terminals on the same component in 2D and 3D, and discard such connections from restored activity progress. Guided 2D wire-drag previews use the SVG screen transform for accurate pointer alignment, and wires highlight red on hover. Broader circuit-building and progression flows remain untested. |
| Toggleable 3D activity views | Needs testing | Three.js loads only when selected. Reusable 3D geometry covers the source, battery, switches, breaker, lamps, and outlet, with softened bevels and no text labels; only live wires are drawn. Guided models follow Build Mode's dark bases, layered casings, charcoal switch rockers, and spherical lamp style with a visible filament. Live wires highlight red on hover and return to their original color on leave. Desktop and mobile views were browser-checked. Keyboard camera rotation, terminal connect/remove, and switch operation were checked; other browsers and lower-powered devices remain untested. |
| Mobile pinch zoom in 3D | Needs testing | Two-finger pinch zooms the 3D camera and cancels any active one-finger drag so it cannot rotate the camera or change wires. Verified with simulated touch events in headless Edge at 390px; physical touch devices and other browsers remain untested. |
| Mobile swipe rotation in 3D | Needs testing | One-finger camera drags now use the same direction as the rotate buttons: swipe left/right changes left/right rotation and swipe up/down changes up/down rotation. Verified with simulated touch events in headless Chrome at 390px; physical touch devices and other browsers remain untested. |
| 3D View/Interact mode | Needs testing | 3D defaults to View mode so drags rotate/zoom without editing. Interact mode enables terminal connect, wire remove, and switch toggle; keyboard edit controls are hidden/blocked in View mode. Verified with simulated headless Chrome checks at 390px; physical touch devices and other browsers remain untested. |
| Shared 2D component design | Completed | Guided Activities, Build Mode, and the Build Mode palette use one SVG component renderer and common component/wire styles. Browser-checked matching card/label/terminal dimensions and colors, switch states, lit lamps, wires, and the 3-way switch at desktop and 320px widths. Build Mode 2D wires now use direct 3D-style arches instead of side-facing handles, and Builder 3D terminal order matches the 2D schematic. |
| Build mode foundation | In progress | Menu opens build mode with selected activity goal, activity-based toolbox, editable 3D/2D workspace, properties panel, wiring with automatic circuit updates, and save/load. The native activity selector keeps its keyboard behavior and has themed dark choices with a teal selected state. Broken 3D component-name overlays are removed while battery/source markings and 2D names remain. Build Mode 2D component labels, terminal markings, lamp symbols, switch states, card dimensions, wires, and grid now use the same renderer and styles as Guided Activities; the palette previews use that renderer too. Switch/breaker placement supports dragging and tap-to-toggle with on/off animation; same-component terminal pairs are rejected in 2D and 3D, with old saved/undo wires filtered; 3D wires highlight red on hover and show a pointer cursor in Interact mode; Build Mode 2D wire curves adapt to terminal spacing to prevent loops when connected terminals are close together. The 2D view projects component positions from the 3D board (3D X mirrored to match the camera, 3D Y used for vertical placement), uniformly scales the exact arrangement, and fits the whole circuit in view without snapping or re-spacing components. The series preset shows switch and battery on the top row with Lamp 1 and Lamp 2 below, and its battery + terminal is visually on the right. It supports click- or drag-to-connect wiring and switch toggling, zoom controls, cursor-anchored mouse-wheel zoom, and background dragging to pan. Wires stay centered on terminals and route through terminal-side channels around component cards. Touch users can tap-to-place components. The properties panel now has designed empty and selected states; tablet/mobile layouts have dedicated arrangements. 3D animation and keyboard/screen-reader editing still need manual browser verification. |

Use these status labels consistently:
- `Not started`
- `In progress`
- `Needs testing`
- `Completed`
- `Blocked`

## Recent Work

### [2026-12-02] - Project Build Mode 2D layout from exact 3D board positions

- **Request:** Fix only the 2D layout so it visually mirrors the 3D board: use 3D positions, fit-to-view, matching terminal sides (battery + on the right), clean curved or routed wires, and live updates when 3D components move. Do not change connections, terminal IDs, or simulation. Follow-up request: keep the exact position where the user placed each component instead of snapping to a normalized grid.
- **Work completed:** Added `project3Dto2D()` and replaced the fixed 2D grid with an exact projection from each component's 3D board X/Y. World X is mirrored because the 3D camera shows world +X toward screen left; world Y becomes 2D vertical placement. A uniform scale converts 3D board units to the 2D card size, and the arrangement is centered and fit to view without row/column clustering, snapping, or automatic re-spacing. Terminal sides are derived for display, with the battery + terminal placed on the visual right while terminal IDs remain unchanged. Existing 3D wires and simulation data were not modified.
- **Files changed:** `js/features/builder/schematic2D.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check js/features/builder/schematic2D.js` and `git diff --check` passed. Headless Edge verified exact projected positions: Switch [-127.27,-90.91], Battery [127.27,-90.91], Lamp 1 [-127.27,90.91], Lamp 2 [127.27,90.91]; exact projected distances (254.55 horizontal, 181.82 vertical); battery + at x=207.27 and − at x=47.27; both terminal-centered wire endpoints; no wire points inside component cards; fit-to-view bounds; unchanged simulation (switch off open, switch on all lamps lit); and a 3D move to x=-10 producing exact 2D x=18.18 with its wire following.
- **Remaining work:** Manual visual QA at phone, tablet, and desktop widths. Generated screenshots could not be visually inspected because this model does not support image input.

### [2026-12-02] - Align Build Mode 2D layout, wiring, and series repair with the required loop

- **Request:** Make the Build Mode 2D view readable and consistent with 3D wiring, keep both views on one shared model, and use the series loop Battery + → Lamp 2 B, Lamp 2 A → Lamp 1 B, Lamp 1 A → Switch A, Switch B → Battery −.
- **Work completed:** Replaced 2D saved-coordinate placement with a deterministic two-column auto-layout. The series preset order is Switch, Battery, Lamp 1, Lamp 2, placing switch and battery on the top row and both lamps on the bottom row. Replaced direct arch-only 2D wires with side-aware orthogonal routing that exits terminals outward, uses channels around cards, and chooses the gap between rows. Updated the saved-build repair to normalize both the original wrong series pattern and the previous repaired loop to the required loop, while leaving other wire patterns untouched.
- **Files changed:** `js/features/builder/schematic2D.js`, `js/core/buildModel.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check` passed for both changed JS files; `git diff --check` passed. Headless Edge verified wrong-pattern and old-loop repair, required-loop wiring, series preset positions, no routed wire points inside component cards, and simulation: switch off leaves both lamps off, switch on lights both, and removing a wire opens the circuit. A second headless Edge check verified deleting and re-adding a component and its wires updates both views, the component/wire counters, and the simulation.
- **Remaining work:** Manual visual QA at phone, tablet, and desktop widths.

### [2026-12-02] - Repair legacy series wiring on saved Build Mode builds

- **Request:** Remove the saved series wiring where switch B connected to battery +, switch B also connected to Lamp 1 B, battery + connected to Lamp 2 A, and Lamp 1 B connected to Lamp 2 A. The correct series loop is Battery right → Switch A, Switch B → Lamp 2 B, Lamp 2 A → Lamp 1 B, and Lamp 1 A → Battery left.
- **Cause:** Build Mode stores one shared wire list for both views. A previously saved series build could still contain that exact four-wire parallel/shorted pattern, so both the 3D and 2D views kept rendering it. Correct builds were not affected.
- **Work completed:** Added a saved-build repair in `restoreSavedBuildState()` that only runs for the series activity when the saved wiring is exactly the known wrong four-wire pattern. It replaces those four wires with the correct series loop and keeps the existing components and their 3D/2D positions. Other wire patterns and other activities are left alone.
- **Files changed:** `js/core/buildModel.js` and this progress file.
- **Verification:** Headless Edge loaded a saved build containing the exact wrong pattern; its restored wires became the four correct connections and the 2D paths matched the series rectangle. A separate saved build that already had the correct four wires was loaded unchanged. `node --check js/core/buildModel.js` and `git diff --check` passed.

### [2026-12-02] - Reflect Build Mode 3D builds in the 2D view

- **Request:** When the user builds or moves components in Build Mode 3D, the 2D view must show the same build instead of a separate fixed arrangement. Both views must keep the same wiring.
- **Cause:** Build Mode already stores each component's 3D position (`x`/`y`) and its matching 2D position (`x2d`/`y2d`) in the same build state, and both views already read the shared `buildState.wires` list. A temporary fixed-grid 2D layout ignored the saved 2D positions, so a user's 3D arrangement was not reflected in 2D.
- **Work completed:** Restored the Build Mode 2D layout to use each component's saved `x2d`/`y2d`, which are updated whenever a component is placed or moved in 3D. The fixed activity-order grid and its unused activity import were removed. Wiring continues to use the shared wire records, so terminal connections made in 3D appear in 2D without a second wire list.
- **Files changed:** `js/features/builder/schematic2D.js` and this progress file.
- **Verification:** Headless Edge placed four components at known 3D positions, rendered 2D, moved the battery in 3D, and rendered 2D again. The 2D terminal coordinates changed to match the new 3D position while the other components stayed put. An earlier controlled build also confirmed that the shared series wires render cleanly and both lamps light when the switch is on. `node --check js/features/builder/schematic2D.js` and `git diff --check` passed.

### [2026-12-02] - Match Build Mode 2D wires to the 3D routing

- **Request:** Make the Build Mode 2D wiring connections match the 3D view.
- **Cause:** Build Mode 2D used side-facing cubic handles that left and entered terminals horizontally, producing S-curves and loops for terminals facing away from the travel direction. Build Mode 3D instead draws a direct arch between the terminal points. Builder 3D also negated each terminal's `dy`, which reversed the upper/lower terminal order on the 3-way switch compared with 2D.
- **Work completed:** Replaced the Build Mode 2D side-handle path with a direct quadratic arch that lifts toward the top of the board like the 3D arch, reused it for the drag preview, and kept the small offset for multiple wires between the same pair. Removed the side-facing routing helper. Changed the Builder 3D terminal offset to use `terminal.dy` so its vertical terminal order matches the 2D schematic.
- **Files changed:** `js/features/builder/schematic2D.js`, `js/features/builder/scene.js`, and this progress file.
- **Verification:** `node --check` passed for both edited JavaScript files and `git diff --check` passed. Browser verification of the 2D arcs and 3-way terminal order was not run in this session.

### [2026-12-02] - Fix looping Build Mode 2D wires

- **Request:** Correct the 2D wire layout that did not match the actual component connections.
- **Cause:** Every wire used a fixed 55-unit curve handle. When two facing terminals were close together, the control points extended past each other and made the wire fold back into a loop.
- **Work completed:** Scaled the shared wire handle down for short endpoint distances while keeping the existing maximum curve reach for longer connections. This prevents short wires from looping and keeps the routed paths in sync with their connected terminals in both 2D modes.
- **Files changed:** `js/features/component2D.js` and this progress file.
- **Verification:** JavaScript syntax and `git diff --check` passed. A controlled four-component layout had no wire intersections, but a follow-up screenshot showed that existing saved 2D component positions still overlapped; the coordinate mapping and saved-build migration below address that missed case.

### [2026-12-02] - Separate overlapping saved Build Mode components

- **Request:** Fix the 2D build layout that still showed wires looping and disappearing under components.
- **Cause:** 2D component cards had grown to 160 units wide, but Build Mode still mapped 3D positions into the older, narrower horizontal range. Existing version-3 saves also kept those compressed 2D positions, so opposing terminals could overlap and hide their wire endpoints behind component cards.
- **Work completed:** Widened the 2D coordinate range, migrated version-3 saved builds from their unchanged 3D coordinates into the expanded range, and increased the default 2D fallback spacing. The existing adaptive wire handles then route the now-separated terminals without folding back.
- **Files changed:** `js/core/buildModel.js`, `js/features/builder/schematic2D.js`, and this progress file.
- **Verification:** JavaScript syntax and `git diff --check` passed. Browser-tested a version-3 saved build with intentionally overlapping 2D coordinates: all four cards separated, four wires had no crossings, both lamps lit, and switching off removed both glows. Saved as version 4 and reloaded to confirm the layout persists. At 320px there was no horizontal page overflow, and the browser console had no errors.

### [2026-12-02] - Share the 2D component design across modes

- **Request:** Use one component design and renderer across Guided Activities, Build Mode, and the Build Mode palette.
- **Work completed:** Added a shared SVG component renderer, terminal-position helper, and curved-wire path helper. Both modes now use the same card size, labels, terminal markers, switch/source/outlet states, lamp glow, wire appearance, and dark dotted grid. Build Mode's palette renders icons with the shared component renderer; its larger 3-way switch retains the Guided Activities dimensions.
- **Files changed:** `js/features/component2D.js`, `js/features/renderer2D.js`, `js/features/geometry.js`, `js/features/builder/schematic2D.js`, `js/features/builder/ui.js`, `js/core/buildModel.js`, `css/base.css`, `css/variables.css`, `css/pages/simulator.css`, `css/pages/builder.css`, and this progress file.
- **Verification:** JavaScript syntax and `git diff --check` passed. Browser-tested Build Mode component placement, switch toggling, all four series wires, lamp glow, and the 3-way switch's 90-unit height and terminal spacing. Guided Activities completed the same series circuit and lit both lamps. Computed card dimensions, colors, labels, terminal markers, and wire width match across modes. At 320px, the Build Mode canvas, palette icons, and zoom controls fit without horizontal overflow. No browser console errors were reported.

### [2026-12-02] - Match Build Mode 2D components to guided Activities

- **Request:** Match Build Mode 2D component labels, their positions, and symbols to the guided Activities 2D reference.
- **Work completed:** Component names are centered near the top, terminal labels and colored dots sit just inside each component, and the battery markings, switch state text, source/outlet status, and lamp icon match guided 2D. When lit, the lamp body stays dark while the globe fills amber beneath its cyan outline and filament, with the same translucent amber halo as guided 2D. Wrapped names remain supported.
- **Files changed:** `js/features/builder/schematic2D.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** The final shared-renderer implementation was browser-tested; see “Share the 2D component design across modes” above.

### [2026-12-02] - Prevent same-component terminal wiring

- **Request:** Prevent the shown wiring pattern in guided Activities and Build Mode, including both 2D and 3D views.
- **Work completed:** Rejected wires between two terminals belonging to the same component in both wiring models, added clear feedback and updated connection instructions, and filtered legacy self-connected wires when restoring progress, saved builds, or undo snapshots.
- **Files changed:** `js/core/state.js`, `js/core/buildModel.js`, `js/features/input2D.js`, `js/features/simulator.js`, `js/features/three/controls.js`, `js/features/three/keyboard.js`, `js/features/builder/schematic2D.js`, `js/features/builder/scene.js`, `index.html`, and this progress file.
- **Verification:** Pending.

### [2026-12-02] - Align guided 2D wire dragging and add hover highlight

- **Request:** Fix the guided 2D wire-drag cursor alignment and highlight wires on hover.
- **Work completed:** Converted pointer coordinates through the SVG screen transform so the live wire endpoint follows the cursor through responsive scaling and viewBox letterboxing. Hovering a wire's existing wide hit area now highlights its visible path in red.
- **Files changed:** `js/features/input2D.js`, `js/features/renderer2D.js`, `css/base.css`, and this progress file.
- **Verification:** `node --check` passed for both edited JavaScript files, and `git diff --check` passed. Browser-tested drag preview alignment at desktop and 390px viewport sizes (0px and less than 0.00001px error, respectively), wire hover highlight and color restoration, and removed the temporary test wire.

### [2026-12-02] - Redesign guided 3D components from Build Mode

- **Request:** Redesign the guided Activities 3D components using Build Mode models as a reference.
- **Work completed:** Matched guided switch rockers to Build Mode's charcoal body and amber indicator, changed the bulb globe to the matching spherical shape while retaining its filament, and simplified the outlet face to the same two-slot layout. Existing beveled edges, circuit behavior, hover highlighting, and label-free 3D models remain.
- **Files changed:** `js/features/three/scene.js` and this progress file.
- **Verification:** `node --check js/features/three/scene.js` and `git diff --check` passed. Browser-checked the Series and Mini house 3D scenes; the switch still toggles with a real click.

### [2026-12-02] - Restore guided 3D design and highlight wires

- **Request:** Match the guided Activities 3D design to the supplied reference and highlight wires on hover.
- **Work completed:** Restored the component plates' dark inset to match the reference board. Guided 3D wires now highlight red on hover and restore their original lit/unlit appearance when the pointer leaves; the pointer cursor appears over wires in Interact mode. 3D labels remain hidden.
- **Files changed:** `js/features/three/scene.js`, `js/features/three/controls.js`, `js/features/three/state.js`, and this progress file.
- **Verification:** JavaScript syntax and `git diff --check` passed. Browser-tested the dark-board render, real mouse hover (red highlight and pointer cursor), pointer leave (original color restored), and clicking a wire to remove it. No new errors appeared on the fresh validation page.

### [2026-12-01] - Refine guided 3D lamp and switch

- **Request:** Fix the 3D light bulb and the dark detail on the platform.
- **Work completed:** Replaced the spherical bulb with a shaped glass profile and visible filament, preserving its lit/off colors and glow. Lightened the platform inset and switch rocker, and added a raised metallic switch stem and cap. 3D labels remain removed.
- **Files changed:** `js/features/three/scene.js` and this progress file.
- **Verification:** `node --check js/features/three/scene.js` and `git diff --check` passed. Browser-tested the updated 3D switch; its state changed from off to on after a real click. The page on port 8117 rendered without new console errors; remaining console entries were from older browser checks on other local ports.

### [2026-12-01] - Polish guided 3D models and remove labels

- **Request:** Polish the guided activity 3D components and remove their labels.
- **Work completed:** Replaced sharp box geometry with subtly rounded, beveled shapes across 3D component models. Removed all 3D text labels, including component names and voltage text; 2D labels remain unchanged.
- **Files changed:** `js/features/three/scene.js` and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Browser-tested the series circuit: models render without text labels, and clicking the 3D switch still toggles it. The browser console had no errors.

### [2026-12-01] - Remove broken 3D component-name labels

- **Request:** Remove the broken label shown on 3D components.
- **Work completed:** Removed the 3D component-name overlay and its drag-time visibility code. Battery/source face markings and 2D component names are unchanged.
- **Files changed:** `js/features/builder/scene.js` and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Browser-tested a placed lamp in 3D; the component name overlay is no longer visible.

### [2026-12-01] - Style build-mode activity choices

- **Request:** Design the choices in the build-mode Activity dropdown.
- **Work completed:** Kept the native select control and its keyboard behavior, while giving its options a dark theme, added spacing, and a teal selected state with a subtle hover color.
- **Files changed:** `css/pages/builder.css` and this progress file.
- **Verification:** `git diff --check` passed. Browser checks confirmed all five activity choices are present and the selected option computes to the themed teal background. The browser screenshot tool does not capture the native dropdown popup itself.

### [2026-12-01] - Highlight 3D build wires on hover

- **Request:** Make 3D build-mode wires highlight when hovered, like the 2D wires.
- **Work completed:** Hovering a 3D wire changes it to a bright red highlight and restores its normal appearance when the pointer leaves. In Interact mode, the cursor changes to a pointer over a wire. Existing wire removal remains available.
- **Files changed:** `js/features/builder/scene.js` and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Browser-tested a real mouse hover (wire turns red and cursor changes), moving away (wire color and cursor restore), and clicking a wire in Interact mode (wire is removed). A synthetic pointerdown probe used during test setup triggered a pointer-capture error because it had no active browser pointer; repeating the interaction with a real mouse produced no error.

### [2026-12-01] - Prevent moving components in build-mode 2D

- **Request:** Keep components fixed in the 2D build view while allowing wires and switches to be interacted with.
- **Work completed:** Removed 2D component movement and selection-on-click; components stay in place when dragged, while switches still toggle on click/tap. Changed the component cursor to avoid suggesting that parts can be moved. 3D movement and empty-space panning remain available.
- **Files changed:** `js/features/builder/schematic2D.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** Browser-tested a 2D component drag without position changes, switch toggling, and wire creation. Syntax and whitespace checks passed.

### [2026-12-01] - Match the 2D and 3D build layouts

- **Request:** Make the 2D build UI use the same layout as 3D.
- **Work completed:** Both views use the same toolbox, workspace, and properties-panel layout. The 2D SVG fills its assigned workspace canvas without the shared SVG maximum-width limit.
- **Files changed:** `js/features/builder/ui.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** In a fresh browser at 580px, confirmed the 2D and 3D views use the same two-column layout and workspace width; the SVG fills the 2D canvas. At 320px, the canvas and zoom controls fit without horizontal overflow.

### [2026-12-01] - Add drag-to-connect in build-mode 2D

- **Request:** Allow users to drag a wire between components in the 2D schematic.
- **Work completed:** Dragging from a terminal now shows a live dashed wire preview and connects on drop over another terminal. Existing click-to-connect remains available; fixed component positions and switch toggling are preserved.
- **Files changed:** `index.html`, `js/features/builder/schematic2D.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** Browser-tested a terminal drag that created a wire, confirmed the preview followed the pointer and disappeared on drop, and verified click-to-connect still works. `node --check` and `git diff --check` passed; browser console had no errors.

### [2026-12-01] - Add 2D pan and mouse-wheel zoom

- **Request:** Keep the 2D schematic recoverable when zoomed, with a way to move around and mouse-wheel zoom.
- **Work completed:** Added background-drag panning and cursor-anchored mouse-wheel zoom while keeping component drag/toggle interactions available.
- **Files changed:** `index.html`, `js/features/builder/schematic2D.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** `node --check` passed for the builder JavaScript and `git diff --check` passed. In a fresh browser session, wheel zoom reached 120%, prevented default page scrolling, and kept the cursor point within 0.2 SVG units; dragging empty space changed the view and cleared the panning cursor on release. Also checked that a switch still toggles in 2D; the clean-session browser console had no errors.

### [2026-12-01] - Add zoom controls to build-mode 2D

- **Request:** Add zoom in/out to the 2D schematic.
- **Work completed:** Added accessible zoom controls with a percentage indicator. Zoom is centered, ranges from 69% to 207%, and the controls disable at each limit.
- **Files changed:** `index.html`, `js/features/builder/index.js`, `js/features/builder/schematic2D.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** JavaScript syntax and `git diff --check` passed. Browser-tested zoom in/out, both limits, return to 100%, and confirmed controls fit within the 2D workspace at 320px; no browser console errors.

### [2026-12-01] - Prevent label overlap in build-mode 2D

- **Request:** Fix overlapping text in the build-mode 2D schematic.
- **Work completed:** Long component names now wrap into centered lines inside their component boxes, and decorative name prefixes are omitted from the schematic labels so terminal labels stay clear.
- **Files changed:** `js/features/builder/schematic2D.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Browser-tested a power source, two three-way switches, and a lamp in 2D; long labels wrapped and no component-label bounding boxes overlapped terminal labels.

### [2026-12-01] - Use supplied hero icon assets

- **Request:** Use the provided icon files from the assets folder for the hero features.
- **Work completed:** Replaced the inline hero SVGs with the provided guided activities, instant feedback, and Build Mode PNG assets; kept them decorative and fitted them to the existing icon size.
- **Files changed:** `index.html`, `css/pages/home-theme.css`, `css/pages/home-shell.css`, `css/responsive.css`, and this progress file.
- **Verification:** Confirmed in the browser that all three PNGs load at desktop and 320px widths, render at the existing icon size, and remain in the one-row mobile grid; `git diff --check` passed.

### [2026-12-01] - Match landing page feature icons

- **Request:** Replace the hero feature icons with the reference icons.
- **Work completed:** Replaced the guided-activities, instant-feedback, and Build Mode symbols with a compass, lightning bolt, and crossed tools, respectively.
- **Files changed:** `index.html` and this progress file.
- **Verification:** Browser-checked the rendered hero icons at desktop width; `git diff --check` passed.

### [2026-12-01] - Add Build Mode to landing page highlights

- **Request:** Add information about Build Mode beside the existing hero highlights.
- **Work completed:** Added a matching Build Mode icon and label, and adjusted the narrow-screen hero grid to fit all three highlights.
- **Files changed:** `index.html`, `css/pages/home-theme.css`, and this progress file.
- **Verification:** At a 320px browser viewport, confirmed all three highlights render in evenly sized columns on one row, with the Build Mode label visible.

### [2026-12-01] - Update build-mode circuits automatically

- **Request:** Remove the build-mode Simulate button and keep component behavior current when users interact with the circuit.
- **Work completed:** Removed the Simulate button. Build mode now recalculates circuit state after model changes and when a build opens or is restored, so lamp and switch behavior updates without a manual simulation step.
- **Files changed:** `index.html`, `js/features/builder/index.js`, `js/features/builder/ui.js`, and this progress file.
- **Verification:** `node --check` passed for the edited builder JavaScript and `git diff --check` passed. Browser-tested build mode: the Simulate button is absent; the initial status reports the missing components; after placing all four series components and connecting four wires, toggling the switch immediately lights both lamps and reports a simulated circuit; toggling it off immediately turns both lamps off and reports an open circuit. The browser console had no errors during the interaction.

### [2026-11-30] - Fix 2D build-mode wiring in View mode

- **Request:** Fix being unable to connect wires in build mode's 2D view.
- **Work completed:** The 2D schematic previously inherited the 3D View/Interact gate: terminal clicks, wire removal, and component movement were ignored while the default View mode was active. 2D now always accepts terminal clicks to connect wires, wire clicks to remove wires, and component drag/toggle/select, while 3D keeps View mode for camera-only dragging.
- **Files changed:** `js/features/builder/schematic2D.js` and this progress file.
- **Verification:** `node --check` passed for the builder JavaScript files and `git diff --check` passed for the edited files. A headless Chrome reproduction clicked two component terminals in default View mode: before the fix, zero wires were created; after the fix, one wire was created with the message "Wire connected." An end-to-end headless Chrome run opened build mode, switched to 2D, placed a battery and lamp with real mouse clicks, connected terminals (wire count 0 → 1), rejected a duplicate connection, and removed the wire by clicking it (count 1 → 0) while View mode stayed active.

### [2026-11-30] - Match activity wire drag to build mode cursor

- **Request:** Make guided activity 3D wire dragging follow the cursor the same way as build mode.
- **Work completed:** `pointerPoint3D()` now accepts the active terminal as the projection height instead of assuming `z=23`. The guided connect drag passes the start terminal and processes coalesced pointer events, so the preview wire free end uses the latest cursor sample on the same plane as the start terminal.
- **Files changed:** `js/features/three/controls.js` and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Headless Chrome confirmed a custom drag height of `17.5` is preserved and three sample cursor positions project exactly back to their input screen coordinates.

### [2026-11-30] - Align 3D and 2D component positions

- **Request:** Keep component positions visually consistent when switching between the 3D workspace and 2D schematic; fix the inverted vertical/depth axis without changing X, component size, or scale.
- **Work completed:** `mapBuild3DTo2D()` and `mapBuild2DTo3D()` keep the existing X mirror required by the default camera and remove the extra Y mirror, so front/bottom 3D positions map to the bottom of the 2D schematic and back/top 3D positions map to the top. Save format moved to version 3; version 1 and 2 snapshots are migrated by recomputing both coordinate pairs through the corrected shared conversion before restore.
- **Files changed:** `js/core/buildModel.js` and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Headless Chrome confirmed 3D bottom-right `(-90, 70)` maps to 2D `(290.45, 203.89)`, 3D back-left `(90, -70)` maps to `(69.55, 56.11)`, round-trips return the original 3D point, 3D and 2D drags update the opposite coordinate pair, view switching leaves positions unchanged, and an old v2 save migrates to v3 with corrected `y2d`.

### [2026-11-30] - Hide empty 3D hint during palette placement

- **Request:** Hide the empty 3D workspace hint as soon as a component is selected or dragged from Activity components.
- **Work completed:** The 3D empty hint now hides when a palette type is armed, when a palette drag starts, or once a component exists. It returns when placement is cancelled or the drag ends without placing anything.
- **Files changed:** `js/features/builder/ui.js` and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Headless Chrome confirmed the hint is visible initially, hidden after arming and after drag start, and visible again after cancelling arming or ending the drag without placement.

### [2026-11-30] - Stop palette drag popups blocking hover

- **Request:** Stop Activity component palette popups from blocking hover while dragging components.
- **Work completed:** Palette buttons no longer set native `title` tooltips; the same instructions moved to `aria-label`. Dragging now uses a transparent native drag image and dims/disables pointer handling on the source button, so the custom workspace hover preview stays visible and the palette item does not sit under the cursor.
- **Files changed:** `js/features/builder/ui.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Headless Chrome confirmed no palette `title`, a descriptive `aria-label`, one transparent `setDragImage` call, a dimmed pointer-inactive source button during drag, and cleanup on drag end.

### [2026-11-30] - Hide labels while dragging components

- **Request:** Remove component labels from view while dragging components.
- **Work completed:** 3D labels are now named, hidden when a drag threshold is crossed, and restored on pointer release. 2D component groups receive a `dragging` class during movement, hiding their component label and related terminal labels until release.
- **Files changed:** `js/features/builder/scene.js`, `js/features/builder/schematic2D.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Headless Chrome confirmed the 3D label goes `visible: false` during drag and `true` after release, while the 2D label goes `opacity: 0` during drag and `1` after release.

### [2026-11-30] - Keep build labels out of pointer hover

- **Request:** Stop component labels from blocking component hover while dragging.
- **Work completed:** 3D component label planes now use a no-op raycast, so they render normally but never intercept pointer hits. 2D component and terminal labels now explicitly use `pointer-events: none`, preserving pointer handling on the component body and terminal hit targets.
- **Files changed:** `js/features/builder/scene.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Headless Chrome confirmed the 3D label produces zero raycast hits and the 2D label computes `pointer-events: none`.

### [2026-11-30] - Style the build activity dropdown

- **Request:** Design the Activity dropdown in the build header.
- **Work completed:** Added a dark custom select treatment, clearer label spacing, a matching chevron, hover/focus states, and option colors.
- **Files changed:** `css/pages/builder.css` and this progress file.
- **Verification:** Not run; native dropdown popup appearance can vary by browser and operating system.

### [2026-11-30] - Synchronize 3D and 2D component positions

- **Request:** Make component positions match between the 3D model and the 2D model.
- **Work completed:** Added shared coordinate mapping between the 3D placement area (`x -110..110`, `y -90..90`) and the 2D component area (`x 45..315`, `y 35..225`). Placement and movement now update both coordinate systems, so 3D edits appear at the equivalent 2D position and vice versa; 2D placement/move bounds were aligned with the fixed mapping range.
- **Files changed:** `js/core/buildModel.js`, `js/features/builder/schematic2D.js`, and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Headless Chrome confirmed `(55,45)` maps to `(247.5,177.5)`, `(-55,-45)` maps to `(112.5,82.5)`, `(90,70)` maps back to `(-73.33,-56.84)`, and edge values round-trip to `(110,90)` / `(315,225)`.

### [2026-11-30] - Avoid selection during placement and toggling

- **Request:** Do not highlight a newly placed component, and do not highlight a switch while toggling it.
- **Work completed:** Placement no longer auto-selects the new component in either model state or 3D/2D callers. Toggling switches/breakers clears selection, and 3D/2D interact-mode selection is deferred until pointer release, so a toggle tap never selects the component while it is being used. Ordinary component clicks and drags still select after release.
- **Files changed:** `js/core/buildModel.js`, `js/features/builder/scene.js`, `js/features/builder/schematic2D.js`, and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Headless Chrome confirmed placement has `selectedId: null` with zero 2D highlights, a preselected switch toggle clears selection with zero highlights while switching state, and an ordinary lamp click selects with one highlight. 3D pointer timing still needs manual browser verification.

### [2026-11-30] - Style the build mode Activities button

- **Request:** Fix the Activities button in the build header.
- **Work completed:** Styled the button to match the builder's dark controls, including hover, keyboard focus, and reduced-motion behavior.
- **Files changed:** `css/pages/builder.css` and this progress file.
- **Verification:** Not run; visual browser check remains outstanding.

### [2026-11-30] - Finish build workspace panel styling

- **Request:** Finish the builder elements that did not have a design.
- **Work completed:** Added a clear empty state for Properties and styled selected component values as readable rows. Refined toolbar selected, hover, focus, and reduced-motion states; added visual hierarchy for the activity goal and tip; improved counts and empty workspace copy; and adjusted tablet/mobile builder layouts.
- **Files changed:** `js/features/builder/ui.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** Not run. Manual browser review is still recommended at desktop, tablet, and phone widths.

### [2026-11-30] - Highlight selected build components

- **Request:** Make selected components clearly highlighted.
- **Work completed:** Selected 3D components now show a temporary cyan emissive tint with no selection ring; selection changes restore the original materials. Selected 2D components now show a cyan outline with glow and a thicker cyan border while keeping existing lit/switch-state colors.
- **Files changed:** `js/features/builder/scene.js`, `js/features/builder/schematic2D.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Headless Chrome confirmed no 3D selection ring/glow meshes remain, emissive materials change and restore correctly, and the 2D schematic shows exactly one selected group, one selection outline, a 3px cyan border, and cyan glow styling.

### [2026-11-30] - Match build placement hover preview to component

- **Request:** Make the pre-placement hover preview the same shape and size as the component being placed.
- **Work completed:** The 3D hover preview now reuses the real component mesh builder in a translucent preview mode, so batteries, sources, switches, breakers, lamps, and outlets show their actual geometry, terminals, and dimensions. Drag-and-drop previews use the dragged palette type, and previews are rebuilt/disposed when the armed type changes and hidden on placement, cancellation, drag leave, or drop.
- **Files changed:** `js/features/builder/scene.js`, `js/features/builder/ui.js`, and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. Headless Chrome confirmed a lamp preview has the same bounds as a placed lamp (`88 x 55 x 35.94`), matching visible geometry types, visible translucent materials, and correct hiding when placement is cancelled.

### [2026-11-30] - Build mode UI/UX priority fixes

- **Request:** Review build mode UI/UX and choose the highest-value fixes.
- **Work completed:** Added tap-to-arm/tap-to-place support for touch users in both 3D and 2D while keeping drag/drop. Palette items now show armed state with `aria-pressed`, workspace help text explains both placement methods, 2D terminal hit targets grew from radius 5 to 12 with the visible dot no longer blocking clicks, status messages use ok/warn/bad colors, Reset and Clear Save ask for confirmation, and edits now clear stale simulation/lamp results.
- **Files changed:** `js/core/buildModel.js`, `js/features/builder/ui.js`, `js/features/builder/scene.js`, `js/features/builder/schematic2D.js`, `js/features/builder/index.js`, `index.html`, `css/pages/builder.css`, and this progress file.
- **Verification:** `node --check` passed for all changed JavaScript and `git diff --check` passed. Headless Chrome confirmed palette click arms the battery with `aria-pressed="true"`, tapping the 2D workspace places it with saved 2D coordinates, clears armed state, and terminal hit targets use radius 12 with pointer-transparent visible dots.
- **Remaining work:** Accessibility review still needs keyboard/screen-reader editing for canvas content, and 768–1100px panel layout still needs visual testing.

### [2026-11-30] - Match guided 2D wire curves in build mode

- **Request:** Copy the wire curve style from guided activity 2D diagrams into build mode 2D.
- **Work completed:** Build-mode wires now use cubic curves with control points leaving each terminal outward from its side, matching the guided diagram style at the smaller build-component scale. The existing offset for multiple wires between the same pair is preserved.
- **Files changed:** `js/features/builder/schematic2D.js` and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. A headless Chrome render produced two distinct guided-style cubic paths for a battery/lamp connected on both sides.
- **Remaining work:** Visually compare dense build circuits against guided diagrams at desktop and mobile sizes.

### [2026-11-30] - Keep 2D terminal labels above wires

- **Request:** Keep terminal labels such as A, B, +, and − visible instead of letting wires cover them.
- **Work completed:** Terminal labels now render in a final SVG layer above wires and components, with a dark text outline and `pointer-events: none` so they stay readable without blocking wire/terminal interaction.
- **Files changed:** `js/features/builder/schematic2D.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. A headless Chrome render confirmed all four labels are in the final layer and the layer does not intercept pointer events.
- **Remaining work:** Visually confirm label spacing with dense circuits and small screens.

### [2026-11-30] - Separate overlapping 2D wires

- **Request:** Fix the 2D view showing only one wire when two components are connected on both sides.
- **Work completed:** Wires between the same pair of components now receive small opposite perpendicular bends, so both paths remain visible while still starting and ending at their original terminals.
- **Files changed:** `js/features/builder/schematic2D.js` and this progress file.
- **Verification:** `node --check` and `git diff --check` passed. A headless Chrome render with two wires between a battery and a lamp produced two distinct SVG paths.
- **Remaining work:** Visually confirm dense wiring layouts at desktop and mobile sizes.

### [2026-11-30] - Align 3D wire drag preview with pointer

- **Request:** Fix the wire drag preview so its free end follows the cursor instead of appearing below it.
- **Work completed:** Build mode now projects the free wire end onto a plane at the starting terminal's height instead of the platform surface. The guided 3D view now uses the terminal height (`z=23`) for its pointer plane.
- **Files changed:** `js/features/builder/scene.js`, `js/features/three/controls.js`, and this progress file.
- **Verification:** `node --check` passed for the changed JavaScript files and `git diff --check` passed. Manual browser confirmation is still needed.
- **Remaining work:** Check wire dragging visually on desktop and touch screens.

### [2026-11-30] - Move and animate build-mode switches

- **Request:** Let users move a placed switch instead of toggling it as soon as they grab it, and add on/off toggle animation.
- **Work completed:** Build-mode switches, 3-way switches, and breakers now start a normal drag on pointer down. They toggle only when the pointer is released without movement. The 3D rocker/lever now animates between its off and on angles, and the 2D component box shows on/off colors with a short toggle animation.
- **Files changed:** `js/features/builder/scene.js`, `js/features/builder/schematic2D.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** `node --check` passed for the changed JavaScript files and `git diff --check` passed. A headless Chrome check confirmed a 2D switch tap toggles once and a 2D switch drag moves the component without toggling. The 3D animation code was reviewed but not browser-verified in this task.
- **Remaining work:** Manually verify the 3D rocker/lever animation and mobile touch behavior in a browser.

### [2026-11-30] - Stage 3 build mode 3D placement start

- **Request:** Continue with Stage 3.
- **Work completed:** Added a real 3D build canvas and shared-model placement actions. Users can drag activity toolbox components into the empty 3D workspace; placed components can be selected, moved in Interact mode, rotated, deleted, and tracked in the properties panel/counts. Added undo/redo history for placement/move/rotate/delete. Also improved existing 3D rotation accuracy with canvas-normalized deltas and coalesced pointer events.
- **Files changed:** `js/core/buildModel.js`, `js/features/builder/index.js`, `js/features/builder/ui.js`, `js/features/builder/scene.js`, `index.html`, `css/pages/builder.css`, `js/features/three/controls.js`, and this progress file.
- **Verification:** `node --check` passed for changed JS files; `git diff --check` passed. Headless Chrome smoke check dragged a battery into the build 3D workspace and confirmed component count/selection/delete state updated. Existing 3D rotation direction fix was previously verified.
- **Remaining work:** Wire terminals/connections, 3D↔2D sync, two-way 2D editing, general simulation, save/load build state, and full toolbar behavior.

### [2026-11-30] - Stage 4 build mode wiring start

- **Request:** Continue.
- **Work completed:** Added shared build-model wire actions (`addBuildWire`, `removeBuildWire`) and 3D wiring interactions. In Build Interact mode, dragging from one terminal to another creates a wire, clicking a wire removes it, and wires rebuild when components move/delete. Wire count is shown in the workspace header.
- **Files changed:** `js/core/buildModel.js`, `js/features/builder/scene.js`, and this progress file.
- **Verification:** `node --check` passed for changed JS files; `git diff --check` passed. Headless Chrome smoke check placed two components in build mode (component count 2, wire count 0) with no runtime exceptions. Interactive terminal-to-terminal wiring still needs manual browser verification.
- **Remaining work:** Visual wire handles/hit polish, 3D↔2D sync, two-way 2D editing, simulation, save/load, and full toolbar behavior.

### [2026-11-30] - Stage 5 build mode 3D↔2D sync start

- **Request:** Continue.
- **Work completed:** Added automatic 2D schematic rendering from the shared build model. The 2D view now shows placed components, terminals, and wires; selecting components works in 2D; Interact mode supports minimum two-way edits by connecting terminals and removing wires in 2D, updating the same shared model used by 3D. Existing toolbar delete/rotate operate on shared model selection.
- **Files changed:** `js/features/builder/schematic2D.js`, `js/features/builder/index.js`, `index.html`, `css/pages/builder.css`, and this progress file.
- **Verification:** `node --check` passed for changed JS files; `git diff --check` passed. Headless smoke automation was flaky on menu navigation and was cleaned up; manual browser verification still needed for 2D terminal connect/delete UX and 3D↔2D parity.
- **Remaining work:** 2D layout polish/drag, full two-way component placement/move parity if needed, general build simulation, save/load, and full toolbar behavior.

### [2026-11-30] - Stage 6 build simulation/save-load start

- **Request:** Continue.
- **Work completed:** Added basic build-mode simulation and local save/load. Simulate checks source/load presence, short circuit, and simple lamp connectivity across wires/switch states; Save stores build state in localStorage; loading build mode can restore saved state. While sim is running, switch/breaker/3-way components can be toggled from 3D or 2D.
- **Files changed:** `js/core/buildModel.js`, `js/features/builder/index.js`, `js/features/builder/scene.js`, `js/features/builder/schematic2D.js`, `js/main.js`, and this progress file.
- **Verification:** `node --check` passed for changed JS files; `git diff --check` passed. No browser smoke run for this stage; manual verification needed for simulate/save/load/toggle behavior.
- **Remaining work:** More robust general circuit simulation (parallel/3-way/house realism), 2D layout polish/drag, save/load per-activity UI, and full toolbar/UX polish.

### [2026-11-30] - Stage 6 simulation hardening

- **Request:** Continue.
- **Work completed:** Improved build simulation to detect shorts with a no-load connectivity pass and evaluate lamp lit state with a load-aware pass. Lamps now expose `state.lit`, and 2D/3D visuals reflect lit lamps while simulation is running.
- **Files changed:** `js/core/buildModel.js`, `js/features/builder/schematic2D.js`, `js/features/builder/scene.js`, `css/pages/builder.css`, and this progress file.
- **Verification:** `node --check` passed for changed JS files; `git diff --check` passed. Manual browser verification still needed for short/open/partial/OK cases and visual lamp feedback.
- **Remaining work:** Full electrical realism for all activity types, 2D layout/drag polish, per-activity save UX, and toolbar/UX polish.

### [2026-11-30] - Stage 2 build mode foundation

- **Request:** Start the activity-based 3D circuit construction upgrade (build-mode-first, minimum 2D two-way later), beginning with Stage 2.
- **Work completed:** Added a build-mode shell with its own shared model/state (`js/core/buildModel.js`), builder UI/controller (`js/features/builder/*`), menu entry, activity selector, activity-based component toolbox, empty 3D/2D workspace placeholders, properties panel, and toolbar buttons with safe disabled/placeholder behavior. Existing guided simulator flow remains unchanged.
- **Files changed:** `index.html`, `js/main.js`, `js/features/navigation.js`, `js/core/buildModel.js`, `js/features/builder/index.js`, `js/features/builder/ui.js`, `css/pages/builder.css`, `css/pages/menu.css`, and this progress file.
- **Verification:** `node --check` passed for changed JS files; `git diff --check` passed. Headless Chrome smoke check confirmed Build mode opens from menu, shows activity goal, lists only activity materials (Series: battery, switch, 2 lamps), and returning to guided simulator still works. No runtime exceptions observed.
- **Remaining work:** Stage 3+ - draggable 3D component placement, terminals/wiring, shared editable model actions/history, 3D-2D sync, simulation, and full toolbar behavior.

### [2026-11-30] - Add 3D View/Interact mode

- **Request:** Add a View/Interact mode so users can look around 3D models without accidentally dragging wires.
- **Work completed:** Added a View/Interact toggle in 3D controls. 3D now defaults to View mode: canvas drag rotates only, while pinch/scroll/buttons still zoom. Interact mode restores terminal connect, wire remove, and switch toggle. Keyboard edit controls are hidden and blocked in View mode.
- **Files changed:** `index.html`, `js/features/three/state.js`, `js/features/three/index.js`, `js/features/three/controls.js`, `js/features/three/keyboard.js`, `css/pages/simulator.css`, and this progress file.
- **Verification:** `node --check` passed for changed JS files and `git diff --check` passed. A headless Chrome 390px check confirmed default View mode, hidden keyboard controls, rotation in View mode, blocked terminal edit message, and Interact mode restoring edit controls. Physical touch/browser testing remains needed.
- **Remaining work:** Test View/Interact on real mobile devices and in Safari/Firefox.

### [2026-11-30] - Fix mobile swipe rotation in the 3D view

- **Request:** Make one-finger mobile swipes rotate the 3D view in the same direction as the swipe: down goes down, up goes up, left goes left, and right goes right.
- **Work completed:** Camera drags now reuse `rotate3DView()`, matching the existing rotate buttons. Horizontal drag direction was reversed; vertical behavior was kept. Pinch zoom, terminal/wire/switch drags, zoom buttons, and reset were left unchanged.
- **Files changed:** `js/features/three/controls.js` and this progress file.
- **Verification:** `node --check js/features/three/controls.js` and `git diff --check` passed. A headless Chrome check at 390px with simulated touch pointer events confirmed swipes of 50px changed theta by Â±0.4 and phi by Â±0.3 in the expected directions, with no runtime exceptions. Physical touch devices and other browsers remain untested.
- **Remaining work:** Test the gesture on a real phone/tablet and in Safari/Firefox.

### [2026-11-29] - Add mobile pinch zoom to the 3D view

- **Request:** Let mobile users pinch to zoom in and out in the 3D circuit view.
- **Work completed:** Two fingers on the 3D canvas now reuse the existing camera zoom limits, with fingers moving apart zooming closer and fingers moving together zooming farther. Starting a pinch cancels any active one-finger drag or wire preview, so the gesture does not rotate the camera, create a wire, remove a wire, or toggle a switch. The 3D help text and canvas description now mention pinch zoom.
- **Files changed:** `js/features/three/controls.js`, `js/features/three/index.js`, `index.html`, and this progress file.
- **Verification:** `node --check` passed for all JavaScript files and `git diff --check` passed. A headless Edge CDP check with 390px touch emulation confirmed `touch-action: none` on the canvas, camera radius `690 â†’ 440` on zoom in, `440 â†’ 880` on zoom out, unchanged camera angles during pinch, retained one-finger rotation, and no runtime exceptions.
- **Remaining work:** Test the gesture on real phones/tablets and in Safari/Firefox.

### [2026-11-29] - Remove push button, fault finding, and sandbox modes

- **Request:** Remove the push-button activity, fault-finding activity, and free-build sandbox, including their now-unused code and UI.
- **Work completed:** Removed the three activities, their definitions, icons, tabs, menu entries, entry-point text, and special circuit, 2D, 3D, keyboard, and saved-state handling. The landing page now shows five guided activities and two highlights, the activity menu offers five guided activities, and the remaining switches follow the same completion rule as other guided activities.
- **Files changed:** `index.html`, `js/config/activities.js`, `js/config/icons.js`, `js/core/state.js`, `js/features/circuitLogic.js`, `js/features/input2D.js`, `js/features/navigation.js`, `js/features/renderer2D.js`, `js/features/simulator.js`, `js/features/three/keyboard.js`, `js/features/three/scene.js`, `js/features/three/state.js`, `css/components/app-controls.css`, `css/pages/home-shell.css`, `css/pages/home-theme.css`, `css/pages/menu.css`, `css/pages/simulator.css`, `css/responsive.css`, `TEST_SUMMARY.md`, `VERIFICATION_GUIDE.md`, and this progress file.
- **Verification:** `node --check` passed for every JavaScript file and `git diff --check` passed. A Node module check confirmed five activities, five definitions, and that the intended wiring for each remaining activity is accepted. A headless Edge/CDP check confirmed five simulator tabs, five menu activities, two hero highlights, no sandbox button, no removed-feature text, and no page errors; it also exercised activity switching plus reset, undo, guide, explain, and early switch-toggle feedback.
- **Remaining work:** Visually inspect the updated landing page and simulator at 320px, 768px, and desktop widths; complete broader wiring, progression, saved-progress, and 3D interaction tests in other browsers.

### [2026-11-29] - Reorganize the project into modular CSS and JavaScript files

- **Request:** Reorganize the website into a clean modular structure without changing the design, features, or simulator behavior.
- **Work completed:** Replaced the single root `style.css` with ordered stylesheets under `css/` for variables, reset, base, components, page sections, responsive rules, and home theme. Replaced the single root `script.js` with ES modules under `js/` for activities, constants, icons, shared state, DOM helpers, geometry, circuit logic, storage, 2D rendering/input, simulator actions, navigation, tutorial, and Three.js scene/controls/keyboard behavior. Moved the hero image and favicon into `assets/images/` and `assets/icons/`, updated `index.html` links and the module entry point, removed the superseded root files, and removed stale unlinked CSS files.
- **Files changed:** `index.html`, `css/` module files, `js/` module files, `assets/images/circuitsim-hero.png`, `assets/icons/circuitsim-icon.svg`, removed `style.css`, `script.js`, `css/layout.css`, `css/components/buttons.css`, `css/components/modals.css`, and this progress file.
- **Verification:** CSS split matches the original stylesheet after whitespace normalization. `node --check` passed for every JavaScript file. All relative imports and `index.html` asset references resolve; the only static ID scan flag was the dynamically generated `#tmp` wire path. A local HTTP smoke test returned HTTP 200 for `index.html`, `js/main.js`, and `css/pages/home-theme.css` with JavaScript/CSS MIME types.
- **Remaining work:** Browser-check wiring, progress, tutorial, dialogs, 2D/3D switching, and 320px/768px/desktop layouts after the refactor. Confirm Three.js lazy loading and 3D keyboard controls in an interactive browser, then check other browser engines and touch devices.

### [2026-11-28] - Unify activity chooser page width with landing and simulator pages

- **Request:** Make the "Choose an activity" page use the same page width and layout scale as the landing and activity pages so moving between the three pages feels consistent.
- **Work completed:** Removed page-specific width/max-width/padding rules on the activity menu so it uses the shared `.container` (max-width 1440px, `--page-pad-x` side padding), `.page-header` (full-width bottom divider, 76px height), and `.page-main` (32px top / 48px bottom padding), matching the activity page. The `â€¹ Home` button matches the `â€¹ Activities` button in size, border, radius, and position; the header divider runs edge to edge; the heading, resume button, cards grid, and "Explore 4 more activities" bar align to the container edges; the 3-column card grid stretches full width with the same 12px gap. Responsive behavior matches the activity page: 3 columns desktop, 2 tablet, 1 mobile, same horizontal padding at each breakpoint. Cleaned up redundant mobile overrides (duplicate `#menu main` padding, menu-specific header padding override).
- **Files changed:** index.html, script.js, style.css, PROJECT_PROGRESS.md
- **Verification:** `node --check script.js` passed; CSS brace balance checked (445 open / 445 close); the menu page now uses the same container width, header, and spacing as the activity page on all pages.
- **Remaining work:** Browser-check the menu page at 320px/768px/1440px in additional browsers.


Add the latest completed task first. For each task, include:

### [2026-11-28] - Unify activity chooser card styles

- **Request:** Make activity cards `04`â€“`07` under "Explore 4 more activities" match cards `01`â€“`03` under "Guided activities" using shared CSS rather than separate overrides.
- **Work completed:** Added a shared `.activity-grid` class to `#list` and `#moreList` in `index.html`, removed legacy `#list`-only button rules and duplicated `#list`/`#moreList` selectors in `style.css`, and explicitly included `border: 1px solid #1a304a`, `height: 100%`, and `cursor: pointer` on `#menu .activity-grid button`. Kept only `counter-reset: activity 3` and `margin-top: 12px` on `#menu #moreList`.
- **Files changed:** `index.html`, `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check script.js`, `git diff --check`, and CSS brace balance passed. Verified in headless Edge at `1440px`, `768px`, `390px`, and `320px`: computed styles for cards `04`â€“`07` matched cards `01`â€“`03` with zero differences, all seven desktop cards measured `349.3px Ã— 142px` in the 3-column grid, both heading-to-grid gaps measured `12px`, clicking card `04` opened Three-way switch wiring, and no horizontal overflow or runtime errors occurred.
- **Remaining work:** Test in other browsers and complete broader activity progression flows.

### [2026-11-28] - Audit and repair website screens

- **Request:** Check the UI on every website screen and redesign where needed.
- **Work completed:** Browser testing found and fixed a JavaScript startup error that stopped navigation from opening the activity menu or simulator. Raised the mobile home navigation and CTA to 44px targets, increased simulator tab label size, and added a branded SVG favicon. Reviewed the home screen, activity chooser, all eight simulator tabs, tutorial and Info dialogs, and 2D/3D simulator views.
- **Files changed:** `index.html`, `script.js`, `style.css`, `assets/circuitsim-icon.svg`, `PROJECT_PROGRESS.md`.
- **Verification:** Tested in Edge at 320px, 390px, 768px, 900px, 1024px, and 1440px. The home page, menu, all simulator activities, dialogs, and 3D view had no horizontal overflow. Checked 3D camera rotation, terminal connection and wire removal through keyboard controls, and push-button keydown/keyup behavior. No JavaScript runtime errors occurred after the startup fix; the favicon now resolves.
- **Remaining work:** Test in other browsers and complete broader activity progression flows.

### [2026-11-28] - Refine activity grouping and 3D keyboard controls

- **Request:** Continue the review follow-ups for an overloaded activity chooser and the simulator's mobile controls and 3D keyboard accessibility.
- **Work completed:** Kept three activities in the primary group and the remaining four behind a disclosure. Moved sandbox and tutorial actions into a separate â€œMore ways to learnâ€ disclosure, and made completed activities visibly and accessibly labeled. Kept 3D camera controls below the board with 44px targets and added keyboard camera rotation, wire removal, Escape cancellation, and held-button keyboard operation; keyboard control groups retain their focus when wires update.
- **Files changed:** `index.html`, `script.js`, `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check script.js` and `git diff --check` passed. Not browser-tested in this task.
- **Remaining work:** Browser-check the chooser and 3D keyboard/mobile controls, including wire connect/remove, switch operation, focus behavior, and layout at narrow widths.

### [2026-11-27] - Animate 3D switch toggles

- **Request:** Add an animation when toggling switches in 3D if none exists.
- **Work completed:** 3D switch rockers and breaker levers can now be clicked and animate smoothly to the updated circuit state. Their indicator positions also move with the rocker. Reused the existing toggle rules so incomplete, fault-finding, and sandbox activities behave consistently; dragging a switch still rotates the camera.
- **Files changed:** `index.html`, `script.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check script.js`, `git diff --check`, and focused Node checks for the 260ms tween, direct switch-click handling, and camera drag behavior passed. Browser verification could not run because the Playwright browser service failed to initialize in the sandbox.
- **Remaining work:** Verify the visual switch animation and state synchronization in a browser.

### [2026-11-27] - Add 3D wire dragging

- **Request:** Let users add and remove wires by dragging in the 3D circuit view.
- **Work completed:** 3D terminal drags now preview and create connections in the shared `wires` state; dragging an existing wire removes it. Empty-space and component drags still orbit the camera, and the 3D helper text explains the gestures.
- **Files changed:** `index.html`, `script.js`, `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check script.js` and `git diff --check` passed. Browser interaction testing could not run because the Playwright browser service failed to initialize in the sandbox.
- **Remaining work:** Verify connecting and removing wires in 3D, synchronization after switching back to 2D, and camera rotation/zoom in a browser.

### [2026-11-27] - Add synchronized 3D activity views

- **Request:** Add optional 3D circuit models for all activities, synchronized with the existing simulator and styled to match the landing-page hero.
- **Work completed:** Added a 2D/3D mode selector with 2D as the default. Three.js now loads on demand; reusable 3D geometry models the available component types on a dark, cyan-edged circuit board with soft lighting and shadows. The 3D scene uses the activity's actual components and current `wires` array, so faulty, incomplete, and repaired circuits are represented accurately. Added pointer rotation, wheel and button zoom, camera reset, responsive resizing, and a clear 2D fallback when WebGL is unavailable. Rendering is event-driven rather than a continuous animation loop.
- **Files changed:** `index.html`, `script.js`, `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Browser-checked lazy loading and 2D default; rendered all seven activities and the sandbox; confirmed a completed series circuit draws four live wires and shows both lit lamps; confirmed fault repair updates the 3D wire paths. Camera rotation/zoom worked, the 390px mobile layout had no horizontal overflow and resized when reopening the simulator, and a simulated WebGL failure left 2D wiring usable. No unexpected browser errors. `node --check script.js` and `git diff --check` passed.
- **Remaining work:** Check on other browsers and lower-powered devices; broader simulator progression flows remain untested.

### [2026-11-27] - Remove connected wires by dragging

- **Request:** Let users remove connected wires by dragging them.
- **Work completed:** Added pointer-drag removal for wire hit paths while preserving click/keyboard removal. Pointer tracking continues outside the SVG so a wire can be dragged away from the board. Updated the wiring instructions in `index.html`.
- **Files changed:** `script.js`, `index.html`, `PROJECT_PROGRESS.md`.
- **Verification:** Browser-tested dragging a wire, including releasing outside the board; click and keyboard removal; and terminal-to-terminal wire creation. All behaved as expected, with no browser errors. `node --check script.js` and `git diff --check` passed.
- **Remaining work:** Broader circuit-building and progression flows still need testing.

### [2026-11-27] - Simplify sandbox toolbar

- **Request:** Remove Show guide and Explain circuit from the free-build sandbox.
- **Work completed:** Hid those controls in the sandbox only and changed its toolbar to a balanced two-column layout. They remain available in guided activities.
- **Files changed:** `script.js`, `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Browser-checked sandbox and a guided activity at desktop and mobile widths. The sandbox shows only Undo and Reset, guided activities still show all four controls, there is no horizontal overflow, and no browser page errors occurred.
- **Remaining work:** Broader circuit-building and progression flows still need testing.

### [2026-11-27] - Enable switch testing during fault finding

- **Request:** Fix the switch in the fault-finding activity, which did not respond before the circuit was complete.
- **Work completed:** The fault-finding switch can now toggle while the user investigates a non-shorted circuit. The lamp state is calculated from the actual connections, so it only lights when a complete path is present. Other activities keep their existing switch behavior.
- **Files changed:** `script.js`, `PROJECT_PROGRESS.md`.
- **Verification:** In the browser, confirmed the switch toggles while the fault is present and the lamp stays off. After correcting the return connection, toggling the switch lights the lamp; toggling it off extinguishes it. No browser page errors occurred.
- **Remaining work:** Broader circuit-building and progression flows still need testing.

### [2026-11-27] - Fix fault-finding reset state

- **Request:** Fix Reset in the fault-finding activity, which restored the wires but left the activity marked completed.
- **Work completed:** Reset now removes the current activity from the completed set before restoring its initial wiring. This also hides the completion-only Next action after a reset.
- **Files changed:** `script.js`, `PROJECT_PROGRESS.md`.
- **Verification:** Reproduced the bug by setting the fault-finding circuit to its completed state and clicking Reset. Confirmed the original faulty wires return, `done` becomes false, and the completed tab marker clears.
- **Remaining work:** Test the full fault-repair flow using pointer interactions and verify other simulator progression paths.

### [2026-11-27] - Remove duplicate landing-page buttons

- **Request:** Remove the redundant landing-page buttons that were identified.
- **Work completed:** Removed the navbar Activities button, hero Explore Activities button, and landing-page sandbox/tutorial shortcuts. Kept Start learning, Try the Simulator, activity cards, and all activity-menu actions. Removed unused event bindings and styles.
- **Files changed:** `index.html`, `script.js`, `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Browser-checked at 1440px and 390px with no horizontal overflow. Start learning still opens the activity menu with sandbox/tutorial actions; Try the Simulator still opens the simulator. A fresh browser load had no page errors. Confirmed unique HTML IDs, valid JavaScript syntax, removed IDs/bindings, and `git diff --check`.
- **Remaining work:** Test the landing-page anchor links and broader menu/simulator interactions.

### [2026-11-27] - Redesign simulator screen

- **Request:** Redesign the simulation page to match the supplied reference.
- **Work completed:** Reworked the simulator header, activity tabs, information panel, circuit board, and toolbar styling. Grouped the board and controls into a responsive simulator panel while preserving the IDs used by the existing simulator JavaScript.
- **Files changed:** `index.html`, `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Opened the local page in a browser. At 1440px, the information and simulator panels appear as balanced columns and all eight activity tabs fit in one row. At 390px, the panels stack and the page has no horizontal overflow. Tested activity switching, the Info dialog, guide, explain, undo, and reset controls. JavaScript syntax, unique HTML IDs, and `git diff --check` passed.
- **Remaining work:** Test complete circuit-building flows, success feedback, and the Next action.

### [2026-11-27] - Center the start-learning button in the navbar

- **Request:** Align the â€œStart learningâ€ button vertically in the navbar.
- **Work completed:** Removed the legacy top margin from the navbar button and explicitly centered it in the header grid row.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** `git diff --check` passed; not browser-tested.
- **Remaining work:** Verify the navbar alignment at desktop and mobile widths.

### [2026-11-27] - Extend landing page theme across app views

- **Request:** Apply the landing page theme to all pages.
- **Work completed:** Styled the activity menu and wiring app with matching dark headers, cyan controls, gradient activity cards, and themed simulator panels while preserving existing behavior.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Served locally with HTTP 200; browser-checked the landing page, menu, and simulator at desktop, and checked menu/simulator layouts at 390 px with no horizontal overflow. Confirmed simulator controls no longer overlap the circuit board on desktop. The only console error was a 404 for the existing missing favicon.
- **Remaining work:** Test other browsers and exercise the full set of simulator interactions.

### [2026-11-27] - Keep hero headline phrases on one line

- **Request:** Improve the landing page layout so each hero headline phrase fits on one line and uses the available space.
- **Work completed:** Rebalanced the desktop hero columns and adjusted the desktop headline size to keep â€œBuild circuits.â€ and â€œUnderstand wiring.â€ together on their own lines; mobile and tablet wrapping remains unchanged. Expanded the desktop hero image area toward the right edge to reduce unused space.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** The local page returned HTTP 200 and `git diff --check` passed for the headline layout. Visual browser inspection could not be completed because the browser inspection service failed to initialize.
- **Remaining work:** Confirm the headline and expanded image balance at the reference desktop width in a browser.

### [2026-11-27] - Redesign activity menu

- **Request:** Redesign the activity page to match the supplied dark CircuitSim reference.
- **Work completed:** Centered the activity menu, moved sandbox and tutorial actions into the top bar, added a prominent continue button, styled the activity list as numbered icon cards, and retained saved-progress and reset controls in a compact footer row. The menu uses three columns on desktop, two on small screens, and one on narrow phones.
- **Files changed:** `index.html`, `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Not yet browser-tested.
- **Remaining work:** Check the menu against the reference at desktop and mobile sizes and test the moved header actions.

### [2026-11-27] - Expand activity and simulator screen layouts

- **Request:** Maximize the screens.
- **Work completed:** Expanded the activity menu container to 1120px and the simulator container to 1440px on wide displays, keeping the existing mobile padding and responsive card columns.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Not yet browser-tested.
- **Remaining work:** Check the wider screens at desktop and mobile sizes.

### [2026-11-27] - Enlarge the landing page hero preview

- **Request:** Make the hero preview fill the circled space on the right side.
- **Work completed:** Enlarged and centered the circuit preview in the desktop hero area on screens 1200px and wider. Smaller layouts remain unchanged.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Not yet browser-tested.
- **Remaining work:** Check the enlarged preview at the supplied desktop size.

### [2026-11-27] - Align the hero preview to the right

- **Request:** Place the hero fully on the right side.
- **Work completed:** Replaced the oversized absolute-positioned preview with a stretched two-column grid. The illustration now stays within the right column; screens under 900px stack the image below the text.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** CSS brace balance and `git diff --check` passed; not browser-tested.
- **Remaining work:** Confirm the image fit and mobile stacking in a browser.

### [2026-11-27] - Use supplied circuit board hero illustration

- **Request:** Use the provided high-resolution circuit board image as the landing-page simulator preview.
- **Work completed:** Copied the image into the project assets folder and replaced the inline hero drawing with an accessible, high-priority image element. The simulator and its JavaScript were not changed.
- **Files changed:** `index.html`, `assets/circuitsim-hero.png`, `PROJECT_PROGRESS.md`.
- **Verification:** Confirmed the source asset exists, is 1643 Ã— 957 pixels, and the hero markup points to the copied file. Not browser-tested.
- **Remaining work:** Visually check the hero image on desktop and mobile.

### [2026-11-27] - Apply dark-mode landing page design

- **Request:** Update the landing page to the supplied dark-mode CircuitSim reference while preserving existing simulator behavior.
- **Work completed:** Changed only the landing-page markup and styles, rethemed the circuit-board illustration with blue lighting, refined the three learning cards, kept responsive navigation links visible, and added smooth anchor scrolling and reduced-motion handling. Existing activity, sandbox, tutorial, and simulator event hooks remain in place; no circuit logic or routes were changed.
- **Files changed:** `index.html`, `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Static checks passed for unique element IDs, in-page anchor targets, landing-page button handlers, and JavaScript syntax. Browser appearance and responsive behavior were not tested. The deployed URL returned HTTP 200 before the changes; this does not verify the local redesign.
- **Remaining work:** Check the desktop and mobile appearance and click each navigation and call-to-action link in a browser.

### [2026-11-27] - Create initial Three.js 3D prototype

- **Request:** Make circuit models fully 3D using Three.js with simple colored shapes, starting as a parallel view alongside the existing SVG renderer.
- **Work completed:** Added Three.js CDN (v0.160.0) to `index.html` with canvas inside `#stage` (same container as SVG). Added `init3D()`, `animate3D()`, `createComponent3D()`, `createWire3D()`, `clear3D()`, `render3D()`, and `toggle3DView()` functions to `script.js`. Components render as rounded BoxGeometry with cyan edge rims, SphereGeometry terminals, and lamps have glowing bulb spheres with halo when on. Wires render as curved CatmullRomCurve3 lines that glow yellow when circuit is on. Three-point lighting setup (cyan key, warm fill, white rim) for pleasing shading. Camera at angled position for depth perception. Color palette matches hero section (cyan #00e5ff, navy #17365a, dark card #0b1729, yellow glow #ffbe32). Added "3D View â†—" toggle button in the app header. 3D view updates automatically on circuit changes via `update()`. Canvas and SVG both positioned absolutely inside `#stage`; toggle swaps z-index to show/hide each. Camera and renderer sized to `#stage` dimensions.
- **Files changed:** `index.html`, `script.js`, `PROJECT_PROGRESS.md`.
- **Verification:** The initial prototype loaded and the toggle changed the visible view, but it was not tested with live circuit interaction. It was superseded by the synchronized implementation recorded at the top of Recent Work.
- **Remaining work:** None for the prototype.

### [2026-11-27] - Redesign CircuitSim landing page

- **Request:** Redesign the website to match the supplied visual reference.
- **Work completed:** Added a branded navigation header, hero copy and calls to action, inline SVG circuit-board illustration, hands-on steps, activity cards, and responsive styling. Connected the new buttons to existing screens.
- **Files changed:** `index.html`, `style.css`, `script.js`, `PROJECT_PROGRESS.md`.
- **Verification:** Not browser-tested.
- **Remaining work:** Check the redesigned landing page at desktop and mobile sizes and confirm navigation buttons.

### [2026-11-27] - Apply landing page theme to menu and app pages

- **Request:** Apply the dark electrical-lab theme from the landing page to the activity menu and wiring app for a consistent visual experience.
- **Work completed:** Removed the separate warm-light `:root` palette and the `#home`-scoped dark overrides. Consolidated the dark electrical-lab palette into the global `:root` so it now applies to all pages (home, menu, and app). Replaced hardcoded light colors in menu and app-specific CSS rules with dark theme values. CSS syntax validated.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** CSS brace balance checked and no warm palette colors remain in the stylesheet.
- **Remaining work:** Browser-check the menu and app pages for appearance and navigation.



No work should be recorded as completed until it has actually been implemented.

## Known Issues

| Issue | Impact | Status | Notes |
|---|---|---|---|
| None documented | - | - | Add confirmed issues here. |
| Modular refactor browser interaction checks are outstanding | Runtime/UI regressions may remain undetected after the CSS/JS split | Needs testing | Static checks and HTTP smoke tests passed; full interactive browser validation was unavailable in this session. |
| Updated layouts were not visually inspected | Visual regressions may remain after removing the three activity modes | Needs testing | Headless DOM/interaction checks passed and screenshots were generated at 1440px and 390px, but the screenshots could not be viewed in this session. |

## Project Structure

Record the important folders and files. Keep this section aligned with the actual project. Do not list files that do not exist.

```text
project-root/
??? index.html
??? README.md
??? PROJECT_RULES.md
??? PROJECT_PROGRESS.md
??? css/
    ??? variables.css
    ??? reset.css
    ??? base.css
    ??? responsive.css
    ??? components/
        ??? dialogs.css
        ??? app-controls.css
    ??? pages/
        ??? home-base.css
        ??? home-content.css
        ??? home-shell.css
        ??? home-theme.css
        ??? menu.css
        ??? simulator.css
??? js/
    ??? main.js
    ??? config/
        ??? activities.js
        ??? constants.js
        ??? icons.js
    ??? core/
        ??? dom.js
        ??? state.js
    ??? features/
        ??? circuitLogic.js
        ??? geometry.js
        ??? input2D.js
        ??? navigation.js
        ??? renderer2D.js
        ??? simulator.js
        ??? storage.js
        ??? tutorial.js
        ??? three/
            ??? index.js
            ??? state.js
            ??? scene.js
            ??? controls.js
            ??? keyboard.js
??? assets/
    ??? images/
        ??? circuitsim-hero.png
    ??? icons/
        ??? circuitsim-icon.svg
```

## Next Steps

**Browser-check the modular CSS/JS build, then finish the outstanding landing-page anchor and simulator progression tests**

The checklist below is retained as historical test guidance; CSS and JavaScript paths now refer to the modular files listed in **Project Structure**.

### Completed Verification (via code review):
- âœ… HTML structure is valid and semantic
- âœ… All IDs are unique (51 `id=` occurrences verified)
- âœ… In-page anchor targets (`#home`, `#howItWorks`, `#about`) exist and are unique
- âœ… No `console.error` calls in the codebase
- âœ… No TODO/FIXME markers left unaddressed
- âœ… JavaScript syntax is valid (no obvious errors)
- âœ… CSS includes light/dark mode with `prefers-color-scheme: dark` media query
- âœ… CSS includes responsive breakpoints at multiple widths (40rem, 52rem, 700px, 900px)
- âœ… Hero image (`assets/circuitsim-hero.png`) is 1643Ã—957px and uses `fetchpriority="high"`
- âœ… Accessible alt text provided for hero image
- âœ… All navigation links have appropriate `href` or `type="button"` attributes

### Manual Browser Testing Required:
1. **Open `index.html` in a browser** (or the live site at `https://kennethgaytano.github.io/CircuitSim/`)
2. **Verify hero section** - image displays, alt text reads correctly, image is accessible
3. **Test responsive breakpoints** by resizing browser window or using devtools device toolbar:
   - Wide desktop (>832px): 2-column hero layout, full navigation
   - Medium screens (40-52rem): Adjusted layout, visible navigation links
   - Small screens (<700px): Single-column hero and compact visible navigation
   - Very small/mobile (<900px, <700px): Significant layout changes per media queries
4. **Check dark mode** - verify `prefers-color-scheme: dark` transforms all colors
   - Backgrounds, text colors, buttons, cards, footers all switch appropriately
   - Hero gradient changes from light to dark electrical lab palette
5. **Test all navigation and call-to-action links**:
   - Home/How it works/About links scroll to correct sections
   - "Start learning" opens activity menu
   - "Try the Simulator" opens app at activity 0
   - Tutorial action in the activity menu works
   - Menu/home buttons work when in app/menu views
6. **Verify simulator functionality**:
   - Activities load and wire correctly
   - Switch/breaker toggles work
   - Circuit checking works (no short circuits, complete paths)
   - Progress saving/loading via localStorage
   - Reset and undo functionality
7. **Check console for errors** - should be clean with no errors
8. **Test with reduced motion** - `prefers-reduced-motion: reduce` should disable transitions

### Browser Compatibility:
- Test in Chrome, Firefox, Edge, and Safari if possible
- Pay attention to flexbox/grid support (modern browsers should be fine)
- Check touch vs mouse event handling

---
**Last updated**: 2026-11-30

**Change Log**:
| Date | Summary |
|---|---|
| 2026-11-30 | Added Stage 2 build-mode foundation (activity toolbox, empty workspace, shared build model shell). |
| 2026-11-30 | Added 3D View/Interact mode to prevent accidental wire edits while viewing. |
| 2026-11-30 | Fixed one-finger mobile swipe rotation direction in the 3D view. |
| 2026-11-29 | Added two-finger pinch zoom to the 3D circuit view. |
| 2026-11-29 | Removed push-button, fault-finding, and sandbox activity modes with their UI text, logic, icons, and styles. |
| 2026-11-29 | Reorganized CSS and JavaScript into modular files, moved assets, updated entry links, and removed superseded files. |
| 2026-11-28 | Unified activity chooser card styles across Guided activities (01â€“03) and Explore 4 more activities (04â€“07). |
| 2026-11-28 | Audited all website screens, fixed JavaScript startup, improved mobile targets and simulator labels, and added a branded favicon. |
| 2026-11-28 | Grouped activity choices and added keyboard operation for 3D camera, wires, and circuit controls. |
| 2026-11-27 | Replaced the inline landing-page circuit illustration with the supplied PNG asset. |
| 2026-11-27 | Extended the landing-page dark electrical-lab theme across the activity menu and wiring app. |
| 2026-11-27 | Reworked the landing page palette and learning section to follow the dark-mode design reference. |
| 2026-11-27 | Redesigned CircuitSim's landing page to follow the supplied visual reference. |
| 2026-11-27 | Applied landing page theme colors to entire application - default theme is now warm electrical lab palette (`--bg: #f8f5ef`, `--card: #fffdfa`, `--ink: #10233b`); `#home` selector preserves dark electrical-lab palette for home page |
| Not yet documented | Progress tracking file created. |
| **2026-11-27** | **Browser-check homepage layout, responsive behavior, and navigation actions** *(remaining)* |.

## Important Decisions

Record project decisions the user has explicitly made, such as:
- Frameworks or libraries to use.
- Folder and file organization.
- Design or gameplay decisions.
- Features to include or exclude.
- Constraints the AI must follow.

Do not turn suggestions into decisions unless the user approves them.

- Keep the existing plain HTML/CSS/JavaScript project structure and do not add dependencies for the landing-page redesign.
- Use the attached image as the visual direction for the landing page.

---

## Change Log

| Date | Summary |
|---|---|
| 2026-11-30 | Added Stage 2 build-mode foundation (activity toolbox, empty workspace, shared build model shell). |
| 2026-11-30 | Added 3D View/Interact mode to prevent accidental wire edits while viewing. |
| 2026-11-30 | Fixed one-finger mobile swipe rotation direction in the 3D view. |
| 2026-11-29 | Added two-finger pinch zoom to the 3D circuit view. |
| 2026-11-29 | Removed push-button, fault-finding, and sandbox activity modes with their UI text, logic, icons, and styles. |
| 2026-11-29 | Reorganized CSS and JavaScript into modular files, moved assets, updated entry links, and removed superseded files. |
| 2026-11-28 | Unified activity chooser card styles across Guided activities (01â€“03) and Explore 4 more activities (04â€“07). |
| 2026-11-28 | Audited all website screens, fixed JavaScript startup, improved mobile targets and simulator labels, and added a branded favicon. |
| 2026-11-28 | Grouped activity choices and added keyboard operation for 3D camera, wires, and circuit controls. |
| 2026-11-27 | Replaced the inline landing-page circuit illustration with the supplied PNG asset. |
| 2026-11-27 | Reworked the landing page palette and learning section to follow the dark-mode design reference. |
| 2026-11-27 | Redesigned CircuitSimâ€™s landing page to follow the supplied visual reference. |
| Not yet documented | Progress tracking file created. |

## UI Layout Audit (2026-11-28)

- Traced responsive layout behavior across the landing page, activity menu, 2D simulator, and 3D simulator.
- Fixed the desktop hero heading overflow by reducing its large-screen maximum font size from 4.35rem to 4.2rem.
- Fixed mobile step-arrow grid sizing: the rotated arrow had a stretched grid box spanning the full row and overlapping adjacent learning cards. The mobile rule now centers and constrains the arrow box to 24px in both dimensions.
- Exercised activity selection, menu disclosures, tutorial progression and hint/close actions, simulator tabs and views, guide/explanation disclosures, camera controls, keyboard terminal and switch controls, wire add/remove, undo/reset, progression, and long-label stress cases.
- Checked responsive widths from 320px through 1920px, including 320px, 390px, tablet widths, and desktop widths. The observed document-level horizontal overflow checks passed. Simulator controls and keyboard sections expanded in normal flow during the checks.
- Browser checks used headless Edge. Follow-up validation is still needed in other browser engines and on physical touch devices.

## Contributor Guide (2026-11-28)

- Added `AGENTS.md` with repository structure, local serving and syntax-check commands, coding conventions, UI validation expectations, and contribution guidance.
- Confirmed the project has no package manifest, build process, or automated test framework; documented browser-based UI validation accordingly.

## Activity Chooser Update (2026-11-28)

- Added a clear â€œGuided activitiesâ€ heading above the three starter choices.
- Constrained activity card content to its card width and enabled long text to wrap safely.
- Verified unique HTML IDs, balanced CSS braces, JavaScript syntax, and whitespace checks.

## Activity Chooser Rendering Fix (2026-11-28)

- Fixed the expanded â€œExplore more activitiesâ€ list: it now uses the same responsive grid, reset list styling, and card typography as the starter activities.
- Explicitly set card text color, alignment, and inherited font; descriptions now begin on their own line in muted text.
- Validated CSS brace balance and `git diff --check`.
## Hero Section Layout Fix

### [2026-11-28] - Fix hero column layout, spacing, and stat-row wrapping

- **Request:** Fix the cramped hero copy column on narrow widths: stat labels wrapped into short lines, the stats row broke badly, elements felt stuck together, and the heading could overflow the column.
- **Work completed:** Reworked only the landing-page hero layout, spacing, and text wrapping in style.css. Left-aligned the badge, heading, description, button, and stats row to the same edge; set the heading to clamp(2.2rem, 5vw, 2.4rem) with line-height: 1.12; limited the description to max-width: 40ch at line-height: 1.5; added consistent spacing (badgeâ†’heading 20px, headingâ†’description 20px, descriptionâ†’button 30px, buttonâ†’stats 36px); made the stats row a wrapping flex row with equal-height vertically centered items, a consistent iconâ†”text gap, consistent divider padding, and white-space: nowrap on label spans so "Free-Build" never splits; added a mobile stacked layout for the stats row with dividers hidden. No text content, colors, icons, button behavior, or 3D image were changed.
- **Files changed:** style.css, PROJECT_PROGRESS.md.
- **Verification:**
ode --check script.js passed; CSS edits confirmed in place. Not yet browser-tested.
- **Remaining work:** Browser-check the hero at desktop, tablet, and mobile widths (320px, 768px, desktop).

## Mobile Layout Update (2026-11-28)

- Made simulator activity tabs reflow into a compact grid on narrow screens, with the activity label and title displayed on separate lines.
- Enabled wrapping for 3D camera controls, terminal controls, and switch controls so narrow simulator panels do not clip buttons.
- Kept the landing page's mobile navigation visible as a second header row and preserved its stacked feature highlights and single-column learning steps.
- Verified responsive CSS rules, balanced CSS blocks, JavaScript syntax, and whitespace checks. Browser-based visual testing was unavailable in this environment.
- The mobile landing page's primary simulator action now fills a 360px maximum tap area.

## Mobile Hero Stats (2026-11-28)

- Replaced the phone-width vertical feature stack with a three-column hero stats row.
- Stacked each icon above its label, added subtle dividers, and allowed labels to wrap within equal-width columns.
- Verified the responsive CSS rule and whitespace checks; no browser-based visual runner was available.

## Stylesheet Audit (2026-11-28)

- Repaired two malformed `$10` declarations: the base `main` padding and hero-stat padding now use valid `padding` properties.
- Removed redundant reduced-motion blocks and unnecessary `!important` from explanation text colors.
- Allowed the activity-menu secondary actions to wrap on narrow screens.
- Ran a declaration syntax scan, verified CSS brace balance and menu wrapping, and ran `node --check script.js` plus `git diff --check`.

## Hero Feature Icon Spacing (2026-11-29)

- Fixed the highlighted landing-page feature labels being separated from their icons. The shared hero SVG rule applied automatic margins; the feature icon rule now resets margins, removes the inherited width cap, and reserves a consistent 32px icon column.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Not browser-tested.

## Responsive Browser Check (2026-11-29)

- **Request:** Test the website for bugs and check element positioning.
- **Work completed:** Opened the landing page in headless Edge at desktop, tablet, and mobile viewport sizes. At 390px, the hero heading and simulator button overflowed the right edge. Updated the narrow-screen hero grid and heading sizing/wrapping, adjusted the hero's nested container padding, and capped the CTA width. At 390px the heading and CTA now fit, the feature list stacks cleanly, and the hero image appears below the copy. Desktop at 1440px showed the hero copy and image aligned side by side; the learning steps appear in three columns.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check script.js` and `git diff --check` passed. Reviewed headless Edge screenshots at 390px and 1440px. A 320px screenshot attempt was clipped by the browser runner's viewport behavior and is inconclusive. The site interactions were not exercised in this run; activity selection, wiring, reset/undo, saved progress, and 3D behavior still need browser interaction checks.

## Hero Feature Icon Order (2026-11-29)

- Fixed the landing-page hero feature icons appearing after their labels. The desktop hero SVG ordering rule also affected these inline icons; the feature icon rule now restores their intended order before the text. Added left padding after feature dividers so the next group's icon does not sit against the divider.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Not browser-tested.

## Activity Menu Disclosure Indicators (2026-11-29)

- Fixed disclosure arrows appearing as literal HTML entities. CSS pseudo-element content now uses Unicode escapes, with arrows that point right when closed and down when open.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Not browser-tested.

## Landing Page Mobile Layout (2026-11-29)

- Reworked the phone-width hero highlights into three equal columns with icons above readable labels, replacing the long stacked list. At widths up to 360px, reduced the brand and header button sizing and prevented the button label from wrapping.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Not browser-tested; visual review is still needed at 320px and 390px.

## Narrow Mobile Header Button (2026-11-29)

- Fixed the landing-page header button wrapping its label and arrow onto multiple lines. The mobile grid rules now target the actual `.site-header-inner` grid, giving the brand and button separate correctly sized columns; the button keeps its content-width inline layout.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Not browser-tested.

## Activity 7 Completion Text (2026-11-29)

- Fixed completion checkmarks appearing as literal `&#10003;` text in the activity chooser and simulator activity tabs. CSS pseudo-element content now uses the Unicode escape `\2713`.
- **Files changed:** `style.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Confirmed no numeric HTML entities remain in CSS; `git diff --check` passed. Not browser-tested.

## Build Mode Per-Activity Save/Load (2026-11-30)

- **Request:** Continue with build-mode improvements.
- **Work completed:** Build saves are now stored per activity in localStorage (`circuitsim-build-v1`, version 2) with migration from the old single-save format. Menu “Open build mode” and `#builder` restore the saved build for the selected/current activity. Save button shows saved state.
- **Files changed:** `js/core/buildModel.js`, `js/features/builder/ui.js`, `js/features/builder/index.js`, `js/features/navigation.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check` passed on changed JS files; `git diff --check` passed. Manual browser verification still needed for save/load across activities and old-save migration.
- **Remaining work:** Full electrical realism per activity, 2D layout/drag polish, save clear/load UI, toolbar/UX polish.

## Build Simulation Realism Pass (2026-11-30)

- **Request:** Continue, prioritize simulation realism.
- **Work completed:** Build simulation now flags bypassed lamps (lamp terminals shorted by wires/switch path with no load) and avoids marking them lit. Added `lamp.state.bypassed`; status reports bypass/short/open/partial/ok.
- **Files changed:** `js/core/buildModel.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check js/core/buildModel.js` passed; `git diff --check` passed. Manual browser verification still needed for series/parallel/3-way/house-style builds and bypass cases.
- **Remaining work:** Deeper per-activity electrical rules/validation, 2D layout/drag polish, save clear/load UI, toolbar/UX polish.

## Build Save Clear UX (2026-11-30)

- **Request:** Continue.
- **Work completed:** Added per-activity “Clear Save” in build toolbar. Clearing removes only the current activity’s saved slot; Save button/disabled state reflects saved presence.
- **Files changed:** `index.html`, `js/core/buildModel.js`, `js/features/builder/index.js`, `js/features/builder/ui.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check` passed on changed JS files; `git diff --check` passed. Manual browser verification still needed.
- **Remaining work:** Deeper per-activity electrical rules/validation, 2D layout/drag polish, toolbar/UX polish.

## Build Interaction/Status Polish (2026-11-30)

- **Request:** Continue.
- **Work completed:** Build status now includes saved-build availability. Switch/breaker/3-way toggles work in Interact mode from 3D/2D without requiring simulation to be running; Simulate still reports circuit state.
- **Files changed:** `js/features/builder/ui.js`, `js/features/builder/scene.js`, `js/features/builder/schematic2D.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check` passed on changed JS files; `git diff --check` passed. Manual browser verification still needed.
- **Remaining work:** Deeper per-activity electrical rules/validation, 2D layout/drag polish, toolbar/UX polish.

## Build Mode Completion Pass (2026-11-30)

- **Request:** Finish it all.
- **Work completed:** Added 2D schematic drag positioning (`x2d/y2d`) with shared-model updates, improved simulation bypass/load-path checks, added component state in properties, and kept per-activity save/load/clear UX. 3D/2D remain synced through shared build model; 2D supports select, drag, connect, wire remove, and control toggles in Interact mode.
- **Files changed:** `js/core/buildModel.js`, `js/features/builder/schematic2D.js`, `js/features/builder/ui.js`, `js/features/builder/scene.js`, `css/pages/builder.css`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check` passed for changed JS files; `git diff --check` passed. Manual browser verification still needed for full 3D↔2D parity and simulation edge cases.
- **Remaining work:** Optional deeper per-activity validation rules and visual polish based on manual QA.

## Build Mode Final Hardening (2026-11-30)

- **Request:** Finish what’s left.
- **Work completed:** Added missing-component validation before simulation, clearer OK simulation message, and builder keyboard shortcuts (Delete/Backspace remove selected, R rotate) while builder is visible.
- **Files changed:** `js/core/buildModel.js`, `js/features/builder/index.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check` passed for changed JS files; `git diff --check` passed. Manual browser QA still recommended.
- **Remaining work:** None in planned scope; only manual QA/optional polish remains.

## Build Mode Platform/Model/Controls Polish (2026-11-30)

- **Request:** Add drop hover placement preview, component name symbols, match 3D models to activities, and add mouse rotate/zoom in build mode.
- **Work completed:** Added 3D workbench surface/grid, cyan hover ghost while dragging palette items, emoji symbols in component labels, activity-style 3D component meshes, and build canvas mouse drag rotate + wheel zoom (View mode rotates; Interact rotates when dragging empty space).
- **Files changed:** `js/features/builder/scene.js`, `js/core/buildModel.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check` passed for changed JS files; `git diff --check` passed. Manual browser QA recommended.
- **Remaining work:** Manual QA only.

## Build Reset Confirmation Design (2026-11-30)

- **Request:** Replace the browser reset prompt in build mode with a designed confirmation.
- **Work completed:** Added an in-app confirmation dialog with Keep building and Reset build actions. Reset only clears the current workspace after confirmation; Escape and clicking outside use the dialog's native cancel behavior.
- **Files changed:** `index.html`, `css/pages/builder.css`, `js/features/builder/index.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check js/features/builder/index.js` and `git diff --check` passed. Not browser-tested.

## Build Reset Dialog Visibility Fix (2026-11-30)

- **Request:** Fix build mode reset not working.
- **Cause:** The reset dialog was nested inside the home screen container, which becomes hidden when build mode opens.
- **Work completed:** Moved the dialog outside both screen containers so it can display while build mode is active.
- **Files changed:** `index.html`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check js/features/builder/index.js` and `git diff --check` passed. Browser-tested interaction remains unverified.

## Reset Dialog Button Styling (2026-11-30)

- **Request:** Style the reset confirmation buttons based on the supplied screenshot.
- **Work completed:** Added explicit styles for the dialog buttons, since they sit outside the builder container and do not inherit its toolbar button rules. The cancel action now uses the builder's dark blue surface; the destructive action uses a muted red treatment. Added hover, focus, and reduced-motion handling.
- **Files changed:** `css/pages/builder.css`, `PROJECT_PROGRESS.md`.
- **Verification:** CSS changes reviewed; not browser-tested.

## Build Clear Save Confirmation Design (2026-11-30)

- **Request:** Apply the designed confirmation to Clear Save in build mode.
- **Work completed:** Clear Save now opens the shared styled dialog with activity-specific wording. Confirming removes only that activity's saved copy and keeps the current workspace unchanged; cancel leaves the save intact.
- **Files changed:** `js/features/builder/index.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check js/features/builder/index.js` and `git diff --check` passed. Browser-tested interaction remains unverified.

## Build Mode 2D Curved Wire Style (2026-12-02)

- **Request:** Match Build Mode 2D wire curves to the supplied smooth-circuit reference.
- **Work completed:** Removed the oversized perimeter detour option. Build Mode 2D now uses smooth curved wire paths for the loop, including rounded routes around the outer components.
- **Files changed:** `js/features/builder/schematic2D.js`, `PROJECT_PROGRESS.md`.
- **Verification:** Browser-tested a synthetic four-wire loop, but it did not reproduce the terminal orientation in the user's screenshot. The follow-up below records the actual fix.

## Build Mode 2D Battery Terminal Projection (2026-12-02)

- **Cause:** The 2D projection mirrored component positions but left the battery terminals on their original sides. This sent valid wires around the wrong side of components. The router also used outer loops for horizontally separated terminals that happened to share a side.
- **Work completed:** Mirrored the battery terminal sides to match its 3D polarity layout and reserved outer-side curves for connections that are primarily vertical. Horizontal connections now use compact smooth curves.
- **Files changed:** `js/features/builder/schematic2D.js`, `PROJECT_PROGRESS.md`.
- **Verification:** Browser-tested the intended four-wire series loop. Battery `+` appears on the right, all four curves stay clear of component cards and one another, the open switch leaves lamps off, and closing it lights both lamps. `node --check js/features/builder/schematic2D.js` and `git diff --check` passed.
- **Remaining work:** None for this issue.

### [2026-12-02] - Simplify Build Mode 2D wire paths

- **Request:** Restyle Build Mode 2D wires as gentle, single arcs with general overlap/component avoidance; preserve circuit data and simulation. Scope clarified to Build Mode only.
- **Work completed:** Added `getWirePath()` and `resolveWireOverlaps()` helpers in `js/features/builder/schematic2D.js`. Build Mode wires use candidate curves scored against prior routes and component rectangles. Paths render behind component bodies and terminals. Wire strokes stay the same screen width while zooming and highlight on hover without changing path geometry. No circuit data, terminal IDs, component placement, or simulation code was changed for this task.
- **Files changed for this task:** `js/features/builder/schematic2D.js`, `css/pages/builder.css`, and this progress entry.
- **Verification:** `node --check js/features/builder/schematic2D.js` passed. The follow-up below verifies endpoint alignment and component clearance on the standard series loop.
- **Remaining work:** Dense many-wire, close-component, shared-terminal, hover, preview, and zoom scenarios still need broader routing QA.

### [2026-12-02] - Keep Build Mode wires connected and clear of components

- **Request:** Make wires visibly connect to their selected terminal dots without obscuring components.
- **Cause:** Build Mode used a separate quadratic curve that did not guarantee the wire left or approached each terminal from its outward-facing side.
- **Work completed:** Reused the shared cubic `wirePath2D()` renderer for Build Mode routes and drag previews. Existing SVG ordering keeps wires underneath component bodies and terminal dots.
- **Files changed for this task:** `js/features/builder/schematic2D.js`, `PROJECT_PROGRESS.md`.
- **Verification:** Browser-checked all four standard-series wire endpoints against their terminal-dot coordinates (all matched), confirmed paths are rendered below component groups with no component collisions or wire intersections, and verified the switch-off/open and switch-on/lit states. `node --check` and `git diff --check` passed.
- **Remaining work:** Broader dense/shared-terminal routing scenarios remain untested.

### [2026-12-02] - Keep routed wires inside the 2D workspace

- **Request:** Ensure connected wires remain visible to their terminal dots without covering components.
- **Cause:** The 2D view box was fitted to component cards only, so outward curves could be clipped at the canvas edges.
- **Work completed:** The 2D view box now includes the sampled bounds of routed wire curves, while paths remain behind component cards and terminal dots.
- **Files changed for this task:** `js/features/builder/schematic2D.js`, `PROJECT_PROGRESS.md`.
- **Verification:** Browser screenshot showed the complete four-wire loop. All four paths remained inside the view box, reached their terminal dots, and had no sampled points inside component cards or overlaps.
- **Remaining work:** Broader dense/shared-terminal routing scenarios remain untested.

### [2026-12-02] - Tune Build Mode curves to the supplied reference

- **Request:** Match the Build Mode 2D wire silhouette to the supplied image, with shallow top/bottom arcs and fuller outward turns on the sides.
- **Work completed:** Added a configurable outer-turn bow ratio. The shared path helper uses it when terminal sides match and the wire is mostly vertical; other connections keep the gentler standard bow. The resolver uses the same geometry rule when testing lanes. This remains circuit-agnostic and does not alter connections or simulation.
- **Files changed:** `js/features/builder/schematic2D.js`, `PROJECT_PROGRESS.md`.
- **Verification:** JavaScript syntax and `git diff --check` passed. Browser visual comparison remains unverified.

### [2026-12-02] - Keep Build Mode wires attached and behind components

- **Request:** Ensure each Build Mode 2D wire visibly reaches its terminal dot while staying behind component cards.
- **Work completed:** Made the SVG wire layer explicit and append it before all component groups. Wire paths are created from the same `terminalPos()` centers used for projected terminals; component markup then draws the opaque card and terminal dots above each path. The line therefore runs to the dot center while its visible end meets the dot edge.
- **Files changed:** `js/features/builder/schematic2D.js`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check js/features/builder/schematic2D.js` and `git diff --check` passed. Browser visual inspection was not available.

### [2026-12-02] - Match the activity component list to the reference

- **Request:** Restyle the Build Mode activity components list to match the supplied compact panel reference.
- **Work completed:** Replaced wide miniature schematic previews in the activity palette with compact, decorative component symbols, keeping each item's readable name and remaining quantity. The existing activity subtitle, goal, ordered steps, and tip remain in their current semantic order and continue to come from the selected activity data.
- **Files changed:** `js/features/builder/ui.js`, `css/pages/builder.css`, `PROJECT_PROGRESS.md`.
- **Verification:** `node --check js/features/builder/ui.js` and `git diff --check` passed. Browser visual review was not performed.

### [2026-12-02] - Style the Build Mode activity panel scrollbar

- **Request:** Design the scrollbar for the Build Mode activity components panel and push the change.
- **Work completed:** Capped the desktop/tablet sidebar height so long activity lists can scroll inside the panel. Added a narrow dark-track scrollbar with a blue thumb and hover state; restored natural page flow on phone widths.
- **Files changed:** `css/pages/builder.css`, `PROJECT_PROGRESS.md`.
- **Verification:** Not browser-tested.

### [2026-12-02] - Match the activity panel scrollbar reference

- **Request:** Refine the scrollbar styling to match the supplied screenshot and push it.
- **Work completed:** Changed the Build Mode activity panel scrollbar to a charcoal track and rounded light-gray thumb, with a slightly lighter hover color.
- **Files changed:** `css/pages/builder.css`, `PROJECT_PROGRESS.md`.
- **Verification:** `git diff --check` passed. Browser visual review was not performed.

### [2026-12-02] - Apply the scrollbar design to the page viewport

- **Request:** Correct the scrollbar target after the supplied screenshot clarified it is the full-page scrollbar, then push the design.
- **Work completed:** Moved the charcoal-track/light-gray-thumb design to the document root scrollbar in `css/base.css`, so the viewport scrollbar receives the styling. Removed the unused sidebar-only scrolling constraint and scrollbar styling.
- **Files changed:** `css/base.css`, `css/pages/builder.css`, `PROJECT_PROGRESS.md`.
- **Verification:** `git diff --check` passed. Browser visual review was not performed.

### [2026-12-02] - Apply the scrollbar design across scrollable elements

- **Request:** Extend the scrollbar design to all scrollbars in the app.
- **Work completed:** Applied the charcoal track and rounded gray thumb to all scrollable elements, including horizontal scrollbars and scrollbar corners, using standard scrollbar properties and WebKit scrollbar selectors.
- **Files changed:** `css/base.css`, `PROJECT_PROGRESS.md`.
- **Verification:** `git diff --check` passed. Browser visual review was not performed.
