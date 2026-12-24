/* Comparaciones entre ramas de cada ensayo. No se restan resultados
   de ensayos diferentes ni se asignan efectos a cada ingrediente. */
const Espray=(()=>{
  'use strict';
  const arms={
    viral:{n:[80,84],title:'Faringitis de probable origen vírico',background:'Paracetamol',outcome:'Dolor de garganta',scale:10,
      initial:[[7.41,1.49],[7.76,1.51]],visits:{3:[[4.15,1.20],[6.31,1.06]],7:[[2.83,1.09],[5.01,.99]]},
      source:'https://pubmed.ncbi.nlm.nih.gov/21086279/',paper:'https://www.academia.edu/35730927/Effects_of_chlorhexidine_benzydamine_mouth_spray_on_pain_and_quality_of_life_in_acute_viral_pharyngitis_a_prospective_randomized_double_blind_placebo_controlled_multicenter_study',
      note:'La selección fue clínica y participaron personas de 17 a 81 años. No hubo confirmación virológica. Se analizaron 164 de 188 personas.'},
    strep:{n:[72,75],title:'Estreptococo A confirmado',background:'Penicilina V',outcome:'Malestar general',scale:10,
      initial:[[7.47,1.46],[7.45,1.48]],visits:{3:[[4.13,1.16],[5.52,1.21]],7:[[2.78,1.06],[3.96,1.36]]},
      source:'https://pubmed.ncbi.nlm.nih.gov/21310101/',paper:'https://www.academia.edu/90640492/Effect_of_chlorhexidine_gluconate_and_benzydamine_hydrochloride_mouth_spray_on_clinical_signs_and_quality_of_life_of_patients_with_streptococcal_tonsillopharyngitis_multicentre_prospective_randomised_double_blinded_placebo_controlled_study',
      note:'Los dos grupos tomaron penicilina V. Se evaluó el estado de salud general, de 0 (mejor) a 10 (peor). Se analizaron 147 de 171 personas. Se admitieron mayores de 15 y menores de 65 años.'}
  };
  const rowIds={viral:'clorhexidina-bencidamina',strep:'clorhexidina-bencidamina-estreptococo'};
  const days=[3,7];
  const defaultRho=.5;
  const studyIds=Object.keys(arms);
  const correlations=[-1,-.5,0,.25,.5,.75,1];
  function endpoint(id,day,rho=null){
    const s=arms[id],visit=s.visits[day];
    if(!visit||!(rho===null||correlations.includes(rho)))throw Error('Escenario inválido');
    const group=i=>{
      const [m,sd]=visit[i],[u,s0]=s.initial[i],n=s.n[i];
      if(rho===null)return {n,mean:m,sd};
      return {n,mean:u-m,sd:Math.sqrt(s0**2+sd**2-2*rho*s0*sd)};
    };
    return {id:'chx-ben-'+id+'-'+day+(rho===null?'-final':'-cambio-'+rho),time:'Día '+day,kind:'mean',unit:'/10',ref:0,invert:rho===null,a:group(0),b:group(1)};
  }
  // Límite del número de ceros deducido de la varianza muestral y la
  // escala. No es el número observado de participantes sin dolor.
  function painFree(day){
    return arms.viral.visits[day].map(([mean,sd],i)=>{
      const n=arms.viral.n[i],m=mean-.005,v=(n-1)*(sd+.005)**2;
      const max=Math.floor(Math.min(n*(1-m/10),n*v/(v+n*m*m)));
      return {n,min:0,max};
    });
  }
  // Cotas deterministas para medias en mayores de edad. El recuento
  // de menores por grupo NO se publica. No se reconstruyen individuos.
  function bounds(group,k){
    const {n,mean:m,sd:s}=group,na=n-k;
    if(!Number.isInteger(k)||k<0||na<1)throw Error('Número de personas no válido');
    const d=(s+.005)*Math.sqrt((n-1)*k/(n*na));
    return [Math.max(0,m-.005-d,(n*(m-.005)-10*k)/na),Math.min(10,m+.005+d,n*(m+.005)/na)];
  }
  function adultBounds(day,total){
    const e=endpoint('viral',day);
    if(!Number.isInteger(total)||total<2||total>maxTeens)throw Error('Escenario de edad fuera de rango');
    let lo=Infinity,hi=-Infinity;
    for(let i=0;i<=total;i++){
      const a=bounds(e.a,i),b=bounds(e.b,total-i);
      lo=Math.min(lo,b[0]-a[1]);hi=Math.max(hi,b[1]-a[0]);
    }
    return {day,total,lo,hi};
  }
  // Techo conservador de personas menores de 18 a partir de las edades
  // medias y DE publicadas para hombres y mujeres. Redondeo ±0,005.
  function cap(n,m,s){
    const v=(n-1)*(s+.005)**2;
    return Math.floor(n*v/(v+n*(m-.005-18)**2));
  }
  const maxTeens=cap(94,37.43,15.94)+cap(70,38.31,16.16);
  if(maxTeens!==63)throw Error('Verificar los límites de edad');
  return {arms,studyIds,rowIds,days,defaultRho,correlations,endpoint,adultBounds,maxTeens,painFree};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Espray;
