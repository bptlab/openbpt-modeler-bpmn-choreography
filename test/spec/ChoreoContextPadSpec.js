import { bootstrapChorModeler, inject } from '../TestHelper';

import sinon from 'sinon';

describe('features/context-pad', function() {

  const oneTask = require('../resources/oneTask.bpmn');

  beforeEach(bootstrapChorModeler(oneTask));

  let elementRegistry, contextPad, popupMenu;

  beforeEach(inject(function(injector) {
    elementRegistry = injector.get('elementRegistry');
    contextPad = injector.get('contextPad');
    popupMenu = injector.get('popupMenu');
  }));


  it('should offer band entries but no replace menu on a participant band', function() {

    // given
    const band = elementRegistry.get('Participant_P1_ChoreographyTask_Activity');

    // when
    contextPad.open(band);
    const entries = contextPad._current.entries;

    // then
    expect(entries).to.have.property('popup.participant');
    expect(entries).to.have.property('band.swap-downwards');
    expect(entries).to.have.property('message.toggle');
    expect(entries).not.to.have.property('replace');
    expect(entries).not.to.have.property('delete');
  });


  it('should offer choreography task entries', function() {

    // given
    const task = elementRegistry.get('ChoreographyTask_Activity');

    // when
    contextPad.open(task);
    const entries = contextPad._current.entries;

    // then
    expect(entries).to.have.property('loopPopup');
    expect(entries).to.have.property('append.choreography-task');
    expect(entries).to.have.property('delete');
  });


  it('should open the participant popup below the context pad', function() {

    // given
    const band = elementRegistry.get('Participant_P1_ChoreographyTask_Activity');
    contextPad.open(band);

    const padRect = contextPad._current.html.getBoundingClientRect();
    const openSpy = sinon.spy(popupMenu, 'open');

    // when
    contextPad.triggerEntry('popup.participant', 'click', { x: 0, y: 0 });

    // then
    expect(popupMenu.isOpen()).to.be.true;

    // the popup menu is positioned relative to the viewport
    const position = openSpy.getCall(0).args[2];
    expect(openSpy.getCall(0).args[1]).to.equal('participant-provider');
    expect(position.x).to.be.closeTo(padRect.left, 1);
    expect(position.y).to.be.closeTo(padRect.bottom + 5, 1);
  });

});
