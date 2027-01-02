import test from 'node:test';
import assert from 'node:assert/strict';
import { BENEFITS, groupFee, groupReport, readBenefit } from '../shop/groups.mjs';

test('no benefit, or an unknown one, leaves delivery as it is', () => {
  for (const b of ['none', '', undefined, null, 'constructor', 'FREE', {}]) assert.equal(groupFee(b, 2500, 'ON'), 2500);
});
test('free delivery covers only the places it names', () => {
  assert.equal(groupFee('free-near', 2500, 'QC'), 0);
  assert.equal(groupFee('free-near', 3500, 'BC'), 3500);
  assert.equal(groupFee('free-near', 6000, 'NU'), 6000);
  assert.equal(groupFee('free-ship', 6000, 'NU'), 0);
});
test('"none" promises nothing', () => { assert.equal(BENEFITS[readBenefit('x')].line, ''); });
test('the report has totals by month and leaves refunds out', () => {
  const sale = (sold_at, items, refunded = 0) => ({ sold_at, items, total: items, refunded, number: 'PAY1', order_id: 'O1' });
  const text = groupReport('Acme', [sale('2027-02-10T15:00:00Z', 50000), sale('2027-02-01T02:00:00Z', 10050), sale('2027-02-12T15:00:00Z', 9900, 9900)]);
  assert.match(text, /2027-01: 1 order, \$100\.50\n2027-02: 1 order, \$500\.00\nTotal: 2 orders, \$600\.50$/);
  assert.ok(!/PAY1|O1/.test(text));
});
