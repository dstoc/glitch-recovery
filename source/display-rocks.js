"use strict";

defineParticle(({DomParticle}) => {

  let host = `[display-rocks]`;

  let rockTemplate = `
<template>
  <div item>
    <div row on-click="_onSelect" key="{{index}}">
      <span name title="{{name}}">{{name}}</span>
      <span category>{{priority}}</span>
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
      let prioritized = props.rocks.map( ({rawData}, i) => Object.assign({index: i}, rawData) );
      this._setState({prioritized});
    }
    _render(props, state) {
      return {
        items: state.prioritized
      }
    }
    _onSelect(e, state) {
      debugger;
      
    }
  };

});
