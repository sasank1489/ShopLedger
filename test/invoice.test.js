const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

test('invoice matches checkout for mixed HSN slabs and capped SAVE10', () => {
  const order = {
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 1000, qty: 1, hsn: '1006' },
      { name: 'Ghee', price: 1000, qty: 1, hsn: '0405' }
    ]
  };
  const checkout = pricing.computeTotals(order.items, order.coupon);
  const result = invoice.computeInvoiceFigures(order);
  assert.deepEqual(summary(result), [2000, 150, 157.25, 78.63, 78.62, 2007.25]);
  assert.deepEqual(summary(result), summary(checkout));
  assert.deepEqual(result.rows.map(row => [row.gstPercent, row.lineTax]),
    [[5, 46.25], [12, 111]]);
  const html = invoice.render({ ...order, total: checkout.total });
  assert.ok(html.includes('2007.25'));
  assert.ok(!html.includes('Accountant Reconciliation Notice:'));
});

// Synthetic orders model the requested scenarios using only in-memory data.
// An undefined gstRate exercises HSN-based checkout and invoice calculations.
const cases = [
  {
    name: '#1001 invoice applies 5% and 12% HSN slabs',
    id: 1001, coupon: '',
    items: [
      { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: undefined },
      { name: 'Ghee', price: 100, qty: 3, hsn: '0405', gstRate: undefined }
    ],
    invoice: [500, 0, 46, 23, 23, 546],
    checkout: [500, 0, 46, 23, 23, 546],
    rowRates: [5, 12], rowTaxes: [10, 36], checkoutRates: [5, 12]
  },
  {
    name: '#1002 SAVE10 discounts before GST',
    id: 1002, coupon: 'SAVE10',
    items: [{ name: 'Tea', price: 500, qty: 2, hsn: '0902', gstRate: 18 }],
    invoice: [1000, 100, 162, 81, 81, 1062],
    checkout: [1000, 100, 162, 81, 81, 1062],
    rowRates: [18], rowTaxes: [162], checkoutRates: [18]
  },
  {
    name: '#1004 SAVE10 invoice respects the 150 cap',
    id: 1004, coupon: 'SAVE10',
    items: [{ name: 'Tea', price: 560, qty: 4, hsn: '0902', gstRate: undefined }],
    invoice: [2240, 150, 376.2, 188.1, 188.1, 2466.2],
    checkout: [2240, 150, 376.2, 188.1, 188.1, 2466.2],
    rowRates: [18], rowTaxes: [376.2], checkoutRates: [18]
  },
  {
    name: '#1008 all 18% items without a coupon match checkout',
    id: 1008, coupon: '',
    items: [
      { name: 'Tea', price: 100, qty: 2, hsn: '0902', gstRate: undefined },
      { name: 'Coffee', price: 100, qty: 3, hsn: '0901', gstRate: 18 }
    ],
    invoice: [500, 0, 90, 45, 45, 590],
    checkout: [500, 0, 90, 45, 45, 590],
    rowRates: [18, 18], rowTaxes: [36, 54], checkoutRates: [18, 18]
  }
];

function summary(result) {
  return [result.subtotal, result.discount, result.tax,
    result.cgst, result.sgst, result.total];
}

for (const fixture of cases) {
  test(fixture.name, () => {
    const order = { id: fixture.id, items: fixture.items, coupon: fixture.coupon };
    const actualInvoice = invoice.computeInvoiceFigures(order);
    const checkout = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(summary(actualInvoice), fixture.invoice, 'invoice figures today');
    assert.deepEqual(summary(checkout), fixture.checkout, 'checkout comparison today');
    assert.deepEqual(actualInvoice.rows, order.items.map((item, index) => ({
      name: item.name,
      sku: '-',
      hsn: item.hsn,
      qty: item.qty,
      price: item.price,
      gstPercent: fixture.rowRates[index],
      line: item.price * item.qty,
      lineTax: fixture.rowTaxes[index]
    })));
    assert.deepEqual(checkout.lines.map(line => line.gstPercent), fixture.checkoutRates);
  });
}
