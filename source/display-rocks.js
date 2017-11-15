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
    #border: 1px solid grey;
    padding: 30px;
    border-top: 1px solid #aaaaaa;
  }
  ${host} > x-list [row] > div {
    padding-top: 10px;
  }
  ${host} > x-list [name] {
    #font-size: 0.95em;
    #font-weight: bold;
    color: #444444;
    font-size: 22px;
    font-weight: bold;
    letter-spacing: 1px;
    text-transform: uppercase;
    vertical-align: middle;
  }
  ${host} > x-list [milestone] {
    color: #aaaaaa;
    padding: 5px;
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
  ${host} > x-list [issues] {
    color: #4DBAFA;
    font-family: helvetica;
    font-size: 14px;
    padding-left: 5px;
    word-spacing: 5px;
  }
</style>
  `;
  
  let rockTemplate = `
<template>
  <div item>
    <div row on-click="_onSelect" key="{{index}}">
      <span name title="{{name}}">{{name}}</span>
      <span milestone>
          (milestone: 
          <span>{{githubMilestoneId}}</span>)
      </span>
      <div>priority:
        <span priority>
          <input type="text" value="{{priority}}" on-click="_doNothing" on-change="_changePriority" key="{{index}}">
        </span>
      </div>
      <div>issues: <!--span issues>{{issueIdsString}}</span></div -->
        <x-list items="{{issues}}" issues>
          <template>
            <span><a issues href="{{url}}" on-click="_doNothing" target="_blank">{{id}}</a></span>
          </template>
        </x-list>
      </div>
    </div>
  </div>
</template>
  `;

  let template = `
${rockStyles}
<div display-rocks>
  <div head>
    <span>Arcs Rocks</span>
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
      prioritized.forEach(p => {
        if (p.githubIssueIds) {
          let ids = p.githubIssueIds.split(',');
          p.issueIdsString = ids.join(' ');
          p.issues = ids.map(id => {return {id: id, url:`https://github.com/PolymerLabs/arcs/issues/${id}`};});
        }
      });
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
