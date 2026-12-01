const assert = require('node:assert/strict');

function model({ fixed, products }) {
  const annual = products.map(p => {
    const periods = p.billing === 'Monthly subscription' ? 12 : 1;
    const variablePerUnit = p.variable + (p.processing ? p.price * 0.029 + 0.30 : 0);
    return { revenue: p.price * periods * p.units, variable: variablePerUnit * periods * p.units, contributionPerCustomer: (p.price - variablePerUnit) * periods, units: p.units };
  });
  const units = annual.reduce((n, p) => n + p.units, 0);
  const revenue = annual.reduce((n, p) => n + p.revenue, 0);
  const variable = annual.reduce((n, p) => n + p.variable, 0);
  const contribution = units ? (revenue - variable) / units : 0;
  return { revenue, variable, profit: revenue - variable - fixed, contribution, breakEven: contribution > 0 ? Math.ceil(fixed / contribution) : null };
}

const base = model({ fixed: 96_240, products: [{ price: 249, variable: 105, processing: true, units: 120 }] });
assert.equal(base.revenue, 29_880);
assert.equal(base.variable, 13_502.52);
assert.equal(base.profit, -79_862.52);
assert.ok(Math.abs(base.contribution - 136.479) < 1e-9);
assert.equal(base.breakEven, 706);
const repriced = model({ fixed: 96_240, products: [{ price: 349, variable: 105, processing: true, units: 120 }] });
assert.ok(Math.abs(repriced.contribution - 233.579) < 1e-9);
assert.equal(repriced.breakEven, 413);

const zero = model({ fixed: 5_000, products: [{ price: 80, variable: 80, units: 50 }] });
assert.equal(zero.contribution, 0);
assert.equal(zero.breakEven, null);
const negative = model({ fixed: 5_000, products: [{ price: 75, variable: 90, units: 50 }] });
assert.equal(negative.contribution, -15);
assert.equal(negative.breakEven, null);

const mixed = model({ fixed: 10_000, products: [{ price: 249, variable: 112.5, units: 100 }, { price: 99, variable: 50, units: 100 }] });
assert.equal(mixed.revenue, 34_800);
assert.equal(mixed.variable, 16_250);
assert.equal(mixed.breakEven, 108);
const monthly = model({ fixed: 2_160, products: [{ price: 10, variable: 1, units: 10, billing: 'Monthly subscription' }] });
assert.equal(monthly.revenue, 1_200);
assert.equal(monthly.variable, 120);
assert.equal(monthly.breakEven, 20);

console.log(JSON.stringify({ status: 'passed', cases: ['annual revenue/profit/contribution and BEP rounding','price changes update percentage-plus-fixed payment fees','zero contribution yields no finite BEP','negative contribution yields no finite BEP','multi-product contribution weighted by current sales mix','monthly subscription normalized to annual periods'] }, null, 2));

