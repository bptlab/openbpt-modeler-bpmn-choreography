import inherits from 'inherits-browser';

import BpmnLayouter from 'bpmn-js/lib/features/modeling/BpmnLayouter';

/**
 * Lays out connections like the BpmnLayouter, but always horizontally.
 *
 * bpmn-js (18.33) decides the layout direction from the process or the pool an element
 * is in. Choreographies have neither, and bpmn-js then takes the choreography root for a
 * vertical pool. The BpmnLayouter only uses the element registry for this decision, and
 * without one it lays out horizontally.
 * @constructor
 */
export default function ChoreoLayouter() {
  BpmnLayouter.call(this, null);
}

inherits(ChoreoLayouter, BpmnLayouter);

ChoreoLayouter.$inject = [];
