import BpmnAutoPlaceModule from 'bpmn-js/lib/features/auto-place';
import BpmnGridSnappingModule from 'bpmn-js/lib/features/grid-snapping';

import { ChoreoAutoPlace, ChoreoGridSnappingAutoPlaceBehavior } from './ChoreoAutoPlace';

// We overwrite the auto place components of bpmn-js by giving ours the same names
export default {
  __depends__: [
    BpmnAutoPlaceModule,
    BpmnGridSnappingModule
  ],
  __init__: [
    'bpmnAutoPlace',
    'gridSnappingAutoPlaceBehavior'
  ],
  bpmnAutoPlace: [ 'type', ChoreoAutoPlace ],
  gridSnappingAutoPlaceBehavior: [ 'type', ChoreoGridSnappingAutoPlaceBehavior ]
};
