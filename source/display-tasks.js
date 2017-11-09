"use strict";

defineParticle(({DomParticle}) => {

  let host = `[display-tasks]`;

  let taskTemplate = `
<template>
  <div item>
    <div row>
      <div name title="{{name}}">{{name}}</div>
      <div category>{{priority}}</div>
      <div rockId>{{rockUrl}}</div>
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
      debugger;
      let selectedRockId = props.selected ? props.selected.githubMilestoneId : null;
      let prioritizedTasks = props.tasks
        .map(task => { return {name: task.name, priority: task.priority}; })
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
