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

function initData() {
  return cards.map(([ro, c]) => ({
    prompt: c,
    test: ro,
    score: 0,
  }));
}

class KanaFast extends LitElement {
  data = JSON.parse(localStorage.getItem('data') || 'null') || initData();
  item = {};
  failed = false;
  input = '';
  
  static get styles() {
    return [css`
      :host {
        display: grid;
        font-size: 30px;
        font-family: roboto;
      }
      #prompt {
        font-size: 200px;
        place-self: center;
      }
      #input {
        place-self: center;
      }
      #test {
        color: red;
        place-self: center;
      }
    `];
  }
  constructor() {
    super();
    this.next();
    onkeydown = e => this.keyDown(e);
  }
  keyDown(e) {
    if (e.key.length == 1) {
      this.input += e.key;
    } else if (e.key == 'Backspace') {
      this.input = this.input.substr(0, this.input.length - 2);
    }
    if (this.input.length && !this.item.test.startsWith(this.input)) {
      this.failed = true;
      this.input = '';
    }
    if (this.input == this.item.test) {
      if (!this.failed) {
        this.item.score++;
      } else {
        this.item.score = 0;
      }
      this.save();
      this.next();
    }
    this.requestUpdate();
  }
  save() {
    localStorage.setItem('data', JSON.stringify(this.data)); 
  }
  next() {
    const enabled = data.filter(item => item.enabled);
    this.data = this.data.sort((a, b) => b.score - a.score);
    const n = Math.sqrt(Math.random() * this.data.length * this.data.length)|0;
    this.item = this.data[n];
    this.failed = false;
    this.input = '';
    this.requestUpdate();
  }
  render() {
    return html`
      <div id=prompt>${this.item.prompt}</div>
      <div id=test>${this.failed ? '❌ ' + this.item.test : ''}</div>
      <div id=input>${this.input}?</div>
    `;
  }
}

customElements.define('kana-fast', KanaFast);