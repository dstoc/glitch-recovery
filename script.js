import {LitElement, html, css} from 'https://unpkg.com/@polymer/lit-element@latest/lit-element.js?module';

const hiragana = `
 a あ   i い   u う   e え   o お
ka か  ki き  ku く  ke け  ko こ
sa さ shi し  su す  se せ  so そ
ta た chi ち tsu つ  te て  to と
na な  ni に  nu ぬ  ne ね  no の
ha は  hi ひ  fu ふ  he へ  ho ほ
ma ま  mi み  mu む  me め  mo も
ya や         yu ゆ        yo よ
ra ら  ri り  ru る  re れ  ro ろ
wa わ                       o を
 n ん
ga が  gi ぎ  gu ぐ  ge げ  go ご
za ざ  ji じ  zu ず  ze ぜ  zo ぞ
da だ  di ぢ  du づ  de で  do ど
ba ば  bi び  bu ぶ  be べ  bo ぼ
pa ぱ  pi ぴ  pu ぷ  pe ぺ  po ぽ
`;

if (location.protocol != 'https:') {
  location.protocol = 'https:';
}

const cards = hiragana.match(/[^\s]+\s+[^\s]+/g).map(res => res.split(/\s+/));

function initData() {
  const stored = JSON.parse(localStorage.getItem('data') || 'null');
  if (Array.isArray(stored)) return {items: stored};
  if (stored) return stored;
  return {
    items: cards.map(([ro, c]) => ({
      prompt: c,
      test: ro,
      score: 0,
    })),
  };
}

function formatSeconds(durationSeconds) {
  const seconds = durationSeconds % 60;
  const totalMinutes = (durationSeconds - seconds) / 60;
  const minutes = totalMinutes % 60;
  const hours = totalMinutes / 60 |0;
  return [
    hours,
    ('0' + minutes).slice(-2),
    ('0' + seconds).slice(-2),
  ].join(':');
}

class KanaFast extends LitElement {
  data = initData();
  item = {};
  failed = false;
  input = '';
  lastKeyTime = null;
  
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
    const duration = (e.timeStamp - (this.lastKeyTime || 0)) / 1000;
    this.lastKeyTime = e.timeStamp;
    if (duration <= 15) {
      this.data.duration = (this.data.duration || 0) + duration;
    }
    
    if (e.key.length != 1) return;   
    this.input += e.key;
    if (this.input.length && !this.item.test.startsWith(this.input)) {
      this.failed = true;
      this.input = '';
      this.animate({
        transform: [
          'rotatez(0)', 'rotatez(20deg)', 'rotatez(0)', 'rotatez(-20deg)', 'rotatez(0)',
          'rotatez(0)', 'rotatez(20deg)', 'rotatez(0)', 'rotatez(-20deg)', 'rotatez(0)',
        ],
      }, {duration: 300, easing: 'ease-in-out'});
    }
    if (this.input == this.item.test) {
      if (!this.failed) {
        this.item.score++;
      } else {
        this.item.score = this.item.score/2 |0;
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
    let enabled = this.data.items.filter(item => item.enabled);
    const bad = enabled.filter(item => item.score < 2).length;
    if (bad <= 0) {
      for (const item of this.data.items) {
        if (!item.enabled) {
          item.enabled = true;
          return this.next();
        }
      }
    }
    enabled = enabled.sort((a, b) => b.score - a.score);
    let range = 0;
    for (const {score} of enabled) {
      range += 1 / Math.max(score, 1);
    }
    const choice = Math.random() * range;
    let target = 0;
    let newItem = null;
    for (const item of enabled) {
      target += 1 / Math.max(item.score, 1);
      if (choice <= target) {
        newItem = item;
        break;
      }
    }
    // const n = Math.sqrt(Math.random() * enabled.length * enabled.length)|0;
    // const newItem = enabled[n];
    if (enabled.length > 1 && newItem.test == this.item.test) {
      this.next();
      return;
    }
    let totalScore = 0;
    for (const {score} of this.data.items) {
      totalScore += Math.min(10, score);
    }
    this.progress = (totalScore / (this.data.items.length * 10)) * 100;
    this.progress = this.progress.toFixed(2);
    this.item = newItem;
    this.failed = false;
    this.input = '';
    this.requestUpdate();
    this.animate({
      opacity: [0, 1],
    }, {duration: 600, easing: 'ease-in'});
    this.animate({
      transform: ['scale(0.9)', 'scale(1.05)', 'scale(1.0)']
    }, {duration: 300, easing: 'ease-in'});
  }
  render() {
    return html`
      <div id=top>${formatSeconds(this.data.duration|0)} ${this.progress}%</div>
      <div id=prompt>${this.item.prompt}</div>
      <div id=test>${this.failed ? '❌ ' + this.item.test : ''}</div>
      <div id=input>${this.input}?</div>
    `;
  }
}

customElements.define('kana-fast', KanaFast);