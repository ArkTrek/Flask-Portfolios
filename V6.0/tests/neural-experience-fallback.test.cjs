// Run: node tests/neural-experience-fallback.test.cjs
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(require('node:path').join(__dirname, '../static/js/neural-experience.js'), 'utf8');
const match = source.match(/^    function renderHeroFallback\(container\) \{[\s\S]*?^    \}/m);
assert.ok(match, 'Hero SVG fallback is defined');
function element(tagName) {
  return {tagName, attrs:{}, children:[], style:{}, setAttribute(k,v){this.attrs[k]=v;}, appendChild(node){this.children.push(node);}};
}
const container = {innerHTML:'unexpected', children:[], appendChild(node){this.children.push(node);}};
const document = {createElementNS(_ns, tag){return element(tag);}};
vm.runInNewContext(`${match[0]}\nrenderHeroFallback(container);`, {document, container});
const svg = container.children[0];
assert.equal(container.innerHTML, '', 'Fallback clears any broken placeholder');
assert.equal(svg.tagName, 'svg');
assert.equal(svg.attrs.viewBox, '0 0 480 480');
assert.equal(svg.attrs.role, 'img');
assert.ok(svg.children.filter(node=>node.tagName==='circle').length >= 190, 'Fallback renders the orbital particle core');
assert.equal(svg.children.some(node=>node.tagName==='img'), false, 'No external images are required');
assert.match(source, /if \(!renderer\) \{ renderHeroFallback\(container\); return; \}/, 'Unavailable WebGL renders the fallback');
assert.match(source, /webglcontextlost[\s\S]*?renderHeroFallback\(container\)/, 'Lost mobile WebGL context renders the fallback');
assert.match(source, /threeRetryCount\+\+ < 10[\s\S]*?renderHeroFallback\(document\.getElementById\('hero-three-canvas'\)\)/, 'Missing Three.js library falls back after bounded retries');
console.log('PASS: static orbital fallback renders without WebGL or external image assets, including after context loss or library load failure.');
