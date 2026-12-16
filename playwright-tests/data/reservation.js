// Quantities asked for "Basecamp Two Tent", which has 3 in stock.
module.exports = [
  { id: 'DDT-RES-01', quantity: '1', ok: true, message: 'Cart updated.' },
  { id: 'DDT-RES-02', quantity: '3', ok: true, message: 'Cart updated.' },
  { id: 'DDT-RES-03', quantity: '4', ok: false, message: 'Only 3 left in stock' },
  { id: 'DDT-RES-04', quantity: '0', ok: false, message: 'Quantity must be a whole number of 1 or more.' },
  { id: 'DDT-RES-05', quantity: '-2', ok: false, message: 'Quantity must be a whole number of 1 or more.' },
  { id: 'DDT-RES-06', quantity: '1.5', ok: false, message: 'Quantity must be a whole number of 1 or more.' }
];
