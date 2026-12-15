import BaseViewer from 'bpmn-js/lib/Viewer';
import { Ids } from 'ids';
import inherits from 'inherits-browser';

import CoreModule from './core';

import {
  displayChoreography
} from './import/ImportHandler';


/**
 * A regular viewer for choreography diagrams without navigation or modeling capabilities.
 */
export default function Viewer(options) {
  BaseViewer.call(this, options);

  // hook ID collection into the viewer
  this.on('import.parse.complete', function(event) {
    if (!event.error) {
      this._collectIds(event.definitions, event.elementsById);
    }
  }, this);
  this.on('diagram.destroy', function() {
    this.get('moddle').ids.clear();
  }, this);
}

inherits(Viewer, BaseViewer);

/**
 * Display the first choreography of the imported definitions.
 * Unlike in bpmn-js, a diagram to display cannot be chosen.
 */
Viewer.prototype.open = function() {
  return displayChoreography(this);
};

Viewer.prototype._createModdle = function(options) {
  let moddle = BaseViewer.prototype._createModdle.call(this, options);

  // attach ids to moddle to be able to track
  // and validated ids in the BPMN 2.0 XML document
  // tree
  moddle.ids = new Ids([ 32, 36, 1 ]);

  return moddle;
};

Viewer.prototype._collectIds = function(definitions, context) {

  let moddle = definitions.$model;
  let ids = moddle.ids;
  let id;

  // remove references from previous import
  ids.clear();

  for (id in context.elementsById) {
    ids.claim(id, context.elementsById[id]);
  }
};

Viewer.prototype._modules = [].concat(
  BaseViewer.prototype._modules, [
    CoreModule
  ]
);
