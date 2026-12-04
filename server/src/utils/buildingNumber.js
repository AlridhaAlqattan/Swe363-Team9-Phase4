// "B-09", "b9", "B 009" → "B-9", so the same building number can't be saved twice.
export function normalizeBuildingNumber(value = '') {
  const v = String(value).trim().toUpperCase().replace(/\s+/g, '');
  const m = v.match(/^B-?0*(\d+)$/);
  return m ? `B-${m[1]}` : v;
}
