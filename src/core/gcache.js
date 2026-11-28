// Simpan gambar Graphics yang diam menjadi tekstur, supaya HP tidak menggambar ulang ribuan bentuk setiap bingkai.
// Phaser menggambar ulang setiap Graphics di setiap bingkai (jalan pasir kota saja berisi ribuan lingkaran).
// Graphics yang isinya tidak berubah selama 20 bingkai dipotret sekali ke tekstur, lalu ditampilkan sebagai gambar biasa
// dengan posisi, skala, putaran, dan transparansi yang sama, jadi tween dan wadah tetap bekerja seperti biasa.
// Begitu kodenya menggambar ulang (clear atau perintah baru), potretnya dibuang dan Graphics digambar biasa lagi.
// Graphics yang terus-menerus digambar ulang (animasi per bingkai) tidak pernah dipotret.

const MIN_CMDS = 40;      // Graphics kecil murah digambar; tidak perlu dipotret.
const STABLE = 20;        // bingkai tanpa perubahan sebelum dipotret
const MAX_REBAKE = 3;     // lebih sering berubah dari ini: dianggap animasi, berhenti dipotret
const PER_FRAME = 8;      // paling banyak dipotret per bingkai, supaya tidak tersendat

let OFF = false, N = 0;
const stats = { baked: 0, dropped: 0, skipped: 0 };
export const gcacheStats = () => ({ ...stats, off: OFF });

// Batas gambar (koordinat lokal) dari daftar perintah. null bila ada perintah yang tidak bisa dihitung.
function bounds(cb){
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, lw = 0;
  const pt = (x, y, r = 0) => { if (x - r < x0) x0 = x - r; if (y - r < y0) y0 = y - r; if (x + r > x1) x1 = x + r; if (y + r > y1) y1 = y + r; };
  for (let i = 0; i < cb.length;){
    const c = cb[i++];
    switch (c){
      case 0: pt(cb[i], cb[i + 1], cb[i + 2]); i += 7; break;                       // ARC
      case 1: case 2: case 8: case 9: break;                                         // BEGIN, CLOSE, FILL, STROKE
      case 3: pt(cb[i], cb[i + 1]); pt(cb[i] + cb[i + 2], cb[i + 1] + cb[i + 3]); i += 4; break; // FILL_RECT
      case 4: case 5: pt(cb[i], cb[i + 1]); i += 2; break;                          // LINE_TO, MOVE_TO
      case 6: lw = Math.max(lw, cb[i]); i += 3; break;                              // LINE_STYLE
      case 7: i += 2; break;                                                         // FILL_STYLE
      case 10: case 11: pt(cb[i], cb[i + 1]); pt(cb[i + 2], cb[i + 3]); pt(cb[i + 4], cb[i + 5]); i += 6; break; // TRIANGLES
      case 21: i += 8; break;                                                        // GRADIENT_FILL
      case 22: i += 6; break;                                                        // GRADIENT_LINE
      default: return null;                                                          // SAVE, TRANSLATE, SCALE, ROTATE...
    }
  }
  if (!isFinite(x0)) return null;
  const p = lw / 2 + 2;
  return { x: Math.floor(x0 - p), y: Math.floor(y0 - p), w: Math.ceil(x1 - x0 + p * 2) + 1, h: Math.ceil(y1 - y0 + p * 2) + 1 };
}

function drop(g){
  const c = g.__gc; if (!c) return;
  g.__gc = null; stats.dropped++;
  c.img.destroy();
  if (c.game.textures.exists(c.key)) c.game.textures.remove(c.key);
}

function bake(g, game){
  g.__queued = false;
  if (!g.active || g.__gc || g.__noCache || g.__len !== g.commandBuffer.length) return;
  let b = bounds(g.commandBuffer);
  const W = game.scale.width, H = game.scale.height;
  // Latar yang diam di layar (tidak di wadah, tidak bergerak): bagian di luar layar tidak pernah terlihat, jadi dipotong.
  if (b && !g.parentContainer && g.scaleX === 1 && g.scaleY === 1 && g.rotation === 0 && !g.scene.tweens.isTweening(g)){
    const x0 = Math.max(b.x, -g.x - 2), y0 = Math.max(b.y, -g.y - 2), x1 = Math.min(b.x + b.w, W - g.x + 2), y1 = Math.min(b.y + b.h, H - g.y + 2);
    b = x1 > x0 && y1 > y0 ? { x: Math.floor(x0), y: Math.floor(y0), w: Math.ceil(x1 - x0), h: Math.ceil(y1 - y0) } : null;
  }
  if (!b || b.w < 2 || b.h < 2 || b.w > 4096 || b.h > 4096 || b.w * b.h > W * H * 1.3){ g.__noCache = true; stats.skipped++; return; }
  const key = "gc_" + (N++);
  const dt = game.textures.addDynamicTexture(key, b.w, b.h);
  if (!dt){ g.__noCache = true; return; }
  // Potret dengan skala 1, tanpa putaran dan transparansi: wadah dan tween menerapkannya nanti seperti biasa.
  const keep = { sx: g.scaleX, sy: g.scaleY, r: g.rotation, a: g.alpha, v: g.visible };
  g.scaleX = 1; g.scaleY = 1; g.rotation = 0; g.alpha = 1; g.visible = true; g.__baking = true;
  try { dt.draw(g, -b.x, -b.y); } finally {
    g.__baking = false; g.scaleX = keep.sx; g.scaleY = keep.sy; g.rotation = keep.r; g.alpha = keep.a; g.visible = keep.v;
  }
  const img = new Phaser.GameObjects.Image(g.scene, 0, 0, key);
  img.setDisplayOrigin(-b.x, -b.y);
  g.__gc = { img, key, game, len: g.commandBuffer.length };
  g.__bakes = (g.__bakes || 0) + 1;
  stats.baked++;
}

function sync(g, img){
  img.x = g.x; img.y = g.y; img.scaleX = g.scaleX; img.scaleY = g.scaleY; img.rotation = g.rotation;
  img.alpha = g.alpha; img.blendMode = g.blendMode; img.scrollFactorX = g.scrollFactorX; img.scrollFactorY = g.scrollFactorY;
}

// Dipasang sekali, sebelum game dibuat.
export function installGraphicsCache(game, off){
  OFF = !!off;
  const P = Phaser.GameObjects.Graphics.prototype;
  const rW = P.renderWebGL, rC = P.renderCanvas, clear = P.clear, destroy = P.destroy, mask = P.createGeometryMask;
  const queue = [];
  const watch = g => {
    if (OFF || g.__noCache || g.__baking) return;
    const len = g.commandBuffer.length;
    if (len < MIN_CMDS){ g.__stable = 0; g.__len = len; return; }
    if (len !== g.__len){ g.__len = len; g.__stable = 0; return; }
    if (++g.__stable === STABLE && !g.__queued){ g.__queued = true; queue.push(g); }
  };
  const fresh = g => { const c = g.__gc; if (c && c.len !== g.commandBuffer.length){ drop(g); g.__stable = 0; g.__len = -1; return null; } return c; };
  P.renderWebGL = function(renderer, src, camera, parentMatrix){
    const c = !src.__baking && fresh(src);
    if (!c){ watch(src); return rW.call(this, renderer, src, camera, parentMatrix); }
    try {
      sync(src, c.img);
      c.img.pipeline.batchSprite(c.img, camera, parentMatrix);
      camera.addToRenderList(src);
    } catch (e){ OFF = true; drop(src); src.__noCache = true; return rW.call(this, renderer, src, camera, parentMatrix); }
  };
  P.renderCanvas = function(renderer, src, camera, parentMatrix){
    const c = !src.__baking && fresh(src);
    if (!c){ watch(src); return rC.call(this, renderer, src, camera, parentMatrix); }
    try {
      sync(src, c.img);
      renderer.batchSprite(c.img, c.img.frame, camera, parentMatrix);
      camera.addToRenderList(src);
    } catch (e){ OFF = true; drop(src); src.__noCache = true; return rC.call(this, renderer, src, camera, parentMatrix); }
  };
  P.clear = function(){
    if (this.__gc){ drop(this); if ((this.__bakes || 0) >= MAX_REBAKE) this.__noCache = true; }
    this.__stable = 0; this.__len = -1;
    return clear.call(this);
  };
  P.destroy = function(fromScene){ drop(this); this.__noCache = true; return destroy.call(this, fromScene); };
  // Graphics yang dipakai sebagai topeng harus digambar sebagai bentuk asli.
  P.createGeometryMask = function(){ this.__noCache = true; return mask.apply(this, arguments); };
  // Potret dibuat di luar proses menggambar (setelah update), supaya tidak mengganggu bingkai yang sedang digambar.
  game.events.on("poststep", () => {
    if (!queue.length) return;
    for (let k = 0; k < PER_FRAME && queue.length; k++){
      const g = queue.shift();
      try { bake(g, game); } catch (e){ g.__noCache = true; stats.skipped++; }
    }
  });
}
export function setGraphicsCache(on){ OFF = !on; }
