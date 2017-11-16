"use strict";

defineParticle(({DomParticle}) => {

  let host = `[display-tasks]`;

    var taskStyles = `
<style>
  ${host} {
    #padding: 16px;
    background-color: white;
  }
  ${host} > [head] {
    background-color: #fafafa;
    font-size: 1.95em;
    font-weight: bold;
    letter-spacing: 0.0725em;
    line-height: 60px;
    padding: 10px 10px 10px 30px;
    text-transform: uppercase;
    vertical-align: middle;
    word-spacing: 0.1em;
  }
  ${host} > x-list [row] {
    #display: flex;
    #align-items: center;
    #border: 1px solid grey;
    padding: 15px;
    border-top: 1px solid #aaaaaa;
  }
  ${host} > x-list [row] > div {
    padding-top: 5px;
  }
  ${host} > x-list [name] {
    #font-size: 0.95em;
    #font-weight: bold;
    color: #444444;
    font-size: 16px;
    font-weight: bold;
    #letter-spacing: 1px;
    #text-transform: uppercase;
    vertical-align: middle;
  }
  ${host} > x-list [issue] {
    color: #aaaaaa;
    padding: 5px;
    white-space: nowrap;
  }
  ${host} > x-list [issueid] {
    color: #4DBAFA;
    font-family: helvetica;
    font-size: 14px;
    word-spacing: 5px;
  }
  ${host} > x-list [priority] {
    font-size: 0.7em;
    color: #cccccc;
    padding-top: 10px;
    padding-left: 5px;
  }
  ${host} > x-list [priority] > input {
    height: 20px;
    width: 30px; 
  }  
  ${host} > x-list [rockId] {
    color: #4DBAFA;
    font-family: helvetica;
    font-size: 14px;
    padding-left: 5px;
    word-spacing: 5px;
  }

</style>`;

  let taskTemplate = `
<template>
  <div item>
    <div row>
      <div>
        <span name title="{{name}}">{{name}}</span>
        <span issue>
            (issue:
            <span><a issueid href="{{issueUrl}}" target="_blank">{{issueId}}</a></span>)
        </span>
      </div>
      <div>
        priority:
        <span priority>
          <input type="text" value="{{priority}}" on-click="_doNothing" on-change="_changePriority" key="{{index}}">
        </span>
      </div>
      <div hidden="{{singleRock}}">
        rock:
        <span rockId><a issueid href="{{rockUrl}}" target="_blank">{{rockId}}</a></span>
      </div>
    </div>
  </div>
</template>
  `;

  let template = `
${taskStyles}
<div display-tasks>
  <div head>
    <span>{{title}}</span>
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
        .map(task => { return {
          index: task.index,
          name: task.name,
          priority: task.priority,
          rockId: task.githubMilestoneId,
          rockUrl: `https://github.com/PolymerLabs/arcs/milestone/${task.githubMilestoneId}`,
          issueId: task.githubIssueId, 
          issueUrl: `https://github.com/PolymerLabs/arcs/issues/${task.githubIssueId}`
        }; })
        // Note: priority is a string value.
        .sort((a, b) => a.priority - b.priority);
      this._setState({prioritizedTasks});
    }
    _render(props, state) {
      let rocks = {};
      (state.prioritizedTasks || []).forEach(task => rocks[task.rockId] = true);
      let singleRock = Object.keys(rocks).length == 1;
      // TODO: use rock's name instead.
      let title = `${singleRock ? `Rock ${Object.keys(rocks)[0]}` : 'Arcs'} Tasks`;
      return {
        title,
        singleRock: false,
        items: state.prioritizedTasks
      }
    }
   _doNothing(e, state) {}
    async _changePriority(e, state) {
      let tasks = this._views.get('tasks');
      let tasksList = await tasks.toList();
      let taskToUpdate = tasksList[e.data.key];
      let Task = tasks.entityClass;
      let newTask = new Task(Object.assign({}, taskToUpdate.rawData, {priority: e.data.value}));
      tasks.remove(taskToUpdate);
      tasks.store(newTask);
    }
  };

});
