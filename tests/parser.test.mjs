import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTastes} from '../js/parser.js';
import {fuse} from '../js/fusion.js';

test('frase larga',()=>{
  const p=parseTastes('estilo oversize, detalles góticos streetwear, tonos oscuros');
  assert.equal(p.fit,'oversize');
  assert.deepEqual(p.styles,['gotico','streetwear']);
});
test('palabras sueltas y errores de tipeo',()=>{
  const p=parseTastes('negro, calvaeras, ancho, minimalsta, flroes');
  assert.deepEqual(p.colors,['negro']);
  assert.equal(p.fit,'oversize');
  assert.deepEqual(p.styles,['calaveras','minimal','floral']);
});
test('negaciones',()=>{
  const p=parseTastes('no me gusta el rosado ni las flores, pero amo el azul marino');
  assert.deepEqual(p.colors,['marino']);
  assert.deepEqual(p.styles,[]);
  assert.ok(p.avoid.includes('rosa')&&p.avoid.includes('floral'));
});
test('frases comunes no inventan gustos',()=>{
  const p=parseTastes('me gusta la ropa de algodón para salir');
  assert.deepEqual([p.colors,p.styles,p.fit],[[],[],null]);
});
test('fusión: colores de uno, gráficos del otro',()=>{
  const d=fuse({name:'Ana',cut:'f',tastes:'negro, rojo'},{name:'Leo',cut:'m',tastes:'oversize, flores'});
  assert.equal(d.shirts[0].base,'#17161a');
  assert.equal(d.shirts[0].fit,'oversize');
  assert.equal(d.art.styles[0],'floral');
  assert.equal(d.shirts[0].base,d.shirts[1].base);
});

test('vocabulario gótico romántico',()=>{
  const p=parseTastes('vinotinto y negro, encaje, corsé, dagas, rosarios, lirios, orquídeas y catedrales');
  assert.deepEqual(p.colors,['borgona','negro']);
  assert.deepEqual(p.styles,['romantico','lirios','catedral']);
  assert.deepEqual(p.finishes,['encaje','corse']);
});
test('protagonista',()=>{
  const d=fuse({name:'Leo',cut:'m',tastes:'negro, azul, streetwear'},{name:'Ana',cut:'f',tastes:'vinotinto, lirios'},8);
  assert.equal(d.shirts[0].base,'#6d1027');
  assert.equal(d.art.styles[0],'lirios');
});
