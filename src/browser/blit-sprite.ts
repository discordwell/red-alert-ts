/*
**	Command & Conquer Red Alert(tm)
**	Copyright 2025 Electronic Arts Inc.
**
**	This program is free software: you can redistribute it and/or modify
**	it under the terms of the GNU General Public License as published by
**	the Free Software Foundation, either version 3 of the License, or
**	(at your option) any later version.
**
**	This program is distributed in the hope that it will be useful,
**	but WITHOUT ANY WARRANTY; without even the implied warranty of
**	MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
**	GNU General Public License for more details.
**
**	You should have received a copy of the GNU General Public License
**	along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

// Translated to TypeScript and changed: the turning of a frame, from RA/sprite.cpp. Aircraft with 16 drawn facings use it.

// The original's own tables, 256 for 1. They are not quite the rounded sine.
const _SineTab = [
  0, 6, 12, 18, 25, 31, 37, 43, 49, 56, 62, 68, 74, 80, 86, 92,
  97, 103, 109, 115, 120, 126, 131, 136, 142, 147, 152, 157, 162, 167, 171, 176,
  180, 185, 189, 193, 197, 201, 205, 209, 212, 216, 219, 222, 225, 228, 231, 233,
  236, 238, 240, 243, 244, 246, 248, 249, 251, 252, 253, 254, 254, 255, 255, 255,
  255, 255, 255, 255, 254, 254, 253, 252, 251, 249, 248, 246, 245, 243, 241, 238,
  236, 234, 231, 228, 225, 222, 219, 216, 213, 209, 205, 201, 198, 194, 189, 185,
  181, 176, 172, 167, 162, 157, 152, 147, 142, 137, 131, 126, 120, 115, 109, 104,
  98, 92, 86, 80, 74, 68, 62, 56, 50, 44, 37, 31, 25, 19, 12, 6,
  0, -5, -12, -18, -24, -30, -37, -43, -49, -55, -61, -67, -73, -79, -85, -91,
  -97, -103, -109, -114, -120, -125, -131, -136, -141, -147, -152, -157, -162, -166, -171, -176,
  -180, -185, -189, -193, -197, -201, -205, -208, -212, -215, -219, -222, -225, -228, -231, -233,
  -236, -238, -240, -242, -244, -246, -248, -249, -250, -252, -253, -254, -254, -255, -255, -255,
  -255, -255, -255, -255, -254, -254, -253, -252, -251, -249, -248, -246, -245, -243, -241, -239,
  -236, -234, -231, -228, -226, -223, -219, -216, -213, -209, -206, -202, -198, -194, -190, -185,
  -181, -177, -172, -167, -162, -158, -153, -148, -142, -137, -132, -126, -121, -115, -110, -104,
  -98, -92, -86, -81, -75, -69, -62, -56, -50, -44, -38, -32, -25, -19, -13, -7,
]

const _CosineTab = [
  256, 255, 255, 255, 254, 254, 253, 252, 251, 249, 248, 246, 244, 243, 241, 238,
  236, 234, 231, 228, 225, 222, 219, 216, 212, 209, 205, 201, 197, 193, 189, 185,
  181, 176, 171, 167, 162, 157, 152, 147, 142, 137, 131, 126, 120, 115, 109, 103,
  98, 92, 86, 80, 74, 68, 62, 56, 50, 43, 37, 31, 25, 19, 12, 6,
  0, -6, -12, -18, -24, -31, -37, -43, -49, -55, -61, -68, -74, -80, -86, -91,
  -97, -103, -109, -114, -120, -125, -131, -136, -141, -147, -152, -157, -162, -166, -171, -176,
  -180, -185, -189, -193, -197, -201, -205, -209, -212, -216, -219, -222, -225, -228, -231, -233,
  -236, -238, -240, -242, -244, -246, -248, -249, -251, -252, -253, -254, -254, -255, -255, -255,
  -255, -255, -255, -255, -254, -254, -253, -252, -251, -249, -248, -246, -245, -243, -241, -239,
  -236, -234, -231, -228, -225, -222, -219, -216, -213, -209, -205, -202, -198, -194, -190, -185,
  -181, -176, -172, -167, -162, -157, -152, -147, -142, -137, -132, -126, -121, -115, -109, -104,
  -98, -92, -86, -80, -74, -68, -62, -56, -50, -44, -38, -31, -25, -19, -13, -6,
  0, 5, 11, 18, 24, 30, 36, 43, 49, 55, 61, 67, 73, 79, 85, 91,
  97, 103, 108, 114, 120, 125, 131, 136, 141, 146, 151, 156, 161, 166, 171, 176,
  180, 184, 189, 193, 197, 201, 205, 208, 212, 215, 219, 222, 225, 228, 231, 233,
  236, 238, 240, 242, 244, 246, 248, 249, 250, 252, 253, 253, 254, 255, 255, 255,
]

/**
 * Draws a bitmap turned by angle (256 to the circle) and scaled (256 for its own size) onto dest, which is
 * Width pixels wide, with its middle at pt_x, pt_y. Nothing is cut off, so there must be room.
 */
export function Scale_Rotate(
  dest: Uint8Array, Width: number, bmp: Uint8Array, bmp_width: number, bmp_height: number,
  pt_x: number, pt_y: number, scale: number, angle: number,
): void {
  // Three corners: upper left, upper right, lower left.
  const c = _CosineTab[angle & 0xff]
  const s = _SineTab[angle & 0xff]
  const W = (scale * bmp_width) >> 1
  const L = (scale * bmp_height) >> 1
  const p0x = pt_x + ((((L * c) >> 8) - ((W * s) >> 8)) >> 8)
  const p0y = pt_y + (((-(L * s) >> 8) - ((W * c) >> 8)) >> 8)
  const p1x = pt_x + ((((L * c) >> 8) + ((W * s) >> 8)) >> 8)
  const p1y = pt_y + (((-(L * s) >> 8) + ((W * c) >> 8)) >> 8)
  const p2x = pt_x + (((-(L * c) >> 8) - ((W * s) >> 8)) >> 8)
  const p2y = pt_y + ((((L * s) >> 8) - ((W * c) >> 8)) >> 8)

  // One Bresenham line goes along the front of the bitmap, from left to right, and one down its side.
  const f_deltax = Math.abs(p1x - p0x), f_deltay = Math.abs(p1y - p0y)
  const f_xstep = p1x < p0x ? -1 : 1, f_ystep = p1y < p0y ? -Width : Width
  const s_deltax = Math.abs(p2x - p0x), s_deltay = Math.abs(p2y - p0y)
  const s_xstep = p2x < p0x ? -1 : 1, s_ystep = p2y < p0y ? -Width : Width

  // The front steps in x and the side in y, or the other way about.
  const flat = f_deltax > f_deltay
  const [f_greater, f_lesser, f_always, f_sometimes] = flat ? [f_deltax, f_deltay, f_xstep, f_ystep] : [f_deltay, f_deltax, f_ystep, f_xstep]
  const [s_greater, s_lesser, s_always, s_sometimes] = flat ? [s_deltay, s_deltax, s_ystep, s_xstep] : [s_deltax, s_deltay, s_xstep, s_ystep]

  let line = p0x + Width * p0y
  let pixpos = 0
  let pyerror = 0
  let s_error = 0
  for (let j = 0; j < s_greater; j++) {
    let scrpos = line
    let pxerror = 0
    let f_error = 0
    for (let i = 0; i < f_greater; i++) {
      const pixel = bmp[pixpos]
      if (pixel) dest[scrpos] = pixel
      pxerror += bmp_width
      while (pxerror > f_greater) {
        pixpos++
        pxerror -= f_greater
      }
      scrpos += f_always
      f_error += f_lesser
      if (f_error > f_greater) {
        if (pixel) dest[scrpos] = pixel
        f_error -= f_greater
        scrpos += f_sometimes
      }
    }
    pixpos -= bmp_width - 1
    pyerror += bmp_height
    while (pyerror > s_greater) {
      pixpos += bmp_width
      pyerror -= s_greater
    }
    line += s_always
    s_error += s_lesser
    if (s_error > s_greater) {
      s_error -= s_greater
      line += s_sometimes
    }
  }
}
