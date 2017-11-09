"use strict";

defineParticle(({DomParticle}) => {

  let template = `
      <template>
        <div>{{n}}</div>
      </template>`;
  
  return class extends DomParticle {
    get template() {
      return template;
    }
    _willReceiveProps(props) {
      props.issues
    }
    _render(props, state) {
      return {
        n: state.n
      }
    }
  };

});
