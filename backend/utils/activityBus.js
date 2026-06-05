const EventEmitter = require('events');

class ActivityBus extends EventEmitter {}

const activityBus = new ActivityBus();

module.exports = activityBus;
