import CreateChoreoTaskBehavior from './CreateChoreoTaskBehavior';
import RemoveParticipantBehavior from './RemoveParticipantBehavior';
import ResizeParticipantBandBehavior from './ResizeParticipantBandBehavior';
import DeleteMessageBehavior from './DeleteMessageBehavior';
import ToggleChoreoCollapseBehaviour from './ToggleChoreoCollapseBehavior';
import ChoreoSpaceToolBehavior from './ChoreoSpaceToolBehavior';

export default {
  __init__: [
    'createChoreoTaskBehavior',
    'removeParticipantBehavior',
    'resizeParticipantBehavior',
    'deleteMessageBehavior',
    'toggleChoreoCollapseBehavior',
    'choreoSpaceToolBehavior'
  ],
  createChoreoTaskBehavior: [ 'type', CreateChoreoTaskBehavior ],
  removeParticipantBehavior: [ 'type', RemoveParticipantBehavior ],
  resizeParticipantBehavior: [ 'type', ResizeParticipantBandBehavior ],
  deleteMessageBehavior: [ 'type', DeleteMessageBehavior ],
  toggleChoreoCollapseBehavior: [ 'type', ToggleChoreoCollapseBehaviour ],
  choreoSpaceToolBehavior: [ 'type', ChoreoSpaceToolBehavior ],

  // bpmn-js sets isHorizontal on the DI of moved and resized pools and lanes. Choreographies
  // have neither, but it would also set it on participant bands.
  isHorizontalFix: [ 'value', null ]
};
