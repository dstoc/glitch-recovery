"use strict";

defineParticle(({DomParticle}) => {

  let host = `[display-rocks]`;

  let rockTemplate = `
<template>
  <div item>
    <div row>
      <div name title="{{name}}">{{name}}</div>
      <div category>{{priority}}</div>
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
      // console.log(props.rocksView);
      // this._setState({prioritized: props.rocksView});
    }
    _render(props, state) {
      debugger;
      return {
        items: props.rocks
      }
    }
  };

});
