import BaseModeler from 'bpmn-js/lib/Modeler';

import inherits from 'inherits-browser';

import Viewer from './Viewer';
import NavigatedViewer from './NavigatedViewer';

import CoreModule from './core';

import ContextPadModule from './features/context-pad';
import KeyboardModule from './features/keyboard';
import KeyboardMoveSelectionModule from './features/keyboard-move-selection';
import LabelEditingModule from './features/label-editing';
import ModelingModule from './features/modeling';
import PaletteModule from './features/palette';
import PopupMenuModule from './features/popup-menu';
import ResizeModule from './features/resize';
import RulesModule from './features/rules';
import CopyPasteModule from './features/copy-paste';
import BpmnDiOrdering from './features/di-ordering';
import ChoreoSpaceToolModule from './features/space-tool';
import AutoPlaceModule from './features/auto-place';

import {
  displayChoreography
} from './import/ImportHandler';


/**
 * A modeler for BPMN 2.0 choreography diagrams.
 */
export default function Modeler(options) {
  BaseModeler.call(this, options);
}

inherits(Modeler, BaseModeler);

// For people who use the prepackaged version of chor-js, we also export the viewer versions here
// so they do not need to include two scripts if they want both
Modeler.Viewer = Viewer;
Modeler.NavigatedViewer = NavigatedViewer;

/**
 * Display the first choreography of the imported definitions.
 * Unlike in bpmn-js, a diagram to display cannot be chosen.
 */
Modeler.prototype.open = function() {
  return displayChoreography(this);
};

Modeler.prototype._modules = [].concat(
  BaseModeler.prototype._modules, [
    CoreModule,
    ContextPadModule,
    KeyboardModule,
    KeyboardMoveSelectionModule,
    LabelEditingModule,
    ModelingModule,
    PaletteModule,
    PopupMenuModule,
    ResizeModule,
    RulesModule,
    CopyPasteModule,
    BpmnDiOrdering,
    ChoreoSpaceToolModule,
    AutoPlaceModule,
  ]
);
