import inherits from 'inherits-browser';

import {
  is, getBusinessObject
} from 'bpmn-js/lib/util/ModelUtil';

import BpmnElementFactory from 'bpmn-js/lib/features/modeling/ElementFactory';

/**
 * A factory that knows how to create choreography-related business objects.
 * It also provides default sizes and other information.
 * @constructor
 * @param {Injector} injector
 */
export default function ChoreoElementFactory(injector) {
  injector.invoke(BpmnElementFactory, this);
}

inherits(ChoreoElementFactory, BpmnElementFactory);

ChoreoElementFactory.$inject = [
  'injector'
];

/**
 * @param {Object} element BPMN model or shape object
 * @param {Object} di DI object of the element
 *
 * @return {Dimensions} A {width, height} object representing the size of the element
 */
ChoreoElementFactory.prototype.getDefaultSize = function(element, di) {
  let businessObject = getBusinessObject(element);
  if (is(businessObject, 'bpmn:ChoreographyTask')) {
    return {
      width: 100,
      height: 80
    };
  } else if (is(businessObject, 'bpmn:SubChoreography') || is(businessObject, 'bpmn:CallChoreography')) {
    if (di && di.isExpanded) {
      return {
        width: 300,
        height: 200
      };
    } else {
      return {
        width: 120,
        height: 120
      };
    }
  } else {
    return BpmnElementFactory.prototype.getDefaultSize.call(this, element, di);
  }
};
