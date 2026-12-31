const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const S = require('../size.js'), J = JSON.parse(fs.readFileSync(path.join(__dirname, '../analysis/acuity.json')));
test('시력 표가 그림에서 뽑은 값과 같다', () => {
  for (const a of [20, 40, 50, 60, 70]) assert.deepEqual(S.AGE[a], J.acuity[a]);
  assert.deepEqual(S.REL, J.relative); assert.deepEqual(S.D, J.distance_m); assert.deepEqual(S.L, J.luminance);
});
test('논문의 계산 예: 시력 0.4, 50cm, 고딕 5~10획은 13.5pt', () => assert.equal((8.1 * (.5 / .4) + 3.4).toFixed(1), '13.5'));
// 그림 4의 막대 높이(11~15획). [나이, 거리, cd/m2, 글꼴, 잰 값]
const BAR = [[20, .5, 100, 'myeongjo', 5], [20, .5, 100, 'gothic', 5], [20, .5, .5, 'myeongjo', 11.9], [20, .5, .5, 'gothic', 10.6], [20, 2, 100, 'myeongjo', 21.1], [20, 2, 100, 'gothic', 20.1], [20, 2, .5, 'myeongjo', 41.7], [20, 2, .5, 'gothic', 37.3],
  ['60-70', .5, 100, 'gothic', 14.3], ['60-70', .5, .5, 'myeongjo', 31.6], ['60-70', .5, .5, 'gothic', 29.8], ['60-70', 2, 100, 'myeongjo', 28.2], ['60-70', 2, 100, 'gothic', 29], ['60-70', 2, .5, 'myeongjo', 51.4], ['60-70', 2, .5, 'gothic', 47]];
test('실제로 잰 크기와 견주기', () => {
  for (const [age, m, lum, font, got] of BAR) {
    const r = S.least({ age, m, lum, font }) / got; console.log(age, m, lum, font, got, r.toFixed(2));
    if (age !== 20) assert.ok(r > .85 && r < 1.35, `${age} ${m} ${lum} ${font} ${r}`);
    assert.ok(S.USE.short * r > .9, '짧은 문구 크기가 잰 최소보다 작다');
  }
});
test('멀수록, 어두울수록, 나이가 많을수록 커진다', () => {
  for (const age of [20, 40, 50, '60-70']) for (const font of ['gothic', 'myeongjo']) {
    let p = 0; for (let m = .3; m < 20; m *= 1.05) { const v = S.least({ age, m, lum: 100, font }); assert.ok(v > p, `${age} ${m}`); p = v; }
    p = 1e9; for (let lum = .05; lum < 1000; lum *= 1.3) { const v = S.least({ age, m: 1, lum, font }); assert.ok(v <= p); p = v; }
  }
  for (let m = .3; m < 10; m += .1) { const v = [20, 40, 50, '60-70'].map(age => S.least({ age, m, lum: 100, font: 'gothic' })); for (let i = 1; i < 4; i++) assert.ok(v[i] >= v[i - 1] - 1e-9, `${m} ${v}`); }
});
test('거리와 크기는 서로 되돌아온다', () => {
  for (const m of [.5, 1, 3, 8]) { const o = { age: '60-70', lum: 100, font: 'gothic', use: 'long' }; assert.ok(Math.abs(S.reach(S.need({ ...o, m }), o) - m) < 1e-6); }
  assert.equal(S.reach(8, { age: '60-70', lum: 100, font: 'gothic', use: 'long' }), 0);
});
test('슬라이드: 화면 높이가 슬라이드와 같으면 크기도 그대로', () => assert.ok(Math.abs(S.onSlide(30, .1905, 540) - 30) < 1e-9));
test('본문의 숫자가 셈과 같다', () => {
  const h = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').replace(/<[^>]+>/g, '');
  const f = (age, m, use) => Math.ceil(use ? S.need({ age, m, lum: 100, font: 'gothic', use }) : S.least({ age, m, lum: 100, font: 'gothic' }));
  for (const s of [`20대는 ${f(20, .3)}pt, 60·70대는 ${f('60-70', .3)}pt`, `1m 떨어져도 ${f('60-70', 1)}pt`]) assert.ok(h.includes(s), s);
});
