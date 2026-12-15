import inherits from 'inherits-browser';

import KeyboardMoveSelection from 'diagram-js/lib/features/keyboard-move-selection/KeyboardMoveSelection';
import { is } from 'bpmn-js/lib/util/ModelUtil';

const DIRECTIONS_DELTA = {
  left: speed => ({ x: -speed, y: 0 }),
  up: speed => ({ x: 0, y: -speed }),
  right: speed => ({ x: speed, y: 0 }),
  down: speed => ({ x: 0, y: speed })
};

/**
 * Override the KeyboardMoveSelection handler in diagram-js to prohibit moving
 * participant bands or messages using arrow keys.
 * @constructor
 * @param {Injector} injector
 * @param {Selection} selection
 * @param {Rules} rules
 * @param {Modeling} modeling
 */
export default function ChoreoMoveSelection(injector, selection, rules, modeling) {
  injector.invoke(KeyboardMoveSelection, this);

  // Same as KeyboardMoveSelection#moveSelection in diagram-js 15.30, but on the
  // selected elements without participant bands and messages
  this.moveSelection = function(direction, accelerated) {
    const selectedElements = selection.get();

    if (!selectedElements.length) {
      return;
    }

    // Participant bands and messages are not movable unless their activities are also selected
    const isNotMovable = function(shape) {
      const participantActivityUnselected = is(shape, 'bpmn:Participant') && !selectedElements.includes(shape.parent);
      const messageActivityUnselected = is(shape, 'bpmn:Message') && !selectedElements.includes(shape.parent.parent);

      return participantActivityUnselected || messageActivityUnselected;
    };

    if (selectedElements.some(isNotMovable)) {
      return;
    }

    // We leave out all these shapes as they will be moved anyway due to being descendant of the activity
    const movingElements = selectedElements.filter(
      e => !(is(e, 'bpmn:Participant') || is(e, 'bpmn:Message')));

    const speed = this._config[ accelerated ? 'moveSpeedAccelerated' : 'moveSpeed' ];

    const delta = DIRECTIONS_DELTA[direction](speed);

    const canMove = rules.allowed('elements.move', {
      shapes: movingElements,
      hints: {
        keyboardMove: true
      }
    });

    if (canMove) {
      modeling.moveElements(movingElements, delta);
    }
  };
}

inherits(ChoreoMoveSelection, KeyboardMoveSelection);

ChoreoMoveSelection.$inject = [ 'injector', 'selection', 'rules', 'modeling' ];
