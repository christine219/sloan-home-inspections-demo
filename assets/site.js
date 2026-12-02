(()=>{'use strict';
const $=(q,root=document)=>root.querySelector(q),all=(q,root=document)=>[...root.querySelectorAll(q)];
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mail=(subject,body,to='christine@sloanhomeinspections.net')=>'mailto:'+to+'?'+new URLSearchParams({subject,body}).toString().replace(/\+/g,'%20');
const schedule='https://app.spectora.com/home-inspectors/sloan-home-inspections/schedule';
document.documentElement.classList.add('js-nav');
const menu=$('.menu-toggle'),links=$('#site-links'),toggles=all('.dropdown-toggle');
function closeMenus(except){toggles.forEach(b=>{if(b!==except){b.setAttribute('aria-expanded','false');document.getElementById(b.getAttribute('aria-controls')).hidden=true}})}
if(menu&&links){menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',open);links.classList.toggle('is-open',open);if(!open)closeMenus()});toggles.forEach(b=>b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')!=='true';closeMenus(b);b.setAttribute('aria-expanded',open);document.getElementById(b.getAttribute('aria-controls')).hidden=!open}));document.addEventListener('click',e=>{if(!e.target.closest('.nav-group'))closeMenus();if(!e.target.closest('.site-nav')){links.classList.remove('is-open');menu.setAttribute('aria-expanded','false')}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){const open=toggles.find(b=>b.getAttribute('aria-expanded')==='true');closeMenus();if(open)open.focus();else if(links.classList.contains('is-open')){links.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.focus()}}});links.addEventListener('click',e=>{if(e.target.closest('a')){closeMenus();links.classList.remove('is-open');menu.setAttribute('aria-expanded','false')}})}
// Filter the supplied service-region city guide without claiming an appointment is confirmed.
const cs=$('#city-search'),state=$('#city-state');
if(cs&&state){const cities=all('[data-city]');function filter(){let count=0;cities.forEach(b=>{b.hidden=!!(state.value&&b.dataset.state!==state.value)||!b.dataset.city.toLowerCase().includes(cs.value.trim().toLowerCase());if(!b.hidden)count++});all('.city-region').forEach(a=>a.hidden=!all('[data-city]',a).some(b=>!b.hidden));all('.state-cities').forEach(s=>s.hidden=!all('[data-city]',s).some(b=>!b.hidden));$('#city-count').textContent=count+' communities shown';$('#city-empty').hidden=count>0}cs.addEventListener('input',filter);state.addEventListener('change',filter);filter();cities.forEach(b=>b.addEventListener('click',()=>{cities.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const label=b.dataset.city+', '+b.dataset.state,region=b.dataset.region;$('#city-result').innerHTML='<strong>'+escape(label)+'</strong><p>'+escape(region)+' · Within our listed service region. Our team must confirm the exact property address, requested services, and appointment availability.</p><div class="actions"><a class="button" href="'+mail('Inspection availability in '+label,'Hello Sloan team,\nPlease confirm inspection availability for:\nCity: '+label+'\nFull street address and ZIP: \nProperty type: \nInspection services needed: \nPreferred date / closing deadline: \nName and phone: ')+'">Prepare coverage inquiry</a><a class="textlink" href="relocation-resources.html?state='+b.dataset.state+'">Explore '+b.dataset.state+' moving resources</a></div><p class="note">This opens an editable email draft in your mail app. Nothing is sent by this page.</p>'}))}
// A tailored scope checklist, with included services and property-specific considerations.
const sf=$('#service-form');
if(sf){const output=$('#service-result');function render(){const kind=$('#property-kind').value,purpose=kind==='building'?'building':kind==='selling'?'selling':kind==='warranty'?'warranty':'buying',checks=all('input:checked',sf).map(x=>x.value);const rec=[];const title=purpose==='selling'?'Pre-listing home inspection':purpose==='building'?'New construction checkpoints':purpose==='warranty'?'11-month warranty inspection':'Home inspection';rec.push([title,purpose==='building'?'Plan pre-slab, pre-drywall, final, and 11-month warranty inspections around your builder’s timeline.':purpose==='selling'?'Understand visible concerns and plan repairs before your home goes on the market.':purpose==='warranty'?'Document visible concerns before the applicable builder warranty deadline.':'Evaluate accessible systems and components within the agreed inspection scope.']);if(kind==='condo')rec.push(['Condo / condotel scope','Confirm unit access and which systems or common elements fall within the inspection scope.']);if(kind==='manufactured')rec.push(['Manufactured home foundation certification','Ask whether your lender requires an engineer’s permanent foundation certification. This is separate from the home inspection.']);const options={well:['Well water testing','Confirm the laboratory panel and collection timing; lender requirements vary.'],septic:['Septic inspection coordination','Sloan coordinates this separate service through Coastal Septic.'],sewer:['Sewer camera scope','See the reachable sewer line interior when safe access is available.'],air:['Air quality / mold assessment','Discuss the concern to plan an appropriate assessment or sampling scope.'],lead:['Lead testing','Ask our team about the property, surfaces, and testing scope.'],pool:['Pool inspection','Confirm that the pool and equipment are accessible and ready to operate.'],irrigation:['Irrigation inspection','Coordinate access and system operation with the team.'],loan:['Government-loan support','Share your lender’s written VA, FHA, or USDA checklist. These services are not automatically required for every loan.']};checks.forEach(c=>rec.push(options[c]));const body='Hello Sloan team,\nI would like to discuss this service checklist:\n'+rec.map(r=>'- '+r[0]).join('\n')+'\n\nProperty address: \nPreferred date / closing deadline: \nName and phone: ';output.innerHTML='<span class="status-pill">Your discussion checklist</span><h3>'+escape($('#property-kind').selectedOptions[0].textContent)+'</h3><ul>'+rec.map(r=>'<li><strong>'+r[0]+'</strong><br>'+r[1]+'</li>').join('')+'</ul><div class="callout"><strong>Included with your home inspection</strong><p>Thermal imaging is included with every home inspection. Gas detection is included when the home has gas utilities. No additional charge for these included services.</p></div><div class="service-suggestions">'+(!checks.includes('sewer')?'<div class="service-suggestion"><strong>Ask about our sewer scope inspections?</strong><p>A camera view can reveal visible concerns inside the accessible main sewer line.</p><button class="small-button" type="button" data-add-service="sewer">Add sewer scope</button> <a href="sewer-scopes.html">Learn more</a></div>':'')+(!checks.includes('air')?'<div class="service-suggestion"><strong>Ask about our indoor air quality services</strong><p>Our team can discuss an assessment or sampling plan for your home.</p><button class="small-button" type="button" data-add-service="air">Add air quality</button> <a href="services.html#air-quality">Learn more</a></div>':'')+'</div><div class="actions"><a class="button" href="'+mail('My inspection service checklist',body,'sloanhomeinspections@yahoo.com')+'">Discuss this checklist</a><a class="textlink" href="'+(purpose==='building'?'new-construction.html#checkpoint-planner':schedule)+'" '+(purpose==='building'?'':'target="_blank" rel="noopener"')+'>'+(purpose==='building'?'Plan construction checkpoints':'Open online scheduling')+'</a></div><p class="note">The email link opens a draft for you to review and send. Final scope and availability are confirmed by our team.</p>'}output.addEventListener('click',event=>{const button=event.target.closest('[data-add-service]');if(!button)return;const input=sf.querySelector('input[value="'+button.dataset.addService+'"]');if(input){input.checked=true;render()}});sf.addEventListener('change',render);sf.addEventListener('reset',()=>requestAnimationFrame(render));render()}
// Builder milestones drive recommendations; date calculations are planning reminders only.
const cf=$('#checkpoint-form');
if(cf){function render(){const stage=$('#build-stage').value,date=$('#build-date').value;const stages={slab:['Pre-Slab','Before concrete is poured','Contact the team while the under-slab plumbing, slab preparation, and vapor barrier remain visible. Coordinate directly with your builder before the pour.','pre-slab'],drywall:['Pre-Drywall','After rough-ins, before walls are closed','Ask your builder when framing, plumbing, electrical, and HVAC rough-ins will be ready and accessible. Arrange the inspection before insulation or drywall hides the relevant areas.','pre-drywall'],final:['Final Inspection','When the home is complete and ready to operate','Coordinate utilities, system readiness, access, and enough time to discuss findings with your builder before closing.','final-inspection'],warranty:['11-Month Warranty Inspection','Before the first-year warranty deadline','Schedule time to document visible concerns and submit them to your builder before the actual deadline in your written warranty.','warranty-inspection']};const r=stages[stage];let timing='';if(date){const d=new Date(date+'T12:00:00');if(Number.isFinite(d.getTime())){const fmt=x=>x.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});if(stage==='warranty'){const day=d.getDate(),next=new Date(d.getFullYear(),d.getMonth()+12,0).getDate();const target=new Date(d.getFullYear(),d.getMonth()+11,Math.min(day,next),12);timing='<p><strong>Planning reference:</strong> '+fmt(target)+' is about 11 months after the move-in date you entered. Confirm the actual warranty start and end dates with your builder.</p>'}else timing='<p><strong>Your planned closing:</strong> '+fmt(d)+'. Ask the team and builder to coordinate this checkpoint around construction readiness; this tool does not reserve a date.</p>'}}$('#checkpoint-result').innerHTML='<span class="status-pill">Next checkpoint to discuss</span><h3>'+r[0]+'</h3><strong>'+r[1]+'</strong><p style="margin-top:16px">'+r[2]+'</p>'+timing+'<div class="actions"><a class="button" href="'+mail('Plan my '+r[0],'Hello Sloan team,\nPlease help me plan a '+r[0]+'.\nProperty address: \nBuilder and contact: \n'+(stage==='warranty'?'Move-in date':'Planned closing date')+': '+date+'\nConstruction readiness: \nName and phone: ')+'">Coordinate with our team</a><a class="textlink" href="#'+r[3]+'">What this stage covers</a></div><p class="note">Your builder’s dates and system readiness determine timing. An email draft opens for your review; no appointment is booked here.</p>'}cf.addEventListener('change',render);render()}
// Save only checklist checks locally; addresses are not retained by the page.
const checks=all('[data-checklist-key]');if(checks.length){const key='sloan-moving-checklist-v1';let saved=[];try{saved=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(saved))saved=[]}catch{}checks.forEach((c,i)=>c.checked=saved.includes(i));function update(){const done=checks.flatMap((c,i)=>c.checked?[i]:[]);$('#move-progress').value=done.length;$('#move-progress-label').textContent=done.length+' of '+checks.length+' completed';try{localStorage.setItem(key,JSON.stringify(done))}catch{$('#move-progress-label').textContent+=' · progress lasts while this page is open'}}checks.forEach(c=>c.addEventListener('change',update));$('#reset-checklist').addEventListener('click',()=>{checks.forEach(c=>c.checked=false);update()});$('#print-checklist').addEventListener('click',()=>window.print());update()}
const region=$('#resource-region');if(region){const value=new URLSearchParams(location.search).get('state');if(['SC','NC'].includes(value)){region.value=value;region.dispatchEvent(new Event('change'))}}
})();

/* Inspection Services opens its submenu instead of navigating. */
(() => {
  const serviceMenu = document.getElementById('submenu-0');
  if (!serviceMenu) return;
  const control = document.querySelector('button[aria-controls="submenu-0"]');
  const label = control?.parentElement.querySelector('a[href="services.html"]');
  if (control && label) {
    control.classList.add('inspection-menu-heading');
    control.removeAttribute('aria-label');
    control.prepend(document.createTextNode(label.textContent.trim() + ' '));
    label.remove();
  }
  document.querySelectorAll('.page-location a[href="services.html"]').forEach(crumb => {
    const name = document.createElement('span');
    name.textContent = crumb.textContent;
    crumb.replaceWith(name);
  });
  for (const link of serviceMenu.querySelectorAll('a[href="government-backed-loans.html"]')) {
    const program = link.textContent.trim().split(' ')[0];
    if (['VA','FHA','USDA'].includes(program)) {
      link.href = program.toLowerCase() + '-inspection-support.html';
      if (location.pathname.replace(/\.html$/, '') === new URL(link.href).pathname.replace(/\.html$/, '')) link.setAttribute('aria-current','page');
    }
  }
  serviceMenu.querySelector('a[href="sewer-scopes.html"]')?.closest('li')?.remove();
  const additional = serviceMenu.querySelector('a[href="additional-inspections.html"]');
  if (additional) additional.textContent = 'Additional Services';
})();

/* Connect the cutaway to the digital inspection report. */
(() => {
  for (const link of document.querySelectorAll('.inspection-detail-intro .actions a')) {
    if (link.textContent.trim().toLowerCase() !== 'schedule now') continue;
    const actions = link.parentElement;
    link.remove();
    if (!actions.childElementCount) actions.remove();
  }
  const explorer = document.querySelector('.house-explorer');
  if (!explorer) return;
  const hint = explorer.querySelector('.house-hint');
  if (hint) hint.textContent = 'Explore the same rooms and systems you’ll find in your inspection report.';
  const detail = explorer.querySelector('.house-detail');
  if (detail) {
    const label = document.createElement('div');
    label.className = 'eyebrow';
    label.textContent = 'In your inspection report';
    detail.prepend(label);
  }
})();
