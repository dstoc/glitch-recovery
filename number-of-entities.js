"use strict";

defineParticle(({DomParticle}) => {

  let template = `<div>{{n}}</div>`;
  
  return class extends DomParticle {
    get template() {
      return template;
    }
    _willReceiveProps(props) {
      this._setState({n: props.input.length});
    }
    _render(props, state) {
      return {
        n: state.n
      }
    }
  };
});
