"use strict";

defineParticle(({DomParticle}) => {

  let host = `[display-tasks]`;

    var taskStyles = `
<style>
  ${host} > x-list [row] {
    #display: flex;
    align-items: center;
    padding: 30px;
    border: 1px solid grey;
  }
</style>`;

  let taskTemplate = `
<template>
  <div item>
    <div row>
      <div>
        name: 
        <span name title="{{name}}">{{name}}</span>
      </div>
      <div>
        priority:
        <span priority>
          <input type="text" value="{{priority}}" on-click="_doNothing" on-change="_changePriority" key="{{index}}">
        </span>
      </div>
      <div>
        (parent)rockId:
        <span rockId>{{rockId}}</span>
      </div>
    </div>
  </div>
</template>
  `;

  let template = `
${rockStyles}
<div display-tasks>
  <hr/>
  <div head>
    <span>Arc Tasks</span>
  </div>

  <x-list items="{{items}}">${taskTemplate}</x-list>
</div>
    `.trim();

  return class extends DomParticle {
    get template() {
      return template;
    }
    _willReceiveProps(props) {
      let selectedRockId = props.selected ? props.selected.githubMilestoneId : null;
      let prioritizedTasks = props.tasks
        .map(({rawData}, i) => Object.assign({index: i}, rawData))
        .filter(task => task.githubMilestoneId == selectedRockId)
        .map(task => { return {index: task.index, name: task.name, priority: task.priority, rockId: task.githubMilestoneId}; })
        //.map((task, i) => { return {index: i, name: task.name, priority: task.priority, rockId: task.githubMilestoneId}; })
      //.map(({rawData}, i) => Object.assign({index: i}, rawData))
        .sort((a, b) => a.priority > b.priority);
      this._setState({prioritizedTasks});
    }
    _render(props, state) {
      return {
        items: state.prioritizedTasks
      }
    }
   _doNothing(e, state) {}
    async _changePriority(e, state) {
      let tasks = this._views.get('tasks');
      let tasksList = await tasks.toList();
      let taskToUpdate = tasksList[e.data.key];
      let Task = tasks.entityClass;
//      debugger;
      let newTask = new Task(Object.assign({}, taskToUpdate.rawData, {priority: e.data.value}));
      tasks.remove(taskToUpdate);
      tasks.store(newTask);
    }
  };

});
