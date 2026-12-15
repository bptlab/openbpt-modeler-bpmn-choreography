import { bootstrapChorModeler, inject } from '../TestHelper';

describe('features - layout direction', function() {

  const oneTask = require('../resources/oneTask.bpmn');

  beforeEach(bootstrapChorModeler(oneTask));

  let elementRegistry, elementFactory, modeling, autoPlace, canvas;
  let task;

  beforeEach(inject(function(injector) {
    elementRegistry = injector.get('elementRegistry');
    elementFactory = injector.get('elementFactory');
    modeling = injector.get('modeling');
    autoPlace = injector.get('autoPlace');
    canvas = injector.get('canvas');

    task = elementRegistry.get('ChoreographyTask_Activity');
  }));


  it('should append elements to the right', function() {

    // given
    const newTask = elementFactory.createShape({ type: 'bpmn:ChoreographyTask' });

    // when
    autoPlace.append(task, newTask);

    // then
    expect(newTask.x).to.be.above(task.x + task.width);
    expect(newTask.y + newTask.height / 2).to.equal(task.y + task.height / 2);
  });


  it('should lay out sequence flows horizontally', function() {

    // given
    const otherTask = modeling.createShape(
      { type: 'bpmn:ChoreographyTask' },
      { x: 700, y: 550 },
      canvas.getRootElement()
    );

    // when
    const connection = modeling.connect(task, otherTask);

    // then the flow leaves the task on its right and enters the other task on its left
    const waypoints = connection.waypoints;
    expect(waypoints[0].x).to.be.closeTo(task.x + task.width, 2);
    expect(waypoints[waypoints.length - 1].x).to.be.closeTo(otherTask.x, 2);
  });

});
