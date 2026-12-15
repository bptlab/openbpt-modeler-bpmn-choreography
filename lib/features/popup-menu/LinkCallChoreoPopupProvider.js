import { is } from 'bpmn-js/lib/util/ModelUtil';

/**
 * Provides a list of choreographies to link call choreographies to.
 * @constructor
 * @param {Injector} injector
 * @param {PopupMenu} popupMenu
 * @param {Modeling|ChoreoModeling} modeling
 * @param {ChoreoUtil} choreoUtil
 */
export default function LinkCallChoreoProvider(injector, popupMenu, modeling, choreoUtil) {
  this._popupMenu = popupMenu;
  this._modeling = modeling;
  this._choreoUtil = choreoUtil;

  this.register();
}

LinkCallChoreoProvider.$inject = [
  'injector',
  'popupMenu',
  'modeling',
  'choreoUtil'
];

LinkCallChoreoProvider.prototype.getEntries = function(element) {
  if (is(element, 'bpmn:CallChoreography')) {
    const currentChoreo = this._choreoUtil.currentChoreography();
    const currentRef = element.businessObject.calledChoreographyRef;
    let items = this._choreoUtil.choreographies().filter(choreo => choreo.id !== currentChoreo.id).map(choreo => {
      const name = choreo.name || choreo.id;
      return {
        id: ('select-' + choreo.id),
        label: name,
        className: currentRef === choreo ? 'active' : undefined,
        action: () => this._modeling.linkCallChoreo(element.businessObject, choreo)
      };
    });
    return items;
  }
  return [];
};

LinkCallChoreoProvider.prototype.getEmptyPlaceholder = function() {
  return 'no targets found';
};

LinkCallChoreoProvider.prototype.register = function() {
  this._popupMenu.registerProvider('link-call-choreo-provider', this);
};