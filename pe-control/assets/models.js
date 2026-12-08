// Ideal CCM averaged teaching models. Units: SI.
export const base={vin:24,L:100e-6,C:100e-6,R:1,kp:.01626,ki:204.28};
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function steady(vin,d,R,rs=0){return vin*d*R/(R+rs)}
export function response(p={}){
 const o={...base, duration:.006, step:.0005, ref:5.2, initial:5, mode:'PI', load:0, limit:1, anti:true, sample:10e-6, delay:0, ...p};
 let v=o.initial,i=v/o.R,q=v/o.vin,d=q,prev=d, next=0, queue=[],out=[]; const dt= Math.min(1e-6,o.sample/10), stride=Math.max(1,Math.round(o.duration/dt/700));
 const deriv=(i,v,d,load)=>[(o.vin*d-v)/o.L,(i-v/o.R-load)/o.C];
 for(let k=0;k<=Math.round(o.duration/dt);k++){
  const t=k*dt, r=t<o.step?o.initial:typeof o.ref==='function'?o.ref(t):o.ref, load=t>=o.step?o.load:0;
  if(t+dt*.1>=next){const e=r-v;let u=o.mode==='open'?o.initial/o.vin:o.mode==='step'?r/o.vin:q+o.kp*e; const sat=clamp(u,0,o.limit);if(o.mode==='PI'&&(!o.anti||u===sat||(u>sat&&e<0)||(u<sat&&e>0)))q+=o.ki*o.sample*e;queue.push([t+o.delay,sat]);next+=o.sample;}
  while(queue.length&&queue[0][0]<=t+dt*.1)d=queue.shift()[1];
  if(k%stride===0)out.push({t:t*1000,v,i,d,r});
  if(!Number.isFinite(v)||Math.abs(v)>1e4)break;
  const [a,b]=deriv(i,v,d,load),[c,e]=deriv(i+a*dt/2,v+b*dt/2,d,load);i+=c*dt;v+=e*dt;
 }return out;
}
export function loop(f,p){let w=2*Math.PI*f,a=1-p.L*p.C*w*w,b=p.L/p.R*w,c=p.kp,d=-p.ki/w,tau=p.delay||0;return {gain:20*Math.log10(p.vin*Math.hypot(c,d)/Math.hypot(a,b)),phase:(Math.atan2(d,c)-Math.atan2(b,a))*180/Math.PI-tau*w*180/Math.PI};}
export function margins(p){let a=[];for(let j=0;j<=800;j++){let f=10**(1+j*4/800);a.push({f,...loop(f,p)})}let crossings=[];for(let j=1;j<a.length;j++)if(a[j-1].gain*a[j].gain<0 || (a[j].gain===0 && a[j-1].gain!==0)){let x=a[j-1],y=a[j],r=-x.gain/(y.gain-x.gain);crossings.push({f:x.f*(y.f/x.f)**r,pm:180+x.phase+r*(y.phase-x.phase)})}return {a,crossings,stable:(p.kp>=0&&p.ki>0&&p.ki<(1+p.vin*p.kp)/(p.R*p.C*p.vin))};}
export function hardware(vin,bits,clock,fs,compute,channels){let N=Math.max(1,Math.round(clock*1000/fs)),cmp=Math.round(5/vin*N);return {N,cmp,v:vin*cmp/N,lsb:6000/2**bits,period:1000/fs,time:compute*channels};}

// Chapter 01: same physical plant, three control strategies, 10 us sampled PI.
export function objectiveResponse(s,mode){
 const L=base.L,C=base.C,dt=1e-6,Ts=10e-6,step=1000,end=10000,rs=s.rs;
 let vin=24,R=1,d=mode==='PI feedback'?5/24*(1+rs):mode==='Feedforward'?5/24:s.d/100;
 let v=steady(vin,d,R,rs),i=v/R,q=d,out=[];
 for(let k=0;k<=end;k++){
  if(k===step){vin=s.event==='Input step'?s.vin:24;R=s.event==='Load step'?s.R:1;}
  if(k%10===0){const e=5-v;
   if(mode==='Feedforward')d=clamp(5/vin,0,1);
   else if(mode==='PI feedback'){const u=q+base.kp*e;d=clamp(u,0,1);if(u===d||(u>d&&e<0)||(u<d&&e>0))q+=base.ki*Ts*e;}
   out.push({t:k/1000,v,i,d:d*100,vin,R});
  }
  if(k===end)break;
  const di=(vin*d-v-rs*i)/L,dv=(i-v/R)/C;
  const im=i+di*dt/2,vm=v+dv*dt/2;
  i+=dt*(vin*d-vm-rs*im)/L;v+=dt*(im-vm/R)/C;
 }
 return out;
}
export function objectiveMetrics(a){const after=a.filter(x=>x.t>=1),last=after.at(-1),bad=after.findLastIndex(x=>Math.abs(x.v-5)>.05+1e-10);return {final:last.v,peak:Math.max(...after.map(x=>Math.abs(x.v-5))),recover:bad===after.length-1?null:bad<0?0:after[bad+1].t-1};}

// Chapter 02: sampled PID, derivative on measurement with first-order filter.
// P, I and D are incremental duty contributions relative to the 5 V bias.
export function pidResponse(s){
 const dt=1e-6,Ts=10e-6,tau=50e-6,alpha=Math.exp(-Ts/tau),bias=5/base.vin;
 let v=5,i=5/s.R,I=0,D=0,lastV=5,d=bias, P=0,out=[],minI=i;
 for(let k=0;k<=10000;k++){
  const r=k<1000?5:5.2;
  if(k%10===0){
   const e=r-v; P=s.kp*e; D=alpha*D-(1-alpha)*s.kd*(v-lastV)/Ts;lastV=v;
   const candidate=I+s.ki*Ts*e,raw=bias+P+candidate+D;
   if(raw>=0&&raw<=1 || raw>1&&e<0 || raw<0&&e>0)I=candidate;
   d=clamp(bias+P+I+D,0,1);
   out.push({t:k/1000,v,i,r,p:P*100,integ:I*100,der:D*100,d:(d-bias)*100,absoluteDuty:d});
  }
  if(k===10000)break;
  const di=(base.vin*d-v)/base.L,dv=(i-v/s.R)/base.C;
  const im=i+di*dt/2,vm=v+dv*dt/2;
  i+=dt*(base.vin*d-vm)/base.L;v+=dt*(im-vm/s.R)/base.C;minI=Math.min(minI,i);
 }
 return {out,minI};
}
export function pidMetrics(a){
 const b=a.filter(x=>x.t>=1),last=b.at(-1),band=.004;
 const bad=b.findLastIndex(x=>Math.abs(x.v-5.2)>band+1e-10);
 return {overshoot:Math.max(0,(Math.max(...b.map(x=>x.v))-5.2)/.2*100),error:(5.2-last.v)*1000,settle:bad===b.length-1?null:bad<0?0:b[bad+1].t-1};
}

// Chapter 03: ideal synchronous Buck, fixed duty step, switched and averaged RK2.
export function compareBuck(s){
 const L=s.L*1e-6,C=s.C*1e-6,R=s.R,T=10e-6,dt=T/100,step=10000,end=50000;
 const oldD=Math.round(100*5/24)/100, newD=s.d/100;
 let v=24*oldD,i=v/R,va=v,ia=i,all=[],zoom=[],minI=i;
 for(let k=0;k<=end;k++){
  const d=k<step?oldD:newD,on=k%100<Math.round(d*100),t=k*dt*1000;
  if(k%100===0)all.push({t,v,va,i,ia});
  if(k>=end-500)zoom.push({t,v,va,i,ia,gate:on?1:0});
  if(k===end)break;
  const advance=(i,v,u)=>{let a=(24*u-v)/L,b=(i-v/R)/C,im=i+a*dt/2,vm=v+b*dt/2;return [i+dt*(24*u-vm)/L,v+dt*(im-vm/R)/C]};
  [i,v]=advance(i,v,on?1:0);[ia,va]=advance(ia,va,Math.round(d*100)/100);minI=Math.min(minI,i);
 }
 const last=zoom.filter(x=>x.t>=4.99-1e-9);return {all,zoom,minI,ripple:Math.max(...last.map(x=>x.i))-Math.min(...last.map(x=>x.i)),vripple:Math.max(...last.map(x=>x.v))-Math.min(...last.map(x=>x.v))};
}

// Chapter 04: continuous ideal loop and unsaturated small-signal step.
// delay = transport delay of the control path (sensing + computation + PWM update), in seconds.
export function stabilityLab(s){
 const p={...base,...s},tau=p.delay||0,v=margins(p),P=p.vin*p.kp,I=p.vin*p.ki,A=p.L*p.C,B=p.L/p.R;
 // Routh-Hurwitz ignores the transport delay, so only trust it at tau = 0.
 const routh=p.ki===0?true:B*(1+P)>A*I;
 const stable=tau>0?(v.crossings.length>0&&v.crossings[0].pm>0):routh;
 const dt=1e-6,N=12000,dS=Math.round(tau/dt);
 let x=0,i=0,q=0,buf=[],out=[],diverged=false;
 let xi=0,ii=0,qi=0,outIdeal=[];
 for(let k=0;k<=N;k++){
  const r=k<1000?0:.2;
  if(k%20===0){out.push({t:k/1000,v:5+x,r:5+r});outIdeal.push({t:k/1000,v:5+xi,r:5+r});}
  if(Math.abs(x)>100||!Number.isFinite(x)||Math.abs(xi)>100||!Number.isFinite(xi)){diverged=true;break;}
  // real loop: what the controller computes now is applied dS samples later
  const u=p.kp*(r-x)+q;q+=p.ki*(r-x)*dt;
  buf.push(u);const ua=buf.length>dS?buf.shift():0;
  const di=(p.vin*ua-x)/p.L,dx=(i-x/p.R)/p.C,im=i+di*dt/2,xm=x+dx*dt/2;
  i+=((p.vin*ua-xm)/p.L)*dt;x+=((im-xm/p.R)/p.C)*dt;
  // ideal loop: zero control delay, same gains
  const ui=p.kp*(r-xi)+qi;qi+=p.ki*(r-xi)*dt;
  const dii=(p.vin*ui-xi)/p.L,dxi=(ii-xi/p.R)/p.C,iim=ii+dii*dt/2,xim=xi+dxi*dt/2;
  ii+=((p.vin*ui-xim)/p.L)*dt;xi+=((iim-xim/p.R)/p.C)*dt;
 }
 // Detect every sign-changing 0 dB crossing within plotted band.
 let phaseCross=[];for(let j=1;j<v.a.length;j++){let a=v.a[j-1],b=v.a[j];if((a.phase+180)*(b.phase+180)<0 || (b.phase===-180 && a.phase!==-180)){let f=-(a.phase+180)/(b.phase-a.phase);phaseCross.push(-(a.gain+f*(b.gain-a.gain)));}}
 return {...v,stable,out,outIdeal,diverged,phaseCross};
}

// Chapter 05: same load event, same initial equilibrium, sampled voltage PI or cascaded average current PI.
export function loadLab(s,mode){
 const dt=1e-6,Ts=10e-6,L=base.L,C=s.C*1e-6,R=1,rs=s.rs,step=1000,N=10000;
 const d0=(5+5*rs)/24;let v=5,i=5,q=d0,iv=0,ii=0,d=d0,out=[],minI=i;
 for(let k=0;k<=N;k++){
  const load=k>=step?s.load:0;
  if(k%10===0){
   const e=5-v;
   if(mode==='Voltage PI'){const u=q+s.kp*e;d=clamp(u,0,1);if(u===d||(u>d&&e<0)||(u<d&&e>0))q+=s.ki*Ts*e;}
   if(mode==='Cascaded PI'){
    const raw=5+iv+(s.kpo??1.5)*e,iref=clamp(raw,0,s.limit);if(raw===iref||(raw>iref&&e<0)||(raw<iref&&e>0))iv+=(s.kio??1e4)*Ts*e;
    const ec=iref-i,u=(v+rs*i)/24+(s.kpi??.3)*ec+ii;d=clamp(u,0,1);if(u===d||(u>d&&ec<0)||(u<d&&ec>0))ii+=(s.kii??1500)*Ts*ec;
   }
   out.push({t:k/1000,v,i,d:d*100,load:5+load});
  }
  if(k===N)break;
  const di=(24*d-v-rs*i)/L,dv=(i-v/R-load)/C,im=i+di*dt/2,vm=v+dv*dt/2;
  i+=dt*(24*d-vm-rs*im)/L;v+=dt*(im-vm/R-load)/C;minI=Math.min(minI,i);
 }
 return {out,minI};
}
export function loadMetrics(a){const b=a.filter(x=>x.t>=1),last=b.at(-1),bad=b.findLastIndex(x=>Math.abs(x.v-5)>.05+1e-10);return {dip:Math.max(0,5-Math.min(...b.map(x=>x.v))),peak:Math.max(...b.map(x=>x.i)),final:last.v,recovery:bad===b.length-1?null:bad<0?0:b[bad+1].t-1};}

// Chapter 07: 10 us sampled PI, midpoint integration, ideal synchronous average plant.
export function practicalLab(s,variant){
 const dt=1e-6,Ts=10e-6,L=base.L,C=base.C,limit=s.limit/100,soft=s.scenario==='Soft start',delay=s.scenario==='Delay'?(variant?s.delay:0):0,anti=s.scenario!=='Saturation'||variant===0;
 let v=soft?0:5,i=v,q=v/24,d=q,queue=[],out=[];
 for(let k=0;k<=12000;k++){
 const r=soft?(variant?5*Math.min(1,k/(s.ramp*1000)):5):s.scenario==='Delay'?(k<1000?5:5.2):(k<1000||k>=3000?5:12);
 if(k%10===0){const e=r-v,u=q+base.kp*e,c=clamp(u,0,limit);if(!anti||u===c||u>c&&e<0||u<c&&e>0)q+=s.ki*Ts*e;queue.push([k+delay,c]);}
 while(queue.length&&queue[0][0]<=k)d=queue.shift()[1];
 if(k%10===0)out.push({t:k/1000,v,i,d:d*100,q:q*100,r});
 if(k===12000)break;const a=(24*d-v)/L,b=(i-v)/C,im=i+a*dt/2,vm=v+b*dt/2;i+=dt*(24*d-vm)/L;v+=dt*(im-vm)/C;
 }return out;
}
