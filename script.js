/* If you're feeling fancy you can add interactivity 
    to your site with Javascript */

// prints "hi" in the browser's dev tools console
console.log("hi");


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
  ]
});
document.body.textContent = JSON.stringify(chars);