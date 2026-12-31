// 글자 크기 어림. Sagawa·Kurakata(2013)의 식 P = a·(거리/시력) + b
(function (g) {
  const D = [.3, .5, 1, 2, 5];
  const AGE = { // 그림 3(a), 100 cd/m2. analysis/extract.py가 뽑은 값
    20: [1.152, 1.377, 1.461, 1.521, 1.551],
    40: [.427, .673, 1.063, 1.246, 1.432],
    50: [.329, .452, .821, 1.246, 1.322],
    60: [.24, .371, .757, 1.06, 1.125],
    70: [.292, .357, .647, .789, .906]
  };
  AGE['60-70'] = AGE[60].map((v, i) => Math.min(v, AGE[70][i])); // 두 나이대 가운데 낮은 쪽
  const L = [.05, .1, .3, 1, 3, 10, 30, 100, 1000];
  const REL = [0.2, 0.264, 0.378, 0.495, 0.631, 0.753, 0.88, 1.0, 1.127]; // 그림 3(b), 100 cd/m2일 때를 1로
  const COEF = { gothic: [8.6, 4.1], myeongjo: [9.6, 3.6] }; // 표 1의 11~15획 한자. 논문이 한글에 쓴 줄
  const USE = { short: 1.3, long: 2 };
  function interp(xs, ys, x) { // 두 축 모두 로그. 범위 밖은 끝값
    if (x <= xs[0]) return ys[0];
    for (let i = 1; i < xs.length; i++) if (x <= xs[i]) {
      const t = Math.log(x / xs[i - 1]) / Math.log(xs[i] / xs[i - 1]);
      return ys[i - 1] * Math.pow(ys[i] / ys[i - 1], t);
    }
    return ys[ys.length - 1];
  }
  const cd = lux => lux * .8 / Math.PI; // 흰 종이(빛의 80%를 되비춤)
  const acuity = (age, m, lum) => interp(D, AGE[age], m) * interp(L, REL, lum);
  const least = (o) => { const c = COEF[o.font]; return c[0] * o.m / acuity(o.age, o.m, o.lum) + c[1]; };
  const need = (o) => least(o) * USE[o.use];
  function reach(pt, o) { // 이 크기로 볼 수 있는 가장 먼 거리(m). 30cm에서도 모자라면 0
    if (need({ ...o, m: .3 }) > pt) return 0;
    let a = .3, b = 200;
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; need({ ...o, m }) <= pt ? a = m : b = m; }
    return a;
  }
  const onSlide = (pt, screenM, slidePt) => pt * 25.4 / 72 / (screenM * 1000) * slidePt;
  const api = { D, AGE, L, REL, COEF, USE, interp, cd, acuity, least, need, reach, onSlide };
  if (typeof module !== 'undefined') module.exports = api; else g.Size = api;
})(this);
