"use strict";

defineParticle(({DomParticle}) => {

  let host = `[display-rocks]`;

  var rockStyles = `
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
    word-spacing: 0.4em;
  }
  ${host} > x-list [row] {
    #display: flex;
    #align-items: center;
    #padding: 30px;
    #border: 1px solid grey;
    border-top: 1px solid #aaaaaa;
  }
  ${host} > x-list [col0] {
    flex: 1;
    overflow: hidden;
    line-height: 115%;
  }
  ${host} > x-list [name] {
    font-size: 0.95em;
    font-weight: bold;
  }
  ${host} > x-list [priority] {
    font-size: 0.7em;
    color: #cccccc;
  }
</style>
  `;
  
  let rockTemplate = `
<template>
  <div item>
    <div row on-click="_onSelect" key="{{index}}">
      n: <span name title="{{name}}">{{name}}</span>
      (ms: <span milestoneId>{{githubMilestoneId}}</span>)
      p: <span priority>
        <input type="text" value="{{priority}}" on-click="_doNothing" on-change="_changePriority" key="{{index}}">
      </span>
      <div>issues: <span issues>{{githubIssueIds}}</span></div>
    </div>
  </div>
</template>
  `;

  let template = `
${rockStyles}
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
        // Note: priority is a string value.
        .sort((a, b) => a.priority > b.priority);
      prioritized.forEach(p => p.githubIssueIds = p.githubIssueIds.split(',').join(' '));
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
    _doNothing(e, state) {}
    async _changePriority(e, state) {
      let rocks = await this._views.get('rocks');
      let rocksList = await rocks.toList();
      let rockToUpdate = rocksList[e.data.key];
      let Rock = rocks.entityClass;
      let newRock = new Rock(Object.assign({}, rockToUpdate.rawData, {priority: e.data.value}));
      rocks.remove(rockToUpdate);
      rocks.store(newRock);
    }
  };

});
