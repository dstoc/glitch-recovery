import {LitElement, html, css} from 'https://unpkg.com/@polymer/lit-element@latest/lit-element.js?module';

const data = `
 a あ   i い   u う   e え   o お
ka か  ki き  ku く  ke け  ko こ
ga が  gi ぎ  gu ぐ  ge げ  go ご
sa さ shi し  su す  se せ  so そ
za ざ  ji じ  zu ず  ze ぜ  zo ぞ
ta た chi ち tsu つ  te て  to と
da だ  di ぢ  du づ  de で  do ど
na な  ni に  nu ぬ  ne ね  no の
ha は  hi ひ  fu ふ  he へ  ho ほ
ba ば  bi び  bu ぶ  be べ  bo ぼ
pa ぱ  pi ぴ  pu ぷ  pe ぺ  po ぽ
ma ま  mi み  mu む  me め  mo も
ya や         yu ゆ        yo よ
ra ら  ri り  ru る  re れ  ro ろ
wa わ                       o を
 n ん`;

const cards = data.match(/[^\s]+\s+[^\s]+/g).map(res => res.split(/\s+/));

// prompt, test, score

class KanaFast extends LitElement {
  static get styles() {
    return [css`
      :host {
        display: block;
        background: red;
      }
    `];
  }
  next() {
    
  }
  render() {
    return html`<pre>${data}`;
  }
}

customElements.define('kana-fast', KanaFast);