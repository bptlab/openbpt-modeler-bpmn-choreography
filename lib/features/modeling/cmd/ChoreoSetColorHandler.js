import inherits from 'inherits-browser';

import SetColorHandler from 'bpmn-js/lib/features/modeling/cmd/SetColorHandler';

import { is } from 'bpmn-js/lib/util/ModelUtil';

import {
  assign,
  filter,
  forEach
} from 'min-dash';

const DEFAULT_COLORS = {
  fill: undefined,
  stroke: undefined
};

// Like bpmn-js, we write the BPMN in Color colors and the legacy bpmn.io colors
const FILL_PROPERTIES = [ 'color:background-color', 'bioc:fill' ];
const STROKE_PROPERTIES = [ 'color:border-color', 'bioc:stroke' ];

/**
 * The regular bpmn-js SetColorHandler uses the 'updateProperties' command to change the
 * DI information. However, that one has hardcoded exceptions for DI properties, and we can
 * not easily extend it with support for messages and participant bands which use the
 * 'diBand' property. So we implement the command for them manually, and delegate everything
 * else to the super class.
 *
 * @param {Injector} injector
 */
export default function ChoreoSetColorHandler(injector) {
  injector.invoke(SetColorHandler, this);
}

ChoreoSetColorHandler.$inject = [
  'injector'
];

inherits(ChoreoSetColorHandler, SetColorHandler);

/**
 * Returns the participant bands whose colors are set, i.e., the selected bands and the
 * bands of the selected messages, each only once.
 */
function getBandShapes(elements) {
  const bandShapes = [];

  forEach(elements, function(element) {
    if (is(element, 'bpmn:Message')) {
      element = element.parent;
    }

    if (is(element, 'bpmn:Participant') && !bandShapes.includes(element)) {
      bandShapes.push(element);
    }
  });

  return bandShapes;
}

function setDiProperties(di, propertyNames, value) {
  propertyNames.forEach(name => di.set(name, value));
}

ChoreoSetColorHandler.prototype.execute = function(context) {
  const self = this;
  const colors = context.colors || DEFAULT_COLORS;
  context.oldColors = {};

  let changed = [];

  forEach(getBandShapes(context.elements), function(bandShape) {
    const diBand = bandShape.diBand;

    const oldColors = context.oldColors[bandShape.id] = {};
    FILL_PROPERTIES.concat(STROKE_PROPERTIES).forEach(name => {
      oldColors[name] = diBand.get(name);
    });

    // This slightly complicated method makes sure that you can pass undefined to
    // erase custom coloring, and pass 'nothing' to not change the color at all
    if ('fill' in colors) {
      setDiProperties(diBand, FILL_PROPERTIES, self._normalizeColor(colors.fill));
    }
    if ('stroke' in colors) {
      setDiProperties(diBand, STROKE_PROPERTIES, self._normalizeColor(colors.stroke));
    }

    changed.push(bandShape);
    changed.push(...bandShape.children);
  });

  forEach(context.elements, function(element) {
    if (is(element, 'bpmn:ChoreographyActivity')) {

      // Participant band rendering is also influenced by the activity color
      changed.push(...element.children);
    }
  });

  return changed;
};

ChoreoSetColorHandler.prototype.revert = function(context) {
  let changed = [];

  forEach(getBandShapes(context.elements), function(bandShape) {
    const diBand = bandShape.diBand;
    const oldColors = context.oldColors[bandShape.id];

    forEach(oldColors, function(value, name) {
      diBand.set(name, value);
    });

    changed.push(bandShape);
    changed.push(...bandShape.children);
  });

  forEach(context.elements, function(element) {
    if (is(element, 'bpmn:ChoreographyActivity')) {
      changed.push(...element.children);
    }
  });

  return changed;
};

ChoreoSetColorHandler.prototype.postExecute = function(context) {

  // Delegate all remaining elements to the super handler
  let newContext = assign({}, context);
  newContext.elements = filter(newContext.elements, function(element) {
    return !is(element, 'bpmn:Participant') && !is(element, 'bpmn:Message');
  });
  SetColorHandler.prototype.postExecute.call(this, newContext);
};
