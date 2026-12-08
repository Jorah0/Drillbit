// New numbers for the official Technician calculation questions (Ohm's law, power, decibels), for practice only:
// the practice exam always asks the official question. Each entry lists the numbers in the order the official question
// states them; verify checks that the official numbers give back the official question and its official answer.
(function () {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const AMPS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10], OHMS = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30, 40, 50, 60, 80, 100], VOLTS = [6, 9, 12, 24, 48, 120];
  const ie = () => { const i = pick(AMPS); return [i, i * pick(OHMS)]; };                 // a current and the voltage that drives it
  const R = (n, a) => `R = E / I = ${n.e} V / ${n.i} A = ${a}`, I = (n, a) => `I = E / R = ${n.e} V / ${n.r} Ω = ${a}`, E = (n, a) => `E = I × R = ${n.i} A × ${n.r} Ω = ${a}`;
  // decibels: 10 × log10 of the power ratio; ×2 ≈ 3 dB, ×4 ≈ 6 dB, ×10 = 10 dB, ×100 = 20 dB
  const db = up => () => { const a = pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 50]), b = a * pick([2, 4, 10, 100]); return up ? [a, b] : [b, a]; };
  const dB = { unit: 'dB', f: ([a, b]) => Math.round(10 * Math.log10(b / a)), why: ([a, b], r) => `10 × log10(${b} W / ${a} W) = ${(10 * Math.log10(b / a)).toFixed(2)}, about ${r}.` };
  const UP = [1, 2, 3, 5, 6, 9, 10, 12, 18, 20, 28], DOWN = [-1, -2, -3, -6, -9, -10, -12, -20];
  Learn.gens['ham-technician'] = {
    T5B09: { ...dB, vals: db(true), wrong: () => UP }, T5B10: { ...dB, vals: db(false), wrong: () => DOWN }, T5B11: { ...dB, vals: db(true), wrong: () => UP },
    T5C09: { unit: 'watts', vals: () => [pick(VOLTS), pick(AMPS)], f: ([e, i]) => e * i, why: ([e, i], a) => `P = E × I = ${e} V × ${i} A = ${a}` },
    T5C10: { unit: 'watts', vals: () => [pick(VOLTS), pick(AMPS)], f: ([e, i]) => e * i, why: ([e, i], a) => `P = E × I = ${e} V × ${i} A = ${a}` },
    T5C11: { unit: 'amperes', vals: () => { const e = pick(VOLTS); return [e * pick(AMPS), e]; }, f: ([p, e]) => p / e, why: ([p, e], a) => `I = P / E = ${p} W / ${e} V = ${a}` },
    T5D04: { unit: 'ohms', vals: ie, f: ([i, e]) => e / i, why: ([i, e], a) => R({ i, e }, a) },
    T5D05: { unit: 'ohms', vals: () => ie().reverse(), f: ([e, i]) => e / i, why: ([e, i], a) => R({ i, e }, a) },
    T5D06: { unit: 'ohms', vals: ie, f: ([i, e]) => e / i, why: ([i, e], a) => R({ i, e }, a) },
    T5D07: { unit: 'amperes', vals: () => { const r = pick(OHMS); return [r * pick(AMPS), r]; }, f: ([e, r]) => e / r, why: ([e, r], a) => I({ e, r }, a) },
    T5D08: { unit: 'amperes', vals: () => { const r = pick(OHMS); return [r, r * pick(AMPS)]; }, f: ([r, e]) => e / r, why: ([r, e], a) => I({ e, r }, a) },
    T5D09: { unit: 'amperes', vals: () => { const r = pick(OHMS); return [r, r * pick(AMPS)]; }, f: ([r, e]) => e / r, why: ([r, e], a) => I({ e, r }, a) },
    T5D10: { unit: 'volts', vals: () => [pick(OHMS), pick(AMPS)], f: ([r, i]) => i * r, why: ([r, i], a) => E({ i, r }, a) },
    T5D11: { unit: 'volts', vals: () => [pick(OHMS), pick(AMPS)], f: ([r, i]) => i * r, why: ([r, i], a) => E({ i, r }, a) },
    T5D12: { unit: 'volts', vals: () => [pick(OHMS), pick(AMPS)], f: ([r, i]) => i * r, why: ([r, i], a) => E({ i, r }, a) },
  };
})();
