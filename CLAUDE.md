# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A fork of [chor-js](https://github.com/bptlab/chor-js), published on npm as `@bptlab/openbpt-modeler-bpmn-choreography` for the OpenBPT platform (`openbpt/frontend` imports `lib/Modeler`, `lib/NavigatedViewer` and `assets/styles/chor-js.css`). It is a browser library for viewing and editing BPMN 2.0 **choreography** diagrams, built on top of `bpmn-js` 18.x and `diagram-js` 15.x.

Differences from upstream: CommonJS exports were removed (ES modules only), and switching between the choreographies of a file was removed along with its shape cache. Only the first choreography that has a diagram is displayed; the diagram/choreography ID argument of `importXML` and `open` is ignored. Other choreographies in the file are kept and exported (e.g. as call choreography targets).

## Commands

- `npm run lint`: ESLint 9 with the flat config in `eslint.config.mjs` (`eslint-plugin-bpmn-io`: `browser` for the library, `node` for config files, `mocha` for tests). The plugin requires `inherits-browser` instead of `inherits`.
- `npm test`: Karma 6 with karma-webpack 5 (`test/config/karma.unit.js`), single run in headless Chrome. It uses Puppeteer's Chromium unless `CHROME_BIN` is set; `TEST_BROWSERS` overrides the browser list.
- `npm run dev`: runs the tests in a visible Chrome and reruns them on changes. Useful for seeing diagrams while debugging.
- `npm run all`: lint and test.

There is no build step and no `dist/`; consumers bundle `lib/` themselves.

Running a single test: `test/testBundle.js` loads every `test/spec/**/*Spec.js`, so use `describe.only` / `it.only` temporarily.

`.bpmn` files are imported as strings in tests (`require('../resources/x.bpmn')`) through a webpack `asset/source` rule in the Karma config.

## Architecture

### Entry points

`lib/Viewer.js`, `lib/NavigatedViewer.js` and `lib/Modeler.js` subclass the matching bpmn-js classes and add choreography modules to `_modules`. `index.js` (package `main`) only re-exports the Viewer; consumers import `lib/Modeler` directly. `Modeler.Viewer` and `Modeler.NavigatedViewer` are still attached, a leftover from the removed prepackaged bundles.

`Viewer` and `Modeler` override `open`, which bpmn-js calls from every `importXML`, to use the custom rendering below.

### Extending bpmn-js

Everything uses the didi DI module pattern (`__init__`, `__depends__`, `[ 'type', Class ]`). Most choreography features replace a bpmn-js service by registering under the **same service name**: `elementFactory`, `bpmnUpdater`, `modeling`, `layouter`, `bpmnAutoPlace`, `treeWalker`, `contextPadProvider`, `bpmnRules`, `spaceTool`, and so on. The classes subclass the bpmn-js originals using `inherits-browser` and `injector.invoke(Base, this)`. When touching a service, check which bpmn-js class it overrides and how that class behaves in the installed version.

Known traps:

- `ChoreoRules` (`lib/features/rules/ChoreoRules.js`) copies most rules from `BpmnRules` 18.33, because bpmn-js calls its local functions instead of `this.*`. `BpmnRules.init` is called at the **end** so it does not overwrite the choreography rules. Upgrading bpmn-js can silently break this.
- `ChoreoSpaceTool` copies `init` and `getSpaceToolConstraints` from diagram-js 15.30. `ChoreoMoveSelection` copies `moveSelection`.
- bpmn-js's `isDirectionHorizontal` takes the choreography root for a vertical pool. `ChoreoLayouter` and `lib/features/auto-place` construct the bpmn-js classes without an element registry, which makes them lay out and place horizontally.
- bpmn-js behaviors made for pools and lanes also run on participant bands, because they are `bpmn:Participant` shapes. `isHorizontalFix` is disabled for this reason.
- `ChoreoRenderer` registers with priority 2000 directly through `BaseRenderer.call`, not through the injector.
- `ChoreoUpdater` skips semantic and visual parent updates for `bpmn:Participant` and `bpmn:Message` shapes.
- Most popup providers use the legacy `getEntries` / `getHeaderEntries` API, which diagram-js 15 still supports. Popup positions are relative to the viewport, and the popup menu closes on every command stack change.

### Import / rendering pipeline (`lib/import`)

bpmn-js's normal importer is bypassed. `displayChoreography` in `ImportHandler.js` picks the first `bpmn:Choreography` with a `bpmndi:BPMNDiagram` (one diagram per choreography), clears the viewer (bpmn-js's `clear`, which also resets the command stack) and runs `ChoreoTreeWalker` with `InitialRenderVisitor`, which looks up the DI of each element and creates the shapes with it. Only the displayed choreography is in the element registry.

The walker defers sequence flows and associations until all nodes exist; boundary events are put at the front of the deferred queue.

### Choreography-specific model concepts

As in bpmn-js 18, the DI of a shape is `element.di` (`getDi(element)`); business objects have no link to their DI. The DI of the root element is the `BPMNPlane`.

- **Participant bands**: a `bpmn:Participant` is drawn as one band shape per choreography activity it takes part in. Band shapes have the ID `<participantId>_<activityId>`, carry `activityShape` and `diBand` (the band's `BPMNShape` with `choreographyActivityShape` and `participantBandKind`; `di` is the same object), and share the participant business object. Band layout, kinds (top/middle/bottom, initiating or not) and heights (taller with a multiplicity marker) are in `lib/util/BandUtil.js`.
- **Messages**: `bpmn:Message` shapes are attached to bands and linked to `bpmn:MessageFlow`s in the task's `messageFlowRef`. Helpers are in `lib/util/MessageUtil.js`. The element factory gives them a DI, but it is not part of the plane and is not exported.
- `ChoreoDiOrdering` rebuilds the plane elements on export from the choreography's flow elements, adding each activity's band DIs by `choreographyActivityShape`. A band DI without that reference is lost on export.
- `choreoUtil` (`lib/features/utils/ChoreoUtil.js`) gives access to the current choreography, all choreographies and diagrams, and the definitions.

### Modeling commands

`ChoreoModeling` (`lib/features/modeling/ChoreoModeling.js`) registers choreography command handlers (`band.*`, `message.*`, `participant.*`, `link.callChoreo*`, and overrides for `shape.append`, `element.updateLabel` and `element.setColor`) and exposes them as methods. Side effects of standard operations (task creation, participant or message deletion, band resizing, collapse toggling, space tool) go in `CommandInterceptor` behaviors under `lib/features/modeling/behavior/`. New undoable operations should be a command handler plus a `ChoreoModeling` method so they go through the command stack.

### Tests

Specs use `bootstrapChorModeler(xml)` and `inject` from `test/TestHelper.js`, which wrap the bpmn-js test helpers. A common pattern is injecting services into outer-scope variables in a `beforeEach` instead of wrapping every test in `inject`. `chai`'s `expect` is a global, and `sinon-chai` is registered (both in `test/testBundle.js`). `createEvent` and `createCanvasEvent` in `TestHelper.js` are copied from bpmn-js's `MockEvents`, which cannot be imported. Fixture diagrams are in `test/resources/`.

### Assets

`assets/styles/chor-js.css` is the stylesheet. Icons are an icon font (`choreo-icon-*` CSS classes) in `assets/icons/include/`, generated from the SVGs in `assets/icons/raw` and `assets/icons/symbol` using the Fontello-style `config.json`. Edit the SVGs and regenerate the font; don't edit the font files directly.
