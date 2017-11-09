"use strict";

defineParticle(({DomParticle}) => {

  let host = `[display-rocks]`;

  let rockTemplate = `
<template>
  <div item>
    <div row on-click="_onSelect" key="{{index}}">
      n: <span name title="{{name}}">{{name}}</span>
      p: <span priority><input type="text" value="{{priority}}"></span>
      i: (<span issues>{{githubIssueIds}}</span>)
      ms: <span milestoneId>{{githubMilestoneId}}</span>
    </div>
  </div>
</template>
  `;

  let template = `
<div display-rocks>
  <div head>
    <span>Arc Rocks</span>
  </div>

  <x-list items="{{items}}">${rockTemplate}</x-list>
</div>
    `.trim();

  return class extends DomParticle {
    get template() {
      return template;
    }
    _willReceiveProps(props) {
      let prioritized = props.rocks
        .map(({rawData}, i) => Object.assign({index: i}, rawData))
        .sort((a, b) => a.priority > b.priority);
      this._setState({prioritized});
    }
    _render(props, state) {
      return {
        items: state.prioritized
      }
    }
    _onSelect(e, state) {
      this._views.get('selected').set(this._props.rocks[e.data.key]);
    }
  };

});
