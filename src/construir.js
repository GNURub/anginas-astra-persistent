'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const output=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(output,f),'utf8');
const readData=f=>read('datos/'+f);
const data=f=>JSON.stringify(JSON.parse(readData(f))).replaceAll('<','\\u003c');
const js=['espray','antisepticos','ensayos','simulador','sensibilidad','modelo3d','vista_espray','interfaz'].map(f=>read('src/'+f+'.js')).join('\n').replaceAll('\r\n','\n');
const font=fs.readFileSync(path.join(output,'datos','tipografia.woff2')).toString('base64');
const css=read('src/panel.css').replace('/*FONT*/',()=>font);
const content={
  STYLE:css, REPORTS:data('resultados.json'), VISITS:data('visitas.json'), CROSS:data('sensibilidad.json'), CROSSCSV:readData('sensibilidad.csv'),
  MOLECULES:data('conformaciones.json'), CIMA:data('cima.json'), ENERGY:readData('energias.csv'), RESCUE:readData('rescate.csv'),
  CHXCSV:readData('clorhexidina-escenarios.csv'),
  SPRAY:JSON.stringify(JSON.parse(readData('espray.json')).grid.map(({id,day,rho,t,r})=>
    ({id,day,rho,observed:t.observed,t:t.interval,r:r.interval}))),
  SPRAYCSV:readData('espray.csv'), SPRAYCIMA:data('espray-cima.json'),
  ZEROES:readData('espray-dolor-cero.csv'), AGES:readData('espray-edad.csv'),
  CSV:readData('resultados.csv'), SALIVA:data('saliva.json'), SALIVACSV:readData('saliva.csv'),
  LICENSE:readData('FUENTE.txt'), SCRIPTS:js,
  HASH:createHash('sha256').update('\n'+js+'\n').digest('base64')
};
let html=read('src/panel.html');
for(const [k,value] of Object.entries(content)){
  const marker='/*'+k+'*/';
  if(!html.includes(marker)||/<\/(?:script|style)/i.test(value))throw Error('Bloque incompatible '+k);
  html=html.replace(marker,()=>value);
}
html=html.replaceAll('\r\n','\n');
if(/\/\*[A-Z]+\*\//.test(html)) throw Error('Marcador pendiente');
if(/<(?:script|img|iframe|audio|video)\b[^>]*\bsrc=/i.test(html))throw Error('Posible dependencia de red');
const destination=path.join(output,'Anginas.html');
fs.writeFileSync(destination,html);
const pages=path.join(output,'docs');
fs.mkdirSync(pages,{recursive:true});
fs.writeFileSync(path.join(pages,'index.html'),html);
fs.writeFileSync(path.join(pages,'.nojekyll'),'');
if(!html.includes('Proyecto de prueba de Astra persistent.')||
   !fs.readFileSync(destination).equals(fs.readFileSync(path.join(pages,'index.html'))))
  throw Error('Comprueba el aviso y la copia para GitHub Pages.');
console.log('HTML autónomo escrito en '+destination+' ('+Buffer.byteLength(html)+' bytes).');
