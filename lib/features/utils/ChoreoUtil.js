import { is } from 'bpmn-js/lib/util/ModelUtil';

export default class ChoreoUtil {

  constructor(bpmnjs, canvas) {
    this._bpmnjs = bpmnjs;
    this._canvas = canvas;
  }

  currentChoreography() {
    return this._canvas.getRootElement().businessObject;
  }

  definitions() {
    return this._bpmnjs._definitions;
  }

  choreographies() {
    return this.definitions().rootElements.filter(element => is(element, 'bpmn:Choreography'));
  }

  diagrams() {
    return this.definitions().diagrams || [];
  }

}

ChoreoUtil.$inject = [
  'bpmnjs',
  'canvas'
];
