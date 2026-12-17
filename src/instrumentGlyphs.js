// Instrument glyphs (14 px, simple strokes), drawn on a canvas: the area pills on the map and the Card flow use the same ones.
export const G = 14
const stroke = (ctx, fn) => { ctx.beginPath(); fn(ctx); ctx.stroke() }
export const GLYPHS = {
  'גיטרה': ctx => { stroke(ctx, c => c.ellipse(4.5, 9.5, 3.6, 3, -0.7, 0, 7)); stroke(ctx, c => { c.moveTo(6.8, 7.2); c.lineTo(12.5, 1.5) }) },
  'בס': ctx => { stroke(ctx, c => c.ellipse(4, 10, 3.2, 2.8, -0.7, 0, 7)); stroke(ctx, c => { c.moveTo(6.2, 7.8); c.lineTo(13, 1) }); stroke(ctx, c => { c.moveTo(11, 1); c.lineTo(13.5, 3.5) }) },
  'תופים': ctx => { stroke(ctx, c => c.ellipse(7, 8, 5, 2, 0, 0, 7)); stroke(ctx, c => { c.moveTo(2, 8); c.lineTo(2, 11.5); c.lineTo(12, 11.5); c.lineTo(12, 8) }); stroke(ctx, c => { c.moveTo(4, 1.5); c.lineTo(7, 6); c.moveTo(10.5, 1.5); c.lineTo(7.5, 6) }) },
  'קלידים': ctx => { stroke(ctx, c => c.rect(1.5, 3.5, 11, 8)); stroke(ctx, c => { for (const x of [5.2, 8.8]) { c.moveTo(x, 3.5); c.lineTo(x, 11.5) } }); ctx.fillRect(4, 3.5, 2.4, 4.5); ctx.fillRect(7.6, 3.5, 2.4, 4.5) },
  'שירה': ctx => { stroke(ctx, c => c.roundRect(5, 1, 4, 7, 2)); stroke(ctx, c => { c.arc(7, 6.5, 4.2, 0.2, Math.PI - 0.2) }); stroke(ctx, c => { c.moveTo(7, 10.7); c.lineTo(7, 13); c.moveTo(4.5, 13); c.lineTo(9.5, 13) }) },
  'כינור': ctx => { stroke(ctx, c => { c.ellipse(6, 5, 2.6, 2.4, 0, 0, 7); c.ellipse(6, 9.8, 3.4, 3, 0, 0, 7) }); stroke(ctx, c => { c.moveTo(6, 1); c.lineTo(6, 3) }); stroke(ctx, c => { c.moveTo(11.5, 3); c.lineTo(11.5, 13) }) },
  'חצוצרה': ctx => { stroke(ctx, c => { c.moveTo(1, 7); c.lineTo(9, 7); c.lineTo(13, 3.5); c.lineTo(13, 10.5); c.lineTo(9, 7) }); stroke(ctx, c => c.arc(5, 9.5, 2.2, 0, 7)) },
  'סקסופון': ctx => { stroke(ctx, c => { c.moveTo(3, 1.5); c.lineTo(6.5, 2.5); c.lineTo(8.5, 9); c.quadraticCurveTo(9, 13, 12.5, 11); c.lineTo(12.5, 8.5) }) },
}
export function glyph(ctx, name, x, y, color = '#22201c') {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ;(GLYPHS[name] || (c => { c.beginPath(); c.arc(7, 7, 3, 0, 7); c.stroke() }))(ctx); ctx.restore()
}

