// Visibility-graph routing in the suitcase's configuration space.
((root,factory) => {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SuitcaseRoute = api;
})(typeof window !== 'undefined' ? window : this,() => {
  const distance = (a,b) => Math.hypot(b.x-a.x,b.y-a.y);
  const footprint = {x:40,y:52};
  const bodyFootprint = {x:34,y:46};
  const padding = pad => typeof pad === 'number' ? {x:pad,y:pad} : pad;
  const inflate = (obstacles,pad) => { const p=padding(pad);return obstacles.map(r=>({x:r.x-p.x,y:r.y-p.y,w:r.w+2*p.x,h:r.h+2*p.y})); };
  const inside = (p,r) => p.x>r.x+1e-7 && p.x<r.x+r.w-1e-7 && p.y>r.y+1e-7 && p.y<r.y+r.h-1e-7;
  function clearSegment(a,b,rects) {
    return !rects.some(r => {
      // Intersect the segment with the open rectangle; travelling along an
      // already-padded boundary is safe and is needed for corner waypoints.
      let low=0,high=1;
      for (const [key,min,max] of [['x',r.x+1e-7,r.x+r.w-1e-7],['y',r.y+1e-7,r.y+r.h-1e-7]]) {
        const delta=b[key]-a[key];
        if (Math.abs(delta)<1e-10) { if (a[key]<=min || a[key]>=max) return false; }
        else {
          const u=(min-a[key])/delta,v=(max-a[key])/delta;
          low=Math.max(low,Math.min(u,v));high=Math.min(high,Math.max(u,v));
          if (low>=high) return false;
        }
      }
      return low<high;
    });
  }
  function validPoint(point,obstacles,{width=800,height=480,clearance=footprint}={}) {
    const pad=padding(clearance);
    return Number.isFinite(point.x) && Number.isFinite(point.y)
      && point.x>=pad.x-1e-7 && point.x<=width-pad.x+1e-7 && point.y>=pad.y-1e-7 && point.y<=height-pad.y+1e-7
      && !inflate(obstacles,clearance).some(r=>inside(point,r));
  }
  function planRoute(start,goal,obstacles,options={}) {
    const {width=800,height=480,clearance=footprint}=options;
    if (!validPoint(start,obstacles,{width,height,clearance}) || !validPoint(goal,obstacles,{width,height,clearance})) return null;
    const rects=inflate(obstacles,clearance),points=[start,goal];
    rects.forEach(r=>[{x:r.x,y:r.y},{x:r.x+r.w,y:r.y},{x:r.x+r.w,y:r.y+r.h},{x:r.x,y:r.y+r.h}].forEach(p=>{
      if (validPoint(p,obstacles,{width,height,clearance})) points.push(p);
    }));
    const costs=points.map(()=>Infinity),previous=points.map(()=>-1),visited=new Set();costs[0]=0;
    for (let n=0;n<points.length;n++) {
      let u=-1;
      points.forEach((_,i)=>{if(!visited.has(i) && (u<0 || costs[i]<costs[u]))u=i;});
      if (u<0 || !Number.isFinite(costs[u])) return null;
      if (u===1) break;
      visited.add(u);
      points.forEach((point,v)=>{
        if (visited.has(v) || v===u || !clearSegment(points[u],point,rects)) return;
        const cost=costs[u]+distance(points[u],point);
        if(cost<costs[v]){costs[v]=cost;previous[v]=u;}
      });
    }
    if (!Number.isFinite(costs[1])) return null;
    const route=[];
    for(let i=1;i!==-1;i=previous[i]) route.unshift(points[i]);
    return route;
  }
  function roundedRoute(route,obstacles,{bodyClearance=bodyFootprint}={}) {
    const blocked=inflate(obstacles,bodyClearance),samples=[{...route[0]}];
    let d=`M${route[0].x} ${route[0].y}`;
    const lineTo=p=>{samples.push(p);d+=` L${p.x} ${p.y}`;};
    for(let i=1;i<route.length-1;i++) {
      const a=route[i-1],b=route[i],c=route[i+1];
      const radius=Math.min(22,distance(a,b)/3,distance(b,c)/3);
      if (radius<.01) {lineTo(b);continue;}
      const entry={x:b.x+(a.x-b.x)*radius/distance(a,b),y:b.y+(a.y-b.y)*radius/distance(a,b)};
      const exit={x:b.x+(c.x-b.x)*radius/distance(b,c),y:b.y+(c.y-b.y)*radius/distance(b,c)};
      const arc=[];
      for(let k=0;k<=24;k++){const t=k/24,s=1-t;arc.push({x:s*s*entry.x+2*s*t*b.x+t*t*exit.x,y:s*s*entry.y+2*s*t*b.y+t*t*exit.y});}
      const safe=clearSegment(samples.at(-1),entry,blocked) && arc.every((p,k)=>!blocked.some(r=>inside(p,r)) && (!k || clearSegment(arc[k-1],p,blocked)));
      if (!safe) {lineTo(b);continue;}
      lineTo(entry);samples.push(...arc.slice(1));d+=` Q${b.x} ${b.y} ${exit.x} ${exit.y}`;
    }
    lineTo(route.at(-1));
    const lengths=[0];for(let i=1;i<samples.length;i++)lengths.push(lengths.at(-1)+distance(samples[i-1],samples[i]));
    return {d,samples,lengths,length:lengths.at(-1)};
  }
  function planApproach(start,phone,obstacles,options={}) {
    const radius=options.stoppingDistance ?? 82;
    if (!validPoint(phone,obstacles,options)) return null;
    if (distance(start,phone)<=radius) return [start];
    const facing=Math.atan2(start.y-phone.y,start.x-phone.x);
    const {width=800,height=480,clearance=footprint}=options;
    const pad=padding(clearance);
    const rects=inflate(obstacles,clearance);
    const angles=[facing,...Array.from({length:32},(_,i)=>i*Math.PI/16)];
    // For each possible final corner, include its closest point on the phone's
    // stopping circle; a fixed set of compass directions can miss that minimum.
    rects.forEach(r=>[{x:r.x,y:r.y},{x:r.x+r.w,y:r.y},{x:r.x,y:r.y+r.h},{x:r.x+r.w,y:r.y+r.h}].forEach(p=>angles.push(Math.atan2(p.y-phone.y,p.x-phone.x))));
    // Include exact intersections with free-space boundaries so a narrow gap
    // is not missed between the evenly spaced docking candidates.
    for(const x of [pad.x,width-pad.x,...rects.flatMap(r=>[r.x,r.x+r.w])]) {
      const value=(x-phone.x)/radius;
      if(Math.abs(value)<=1){const a=Math.acos(value);angles.push(a,-a);}
    }
    for(const y of [pad.y,height-pad.y,...rects.flatMap(r=>[r.y,r.y+r.h])]) {
      const value=(y-phone.y)/radius;
      if(Math.abs(value)<=1){const a=Math.asin(value);angles.push(a,Math.PI-a);}
    }
    let best=null,bestLength=Infinity;
    for (const angle of angles) {
      const goal={x:phone.x+Math.cos(angle)*radius,y:phone.y+Math.sin(angle)*radius};
      if(!validPoint(goal,obstacles,options) || !clearSegment(goal,phone,inflate(obstacles,bodyFootprint)))continue;
      const path=planRoute(start,goal,obstacles,options);if(!path)continue;
      const length=roundedRoute(path,obstacles).length;
      if(length<bestLength){best=path;bestLength=length;}
    }
    return best;
  }
  return {distance,inflate,inside,clearSegment,validPoint,planRoute,planApproach,roundedRoute};
});
