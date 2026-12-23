// Logical stage units, independent of device pixel density.
export function brushes(ctx){
  const ink='#534968', white='#fffcf2';
  function path(d,fill,stroke=ink,w=2.5){
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p)}
  }
  function oval(x,y,a,b,color,stroke=null,w,angle=0){
    const p=new Path2D();p.ellipse(x,y,a,b,angle,0,Math.PI*2);path(p,color,stroke,w);
  }
  function rect(x,y,a,b,color,r=4,stroke=null,w){
    const p=new Path2D();p.roundRect(x,y,a,b,r);path(p,color,stroke,w);
  }
  function group(x,y,angle,draw){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);draw();ctx.restore();
  }
  function fade(y,h,...colors){
    const g=ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  }
  function star(x,y,r,color=white){
    group(x,y,0,()=>{ctx.scale(r,r);path('M0 -1 Q.12 -.12 .85 0 Q.12 .12 0 1 Q-.12 .12 -.85 0 Q-.12 -.12 0 -1',color,null)});
  }
  ctx.lineCap=ctx.lineJoin='round';
  return {ctx,path,oval,rect,group,fade,star,white,ink};
}

const sin=Math.sin,cos=Math.cos,pi=Math.PI;
export function stride(t){
  // Each planted foot stays in world space through the support half-cycle.
  const beat=t/.43, n=Math.floor(beat), i=n%12, u=beat-n;
  const at=k=>138+34*(6-Math.abs((k+12)%12-6));
  const x=at(n)*(1-u)+at(n+1)*u;
  const feet=[-1,1].map((side,j)=>{
    const swing=(n+j)%2===1;
    return {x:side*10+(swing?at(n-1)+(at(n+1)-at(n-1))*u*u*(3-2*u):at(n))-x,
      lift:swing?12*sin(pi*u):0};
  });
  return {x,feet,bob:4*sin(pi*u),look:Math.sign(at(n+1)-at(n))};
}

function face(b,look,t,closed,gaze,singing){
  const {ctx,path,oval,group,star,fade,white,ink}=b;
  const blue=fade(-85,155,'#b5efff','#72c4ed','#728bd8');
  oval(0,-8,77,72,blue,ink);
  oval(0,6,65,54,fade(-35,92,'#f4bcad','#fff3dd','#ffdfcf'),ink);
  const blink=Math.max(0,1-Math.abs(t%4.7-1.8)*9,1-Math.abs(t%7.8-4.1)*10);
  for(const s of [-1,1])group(s*29,12,0,()=>{
    oval(s*12,17,12,5,'#ffafa9');
    path('M-11 -23 Q-2 -28 9 -24',null,'#906577',2);
    if(closed||blink>.8)path('M-13 2 Q0 12 13 2',null,ink,4);
    else{
      ctx.scale(1,1-blink);
      oval(0,2,13,16,white);
      oval(gaze,2,10,15,fade(-11,27,'#302e5c','#4068b5','#54dfed'),ink,1.6);
      oval(gaze,-2,5,9,'#30305c');oval(gaze-4,-6,4.6,4.6,white);star(gaze+3,9,4);
      path('M-13 -6 Q0 -21 13 -6',null,'#3d3456',4.5);
      path('M'+s*10+' -9 l'+s*6+' -4',null,ink,3);
    }
  });
  if(singing)oval(0,34,5,4+3*sin(t*10),'#ef8a93',ink,2);
  else path('M-6 32 q6 6 12 0',null,'#9f5767',2.4);
  path('M-64 37 Q-88 -18 -56 -47 Q-12 -83 48 -47 Q84 -16 65 39 Q54 29 54 -9 Q47 -3 41 2 Q22 -7 18 -26 Q16 -4 -8 1 L-4 -13 Q-24 4 -42 2 L-38 -11 Q-56 1 -57 26 Z',blue);
  path('M-48 -24 Q-41 -30 -32 -31 M-24 -35 l7 -1 M32 -30 l9 5',null,'#dbfaff',6);
  path('M-6 -77 Q-29 -107 -5 -96 Q6 -90 1 -77','#a9eaff');
  for(let i=-4;i<=4;i++)group(65*sin(i*.27),-8-63*cos(i*.27),i*.27,()=>{
    path('M-10 6 L-13 -5 Q-11 -16 0 -11 Q9 -16 13 -6 L10 6 Z',white,ink,1.7);
    oval(0,3,4,2,'#bfdaec');
  });
  group(59,-24,.28,()=>{
    if(look.p===1)path('M0 0 Q-28 -26 -19 7 Q-15 19 0 4 Q22 22 19 -9 Q15 -18 0 0','#ff8795');
    if(look.p===2)path('M0 -18 L5 -6 18 -5 9 4 11 17 0 10 -12 16 -9 4 -18 -6 -5 -6Z','#ffda66');
    if(look.p===3){
      for(let i=0;i<6;i++)oval(11*sin(i*pi/3),11*cos(i*pi/3),6,9,white,ink,1.5,-i*pi/3);
      oval(0,0,7,7,'#ffbd55',ink,1.7);
    }
  });
}

export function character(b,mode,look,t){
  const {ctx,path,oval,rect,group,fade,star,white,ink}=b;
  const walk=mode==='walk',sleep=mode==='sleep',sing=mode==='sing';
  const step=walk?stride(t):null, breath=2.4*sin(t*(sleep?1.35:1.95));
  const rise=breath+(step?.bob||0), swing=sin(t*2), lift=(1-cos(t*1.55))/2;
  const coat=['#fa98ad','#fafcff','#b67663','#719cd1'][look.c], skin='#ffdfc7';
  group(step?.x||240,0,0,()=>{
    oval(0,335,sleep?157:72,10,'#61485b36');
    if(sleep){
      rect(-169,243,338,89,'#bd7d66',15,ink);
      rect(-175,228,350,74,'#fff0d8',22,ink);
      oval(-86,223,84,46,white,ink);
      group(-81,175-breath*.4,-.38,()=>face(b,look,t,true,0,false));
      group(0,221-breath,0,()=>{
        path('M-85 29 Q-75 -41 69 -31 Q162 -25 177 8 L177 80 Q59 110 -85 68 Z',fade(-31,130,'#b6dfea','#839ad2'));
        path('M-87 29 Q-63 -16 -32 -16 L-42 77 -88 68Z',white);
        for(let i=0;i<5;i++)star(-15+i*40,14+24*(i%2),10);
      });
      return;
    }
    group(0,143-rise,.045*swing,()=>{
      if(look.h===1)path('M-49 -43 Q-116 -88 -100 5 Q-85 61 -117 76 Q-63 91 -58 37Z','#75ade5');
      const end=[137,66,59][look.h];
      path('M-76 -9 Q-77 '+end+' -92 '+end+' Q0 '+(end+33)+' 92 '+end+' Q76 '+end+' 76 -9Z',fade(0,140,'#629dd7','#8691d6'));
    });
    for(const s of [-1,1]){
      const foot=step?.feet[s===1?1:0]||{x:s*14,lift:0};
      const x=foot.x,y=328-foot.lift;
      const leg='M'+s*14+' '+(270-rise)+' L'+((x+s*14)/2+foot.lift*(step?.look||0))+' '+(300-foot.lift)+' L'+x+' '+y;
      path(leg,null,ink,20);path(leg,null,white,15);
      oval(x,y,14,8,'#514669',ink);oval(x-4,y-3,5,2,'#baa6b2');
    }
    group(0,0-rise,0,()=>{
      path('M-32 195 Q0 176 32 195 L59 278 Q0 302 -59 278Z',coat);
      path('M-40 249 Q0 260 40 249 L54 277 Q0 294 -54 277Z','#404e78');
      if(look.c===2)for(let x=-30;x<=30;x+=12)rect(x,208,2,42,'#f8cd96');
      path('M-21 205 H21 L33 267 Q0 283 -33 267Z',white);
      path('M-36 198 L0 226 36 198',null,look.c===3?'#bbe6f0':'#456e99',look.c===3?18:8);
      path('M0 221 Q-24 205 -16 231 L0 224 16 231 Q24 205 0 221','#fb8791');
      group(0,147,(sing?.065:.022)*swing,()=>face(b,look,t,false,step?step.look*3:2*sin(t*1.1),sing));
    });
    const desk=['write','type','meal','mix','paint','tidy'].includes(mode);
    if(desk){
      rect(-126,291,15,56,'#a86e55');rect(111,291,15,56,'#a86e55');
      rect(-145,263,290,37,fade(263,37,'#ffdba1','#da9661'),12,ink);
      rect(-141,287,282,6,'#b77c5d');
    }
    function arm(s,x,y){
      const line='M'+s*32+' '+(216-rise)+' Q'+s*68+' '+(y+17)+' '+x+' '+y;
      path(line,null,ink,26);path(line,null,coat,21);oval(x,y,11,10,skin,ink);
    }
    if(mode==='read'){
      group(0,249-breath,0,()=>{
        path('M0 -13 L-50 -24 V18 L0 30 50 18 V-24Z','#398789');
        path('M-49 -24 Q-23 -28 0 -13 Q25 -28 49 -24',null,white,4);
        path('M0 -13 V28',null,'#205975',3);star(25,0,11,'#ffcf76');
        const a=pi*Math.min(1,(t%5)/1.1);
        if(a<pi)path('M0 -13 Q'+(23*cos(a))+' '+(-25-23*sin(a))+' '+46*cos(a)+' -23 L'+46*cos(a)+' 13 L0 22Z',white,ink,1);
      });
      for(const s of [-1,1])arm(s,s*48,255-breath);
    }else if(mode==='tea'){
      const y=255-58*lift;
      group(0,y,0,()=>{
        oval(23,0,11,9,null,ink,4);
        path('M-22 -15 H22 Q24 21 0 18 Q-24 21 -22 -15',white);
        oval(0,-15,22,5,'#b7714f',ink);star(0,1,9,'#f29788');
      });
      for(const s of [-1,1])arm(s,s*23,y+4);
    }else if(mode==='write'||mode==='paint'){
      rect(-65,261,118,24,white);
      const x=-31+(t%4)*15,y=273+4*sin(t*16);
      for(let i=-31;i<x;i+=3)oval(i,273+4*sin((i+31)*16/15),2,2,mode==='paint'?'#e08682':'#557487');
      arm(-1,-55,266);arm(1,x+12,y-18);
      path('M'+x+' '+y+' l25 -39',null,ink,7);path('M'+(x+3)+' '+(y-5)+' l22 -34',null,'#ffcd64',4);
    }else if(mode==='type'||mode==='tidy'){
      if(mode==='type'){
        rect(-58,254,116,28,'#647692',5,ink);
        for(let i=0;i<11;i++)rect(i*10-53,267,7,7,white,1);
      }else for(let i=0;i<3;i++)rect(-50+i*32,262,28,17,[white,coat,'#ffc26a'][i]);
      for(const s of [-1,1])arm(s,s*27+9*swing,257+5*s*sin(t*10));
    }else if(mode==='meal'||mode==='mix'){
      path('M-40 247 H40 Q34 284 0 281 Q-34 284 -40 247','#9cd7df');
      oval(0,247,40,8,'#ecae57',ink);arm(-1,-38,255);
      const x=mode==='mix'?16*swing:0,y=mode==='mix'?245+4*cos(t*2):245-60*lift;
      arm(1,x+31,y-4);path('M'+x+' '+y+' l40 -6',null,ink,5);oval(x,y,9,4,white,ink);
    }else if(mode==='water'){
      const tilt=.55*lift;
      group(-50,242,tilt,()=>{
        path('M-23 -7 L-69 -20 -68 -10 -23 13Z','#60bcbd');
        rect(-26,-20,52,42,'#80d7cc',9,ink);star(0,0,12);
      });
      if(lift>.5)for(let i=0;i<5;i++)oval(-50-68*cos(tilt)+15*sin(tilt)-4*i,242-68*sin(tilt)-15*cos(tilt)+((t*88+i*14)%67),2,4,'#48b4ed');
      arm(-1,-33,241);arm(1,26,264);
    }else{
      for(const s of [-1,1]){
        const reach=mode==='stretch'?lift:0;
        arm(s,s*(52+33*reach)+(walk?s*19*cos(t*pi/.43):0),263-126*reach+(sing?s*13*swing:0));
      }
      if(sing||mode==='listen'){
        ctx.font='bold 38px serif';ctx.fillStyle='#ac5073';ctx.fillText('♫',88,150-13*swing);
      }
    }
  });
}
