(()=>{
  const communities=[
    ['Conway','SC',33.836,-79.048,'Grand Strand'],
    ['Myrtle Beach','SC',33.689,-78.886,'Grand Strand'],
    ['North Myrtle Beach','SC',33.816,-78.680,'Grand Strand'],
    ['Carolina Forest','SC',33.780,-78.980,'Grand Strand'],
    ['Socastee','SC',33.683,-79.000,'Grand Strand'],
    ['Surfside Beach','SC',33.606,-78.973,'Grand Strand'],
    ['Garden City','SC',33.592,-79.009,'Grand Strand'],
    ['Murrells Inlet','SC',33.551,-79.044,'Grand Strand'],
    ['Little River','SC',33.873,-78.614,'Grand Strand'],
    ['Longs','SC',33.937,-78.735,'Grand Strand'],
    ['Loris','SC',34.056,-78.890,'Grand Strand'],
    ['Aynor','SC',33.999,-79.199,'Grand Strand'],
    ['Florence','SC',34.195,-79.762,'Pee Dee & inland'],
    ['Darlington','SC',34.300,-79.876,'Pee Dee & inland'],
    ['Hartsville','SC',34.375,-80.073,'Pee Dee & inland'],
    ['Marion','SC',34.178,-79.400,'Pee Dee & inland'],
    ['Mullins','SC',34.2043,-79.2549,'Pee Dee & inland'],
    ['Pamplico','SC',33.9957,-79.5705,'Pee Dee & inland'],
    ['Coward','SC',33.9771,-79.7506,'Pee Dee & inland'],
    ['Scranton','SC',33.9173,-79.7441,'Pee Dee & inland'],
    ['Lake City','SC',33.8677,-79.7539,'Pee Dee & inland'],
    ['Kingstree','SC',33.6672,-79.8287,'Pee Dee & inland'],
    ['Johnsonville','SC',33.8151,-79.4441,'Pee Dee & inland'],
    ['Hemingway','SC',33.7530,-79.4462,'Pee Dee & inland'],
    ['Dillon','SC',34.417,-79.372,'Pee Dee & inland'],
    ['Cheraw','SC',34.697,-79.884,'Pee Dee & inland'],
    ['Camden','SC',34.247,-80.608,'Pee Dee & inland'],
    ['Georgetown','SC',33.376,-79.294,'Southern coast'],
    ['Pawleys Island','SC',33.433,-79.121,'Southern coast'],
    ['Wilmington','NC',34.226,-77.944,'Southeastern North Carolina'],
    ['Leland','NC',34.256,-78.043,'Southeastern North Carolina'],
    ['Calabash','NC',33.890,-78.568,'Southeastern North Carolina'],
    ['Carolina Shores','NC',33.910,-78.580,'Southeastern North Carolina'],
    ['Sunset Beach','NC',33.880,-78.510,'Southeastern North Carolina'],
    ['Ocean Isle Beach','NC',33.890,-78.426,'Southeastern North Carolina'],
    ['Shallotte','NC',33.973,-78.385,'Southeastern North Carolina'],
    ['Supply','NC',34.0177,-78.2675,'Southeastern North Carolina'],
    ['Bolivia','NC',34.0702,-78.1475,'Southeastern North Carolina'],
    ['Winnabow','NC',34.1493,-78.0936,'Southeastern North Carolina'],
    ['Belville','NC',34.2191,-77.9976,'Southeastern North Carolina'],
    ['Tabor City','NC',34.1535,-78.8736,'Southeastern North Carolina'],
    ['Southport','NC',33.921,-78.020,'Southeastern North Carolina'],
    ['Whiteville','NC',34.339,-78.703,'Southeastern North Carolina']
  ];
  const major=['Conway','Myrtle Beach','North Myrtle Beach','Florence','Georgetown','Wilmington','Leland','Southport','Whiteville'];
  const overviewLabels={'Florence':'left','Conway':'top','Myrtle Beach':'bottom','Georgetown':'bottom','Wilmington':'left'};
  const extraLabels={'Marion':'top','Whiteville':'top','Shallotte':'right','Leland':'top','North Myrtle Beach':'right','Southport':'bottom'};
  const corridorLabels={'Kingstree':'bottom','Lake City':'left','Scranton':'right','Coward':'top','Hemingway':'bottom','Johnsonville':'top','Tabor City':'top','Supply':'bottom','Bolivia':'left','Winnabow':'right','Belville':'bottom','Pamplico':'left','Aynor':'top','Mullins':'top'};
  const labelDirections={...overviewLabels,...corridorLabels,...extraLabels};
  const svgNS='http://www.w3.org/2000/svg';
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const touches=(a,b,gap)=>a.x<b.x+b.w+gap&&a.x+a.w+gap>b.x&&a.y<b.y+b.h+gap&&a.y+a.h+gap>b.y;
  const majorEl=document.getElementById('coverage-major-cities');
  const allEl=document.getElementById('coverage-all-cities');
  const status=document.getElementById('coverage-city-status');
  const mapEl=document.getElementById('coverage-live-map');
  if(!majorEl||!allEl||!status||!mapEl)return;
  const byName=new Map(communities.map(item=>[item[0],item]));
  const buttons=[];
  let map=null;
  const markers=new Map();
  function select(item){
    const [name,state,lat,lon]=item;
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.city===name)));
    status.textContent=`${name}, ${state} is shown on the map. Call our team to confirm service for your exact property address.`;
    if(map){map.setView([lat,lon],10,{animate:true});markers.get(name)?.openPopup()}
  }
  function cityButton(item, compact=false){
    const [name,state]=item;
    const button=document.createElement('button');
    button.type='button';button.className=compact?'coverage-directory-button':'coverage-city-button';button.textContent=compact?name:`${name}, ${state}`;
    if(compact)button.setAttribute('aria-label',`Locate ${name}, ${state}`);
    button.dataset.city=name;button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>select(item));
    buttons.push(button);
    return button;
  }
  for(const name of major)majorEl.append(cityButton(byName.get(name)));
  for(const [group,state] of [['Grand Strand','SC'],['Pee Dee & inland','SC'],['Southern coast','SC'],['Southeastern North Carolina','NC']]){
    const heading=document.createElement('h4');heading.textContent=group;allEl.append(heading);
    const list=document.createElement('ul');
    for(const item of communities.filter(item=>item[4]===group&&item[1]===state)){
      const li=document.createElement('li');li.append(cityButton(item,true));list.append(li);
    }
    allEl.append(list);
  }
  if(typeof L==='undefined'){status.textContent='The interactive map is unavailable. Use the city list and call our team to confirm your address.';return}
  try{
    mapEl.style.display='block';
    document.getElementById('coverage-map-fallback').style.display='none';
    map=L.map(mapEl,{scrollWheelZoom:false});
    const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
    const bounds=[];
    const labelLayer=document.createElement('div');
    labelLayer.className='coverage-label-layer';
    labelLayer.setAttribute('aria-hidden','true');
    const leaders=document.createElementNS(svgNS,'svg');
    labelLayer.append(leaders);
    map.getPane('mapPane').append(labelLayer);
    const labels=[];
    for(const item of communities){
      const [name,state,lat,lon]=item;
      const icon=L.divIcon({className:'',html:`<span class="coverage-dot ${state.toLowerCase()}"></span>`,iconSize:[17,17],iconAnchor:[8,8]});
      const marker=L.marker([lat,lon],{icon,keyboard:true,title:`${name}, ${state}`}).addTo(map);
      const label=document.createElement('span');
      label.className='coverage-major-label coverage-town-label';
      label.textContent=name;
      labelLayer.append(label);
      labels.push({name,label,location:[lat,lon]});
      marker.bindPopup(`<strong>${name}, ${state}</strong><br>Contact Sloan to confirm availability at the exact address.`);
      marker.on('click',()=>select(item));markers.set(name,marker);bounds.push([lat,lon]);
    }
    map.fitBounds(bounds,{padding:[26,26]});
    let scheduled=false;
    function layoutLabels(){
      scheduled=false;
      if(!map)return;
      const {x:width,y:height}=map.getSize(), used=[], lines=[];
      if(width<1||height<1)return;
      const origin=map.containerPointToLayerPoint([0,0]);
      Object.assign(labelLayer.style,{width:`${width}px`,height:`${height}px`,transform:`translate(${origin.x}px,${origin.y}px)`});
      const points=labels.map(item=>{
        const dot=map.latLngToContainerPoint(item.location);
        const el=item.label;
        return {...item,dot,w:el.offsetWidth,h:el.offsetHeight};
      });
      const nearby=points.filter(({dot})=>dot.x>=0&&dot.x<=width&&dot.y>=0&&dot.y<=height);
      const dots=nearby.map(({dot})=>({x:dot.x-7,y:dot.y-7,w:14,h:14}));
      const controls=[{x:3,y:3,w:42,h:80},{x:width-160,y:height-19,w:160,h:19}];
      for(const {label} of points)label.style.visibility='hidden';
      for(const {dot,name,label,w,h} of nearby.sort((a,b)=>b.w-a.w)){
        const {x,y}=dot, g=10;
        const adjacent={top:[x-w/2,y-h-g],bottom:[x-w/2,y+g],left:[x-w-g,y-h/2],right:[x+g,y-h/2]};
        const inFrame=r=>r.x>=3&&r.y>=3&&r.x+r.w<=width-3&&r.y+r.h<=height-3;
        const clear=r=>inFrame(r)&&!used.some(q=>touches(r,q,3))&&!dots.some(q=>touches(r,q,1))&&!controls.some(q=>touches(r,q,2));
        let best;
        for(const side of [...new Set([labelDirections[name]||'top','top','bottom','left','right'])]){
          const [x,y]=adjacent[side],r={x,y,w,h};
          if(clear(r)){best=r;break}
        }
        if(!best){
          let score=Infinity;
          for(let y0=4;y0+h<=height-4;y0+=8)for(let x0=4;x0+w<=width-4;x0+=8){
            const d=(x0+w/2-x)**2+(y0+h/2-y)**2;
            if(d>=score)continue;
            const r={x:x0,y:y0,w,h};
            if(clear(r)){best=r;score=d}
          }
        }
        // If a tiny map runs out of space, keep its names shown rather than leaving unlabeled dots.
        best??={x:clamp(x+g,2,width-w-2),y:clamp(y-h/2,2,height-h-2),w,h};
        used.push(best);
        label.style.transform=`translate(${Math.round(best.x)}px,${Math.round(best.y)}px)`;
        label.style.visibility='visible';
        const x2=clamp(x,best.x,best.x+w), y2=clamp(y,best.y,best.y+h);
        if(Math.hypot(x2-x,y2-y)>5){
          const line=document.createElementNS(svgNS,'line');
          for(const [prop,value] of Object.entries({x1:x,y1:y,x2,y2}))line.setAttribute(prop,value);
          lines.push(line);
        }
      }
      leaders.replaceChildren(...lines);
    }
    const relayout=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(layoutLabels)}};
    map.on('move zoom moveend zoomend resize',relayout);
    relayout();
    let failures=0, basemapLoaded=false;
    tiles.on('tileload',()=>{basemapLoaded=true});
    tiles.on('tileerror',()=>{
      if(++failures===6&&!basemapLoaded)status.textContent='The base map is unavailable. Town labels and location dots are still interactive.';
    });
  }catch{
    if(map)map.remove();map=null;mapEl.style.display='none';
    document.getElementById('coverage-map-fallback').style.display='block';
    status.textContent='The interactive map is unavailable. Use the supplied coverage map and city list.';
  }
})();
