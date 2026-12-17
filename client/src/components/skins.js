import * as THREE from 'three'

function rng(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rect = (ctx, c, x, y, w = 1, h = 1) => {
  ctx.fillStyle = c
  ctx.fillRect(x, y, w, h)
}

function toTexture(canvas, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(canvas)
  t.magFilter = THREE.NearestFilter
  t.minFilter = THREE.NearestFilter
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rx, ry)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// لون البشرة (بدلو إلا بغيتي)
const SKIN = '#e8b98a'

// كيرسم دراع ولا رجل: كل صف (12 صف) بلون
function limb(ctx, [ox, oy], rowColor, top, bottom) {
  for (let i = 0; i < 12; i++) {
    const c = rowColor(i)
    if (c) rect(ctx, c, ox, oy + 4 + i, 16, 1)
  }
  if (top) rect(ctx, top, ox + 4, oy, 4, 4)
  if (bottom) rect(ctx, bottom, ox + 8, oy, 4, 4)
}

export function paintSkin(gender) {
  const girl = gender === 'girl'
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')
  const r = rng(girl ? 5 : 9)

  // 1) القاعدة: كلشي بلون البشرة
  rect(ctx, SKIN, 0, 0, 32, 16) // الراس
  rect(ctx, SKIN, 16, 16, 24, 16) // الجسم
  rect(ctx, SKIN, 40, 16, 16, 16) // الدراع اليمين
  rect(ctx, SKIN, 32, 48, 16, 16) // الدراع اليسار
  rect(ctx, SKIN, 0, 16, 16, 16) // الرجل اليمين
  rect(ctx, SKIN, 16, 48, 16, 16) // الرجل اليسار

  // 2) الوجه: عينين مغمضين وخدود وفم صغير
  rect(ctx, '#2a1a14', 9, 12, 2, 1)
  rect(ctx, '#2a1a14', 13, 12, 2, 1)
  rect(ctx, '#f4a3a8', 9, 13, 2, 1)
  rect(ctx, '#f4a3a8', 13, 13, 2, 1)
  rect(ctx, '#b4636b', 11, 14, 2, 1)

  // 3) الشعر (الطبقة الثانية ديال الراس)
  const hair = girl ? '#4a2c1a' : '#2b1b12'
  const hair2 = girl ? '#5c3a24' : '#3d2a1d'
  const fillHair = (x, y, w, h) => {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) rect(ctx, r() < 0.25 ? hair2 : hair, x + i, y + j)
  }
  fillHair(40, 0, 8, 8) // فوق
  fillHair(40, 8, 8, 2) // الغرة

  if (!girl) {
    // ---------- الولد ----------
    const white = '#f5f5f4'
    const grey = '#e7e5e4'
    const jacket = '#1c1917'
    const jacketHi = '#292524'
    const pants = '#1c1917'

    // خصلات الغرة والجوانب والخلف
    const bangs = [[40, 10], [41, 10], [43, 10], [46, 10], [47, 10]]
    bangs.forEach(([x, y]) => rect(ctx, hair, x, y))
    fillHair(32, 8, 8, 3)
    fillHair(32, 11, 4, 3)
    fillHair(48, 8, 8, 3)
    fillHair(52, 11, 4, 3)
    fillHair(56, 8, 8, 7)

    // الجسم: هودي أبيض
    rect(ctx, white, 20, 20, 8, 12)
    rect(ctx, white, 32, 20, 8, 12)
    rect(ctx, grey, 16, 20, 4, 12)
    rect(ctx, grey, 28, 20, 4, 12)
    rect(ctx, white, 20, 16, 8, 4)
    rect(ctx, grey, 28, 16, 8, 4)
    // خيوط الهودي
    rect(ctx, '#d6d3d1', 22, 21, 1, 5)
    rect(ctx, '#d6d3d1', 25, 21, 1, 5)
    rect(ctx, '#a8a29e', 22, 26)
    rect(ctx, '#a8a29e', 25, 26)
    // نجمة مغربية صغيرة
    rect(ctx, '#f59e0b', 23, 24, 2, 1)
    rect(ctx, '#0f766e', 23, 25, 2, 2)
    rect(ctx, '#f59e0b', 23, 27, 2, 1)
    rect(ctx, grey, 20, 31, 8, 1)

    // الجاكيت الكحل (الطبقة الثانية ديال الجسم)
    rect(ctx, jacket, 20, 36, 2, 12)
    rect(ctx, jacket, 26, 36, 2, 12)
    rect(ctx, jacketHi, 21, 36, 1, 12)
    rect(ctx, jacketHi, 26, 36, 1, 12)
    rect(ctx, jacket, 16, 36, 4, 12)
    rect(ctx, jacket, 28, 36, 4, 12)
    rect(ctx, jacket, 32, 36, 8, 12)
    rect(ctx, jacket, 20, 32, 8, 4)
    // قبعة الهودي
    rect(ctx, white, 20, 36, 8, 2)
    rect(ctx, white, 16, 36, 4, 2)
    rect(ctx, white, 28, 36, 4, 2)
    rect(ctx, white, 33, 36, 6, 4)
    rect(ctx, grey, 33, 39, 6, 1)

    // الدراعين: جاكيت كحل وكم أبيض
    const sleeve = (i) => (i < 9 ? jacket : i === 9 ? white : SKIN)
    limb(ctx, [40, 16], sleeve, jacket, SKIN)
    limb(ctx, [32, 48], sleeve, jacket, SKIN)
    const sleeveOuter = (i) => (i < 9 ? jacket : null)
    limb(ctx, [40, 32], sleeveOuter, jacket, null)
    limb(ctx, [48, 48], sleeveOuter, jacket, null)

    // الرجلين: سروال واسع بجيوب
    const legRow = (i) => (i < 10 ? pants : i === 10 ? white : '#d6d3d1')
    limb(ctx, [0, 16], legRow, pants, '#d6d3d1')
    limb(ctx, [16, 48], legRow, pants, '#d6d3d1')
    const legOuter = (i) => (i < 10 ? pants : null)
    const outerLegs = [[0, 32], [0, 48]]
    outerLegs.forEach(([ox, oy]) => {
      limb(ctx, [ox, oy], legOuter, pants, null)
      rect(ctx, white, ox + 1, oy + 4, 1, 10)
      rect(ctx, white, ox + 9, oy + 4, 1, 10)
      rect(ctx, '#292524', ox, oy + 7, 4, 4)
      rect(ctx, '#3f3f46', ox, oy + 7, 4, 1)
      rect(ctx, '#292524', ox + 8, oy + 7, 4, 4)
      rect(ctx, '#3f3f46', ox + 8, oy + 7, 4, 1)
    })
  } else {
    // ---------- البنت ----------
    const dressC = '#fdf2f8'
    const pink = '#f472b6'
    const pinkL = '#fbcfe8'
    const pinkD = '#db2777'

    // الشعر الطويل والخصلات الجانبية
    fillHair(32, 8, 8, 8)
    fillHair(48, 8, 8, 8)
    fillHair(56, 8, 8, 8)
    rect(ctx, hair, 40, 10, 1, 5)
    rect(ctx, hair, 47, 10, 1, 5)
    // عقدة وردية
    rect(ctx, pink, 48, 8, 3, 3)
    rect(ctx, pinkD, 49, 9)
    rect(ctx, pink, 46, 8, 2, 2)
    rect(ctx, pinkD, 47, 9)

    // الفستان
    rect(ctx, dressC, 20, 20, 8, 12)
    rect(ctx, dressC, 32, 20, 8, 12)
    rect(ctx, dressC, 16, 20, 4, 12)
    rect(ctx, dressC, 28, 20, 4, 12)
    rect(ctx, dressC, 20, 16, 8, 4)
    rect(ctx, dressC, 28, 16, 8, 4)
    // ياقة مربعة وفيونكة
    rect(ctx, SKIN, 22, 20, 4, 1)
    rect(ctx, SKIN, 23, 21, 2, 1)
    rect(ctx, pink, 22, 22, 4, 1)
    rect(ctx, pinkD, 23, 22, 2, 1)
    rect(ctx, pink, 23, 23, 2, 1)
    // ورود صغيرة
    for (let y = 24; y < 32; y += 3)
      for (let x = 20 + (y % 2 ? 0 : 1); x < 28; x += 3) rect(ctx, '#f9a8d4', x, y)
    for (let y = 21; y < 32; y += 3)
      for (let x = 32 + (y % 2 ? 1 : 0); x < 40; x += 3) rect(ctx, '#f9a8d4', x, y)

    // الدراعين: أكمام وردية منفوخة بكشكش
    const sleeve = (i) => (i < 10 ? pink : SKIN)
    limb(ctx, [40, 16], sleeve, pink, SKIN)
    limb(ctx, [32, 48], sleeve, pink, SKIN)
    const puff = (i) => (i < 9 ? pink : i === 9 ? pinkL : null)
    limb(ctx, [40, 32], puff, pink, null)
    limb(ctx, [48, 48], puff, pink, null)

    // الرجلين: جوارب بيضاء وصباط
    const legRow = (i) =>
      i < 7 ? SKIN : i < 10 ? '#ffffff' : i === 10 ? '#7c4a1e' : '#5b3a1e'
    limb(ctx, [0, 16], legRow, SKIN, '#5b3a1e')
    limb(ctx, [16, 48], legRow, SKIN, '#5b3a1e')
  }

  return toTexture(canvas)
}

// تنورة الفستان (ورود)
export function paintDress() {
  const c = document.createElement('canvas')
  c.width = c.height = 16
  const ctx = c.getContext('2d')
  rect(ctx, '#fdf2f8', 0, 0, 16, 16)
  const flowers = [[3, 3], [11, 8], [6, 12], [13, 2]]
  flowers.forEach(([x, y]) => {
    rect(ctx, '#f9a8d4', x - 1, y, 3, 1)
    rect(ctx, '#f9a8d4', x, y - 1, 1, 3)
    rect(ctx, '#f472b6', x, y)
  })
  return toTexture(c, 2, 1.5)
}

// الشعر الطويل ورا البنت
export function paintHairBack() {
  const c = document.createElement('canvas')
  c.width = 8
  c.height = 16
  const ctx = c.getContext('2d')
  const r = rng(33)
  const cols = ['#4a2c1a', '#5c3a24', '#3a2112']
  for (let x = 0; x < 8; x++) rect(ctx, cols[Math.floor(r() * 3)], x, 0, 1, 16)
  return toTexture(c)
}