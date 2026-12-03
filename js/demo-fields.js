// Illustrative geometries for the fixed demo recordings. View controls change the drawing only.
window.AgentomeFields = (() => {
  'use strict';

  const tau = 2 * Math.PI;
  const { sin, cos, exp, sqrt } = Math;
  const param = (label, min, max, step, initial, unit = '') => ({label, min, max, step, initial, unit});
  const palettes = {
    plasma: [256, 313, 186], fluid: [192, 159, 226], matter: [300, 288, 311],
    omics: [276, 158, 330], bci: [193, 259, 327], finance: [16, 35, 30],
  };
  const fields = {
    tokamak: [torus, 'Flux surfaces and helical winding', param('Elongation', 1, 2.2, .1, 1.5), param('Winding turns', 2, 10, 1, 5)],
    frc: [torus, 'Axial shells and closed flux contours', param('Axial stretch', 1, 2, .1, 1.5), param('Shell spacing', .6, 1.4, .1, 1)],
    pore: [flow, 'Streamlines through a constriction', param('Throat width', .25, .8, .05, .45), param('Bend amplitude', 0, .6, .05, .2)],
    wake: [flow, 'Alternating vortices in a wake', param('Vortex spacing', .55, 1.15, .05, .8), param('Wake amplitude', .2, .8, .05, .55)],
    bond: [matter, 'Orbital clouds and nuclear centers', param('Orbital radius', .3, .8, .05, .55), param('View angle', -45, 45, 5, 15, '°')],
    dimer: [matter, 'Two sites with an intersite link', param('Site spacing', .65, 1.45, .05, 1), param('View angle', -45, 45, 5, 20, '°')],
    flux: [matter, 'Lattice sites and link flux', param('Site count', 3, 9, 1, 6), param('View angle', -45, 45, 5, 15, '°')],
    atlas: [cells, 'Synthetic cell groups in projection', param('Cluster separation', .5, 1.5, .1, 1), param('Point spread', .5, 1.5, .1, 1)],
    response: [cells, 'Synthetic response by cell group', param('Group separation', .5, 1.5, .1, 1), param('Point spread', .5, 1.5, .1, .9)],
    eeg: [signals, 'Stacked synthetic EEG channels', param('Visible channels', 8, 64, 8, 32), param('Display gain', .5, 2, .1, 1)],
    replay: [signals, 'Synthetic oscillations and envelopes', param('Visible channels', 8, 64, 8, 24), param('Display gain', .5, 2, .1, 1.1)],
    regime: [terrain, 'Layered illustrative volatility profiles', param('Profile spread', .5, 1.5, .1, 1), param('Vertical scale', .5, 1.6, .1, 1)],
    portfolio: [terrain, 'Candidate scores across synthetic profiles', param('Profile spread', .5, 1.5, .1, 1), param('Vertical scale', .5, 1.6, .1, 1)],
    strategy: [terrain, 'Layered illustrative window returns', param('Profile spread', .5, 1.5, .1, 1), param('Vertical scale', .5, 1.6, .1, 1)],
  };

  function curve(n, sample) {
    return Array.from({length: n + 1}, (_, i) => sample(i / n));
  }
  function stroke(ctx, points, color, width = 1) {
    ctx.beginPath();
    points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function spot(ctx, [x,y], r, hue, alpha = 1) {
    ctx.fillStyle = 'hsla(' + hue + ',100%,76%,' + alpha + ')';
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fill();
  }
  function halo(ctx, x, y, rx, ry, hue, opacity) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(rx,ry);
    const light = ctx.createRadialGradient(0,0,0,0,0,1);
    light.addColorStop(0, 'hsla(' + hue + ',100%,60%,' + opacity + ')');
    light.addColorStop(1, 'hsla(' + hue + ',95%,40%,0)');
    ctx.fillStyle = light;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  function ink(hue, light, alpha = 1) {
    return 'hsla(' + hue + ',95%,' + light + '%,' + alpha + ')';
  }
  // A repeatable cloud keeps the same points identifiable when scrubbing the recording.
  function noise(i) {
    const x = sin(i * 127.1 + 5.3) * 43758.5453;
    return x - Math.floor(x);
  }

  function torus(s) {
    const {ctx, key, a, b, t, value, detail, hues} = s;
    const frc = key === 'frc';
    if (frc) {
      for (let i = 0; i < Math.round(24 * detail); i++) {
        const f = (i + 1) / (Math.round(24 * detail) + 1);
        const shape = curve(160, q => {
          const u = q * tau;
          const x = cos(u) * (68 + 48 * f) * a;
          const y = sin(u) * (19 + 68 * f) * b * (.75 + .28 * value) * (1 - .34 * cos(2*u));
          return [x - .17 * y, y + .12 * x];
        });
        stroke(ctx, shape, ink(253 + f * 71, 53 + f * 19, .8), 1.3);
        spot(ctx, shape[Math.floor(((t + f * .7) % 1) * 160)], 2, hues[2]);
      }
      halo(ctx,0,0,205,58,288,.24);
      return;
    }

    const nu = Math.round(86 * sqrt(detail)), nv = Math.round(36 * sqrt(detail));
    const major = 154, minor = 39 + value * 12;
    function vertex(u, v) {
      const ring = major + minor * cos(v);
      const x = ring*cos(u), depth = ring*sin(u), z = minor*a*sin(v);
      const y = depth*.62 - z*.785;
      return [x*.97 - y*.22, x*.22 + y*.97, depth*.785 + z*.62];
    }
    const grid = Array.from({length: nu}, (_,i) => curve(nv, f => vertex(i*tau/nu,f*tau)));
    const faces = [];
    for (let i=0; i<nu; i++) {
      for (let j=0; j<nv; j++) {
        const next = grid[(i+1)%nu];
        const p = [grid[i][j], next[j], next[j+1], grid[i][j+1]];
        const u = (i+.5)*tau/nu, v = (j+.5)*tau/nv;
        const facing = Math.max(0, sin(u)*cos(v)*.785 + sin(v)*.62);
        const band = .5 + .5*cos(v - b*u + t*tau);
        const hot = Math.pow(band, 5);
        const filament = Math.pow(.5 + .5*cos(4*(v-b*u)), 8);
        faces.push({p, z:p.reduce((sum,q) => sum + q[2], 0),
          hue:244 + 66*band + 14*sin(u), light:10 + facing*23 + hot*24 + filament*8,
          mesh:i%4===0 || j%4===0, streak:hot>.87});
      }
    }
    faces.sort((l,r) => l.z-r.z);
    for (const {p,hue,light,mesh,streak} of faces) {
      ctx.beginPath();
      for (let i=0; i<4; i++) i ? ctx.lineTo(p[i][0],p[i][1]) : ctx.moveTo(p[i][0],p[i][1]);
      ctx.closePath();
      ctx.fillStyle = ink(hue,light);
      ctx.fill();
      ctx.strokeStyle = ink(hue,light+3);
      ctx.lineWidth = .65;
      ctx.stroke();
      if (mesh || streak) stroke(ctx,[p[0],p[1]],ink(streak?306:260,streak?83:72,streak ? .91 : .68),streak?1.1:.75);
      if (mesh) stroke(ctx,[p[0],p[3]],ink(192,75,.53),.75);
    }
  }

  function flow({ctx,key,a,b,t,value,detail,hues}) {
    const pore = key==='pore', count=Math.round(64*detail);
    for (let i=0; i<count; i++) {
      const row=2*i/(count-1)-1;
      const pts=curve(170, f => {
        const x=(f-.5)*450, wave=sin(9*f-3*t);
        let y;
        if (pore) {
          const throat=1-(1-a)*exp(-Math.pow((f-.5)*5,2));
          y=105*row*throat + 65*b*wave + 5*sin(row*5+8*f+t*4);
        } else {
          const wake=1-exp(-Math.max(0,f-.18)*7);
          const angle=(f-.17)*15/a - t*4 + row*3;
          y=86*row + wake*b*(55*sin(angle)+19*sin(2*angle+row*4))*(.75+.4*value);
          return [x + wake*(1-row*row)*22*cos(angle), y];
        }
        return [x,y];
      });
      const h = hues[0]+row*49;
      stroke(ctx,pts,ink(h,57+14*cos(row*6),.72),1.1);
      const particle=Math.floor(((t*.8+noise(i))%1)*170);
      stroke(ctx,pts.slice(particle, particle+5),ink(h,84,.9),1.8);
    }
  }

  function matter({ctx,key,a,b,t,value,detail,hues}) {
    const angle=b*Math.PI/180;
    const proj=(x,y,z) => [x*cos(angle)+z*sin(angle), y+.28*(z*cos(angle)-x*sin(angle))];
    const n = key==='flux'?a:2;
    const dist = key==='flux'?365/(n-1):key==='bond'?125+82*t:169*a;
    const centers=Array.from({length:n},(_,i) => (i-(n-1)/2)*dist);
    for (let i=1;i<n;i++) {
      const prev=centers[i-1], next=centers[i];
      for (let k=0;k<Math.round(22*detail);k++) {
        const fraction=k/Math.round(22*detail);
        const phi=fraction*tau;
        stroke(ctx,curve(78,f=>{
          const r=sin(Math.PI*f)*(key==='flux'?19:33)*(.6+value);
          return proj(prev+f*(next-prev), r*sin(phi+5*f+t*2), r*cos(phi+5*f+t*2));
        }),ink(hues[2]+12*fraction,67,.65),1);
      }
    }
    centers.forEach((x0,i)=>{
      const radius=key==='bond'?145*a:key==='flux'?16:52;
      const h=i%2?hues[1]:hues[0], [cx,cy]=proj(x0,0,0);
      halo(ctx,cx,cy,2*radius,1.7*radius,h,.39);
      for (let band=1;band<=3;band++) {
        const r=radius*(.61+.17*band);
        stroke(ctx,curve(90,f=>proj(x0+r*cos(f*tau),r*.74*sin(f*tau),r*.35*cos(f*tau+band))),
          ink(h,68,.32),.8);
      }
      for (let k=0; k<Math.round(1050*detail/(key==='flux'?3:1)); k++) {
        const v=noise(k+1)*2-1, u=noise(k+223)*tau + .45*t;
        const r=radius*Math.pow(noise(k+72),.65)*(1+.17*sin(2*u));
        const ring=r*sqrt(1-v*v);
        spot(ctx,proj(x0+ring*cos(u),r*v,ring*sin(u)),.5+noise(k+7),h,.7);
      }
      spot(ctx,[cx,cy],key==='flux'?3.5:5,h,1);
    });
  }

  function cells({ctx,key,a,b,t,value,detail,hues}) {
    const centers=[[-120,-47],[2,-72],[111,-37],[-62,62],[67,57]];
    centers.forEach(([cx,cy],j)=>{
      const h=[hues[0],hues[1],hues[2],199,44][j];
      const x0=cx*a, y0=cy*a + (key==='response'?16*sin(t*tau+j):0);
      const radius=(29+7*cos(5*t+j)) * b;
      halo(ctx,x0,y0,2*radius,1.6*radius,h,.27);
      const n=Math.round((200+70*sin(j+value*2))*detail);
      for (let i=0; i<n; i++) {
        const k=i+j*700;
        const r=Math.min(2.1,sqrt(-2*Math.log(.001+.999*noise(k+11))))*radius;
        const theta=noise(k+57)*tau;
        const x=r*cos(theta), y=r*sin(theta)*.7;
        spot(ctx,[x0+x+.3*y,y0+y-.24*x],1+noise(k+94)*1.6,h,.44+.5*noise(k+34));
      }
    });
  }

  function signals({ctx,key,a,b,t,value,detail,hues}) {
    const n=a, segments=Math.round(200*detail);
    for (let i=0;i<n;i++) {
      const z=i/(n-1), y0=(z-.5)*187, h=hues[0]+z*107;
      const line=curve(segments,f=>{
        const ph=f*tau, env=.35 + .75*exp(-Math.pow((f-(.25+.5*t))*4,2));
        const freq=key==='eeg'?7:10;
        const wave=sin(freq*ph+z*5+t*2)+.5*sin(ph*3-z*7)+.23*sin(ph*24+9*z);
        return [(f-.5)*410 + (z-.5)*35,y0 + b*(6+4*value)*env*wave];
      });
      stroke(ctx,line,ink(h,56+z*19,.85),1.05);
      spot(ctx,line[Math.round(t*segments)],1.9,h);
    }
  }

  function terrain({ctx,key,a,b,t,detail,samples,low,high,hues}) {
    const rows=Math.round(32*detail), span=high-low || 1;
    let previous = null;
    for (let i=0;i<rows;i++) {
      const z=i/(rows-1);
      const points=curve(120,f=>{
        const position=f*(samples.length-1), idx=Math.floor(position);
        const v=samples[idx]+(samples[Math.min(idx+1,samples.length-1)]-samples[idx])*(position-idx);
        const ridge=(v-low)/span;
        const relief=key==='strategy'?.12:.07;
        const level=ridge*(.55+.45*cos(2*(z-.5)))+relief*sin(11*f+6*z);
        return [(f-.5)*345 + (z-.5)*90*a,(z-.5)*110*a + (f-.5)*30 - (level-.5)*128*b];
      });
      if (previous) {
        ctx.beginPath();
        points.forEach(([x,y],j) => j ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
        for (let j=previous.length-1;j>=0;j--) ctx.lineTo(previous[j][0],previous[j][1]);
        ctx.closePath();
        ctx.fillStyle=ink(hues[0]+z*(hues[1]-hues[0]),14,.75);
        ctx.fill();
      }
      previous=points;
      stroke(ctx,points,ink(hues[0]+z*(hues[1]-hues[0]),52+z*18,.88),1.2);
      spot(ctx,points[Math.round(t*120)],2.6,hues[2]);
    }
  }

  function draw(canvas, state) {
    const box=canvas.getBoundingClientRect(), w=box.width, h=box.height;
    if (!w || !h) return;
    const ratio=Math.min(window.devicePixelRatio || 1,2);
    const width=Math.round(w*ratio), height=Math.round(h*ratio);
    if (canvas.width!==width || canvas.height!==height) {canvas.width=width; canvas.height=height;}
    const ctx=canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    const hues=palettes[state.sector];
    halo(ctx,w*.5,h*.5,w*.55,h*.57,hues[0],.17);
    const scale=Math.min(w/500,h/(state.key==='tokamak' ? 365 : 320));
    ctx.translate(w/2,h/2);
    ctx.scale(scale,scale);
    fields[state.key][0]({...state,ctx,hues});
  }

  return {fields, draw};
})();
