/* Proyección de los átomos y enlaces de las geometrías optimizadas.
   Solo se gira la cámara. No se interpola entre mínimos de energía. */
const Quimica = (() => {
  const palette = {
    C:['#9797bd','#4d4b77','#23213d'], H:['#ffffff','#dadceb','#8a8fad'],
    O:['#ffb9ae','#ea4950','#892835'], N:['#99c6ff','#356cde','#1c397f'],
    F:['#f0ffb3','#9fc449','#556d0a'], Cl:['#cbf3be','#4eb47a','#1c6147'],
    Br:['#efa383','#ae462d','#642114']
  };
  function prepare(canvas) {
    const dpr=Math.min(window.devicePixelRatio || 1,2.5);
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w || !h) return null;
    const px=Math.round(w*dpr),py=Math.round(h*dpr);
    if(canvas.width!==px||canvas.height!==py) {canvas.width=px;canvas.height=py;}
    const g=canvas.getContext('2d');
    g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,w,h);
    return {g,w,h};
  }
  function atom(g,p) {
    const {x,y,z,rad:r,sym,color}=p;
    const light=g.createRadialGradient(x-.32*r,y-.38*r,.02*r,x-.08*r,y-.1*r,1.14*r);
    light.addColorStop(0,color[0]); light.addColorStop(.58,color[1]); light.addColorStop(1,color[2]);
    g.fillStyle=light;
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    if (r>4) {
      const shine=g.createRadialGradient(x-.32*r,y-.43*r,.01*r,x-.32*r,y-.43*r,.32*r);
      shine.addColorStop(0,'rgba(255,255,255,.52)'); shine.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=shine;g.fill();
    }
  }
  function bond(g,a,b,width,border) {
    const len=Math.hypot(b.x-a.x,b.y-a.y);
    if(len<.2) return;
    const px=(b.y-a.y)/len,py=-(b.x-a.x)/len;
    const off=width*.5;
    const fill=g.createLinearGradient(a.x-px*off,a.y-py*off,a.x+px*off,a.y+py*off);
    fill.addColorStop(0,'#656283');fill.addColorStop(.4,'#c7c7da');fill.addColorStop(.65,'#aeaec6');fill.addColorStop(1,'#696889');
    g.strokeStyle=fill;g.lineWidth=width;g.lineCap='round';
    g.beginPath();g.moveTo(a.x+px*border,a.y+py*border);g.lineTo(b.x+px*border,b.y+py*border);g.stroke();
  }
  function drawBlock(g,mol,frame,displayH,x0,y0,w,h,ang,tilt,twist,thumb) {
    const c=Math.cos(ang),s=Math.sin(ang),u=Math.cos(tilt),v=Math.sin(tilt),a=Math.cos(twist),b=Math.sin(twist);
    const raw=mol.frames[frame].xyz;
    const points=raw.map(([x,y,z],i)=>{
      const sym=mol.elements[i], h=sym==='H';
      const x1=c*x+s*z, z1=-s*x+c*z, y2=u*y-v*z1, z2=v*y+u*z1;
      return {x:x1*a-y2*b,y:x1*b+y2*a,z:z2,rad:h?.315:(sym==='Br'?.72:sym==='Cl'?.66:thumb?.53:.475),sym,color:palette[sym],hidden:h&&!displayH};
    });
    let x1=1e6,x2=-1e6,y1=1e6,y2=-1e6,R=0;
    for(const p of points) {
      if(p.hidden) continue;
      x1=Math.min(x1,p.x-p.rad);x2=Math.max(x2,p.x+p.rad);y1=Math.min(y1,p.y-p.rad);y2=Math.max(y2,p.y+p.rad);
      R=Math.max(R,Math.hypot(p.x,p.y,p.z)+p.rad);
    }
    const ratio=thumb ? Math.min(w/(x2-x1),h/(y2-y1))*.96 :
      Math.min(w/(2*R),h/(1.6*R),w/(x2-x1),h/(y2-y1))*.93;
    const cx=(x2+x1)/2,cy=(y2+y1)/2;
    for(const p of points){
      p.x=(p.x-cx)*ratio+x0+w/2;
      p.y=(p.y-cy)*ratio+y0+h/2;
      p.rad*=ratio;
    }
    // El orden en profundidad permite ver enlaces por delante y por detrás.
    const layers=[];
    for(const [ia,ib,type] of mol.bonds) {
      const x=points[ia],y=points[ib];
      if(x.hidden||y.hidden) continue;
      const isDouble=type===2&&!thumb;
      const width=(thumb?.28:(isDouble?.126:.198))*ratio;
      const offsets=isDouble?[-.111*ratio,.111*ratio]:[0];
      const mid={x:(x.x+y.x)/2,y:(x.y+y.y)/2};
      for (const offset of offsets){
        layers.push({z:.75*x.z+.25*y.z,paint:()=>bond(g,x,mid,width,offset)});
        layers.push({z:.25*x.z+.75*y.z,paint:()=>bond(g,mid,y,width,offset)});
      }
    }
    for (const p of points) {
      if (p.hidden) continue;
      layers.push({z:p.z+p.rad/ratio*.88,paint:()=>atom(g,p)});
    }
    layers.sort((p,q)=>p.z-q.z);
    g.save();
    for(const layer of layers) layer.paint();
    g.restore();
  }
  function draw(canvas, model, options={}) {
    const shape=prepare(canvas);
    if (!shape) return;
    const {g,w,h}=shape;
    const {frame=0,displayH=true,yaw=.2,tilt=.3,roll=-.14}=options;
    drawBlock(g,model,frame,displayH,0,0,w,h,yaw,tilt,roll,false);
  }
  function thumb(canvas,mols) {
    const shape=prepare(canvas);
    if(!shape) return;
    const {g,w,h}=shape;
    if(mols.length===1) drawBlock(g,mols[0],0,false,0,0,w,h,.14,.15,-.32,true);
    else {
      drawBlock(g,mols[0],0,false,0,0,w*.80,h*.53,.15,.13,-.24,true);
      drawBlock(g,mols[1],0,false,w*.21,h*.48,w*.79,h*.52,-.08,.2,-.25,true);
    }
  }
  return {draw,thumb,palette};
})();
