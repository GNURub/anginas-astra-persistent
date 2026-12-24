/* Prueba opcional de la página local con Playwright. No arranca un servidor. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const engines=require('playwright');
const {base}=require('./ensayos.js');
const numbers=require('../datos/resultados.json');
const drugs=require('../datos/cima.json');
const {molecules}=require('../datos/conformaciones.json');
const root=path.resolve(__dirname,'..');
const url=pathToFileURL(path.join(root,'Anginas.html')).href;
const testFile=f=>path.join(root,'output','playwright',f);
const engine=process.argv[2]||'chromium';
const detailed=process.argv.includes('--completo');
const debug=process.argv.includes('--capturas');
const launch=process.env.PW_EXEC?{executablePath:process.env.PW_EXEC}:process.env.PW_CHANNEL?{channel:process.env.PW_CHANNEL}:{};
const fmt=v=>Math.abs(v).toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1});
async function main(){
  const browser=await engines[engine].launch({headless:true,...launch});
  const context=await browser.newContext({locale:'es-ES',offline:true,viewport:{width:1440,height:908},reducedMotion:'reduce',acceptDownloads:true});
  const page=await context.newPage();
  const issues=[],network=[];
  if(debug)fs.mkdirSync(path.dirname(testFile('resultados')),{recursive:true});
  page.setDefaultTimeout(5800);
  page.on('pageerror',e=>issues.push(e.message));
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text());});
  page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
  const q=s=>page.locator(s);
  const click=async s=>q(s).first().click();
  const text=async s=>(await q(s).first().textContent()).trim();
  const choose=async(id,value)=>q('#'+id).selectOption(String(value));
  const size=async(width,height=900)=>{
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  };
  const capture=async(name)=>{if(debug)await page.screenshot({path:testFile(name+'.png'),animations:'disabled'});};
  async function checkOutline(name){
    const headings=await page.locator('main :is(h1,h2,h3,h4,h5,h6):visible').evaluateAll(nodes=>
      nodes.map(n=>({level:+n.tagName[1],label:n.textContent.slice(0,55)})));
    assert.equal(headings.filter(h=>h.level===1).length,1,name+' debe tener un título principal');
    let level=0;
    for (const h of headings){
      assert.ok(h.level<=level+1,name+' salta del nivel '+level+' al '+h.level+' en '+h.label);
      level=h.level;
    }
  }
  const go=async(name)=>{
    await click('[data-route="'+name+'"]');
    await q('[data-route="'+name+'"][aria-current="page"]').waitFor({state:'visible'});
    await q('#'+name+' h1').first().waitFor({state:'visible'});
    await checkOutline(name);
  };
  const download=async sel=>{
    const [item]=await Promise.all([page.waitForEvent('download'),click(sel)]);
    assert.equal(await item.failure(),null);
    const data=fs.readFileSync(await item.path(),'utf8');
    assert.ok(data.length>200,item.suggestedFilename());
    if(item.suggestedFilename().endsWith('.json'))return JSON.parse(data);
    return data;
  };
  async function checkLayout(name){
    const problem=await page.evaluate(()=>{
      const body=document.documentElement;
      const list=[...document.querySelectorAll('button:not(.rowwrap),.search,.filtertabs,.tabs, .panel, .tablebox, .datarows, .story,.rangebox,.viewbox,.timeplay,.timeactions,.workspace,.wrap,.filters,.stagecontrols, .mainTable .word, nav,td,.salivaControls,.salivaTable, .visitcontrols,.spEstimate,.spScale div,#espray .crossdetail,#spObserved')];
      const overflowing=list.filter(e=>e.clientWidth>0&&e.scrollWidth-e.clientWidth>3).map(e=>[e.id||e.className,e.clientWidth,e.scrollWidth]);
      if(body.scrollWidth>innerWidth+2)overflowing.unshift(['document',innerWidth,body.scrollWidth]);
      if([...document.querySelectorAll('svg')].some(s=>/NaN|Infinity|undefined/.test(s.innerHTML)))overflowing.push(['SVG no válido']);
      return overflowing;
    });
    if(problem.length)issues.push([name,problem]);
  }
  async function checkSpray(){
    const E=require('./espray.js'),{grid}=require('../datos/espray.json');
    const fmt2=v=>v.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});
    const effectInterval=z=>z.interval.map(fmt2).join(' a ');
    await q('#search').fill('bencidamina + clorohexidina');
    assert.equal(await q('.dataRow').count(),2);
    await q('#search').fill('');
    for(const id of E.studyIds){
      await click('[data-choose="'+E.rowIds[id]+'"]');
      const sample=E.arms[id];
      assert.ok((await text('#inspector')).toLowerCase().includes(sample.background.toLowerCase()));
      assert.match(await text('.panel .risk'),/sin receta en España/);
      const subset=grid.filter(z=>z.id===id);
      await choose('model','effect');
      await choose('time',1);
      await choose('sprayRho','-0.5');
      const alternative=subset.find(z=>z.day===7&&z.rho===-.5);
      assert.ok((await text('#range')).includes(effectInterval(alternative.t)));
      const saved=await download('#inspector [data-act=exportRun]');
      assert.equal(saved.correlacionSupuesta,-.5);
      assert.equal(saved.tratamientoComun,sample.background);
      assert.deepEqual(saved.resultado,alternative.t);
      await choose('outcome',1);
      assert.equal(await q('#sprayRho').count(),0);
      assert.equal(await q('#time').inputValue(),'1');
      assert.ok((await text('#range')).includes(effectInterval(subset.find(z=>z.day===7&&z.rho===null).t)));
      await choose('outcome',0);
      await click('#inspector [data-act=reset]');
      assert.equal(await q('#sprayRho').inputValue(),'0.5');
      await click('#inspector .summary a');
      await q('#spResult').waitFor();
      assert.equal(await page.evaluate(()=>document.activeElement.id),'espray');
      assert.equal(await q('#spStudy').inputValue(),id);
      assert.equal(await q('#spViralDetails').isVisible(),id==='viral');
      assert.equal(await q('#spObserved tbody tr').count(),3);
      assert.ok((await text('#spScope')).toLowerCase().includes(sample.background.toLowerCase()));
      for(const model of ['t','r']){
        await choose('spModel',model);
        for(const rho of [null,...E.correlations]){
          await choose('spMeasure',rho===null?'final':'change');
          assert.equal(await q('#spRhoBlock').isVisible(),rho!==null);
          if(rho!==null)await q('#spRho').fill(String(E.correlations.indexOf(rho)));
          const summary=await text('#spResult');
          for(const row of subset.filter(x=>x.rho===rho)){
            assert.ok(summary.includes(effectInterval(row[model])),row.e.id+' '+model);
            assert.ok(summary.includes('+'+fmt2(row.t.observed)),row.e.id);
          }
        }
      }
      if(id==='viral'){
        await click('#spZero summary');await click('#spAge summary');await click('#spCpc summary');
        assert.equal(await text('#spZero tbody tr:last-child td'),'0 a 10');
        for(const n of [2,10,63]){
          await q('#spTeens').fill(String(n));
          assert.ok((await text('#spAgeText')).includes('Con '+n+' menores'));
        }
        for(const [act,file] of [['sprayCSV','espray.csv'],['ageCSV','espray-edad.csv'],['zeroCSV','espray-dolor-cero.csv']]){
          const data=await download('#espray [data-act='+act+']');
          assert.equal(data,fs.readFileSync(path.join(root,'datos',file),'utf8'),file);
        }
        assert.deepEqual(await download('#espray [data-act=sprayCima]'),require('../datos/espray-cima.json'));
      }
      await click('#spMethod summary');
      await checkOutline('espray '+id);
      await checkLayout('espray '+id);
      if(id==='strep'){
        await choose('spMeasure','final');
        await choose('spModel','t');
      }
      await click('#spJump7');
      await q('#hist').waitFor();
      assert.equal(await q('.picked').getAttribute('data-row'),E.rowIds[id]);
      assert.equal(await q('#time').inputValue(),'1');
      assert.equal(await q('#model').inputValue(),id==='viral'?'rep':'effect');
      assert.equal(await q('#outcome').inputValue(),id==='viral'?'0':'1');
      if(id==='viral')assert.equal(await q('#sprayRho').inputValue(),'1');
    }
    await click('[data-filter=all]');
    console.log(engine,'espray, dos ensayos y los 32 escenarios verificados con ambos modelos.');
  }
  async function checkPoint(point){
    const reference=numbers[point.id].r;
    assert.ok(await q('#hist svg').isVisible(),point.id);
    assert.equal(await q('#hist .intervalMark line').count(),4,point.id);
    assert.ok(await q('#hist rect').count()>0,point.id);
    assert.ok((await text('#seed')).includes(String(reference.seed)),point.id);
    const percent=await text('#prob strong');
    if(reference.overRef>=.0005&&reference.overRef<=.9995)
      assert.equal(percent,fmt(reference.overRef*100)+' %',point.id);
    if(point.kind==='adjusted')assert.equal(await q('#arm').count(),0,point.id);
    await checkLayout(point.id);
  }
  try{
    await page.goto(url);
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.evaluate(()=>navigator.onLine),false);
    assert.match(await text('.disclaimer'),/Proyecto de prueba de Astra persistent\./);
    assert.ok(await q('#offline').isHidden());
    assert.equal(await q('tr.dataRow').count(),base.length);
    assert.equal(await q('tr.picked').getAttribute('data-row'),'resol');
    assert.match(await text('#range'),/1,0 a 41,0 pp/);
    await capture('vista-inicial');
    await q('#cut').focus();await page.keyboard.press('Home');
    assert.equal(await q('#cut').inputValue(),'0');
    assert.match(await text('#prob'),/hubo empate/);
    await click('[data-act=reset]');
    await checkLayout('inicio');
    await click('[data-act=read]');assert.ok(await q('#dialog').isVisible());await page.keyboard.press('Escape');
    await click('[data-act=simhelp]');assert.match(await text('#dialogtitle'),/simulación/);await click('[data-act=close]');
    await choose('time',1);await checkPoint(base[0].series[0].points[1]);
    await choose('arm',25);assert.equal(await q('#arm').inputValue(),'25');
    const before=await text('#range');await choose('arm',400);assert.notEqual(before,await text('#range'));
    await choose('model','effect');assert.equal(await q('#arm').count(),0);assert.match(await text('#range'),/creíble/);
    await q('#cut').focus();await page.keyboard.press('End');
    assert.equal(await q('#cut').inputValue(),'50');
    await click('[data-act=run]');assert.match(await text('#seed'),/24122027/);
    const saved=await download('[data-act=exportRun]');
    assert.equal(saved.resultado.seed,24122027);assert.equal(saved.umbralElegido,50);assert.equal(saved.observacion.id,'resol-7');
    await click('[data-act=reset]');assert.match(await text('#seed'),/24122026/);assert.equal(await q('#arm').inputValue(),'100');
    await click('[data-tab=evolution]');await click('[data-act=play]');
    await page.waitForFunction(()=>document.querySelector('[data-act=play]')?.textContent.includes('Reproducir'));
    assert.equal(await text('#instant'),'7 días');await click('[data-simtime]');
    assert.equal(await q('#time').inputValue(),'1');
    for(const filter of ['zero','viral','bacterial','combo','antiseptic','all']){
      await click('[data-filter='+filter+']');
      const count=base.filter(r=>filter==='all'||r.group===filter||(filter==='combo'&&r.combo)||(filter==='antiseptic'&&r.antiseptic)||(filter==='zero'&&['angal','angal-s'].includes(r.id))).length;
      assert.equal(await q('.dataRow').count(),count,filter);
      await checkOutline('filtro '+filter);
      await checkLayout('filtro '+filter);
      if(filter==='antiseptic'){
        assert.equal(await q('.picked').getAttribute('data-row'),'clorhexidina-lidocaina');
        assert.match(await text('.picked .end'),/3,0 mm/);
        await capture('vista-antisepticos');
        await q('#search').fill('clorohexidina');
        assert.equal(await q('.dataRow').count(),base.filter(r=>r.mols.includes('chx')).length);
        await click('[data-choose="clorhexidina"]');
        assert.match(await text('#inspector'),/Deratin/);
        assert.equal(await q('#hist').count(),0);
        await capture('clorhexidina-sola');
        await click('[data-jump="clorhexidina-lidocaina"]');
        await q('#hist').waitFor();
        await choose('outcome',1);await choose('time',1);
        assert.match(await text('.summary'),/51,4/);
        await click('[data-tab=study]');assert.match(await text('#panelBody'),/1694,6/);
        await q('#search').fill('angileptol');
        assert.equal(await q('.dataRow').count(),1);
        await q('#search').fill('povidona yodada');
        assert.equal(await q('#inspector [data-act=mol]').count(),0);
        assert.match(await text('#inspector'),/amigdalitis/);
        await q('#search').fill('resorborina');assert.match(await text('#inspector'),/corticoide/);
      }
    }
    await q('#search').fill('cetilpiridinio');assert.equal(await q('.dataRow').count(),2);
    await q('#search').fill('acido acetILSALICILICO');assert.equal(await q('.dataRow').count(),1);
    await q('#search').fill('x'.repeat(280));assert.ok(await q('#empty').isVisible());
    await checkOutline('búsqueda sin resultados');await capture('sin-resultados');
    await click('[data-act=clear]');
    assert.equal(await q('.dataRow').count(),base.length);
    console.log(engine,'filtros, descargas, cronología, cálculo manual y restablecimiento correctos.');
    await checkSpray();
    let count=0;
    for(const r of base.filter(x=>detailed||['resol','amccero','oral','agregar','dual','flu','ben','bac-via'].includes(x.id))){
      await click('[data-choose="'+r.id+'"]');
      assert.ok((await text('.panel h2')).includes(r.a),r.id);
      if(r.series.length){
        for(const [i,s] of r.series.entries()){
          if(await q('#outcome').count())await choose('outcome',i);
          for(const [j,point] of s.points.entries()){
            if(!detailed&&j!==0)continue;
            if(await q('#time').count())await choose('time',j);
            await checkPoint(point);count++;
          }
          if(s.points.length>1){
            await click('[data-tab=evolution]');await checkLayout('evo '+r.id);
            assert.ok(await q('#timeplot svg').isVisible());
            await q('#timeline').focus();await page.keyboard.press('End');await click('[data-simtime]');
            assert.equal(+await q('#time').inputValue(),s.points.length-1,r.id);
          }
        }
      } else if(r.measured) {
        assert.match(await text('#evolutionValues'),/2,13/);
        assert.equal(await q('[data-tab=simulation]').count(),0);
      } else assert.equal(await q('[data-tab=simulation]').count(),0);
      await click('[data-tab=study]');await checkLayout('estudio '+r.id);
      for(const key of r.cima)assert.ok(await q('.panel a[href*="/p/'+key+'/"]').count()>0,key);
    }
    console.log(engine,count,'mediciones verificadas en la interfaz.');
    await go('infeccion');assert.match(await text('#infeccion'),/No se puede estimar/);
    const fig=require('./sensibilidad.js').reconstruct(base);
    await q('#alivioClor').evaluate(el=>el.scrollIntoView({block:'start'}));await capture('supuestos-clorhexidina');
    assert.match(await text('#chxEstimate'),/12,0 pp/);
    await click('[data-act=chxHigh]');assert.match(await text('#chxEstimate'),/17,7 pp/);
    for(const z of fig.cases){
      await choose('chxA',z.x);await choose('chxB',z.y);
      const content=await text('#chxEstimate');
      assert.ok(content.includes(fmt(z.delta)+' pp')&&content.includes((23+z.x)+'/106')&&content.includes((8+z.y)+'/103'));
    }
    const chx=await download('#alivioClor [data-act=exportChx]');
    assert.equal(chx.trim().split('\n').length,16);
    assert.ok(chx.includes('hipotético'));
    const sal=require('../datos/saliva.json');
    await q('#antisepticos').scrollIntoViewIfNeeded();
    await q('#antisepticos').evaluate(el=>el.scrollIntoView({block:'start'}));await capture('arn-saliva');
    for(const cut of [50,90])for(const i of [0,1,2])for(const model of ['t','r']){
      await choose('salivaCut',cut);await choose('salivaVisit',i);await choose('salivaModel',model);
      const subset=sal.estimates.filter(s=>s.visit===i&&s.cut===cut);
      assert.equal(await q('.salivaTable tbody tr').count(),3);
      for(const [j,z] of subset.entries()){
        const txt=await q('.salivaTable tbody tr').nth(j).textContent();
        assert.ok(txt.includes(z.name)&&txt.includes(z.endpoint.a.events+' de '+z.endpoint.a.n));
        assert.ok(z[model].interval.every(n=>txt.includes(fmt(n))),z.endpoint.id);
      }
    }
    await click('[data-act=salivaRun]');assert.match(await text('#salivaResults'),/24122027/);
    const saliva=await download('#antisepticos [data-act=exportSaliva]');
    assert.equal(saliva.trim().split('\n').length,19);
    assert.ok(saliva.includes('COVID-19'));
    await click('#rescue summary');await q('#rescueResult .pairset').waitFor();
    assert.match(await text('#rescueResult'),/7,4 pp/);
    assert.match(await text('#rescueResult'),/46\/118/);
    await click('[data-act=rescueHigh]');assert.match(await text('#rescueResult'),/42,9 pp/);
    await choose('rescueA',1);await choose('rescueB',3);
    assert.match(await text('#rescueResult'),/62\/118/);assert.match(await text('#rescueResult'),/15\/57/);
    const rescue=await download('#rescue [data-act=rescueCSV]');
    assert.equal(rescue.trim().split('\n').length,235);
    await click('[data-act=rescueLow]');
    for (const w of [320,390,992,1440]){await size(w);await checkLayout('rescate '+w);}
    await q('#rescue').scrollIntoViewIfNeeded();
    await capture('rescate');
    await click('#rescue summary');
    await click('[data-act=toVisits]');await page.waitForURL(/plazos$/);
    await q('#visitStudy').waitFor();
    assert.match(await text('#visitBody'),/71,0 %/);
    await page.waitForFunction(()=>document.querySelector('#visitas').getBoundingClientRect().top<80);
    await capture('plazos');
    for(let i=0;i<3;i++){
      await choose('visitStudy',i);
      for(let t of [50,75,90,25]){
        await choose('visitTarget',t);await choose('visitPrior',1);
        assert.match(await text('#visitBody'),new RegExp(t+' %'));await checkLayout('plazos '+i+' '+t);
      }
    }
    await click('[data-act=runVisits]');assert.match(await text('#visitSeed'),/24122027/);
    const first=await download('[data-act=exportVisits]');assert.equal(first.meta,25);
    await click('[data-act=sensitivity]');await page.waitForURL(/sin-antibioticos$/);
    assert.equal(await q('.heat .cell').count(),28);
    await click('[data-act=crossLow]');assert.match(await text('#crossdetail'),/7,7 pp/);
    await click('[data-act=crossHigh]');assert.match(await text('#crossdetail'),/13,5 pp/);
    await click('[data-x="2"][data-y="1"]');assert.match(await text('#crossdetail'),/19\/155/);
    const cross=await download('#infeccion [data-act=exportCross]');
    assert.equal(cross.trim().split('\n').length,29);
    await click('[data-jump=amccero]');await q('.picked[data-row=amccero]').waitFor();await click('.panel [data-act=mol]');
    await q('#molecule').waitFor();assert.equal(await q('#molecule').inputValue(),'amc');
    const signature=()=>q('#structure').evaluate(el=>el.toDataURL().slice(-40000));
    let previousImage=await signature();
    await q('#structure').focus();await page.keyboard.press('ArrowRight');assert.notEqual(await signature(),previousImage);
    await click('[data-act=orient]');assert.equal(await signature(),previousImage);
    await q('#hydrogen').uncheck();assert.notEqual(await signature(),previousImage);
    await q('#hydrogen').check();
    await click('[data-act=spin]');await page.waitForTimeout(140);await click('[data-act=spin]');
    assert.notEqual(await signature(),previousImage);await click('[data-act=orient]');
    const box=await q('#structure').boundingBox();
    await page.mouse.move(box.x+80,box.y+80);await page.mouse.down();await page.mouse.move(box.x+215,box.y+170,{steps:5});await page.mouse.up();
    assert.notEqual(await signature(),previousImage);
    for(const value of [...molecules.filter(m=>m.id!=='ibu').map(m=>m.id),'ibu']){
      await choose('molecule',value);await click('[data-frame="1"]');
      assert.match(await text('#molmeasure'),/Forma 2/);await checkLayout('mol '+value);
    }
    await click('[data-molecule=par]');assert.equal(await q('#molecule').inputValue(),'par');
    await go('seguridad');assert.equal(await q('.meds tbody tr').count(),drugs.length);await go('metodo');
    const all=await download('.mastact [data-act=download]');
    assert.equal(all.trim().split('\n').length,Object.keys(numbers).length+1);
    const rows=await download('[data-act=raw]');assert.equal(rows.base.length,base.length);
    const mol=await download('#metodo [data-act=coords]');assert.equal(mol.molecules.length,molecules.length);
    const energy=await download('#metodo [data-act=energies]');assert.equal(energy.trim().split('\n').length,1+molecules.reduce((sum,m)=>sum+m.attempted,0));
    const nDetails=await q('#metodo summary').count();
    for(let i=0;i<nDetails;i++){
      await q('#metodo summary').nth(i).click();
      await checkOutline('método desplegado '+i);
    }
    await checkLayout('método abierto');
    console.log(engine,'escenarios, gráficos,',molecules.length,'modelos en 3D y exportaciones correctos.');
    await go('comparar');
    for(let w of (detailed?[320,360,363,375,390,412,500,580,600,700,701,768,820,990,991,1024,1111,1190,1260,1280,1440,1920]:[320,390,820,1280])){
      await size(w,844);await checkLayout('anchura '+w);
    }
    await size(390,844);await page.goto(url);await page.reload();await q('#results').waitFor();await capture('vista-movil');
    await click('[data-filter=antiseptic]');await capture('antisepticos-movil');
    await click('#context a[href="#moleculas/chx"]');await q('#structure').waitFor();
    assert.equal(await q('#molecule').inputValue(),'chx');await capture('molecula-clorhexidina');
    await page.goBack();await q('#listpane').waitFor();
    await click('[data-choose="clorhexidina-lidocaina"]');await q('.reading .panel').waitFor();
    await checkLayout('clorhexidina móvil');await capture('clorhexidina-movil');
    await click('#inspector a[href="#infeccion/clorhexidina"]');await q('#chxEstimate').waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement.id),'alivioClor');
    await checkLayout('supuestos móvil');await page.goBack();await q('.reading .panel').waitFor();
    await page.goBack();await q('#listpane').waitFor();
    assert.equal(await q('[data-filter=antiseptic]').getAttribute('aria-pressed'),'true');
    await click('#context a[href="#infeccion/bencidamina-clorhexidina"]');await q('#spStudy').waitFor();
    assert.equal(await q('#spStudy').inputValue(),'viral');
    await click('#spAge summary');
    await size(320,840);await checkLayout('límites de edad móvil');
    await choose('spStudy','strep');
    assert.match(page.url(),/clorhexidina\/estreptococo$/);
    assert.ok(await q('#spAge').isHidden());
    await checkLayout('estreptococo móvil');
    await click('#spJump');await q('.reading .panel').waitFor();
    assert.match(await text('.summary'),/penicilina V/);
    assert.equal(await q('#model').inputValue(),'effect');
    assert.equal(await q('#time').inputValue(),'0');
    await checkLayout('espray móvil');
    await click('[data-act=back]');await q('#listpane').waitFor();await size(390,844);
    await click('[data-filter=all]');
    await click('[data-choose="amccero"]');await q('.reading .panel').waitFor();await capture('detalle-movil');
    await checkOutline('detalle móvil');
    await click('.panel [data-act=sensitivity]');await q('#matrix').waitFor();await click('[data-x="5"][data-y="1"]');await checkLayout('matriz móvil');
    await click('[data-jump=amccero]');await q('.reading .panel').waitFor();await click('[data-act=back]');await q('#listpane').waitFor();
    await click('[data-filter=bacterial]');await click('[data-choose="bac-flu"]');await q('.reading .panel').waitFor();await page.goBack();await q('#listpane').waitFor();
    await click('[data-filter=all]');await click('[data-choose="resol"]');await q('.reading .panel').waitFor();
    await size(1280);assert.ok(await q('#listpane').isVisible());await size(390,844);
    await click('[data-act=back]');await q('#listpane').waitFor();
    for(const route of ['infeccion','moleculas','seguridad','metodo','comparar']){
      await go(route);
      for(const w of (detailed?[320,360,390,430,700,724,989,992,1170,1440]:[360,820,1280])){
        await size(w);await checkLayout('ruta '+route+' '+w);
      }
    }
    if(engine==='chromium'&&debug){
      await page.pdf({path:testFile('prueba.pdf'),format:'A4',printBackground:true});
    }
    if(issues.length)console.error('Problemas',JSON.stringify(issues.slice(0,20)));
    assert.deepEqual(network,[]);assert.deepEqual(issues,[]);
    console.log(engine,browser.version(),'todo correcto. Sin peticiones de red ni errores de página.');
    // Interceptación local de la copia que sirve Pages, sin conexiones externas.
    const hosted=await browser.newContext({locale:'es-ES',acceptDownloads:true,reducedMotion:'reduce'});
    const remote=await hosted.newPage(),requested=[];
    const site='https://anginas.test/proyecto/';
    const html=fs.readFileSync(path.join(root,'docs','index.html'));
    assert.deepEqual(html,fs.readFileSync(path.join(root,'Anginas.html')));
    await hosted.route('**/*',async route=>{
      const path=route.request().url();
      requested.push(path);
      if(path===site||path===site+'index.html')return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
      return route.abort();
    });
    remote.on('pageerror',e=>issues.push(e.message));
    remote.setDefaultTimeout(7500);
    await remote.goto(site+'#infeccion/plazos');
    await remote.locator('#visitStudy').waitFor();
    await remote.evaluate(()=>document.fonts.ready);
    for(const width of [320,375,390,780,800,1024,1440]){
      await remote.setViewportSize({width,height:844});
      assert.equal(await remote.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Pages '+width);
      assert.ok(await remote.locator('#offline').isVisible());
    }
    if(debug)await remote.screenshot({path:testFile('en-linea.png')});
    await hosted.setOffline(true);
    const [item]=await Promise.all([remote.waitForEvent('download'),remote.locator('#offline').click()]);
    assert.equal(await item.failure(),null);
    assert.equal(item.suggestedFilename(),'Anginas.html');
    assert.ok(fs.readFileSync(await item.path()).equals(html),'La descarga debe conservar el archivo original');
    assert.deepEqual(requested,[site]);
    assert.deepEqual(issues,[]);
    await hosted.close();
    console.log(engine,'descarga de la página simulada comprobada byte por byte.');
  }catch(e){
    console.error('Fallo en '+engine+' '+page.url(),JSON.stringify(issues.slice(0,8)));
    await capture('error-'+engine);throw e;
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
