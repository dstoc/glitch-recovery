"use strict";

defineParticle(({DomParticle}) => {

  let host = `[display-tasks]`;
  
  let taskTemplate = `
<template>
  <div item>
    <div row>
      name: <div name title="{{name}}">{{name}}</div>
      priority: <div category>{{priority}}</div>
      (parent)rockId: <div rockId>{{rockId}}</div>
    </div>
  </div>
</template>
  `;

  let template = `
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
        .filter(task => task.githubMilestoneId == selectedRockId)
        .map(task => { return {name: task.name, priority: task.priority, rockId: task.githubMilestoneId}; })
        .sort((a, b) => a.priority > b.priority);
      this._setState({prioritizedTasks});
    }
    _render(props, state) {
      return {
        items: state.prioritizedTasks
      }
    }
  };

});
