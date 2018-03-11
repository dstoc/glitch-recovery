//importScripts('data:text/javascript,console.log(123)');
// import './script.js';
importScripts('https://unpkg.com/@babel/standalone@7.0.0-beta.40/babel.min.js');

let result = Babel.transform('console.log(123);', {sourceType: 'module', plugins: ['transform-modules-amd'], sourceMaps: 'inline'}).code;
console.log(result);