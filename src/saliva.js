/* Lectura exploratoria, distinta de los desenlaces de faringitis.
   Recuentos a partir de la tabla suplementaria 1 de Ferrer et al.
   Cada fila usa los resultados emparejados de un mismo grupo. */
const Saliva=(()=>{
  const controls=['Primer control','Segundo control','Último control'];
  const groups=[
    {arm:'D',name:'Clorhexidina',n:12,events:{50:[4,4,7],90:[1,3,5]}},
    {arm:'C',name:'Cetilpiridinio',n:11,events:{50:[5,4,5],90:[4,4,4]}},
    {arm:'A',name:'Povidona iodada',n:9,events:{50:[2,5,6],90:[2,3,3]}}
  ];
  const water={arm:'E',name:'Agua destilada',n:12,events:{50:[4,5,6],90:[2,4,4]}};
  const rows=[];
  for(const group of groups)for(const cut of [50,90])for(const [i,time] of controls.entries()){
    const data=g=>({n:g.n,events:g.events[cut][i]});
    const endpoint={kind:'rate',id:'saliva-'+group.arm+'-'+cut+'-'+(i+1),time,unit:'pp',ref:0,a:data(group),b:data(water)};
    rows.push({arm:group.arm,name:group.name,cut,visit:i,endpoint});
  }
  const scope='Estudio de enjuagues en adultos hospitalizados por COVID-19. Descenso del ARN en saliva desde el inicio. No equivale a eliminar el virus, evitar contagios o curar anginas. Los grupos comparten el mismo control. Los plazos del artículo y el anexo discrepan.';
  return {groups,water,controls,rows,scope};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Saliva;
