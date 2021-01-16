import {LitElement, html, css} from 'https://unpkg.com/@polymer/lit-element@latest/lit-element.js?module';

const hiragana = `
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

const cards = hiragana.match(/[^\s]+\s+[^\s]+/g).map(res => res.split(/\s+/));

// prompt, test, score

function initData() {
  return cards.map(([ro, c]) => ({
    prompt: c,
    test: ro,
    score: 0,
  }));
}

class KanaFast extends LitElement {
  data = localStorage.getItem('data') || initData();
  failed = false;
  input = '';
  prompt = '';
  test = '';
  
  static get styles() {
    return [css`
      :host {
        display: block;
        background: red;
      }
    `];
  }
  constructor() {
    super();
    this.next();
    onkeydown = e => console.log(e);
  }
  next() {
    this.failed = false;
    this.input = '';
    this.prompt = this.data[0].prompt;
    this.test = this.data[0].test;
  }
  render() {
    return html`
      input: ${this.input}<br>
      prompt: ${this.prompt}<br>
      test: ${this.test}<br>
      failed: ${this.failed}<br>
    `;
  }
}

customElements.define('kana-fast', KanaFast);