export function calcNetSales(sales, vatRate, cardFeeRate) {
  return sales.card.map((_, i) => {
    const gross = (sales.card[i] || 0) + (sales.cashReceipt[i] || 0) + (sales.taxInvoice[i] || 0) + (sales.other[i] || 0);
    const vat = vatRate > 0 ? Math.round(gross * vatRate / (1 + vatRate)) : 0;
    const cardFee = Math.round((sales.card[i] || 0) * cardFeeRate);
    return gross - vat - cardFee;
  });
}

export function calcNetCosts(costs, vatRate) {
  const names = Object.keys(costs);
  return Array.from({ length: 12 }, (_, i) => {
    let total = 0;
    names.forEach(k => { total += costs[k][i] || 0; });
    const vat = vatRate > 0 ? Math.round(total * vatRate / (1 + vatRate) * 0.5) : 0;
    return total - vat;
  });
}

export function buildSummary(netSales, netCosts) {
  const netIncome = netSales.map((s, i) => s - netCosts[i]);
  const totalSales = netSales.reduce((a, b) => a + b, 0);
  const totalCosts = netCosts.reduce((a, b) => a + b, 0);
  const totalIncome = netIncome.reduce((a, b) => a + b, 0);
  const avgMonthly = Math.round(totalIncome / 12);
  return { netIncome, totalSales, totalCosts, totalIncome, avgMonthly };
}

export function fmt(n) {
  if (n === undefined || n === null) return '0';
  return Math.round(n).toLocaleString();
}
