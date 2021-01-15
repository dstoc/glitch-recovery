/* If you're feeling fancy you can add interactivity 
    to your site with Javascript */

// prints "hi" in the browser's dev tools console
console.log("hi");

const cards = `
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
wa わ                      wo を
 n ん`;

const chars = `
_ あ	い	う	え	お
k	か	き	く	け	こ
g	が	ぎ	ぐ	げ	ご
s	さ	し	す	せ	そ
z	ざ	じ	ず	ぜ	ぞ
t	た	ち	つ	て	と
d	だ	ぢ	づ	で	ど
n	な	に	ぬ	ね	の
h	は	ひ	ふ	へ	ほ
b	ば	び	ぶ	べ	ぼ
p	ぱ	ぴ	ぷ	ぺ	ぽ
m	ま	み	む	め	も
y	や	_ ゆ	_ よ
r	ら	り	る	れ	ろ
w	わ	_ _ _	を`.trim().split('\n').map(row => row.split(/\s/)).map(([k, a, i, u, e, o]) => {
  if (k == '_') k = '';
  return [
    [`${k}a`, a],
    [`${k}i`, i],
    [`${k}u`, u],
    [`${k}e`, e],
    [`${k}o`, o],
  ].filter(([ro, c]) => !c.includes('_'))
}).flat().map(([ro, c]) => `${ro} ${c}`).join(' ');
document.body.textContent = JSON.stringify(chars);