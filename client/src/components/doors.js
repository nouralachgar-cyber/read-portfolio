// الأبواب ملصوقة فالسور الشمالي
export const DOOR_Z = -14.45

export function doorX(i, n) {
  const span = 22
  return n === 1 ? 0 : -span / 2 + (span / (n - 1)) * i
}