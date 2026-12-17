// الأبواب ملصقة فالجدار الشمالي ديال الرياض
export const DOOR_Z = -11.75

export function doorX(i, n) {
  if (n === 1) return 0
  const span = Math.min(18, (n - 1) * 4.2)
  return -span / 2 + (span / (n - 1)) * i
}