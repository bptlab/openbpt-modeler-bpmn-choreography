import BpmnAutoPlace from 'bpmn-js/lib/features/auto-place/BpmnAutoPlace';
import GridSnappingAutoPlaceBehavior from 'bpmn-js/lib/features/grid-snapping/behavior/GridSnappingAutoPlaceBehavior';

/*
 * bpmn-js (18.33) decides whether to append elements to the right or below from the
 * process or the pool the source element is in. Choreographies have neither, and bpmn-js
 * then takes the choreography root for a vertical pool. Without an element registry, it
 * places elements horizontally, so we construct the bpmn-js components without one.
 */

/**
 * Places appended elements like the BpmnAutoPlace, but always to the right.
 * @constructor
 * @param {EventBus} eventBus
 */
export function ChoreoAutoPlace(eventBus) {
  BpmnAutoPlace.call(this, eventBus, null);
}

ChoreoAutoPlace.$inject = [ 'eventBus' ];

/**
 * Snaps appended elements to the grid like the GridSnappingAutoPlaceBehavior, but places
 * them to the right.
 * @constructor
 * @param {EventBus} eventBus
 * @param {GridSnapping} gridSnapping
 */
export function ChoreoGridSnappingAutoPlaceBehavior(eventBus, gridSnapping) {
  GridSnappingAutoPlaceBehavior.call(this, eventBus, gridSnapping, null);
}

ChoreoGridSnappingAutoPlaceBehavior.$inject = [ 'eventBus', 'gridSnapping' ];
