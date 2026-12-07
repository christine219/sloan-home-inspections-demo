(()=>{'use strict';
const form=document.getElementById('address-form');if(!form)return;
const input=document.getElementById('move-address'),status=document.getElementById('address-status'),output=document.getElementById('location-results'),choices=document.getElementById('address-matches'),btn=document.getElementById('address-submit');
const horrySchoolURL='https://www.horrycountyschools.net/about-hcs/our-schools';
const horryZoneMap='https://hcsd1.maps.arcgis.com/apps/instant/lookup/index.html?appid=72f93a5329c54f54840673fe6430ab43';
const newHanoverLocator='https://www.nhcs.net/divisions/student-support-services/enrollment/school-locator';
const newHanoverMap='https://www.croppermap.com/nhcs/';
const brunswickLocator='https://edutracker.bcswan.net/liveweb/webquery/';

const coverage=!!document.querySelector('[data-lookup-mode="coverage"]');
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mail=(subject,body)=>'mailto:christine@sloanhomeinspections.net?'+new URLSearchParams({subject,body}).toString().replace(/\+/g,'%20');
let map,pin,busy=false,request=0,counties={};
fetch('assets/coverage-counties.json').then(r=>r.ok?r.json():{}).then(r=>{counties=r;if(counties.SC){counties.SC.Kershaw='https://www.sccounties.org/county/kershaw-county';counties.SC.Lee='https://www.sccounties.org/county/lee-county'}}).catch(()=>{});
const mapEl=document.getElementById('utility-map');
function unavailable(){if(mapEl){mapEl.classList.add('map-unavailable');mapEl.textContent='The map is unavailable. Address research and official resource links still work below.'}}
if(mapEl){try{if(typeof L==='undefined')unavailable();else{map=L.map('utility-map',{scrollWheelZoom:false}).setView([34.15,-78.8],8);const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);let failures=0;tiles.on('tileerror',()=>{if(++failures>5&&!mapEl.querySelector('.map-fallback-note')){const note=document.createElement('p');note.className='map-fallback-note';note.textContent='Map tiles are unavailable; use the matched address and official links.';note.style.cssText='position:absolute;top:20px;left:50px;right:15px;z-index:500;background:white;padding:12px;border:1px solid #ccc';mapEl.append(note)}})}}catch{unavailable()}}
const utilityTypes=[['Electricity','Confirm the meter and service address with the current bill and official utility records.'],['Water and Sewer','A private well or septic system may apply.'],['Gas','Confirm availability and an active connection for this exact home.'],['Internet','Check the providers below, or use the FCC map to find additional options. Enter the exact street address and unit with the provider to confirm the plan and installation timing. For a new build, ask the provider directly if the address is not listed.'],['Trash and Recycling','Confirm with the local government, HOA, or property manager.']];
const categoryInput=document.getElementById('resource-category'),directoryPanel=document.getElementById('resource-directory');
function filterDirectory(state='',keyword=''){
 const region=document.getElementById('resource-region'),search=document.getElementById('resource-search');
 if(region)region.value=state;if(search)search.value=keyword;
 document.dispatchEvent(new Event('sloan-resource-filter'));
}
function filterResult(){
 const chosen=categoryInput?.value||'';
 output.querySelectorAll('[data-result-type]').forEach(n=>{n.hidden=!!chosen&&n.dataset.resultType!==chosen});
 const old=output.querySelector('.selected-resource-note');if(old)old.remove();
 if(chosen&&output.querySelector('[data-result-type]')){
  const n=document.createElement('p');n.className='selected-resource-note';
  const a=document.createElement('a');a.href='#resource-directory';a.setAttribute('data-open-resource-directory','');a.textContent='See more '+chosen.toLowerCase()+' resources';n.append(a);output.append(n);
 }
}
categoryInput?.addEventListener('change',filterResult);
const postalURL='https://tools.usps.com/zip-code-lookup.htm?byaddress=';
const fccHelp='https://help.bdc.fcc.gov/hc/en-us/articles/10467446103579-How-to-Use-the-FCC-s-National-Broadband-Map';
const broadbandMap='https://broadbandmap.fcc.gov/home';
const wasteByCounty={
 Horry:['https://www.solidwasteauthority.org/residential.html','Horry County trash and recycling options'],
 Brunswick:['https://www.brunswickcountync.gov/413/Solid-Waste-Recycling','Brunswick County trash and recycling options'],
 'New Hanover':['https://www.nhcgov.com/1190/Recycling-Solid-Waste','New Hanover County recycling and solid waste'],
 Columbus:['https://www.columbusco.org/solid-waste','Columbus County solid waste'],
 Bladen:['https://bladennc.govoffice3.com/?SEC=CFB9A971-5D15-46D3-B5A3-8D036B06D8EC','Bladen County solid waste'],
 Robeson:['https://www.robesoncountync.gov/robeson-county-solid-waste','Robeson County solid waste']
};
const recyclingGuide=state=>state==='SC'?['https://www.des.sc.gov/community/recycling-waste-reduction/where-recycle','SC recycling directory · look up your county']:['https://www.deq.nc.gov/about/divisions/environmental-assistance-and-customer-service/recycling-and-materials-management/recycling-directories-and-maps','NC recycling directory · find local contacts'];
const horryWaterProviders={
 conway:{name:'City of Conway Utility Billing',service:'Water and Sewer',phone:'843-248-1780',links:[['https://www.conwaysc.gov/visitors/utility_billing/index.php','Open city utility billing']]},
 myrtle:{name:'City of Myrtle Beach Utility Billing',service:'Water and Sewer',phone:'843-918-1212',links:[['https://cms6.revize.com/revize/myrtlebeachsc/Utility%20Billing%20FAQs.pdf','City utility billing FAQ (PDF)']]},
 bucksport:{name:'Bucksport Water System',service:'Water',phone:'843-248-3195',links:[['https://bucksportwater.com/contact-us','Contact Bucksport Water System']]},
 grandStrand:{name:'Grand Strand Water & Sewer Authority',service:'Water and Sewer',phone:'843-443-8202',links:[['https://www.gswsa.com/Customer_Care.cfm','Contact GSWSA']]},
 littleRiver:{name:'Little River Water & Sewerage District',service:'Water and Sewer',links:[['https://www.gswsa.com/redirect/lr/','Visit Little River Water & Sewer']]},
 northMyrtle:{name:'City of North Myrtle Beach Water & Sewer',service:'Water and Sewer',phone:'843-280-5550',links:[['https://nmb.us/204/Water-Sewer','Open city Water & Sewer information'],['https://ps.nmb.us/m/newsflash/home/detail/1546','Customer service (phone option 2)']]}
};
const bucksportWastewater={...horryWaterProviders.grandStrand,service:'Sewer',links:[...horryWaterProviders.grandStrand.links,['https://www.gswsa.com/Products_and_Services.cfm?page=55','Bucksport wastewater region']],note:'The Bucksport wastewater page describes the region, not a specific sewer connection.'};
const horryMappedWaterProviders={
 'Bucksport Water/GSWSA Sewer':[horryWaterProviders.bucksport,bucksportWastewater],
 'Conway Water & Sewer':[horryWaterProviders.conway],
 'Conway Water/GSWSA Sewer':[{...horryWaterProviders.conway,service:'Water'},{...horryWaterProviders.grandStrand,service:'Sewer'}],
 'Grand Strand Water & Sewer':[horryWaterProviders.grandStrand],
 'Little River Water & Sewer':[horryWaterProviders.littleRiver],
 'Loris Water & Sewer (GSWSA)':[horryWaterProviders.grandStrand],
 'Myrtle Beach Water & Sewer':[horryWaterProviders.myrtle],
 'North Myrtle Beach Water & Sewer':[horryWaterProviders.northMyrtle]
};
const waterProviderList=(state,county,city)=>{
 if(state==='SC'&&county==='Horry'){
  const cityLead={CONWAY:horryWaterProviders.conway,'MYRTLE BEACH':horryWaterProviders.myrtle,'NORTH MYRTLE BEACH':horryWaterProviders.northMyrtle};
  if(Object.hasOwn(cityLead,city))return [{...cityLead[city],note:'Confirm whether the property is on the city system; the mailing city alone does not establish service.'}];
  if(city==='BUCKSPORT')return [horryWaterProviders.bucksport,bucksportWastewater];
  return [];
 }
 if(state==='SC'&&county==='Georgetown')return [{name:'Georgetown County Water and Sewer District',service:'Water and Sewer',phone:'843-546-8408',links:[['https://www.gcwsd.com/contact-us','Contact the district'],['https://www.gcwsd.com/forms','Request water and sewer availability']]}];
 if(state!=='NC')return [];
 switch(county){
  case 'Brunswick':return [
   ...(city==='LELAND'?[{name:'H2GO',service:'Water and Sewer',phone:'910-371-9949',links:[['https://www.h2gonc.gov/101/Customer-Service','H2GO Customer Service'],['https://www.townofleland.com/405/Water-Sewer','Town of Leland provider guidance']],note:'The town lists both H2GO and Brunswick County Public Utilities. Check the exact property with the provider.'}]:[]),
   {name:'Brunswick County Public Utilities',service:'Water and Sewer',phone:'910-253-2655',links:[['https://brunswickcountync.gov/607/Utility-Billing','Utility Billing (phone option 2)'],['https://www.brunswickcountync.gov/241/Details---Water-Sewer','Water and sewer information']]}
  ];
  case 'New Hanover':return [{name:'Cape Fear Public Utility Authority',service:'Water and Sewer',phone:'910-332-6550',links:[['https://www.cfpua.org/852/New-Customers','Visit CFPUA new customer resources'],['https://cfpua.org/641/Your-Water-Service-Area','Check the CFPUA service-area tools']]}];
  case 'Columbus':return [{name:'Columbus County Public Utilities',service:'Water',links:[['https://www.columbusco.org/public-utilites','Visit Public Utilities']]}];
  case 'Bladen':return [{name:'Bladen County Water District',service:'Water',links:[['https://bladennc.govoffice3.com/?SEC=619642A2-E2C3-4BE5-BFDA-08DC907DE135','Visit the Water District']]}];
  case 'Robeson':return [{name:'Robeson County Water Department',service:'Water',links:[['https://www.robesoncountync.gov/robeson-county-water-department','Visit the Water Department']]}];
  default:return [];
 }
};
const waterSewerMarkup=(state,county,city,fallback,{providers=waterProviderList(state,county,city),areaStatus=''}={})=>{
 const guides=state==='SC'
  ?[['https://dww.des.sc.gov/DWW/','SC Drinking Water Watch'],['https://www.des.sc.gov/permits-regulations/septic-tanks','SC DES septic tank and permit resources']]
  :[['https://www.dph.ncdhhs.gov/programs/environmental-health/site-water-protection-branch/site-wastewater-program','NC onsite wastewater and local Environmental Health guidance']];
 return '<div class="water-sewer-resources"><p class="note">Water and sewer providers may differ. Confirm each connection with the full property address. These links do not establish service.</p>'+
  (areaStatus?'<p class="water-service-area-note" role="status">'+esc(areaStatus)+'</p>':'')+
  (providers.length?providerCards(providers):'<p>No local provider is listed in this directory. Ask your local government using the full address.</p>')+
  '<div class="water-system-guidance"><strong>Other resources · public water, wells and septic</strong><div class="water-provider-links">'+[...guides,[fallback,'Local government contacts']].map(([url,label])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>').join('')+'</div></div></div>';
};
const broadbandLinks=state=>[[broadbandMap,'Check an exact address on the FCC Broadband Map'],[fccHelp,'How to read FCC broadband results'],...(state==='NC'?[['https://www.ncbroadband.gov/data-resources','NC Broadband Infrastructure Office resources']]:[])];

const htcInternet=['HTC (Horry Telephone Cooperative)','https://myaccount.htcinc.net/controller/newservice/locate','Check your address with HTC'];
const ftcInternet=['FTC (Farmers Telephone Cooperative)','https://www.ftc.net/','Check your address with FTC'];
const focusInternet=['FOCUS Broadband','https://www.focusbroadband.com/internet-plans','Check service with FOCUS Broadband'];
const spectrumInternet=location=>['Spectrum','https://www.spectrum.com/locations/internet-wifi-service/'+location,'Check your address with Spectrum'];
const nearbyInternetProviders={
 SC:{
  Horry:[htcInternet,spectrumInternet('conway-sc-i4020')],
  Georgetown:[htcInternet,spectrumInternet('georgetown-sc-i4028')],
  Marion:[htcInternet,spectrumInternet('marion-sc-i4049')],
  Florence:[spectrumInternet('florence-sc-i408'),ftcInternet],
  Dillon:[spectrumInternet('dillon-sc-i4042')],
  Clarendon:[ftcInternet], Lee:[ftcInternet], Sumter:[ftcInternet], Williamsburg:[ftcInternet]
 },
 NC:{
  Brunswick:[focusInternet,spectrumInternet('leland-nc-i3336')],
  'New Hanover':[spectrumInternet('wilmington-nc-i337'),['AT&T','https://www.att.com/local/internet/north-carolina/wilmington','Check your address with AT&T']],
  Columbus:[focusInternet,spectrumInternet('whiteville-nc-i33135')],
  Pender:[focusInternet], Bladen:[focusInternet], Robeson:[focusInternet]
 }
};
function internetProvidersNear(state,county,city){
 const byCounty=nearbyInternetProviders[state]||{};
 if(!Object.hasOwn(byCounty,county))return [];
 const cityKey=String(city||'').trim().toLowerCase();
 return byCounty[county].map(([name,url,action])=>{
  if(name==='Spectrum'&&state==='SC'&&county==='Horry'&&cityKey==='myrtle beach')url=spectrumInternet('myrtle-beach-sc-i403')[1];
  if(name==='Spectrum'&&state==='SC'&&county==='Marion'&&cityKey==='mullins')url=spectrumInternet('mullins-sc-i4066')[1];
  return {name,service:'Serves parts of '+county+' County',links:[[url,action]]};
 });
}

const ncGasGuide=['https://www.ncuc.gov/Industries/naturalgas/naturalgas.html','NC utility commission natural gas guidance'];
const horryWaterLayer='https://www.horrycounty.org/gispublic/rest/services/PlanningAndZoning/PZ_Layers/MapServer/6/query';
async function checkHorryWaterArea(m,stamp,fallback,city){
 const lon=Number(m.coordinates?.x),lat=Number(m.coordinates?.y);
 const box=output.querySelector('.water-sewer-card .water-sewer-resources');
 if(!box||!Number.isFinite(lon)||!Number.isFinite(lat)||lon < -81||lon > -77||lat < 32||lat > 35)return;
 const render=(areaStatus,providers=[])=>{
  if(stamp!==request||!box.isConnected)return;
  const existing=box.parentElement.querySelector('.water-sewer-resources');if(existing!==box)return;
  box.outerHTML=waterSewerMarkup('SC','Horry',city,fallback,{providers,areaStatus});
 };
 const statusNote=document.createElement('p');statusNote.className='water-service-area-note';statusNote.setAttribute('role','status');statusNote.textContent='Checking the county’s mapped Water and Sewer service area…';box.prepend(statusNote);
 const url=new URL(horryWaterLayer);
 url.search=new URLSearchParams({geometry:`${lon},${lat}`,geometryType:'esriGeometryPoint',inSR:'4326',spatialRel:'esriSpatialRelIntersects',outFields:'Provider',returnGeometry:'false',f:'json'});
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6500);
 try{
  const response=await fetch(url,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error();
  const result=await response.json();
  if(!Array.isArray(result.features))throw Error();
  const codes=[...new Set(result.features.map(feature=>feature.attributes?.Provider?.trim()).filter(Boolean))];
  if(codes.length===1&&Object.hasOwn(horryMappedWaterProviders,codes[0])){
   render('Mapped service area · Horry County GIS (2020 layer). Confirm the current connection with each provider.',horryMappedWaterProviders[codes[0]]);
  }else{
   render(codes.length>1?'The county map returned overlapping areas. Confirm the provider using the exact property address.':'The county map did not identify a supported provider for this location. Confirm with local government.');
  }
 }catch{render('The county service-area map did not load. Confirm the provider using the exact property address.');}
 finally{clearTimeout(timer);}
}
const municipalityLayers={
 Horry:['Horry County GIS','https://www.horrycounty.org/gispublic/rest/services/PlanningAndZoning/PZ_Layers/MapServer/43/query','NAME'],
 SC:['SCDOT GIS','https://gis.scdot.org/hosting/rest/services/Municipal_Areas_RO/MapServer/9/query','CITY_NAME'],
 NC:['NCDOT GIS','https://gis11.services.ncdot.gov/arcgis/rest/services/NCDOT_CityBdy_Poly/MapServer/0/query','MunicipalBoundaryName']
};
const municipalitySites={
 SC:{
  'conway':['City of Conway','https://www.conwaysc.gov/'],
  'myrtle beach':['City of Myrtle Beach','https://www.cityofmyrtlebeach.com/'],
  'north myrtle beach':['City of North Myrtle Beach','https://www.nmb.us/'],
  'surfside beach':['Town of Surfside Beach','https://www.surfsidebeach.org/'],
  'aynor':['Town of Aynor','https://townofaynor.gov/'],
  'loris':['City of Loris','https://cityoflorissc.com/'],
  'atlantic beach':['Town of Atlantic Beach','https://www.townofatlanticbeachsc.com/'],
  'briarcliffe acres':['Town of Briarcliffe Acres','https://www.townofbriarcliffe.us/'],
  'florence':['City of Florence','https://www.cityofflorencesc.gov/'],
  'georgetown':['City of Georgetown','https://www.georgetownsc.gov/']
 },
 NC:{
  'leland':['Town of Leland','https://www.townofleland.com/'],
  'wilmington':['City of Wilmington','https://www.wilmingtonnc.gov/Home'],
  'surf city':['Town of Surf City','https://www.surfcitync.gov/']
 }
};
const municipalKey=name=>String(name||'').trim().toLowerCase().replace(/^(?:city|town) of\s+|\s+(?:city|town)$/g,'').replace(/\s+/g,' ');
const municipalSite=(state,name)=>Object.hasOwn(municipalitySites[state]||{},municipalKey(name))?municipalitySites[state][municipalKey(name)]:null;
async function checkMunicipality(m,stamp,state,county){
 const [source,endpoint,field]=municipalityLayers[state==='SC'&&county==='Horry'?'Horry':state];
 const lon=Number(m.coordinates?.x),lat=Number(m.coordinates?.y);
 const box=output.querySelector('.municipality-result');
 if(!box||!Number.isFinite(lon)||!Number.isFinite(lat)||lon < -85||lon > -74||lat < 31||lat > 37)return;
 const render=(message,site=null)=>{
  if(stamp!==request||!box.isConnected)return;
  box.innerHTML=(site?external(site[1],site[0]+' official website'):'')+'<p class="note">'+esc(message)+'</p>';
 };
 render('Checking mapped municipal boundaries with '+source+'…');
 const url=new URL(endpoint);
 url.search=new URLSearchParams({geometry:`${lon},${lat}`,geometryType:'esriGeometryPoint',inSR:'4326',spatialRel:'esriSpatialRelIntersects',outFields:field,returnGeometry:'false',f:'json'});
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6500);
 try{
  const response=await fetch(url,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!response.ok)throw Error();
  const result=await response.json();if(!Array.isArray(result.features))throw Error();
  const named=new Map();
  for(const feature of result.features){
   const name=feature?.attributes?.[field];if(typeof name!=='string'||!name.trim())continue;
   named.set(municipalKey(name),name.trim());
  }
  if(named.size===0){render('No municipality is mapped at this point by '+source+'. Confirm jurisdiction with the county.');return}
  if(named.size!==1){render(source+' shows overlapping municipal records here. Confirm jurisdiction with the county.');return}
  const name=named.values().next().value,site=municipalSite(state,name);
  if(site)render('Mapped municipality: '+site[0]+' · '+source+'. Confirm the parcel jurisdiction with the city or county.',site);
  else render('Mapped municipality: '+name+' · '+source+'. Confirm the parcel jurisdiction through the county.');
 }catch{render('The municipal boundary check from '+source+' did not load. Confirm jurisdiction with the county.')}
 finally{clearTimeout(timer);}
}
function providerCards(providers){
 return '<ul class="water-provider-list" aria-label="Provider contacts">'+providers.map(({name,service,links,note,phone})=>{
  const [primary,...related]=links;
  return '<li class="water-provider"><strong>'+esc(name)+'</strong><span class="water-provider-service">'+esc(service)+'</span><div class="water-provider-links"><a class="utility-provider-action" href="'+esc(primary[0])+'" target="_blank" rel="noopener noreferrer">'+esc(primary[1])+'</a>'+(phone?'<a href="tel:'+esc(phone.replace(/[^0-9]/g,''))+'">'+esc(phone)+'</a>':'')+'</div>'+(related.length?'<div class="water-provider-links utility-provider-related">'+related.map(([url,label])=>external(url,label)).join('')+'</div>':'')+(note?'<p>'+esc(note)+'</p>':'')+'</li>';
 }).join('')+'</ul>';
}
const dominionGas={name:'Dominion Energy South Carolina',service:'Natural gas',links:[['https://www.dominionenergy.com/south-carolina/start-stop-service/start-service/natural-gas-installation','Check natural gas availability']],phone:'800-251-7234',note:'Regional lead only. Ask about availability at the exact address.'};
const powerMap={SC:['https://scemd.maps.arcgis.com/apps/webappviewer/index.html?id=08acda04039741bda7303242ed212604','Open the official SC electric service-area map'],NC:['https://ncseamaps.maps.arcgis.com/apps/webappviewer/index.html?id=d142d97344df494aa20a519c74876e53','Open the NC electric territory reference map']};
const wasteNames={Horry:'Horry County Solid Waste Authority',Brunswick:'Brunswick County Solid Waste & Recycling','New Hanover':'New Hanover County Recycling & Solid Waste',Columbus:'Columbus County Solid Waste',Bladen:'Bladen County Solid Waste',Robeson:'Robeson County Solid Waste'};
function otherUtility(name,providers,guides,note=''){
 return '<article class="other-utility" data-utility-other'+(name==='Electricity'?' data-electricity':'')+'><h4>'+esc(name)+'</h4>'+(note?'<p>'+esc(note)+'</p>':'')+(name==='Electricity'?'<div class="electricity-match" aria-live="polite"></div>':'')+(providers.length?(name==='Internet'?'<p><strong>Local providers to check</strong> · Availability at this address is not confirmed.</p>':'')+providerCards(providers):'')+(guides.length?'<div class="water-system-guidance"><strong>Official lookup and guidance</strong><div class="water-provider-links">'+guides.map(([url,label])=>external(url,label)).join('')+'</div></div>':'')+'</article>';
}
function utilityStack(state,county,city,fallback,{includeServiceNotes=false}={}){
 const resources={
  'Electricity':[[],[powerMap[state],[statePower(state),state==='SC'?'SC Energy Office provider list':'NC electric utility guidance']]],
  'Gas':[state==='SC'?[dominionGas]:[],state==='SC'?[]:[ncGasGuide]],
  'Internet':[internetProvidersNear(state,county,city),broadbandLinks(state)],
  'Trash and Recycling':[Object.hasOwn(wasteByCounty,county)?[{name:wasteNames[county],service:'Drop-off and recycling resource',phone:county==='Horry'?'843-347-1651':undefined,links:[[wasteByCounty[county][0],'Check local waste and recycling options']],note:'Confirm curbside pickup for the exact address.'}]:[],[...(!Object.hasOwn(wasteByCounty,county)?[[fallback,'Ask local government about waste collection']]:[]),recyclingGuide(state)]]
 };
 return '<div class="verification-grid">'+utilityTypes.map(([name,note])=>{
  if(name==='Water and Sewer')return '<article class="water-sewer-card"><h4>Water and Sewer</h4>'+(includeServiceNotes?'<p>'+esc(note)+'</p>':'')+waterSewerMarkup(state,county,city,fallback)+'</article>';
  return otherUtility(name,...resources[name],includeServiceNotes||name==='Internet'?note:'');
 }).join('')+'</div>';
}
const scPowerProviders={
 'horry electric cooperative':{name:'Horry Electric Cooperative',service:'Electricity',phone:'843-369-2211',links:[['https://horryelectric.com/services/electric-service/','Check electric service']]},
 'duke energy progress':{name:'Duke Energy Progress',service:'Electricity',phone:'800-452-2777',links:[['https://news.duke-energy.com/media-hotline','Find residential customer service']]},
 'santee cooper':{name:'Santee Cooper',service:'Electricity',phone:'800-804-7424',links:[['https://www.santeecooper.com/residential/start-move-stop-service/start-service/','Check or start electric service']]}
};
const scPowerKey=name=>name.toLowerCase().trim().replace(/^horry(?: electric(?: cooperative)?)?(?:,? inc\.?)?$/,'horry electric cooperative').replace(/^south carolina public service authority$/,'santee cooper');
async function checkScElectricity(m,stamp){
 const lon=Number(m.coordinates?.x),lat=Number(m.coordinates?.y);
 const box=output.querySelector('.electricity-match');
 if(!box||!Number.isFinite(lon)||!Number.isFinite(lat)||lon < -85||lon > -77||lat < 31||lat > 36)return;
 const render=(message,providers=[])=>{
  if(stamp!==request||!box.isConnected)return;
  box.innerHTML='<p class="note">'+esc(message)+'</p>'+(providers.length?providerCards(providers):'');
 };
 render('Checking the SC electric service-area map…');
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6500);
 try{
  const layers=await Promise.all([[2,'Name'],[3,'Provider']].map(async ([layer,field])=>{
   const url=new URL('https://maps.palmettoeoc.net/arcgis/rest/services/SCEMD_Services/sc_utility_providers/MapServer/'+layer+'/query');
   url.search=new URLSearchParams({geometry:`${lon},${lat}`,geometryType:'esriGeometryPoint',inSR:'4326',spatialRel:'esriSpatialRelIntersects',outFields:field,returnGeometry:'false',f:'json'});
   const response=await fetch(url,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error();
   const data=await response.json();
   if(!Array.isArray(data.features))throw Error();
   return data.features.map(row=>row.attributes?.[field]).filter(name=>typeof name==='string'&&name.trim());
  }));
  const known=new Map(layers.flat().map(name=>[scPowerKey(name),name.trim()]));
  if(known.size===1){
   const [[key,name]]=known;
   render('Mapped electric territory: '+(scPowerProviders[key]?.name||name)+' (SC electric service-area map). Confirm the property’s current meter or account with the provider.',Object.hasOwn(scPowerProviders,key)?[scPowerProviders[key]]:[]);
  }else if(known.size>1){
   render('Overlapping mapped electric territories: '+[...known.keys()].map(key=>scPowerProviders[key]?.name||known.get(key)).join(', ')+'. Check the meter or current bill to confirm which provider serves this property.',[...known.keys()].filter(key=>Object.hasOwn(scPowerProviders,key)).map(key=>scPowerProviders[key]));
  }else render('The SC map did not return an electric territory here. Check the meter, current bill, or official map.');
 }catch{render('The SC electric territory check could not be completed. Use the official map, a meter label, or a current electric bill to confirm.')}
 finally{ctl.abort();clearTimeout(timer);}
}
function selectMatch(m,streetOnly=false){
 const geo=m.geographies?.Counties?.[0],state=m.addressComponents?.state||(geo?.STATE==='45'?'SC':geo?.STATE==='37'?'NC':'');
 if(!['SC','NC'].includes(state)){status.textContent='This address is outside South Carolina and North Carolina. Please contact our scheduling team about your location.';return}
 ++request; // Ignore competing responses once the user or a unique exact result selects an address.
 const county=geo?.NAME?.replace(/ County$/,'')||'',label=m.matchedAddress||input.value.trim();input.value=label;
 const countyURL=counties[state]?.[county],directory=state==='NC'?'https://www.nc.gov/your-government/county-government-websites':'https://www.sccounties.org/county-information';
 const countyLink=countyURL||directory;
 const utilityCity=(m.addressComponents?.city||'').trim().toUpperCase();
 const inquiry=mail('Confirm inspection coverage for '+label,'Hello Sloan team,\nPlease confirm inspection service and availability for:\nAddress: '+label+'\nCounty: '+county+'\nProperty type: \nRequested inspection / add-ons: \nPreferred date / closing deadline: \nName and phone: ');
 let markup='<span class="status-pill">'+(coverage?'Address located · appointment not confirmed':m.source==='horry-county'?'Horry County address point · utility service unverified':m.source==='NC AddressNC'||m.source==='SCDOT'?m.source+' address point · utility service unverified':'Census address estimate · utility service unverified')+'</span><h3>'+esc(label)+'</h3><p><strong>'+esc(state==='SC'?'South Carolina':'North Carolina')+(county?' · '+esc(county)+' County':'')+'</strong></p>';
 if(!coverage){
  const out=(url,title)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(title)+'</a>';
  markup+='<div class="address-link-groups"><div data-result-type="Local Government"><h4>County and local government</h4>'+out(countyLink,countyURL?'Open '+county+' County resources':'Find your county')+'<div class="municipality-result" aria-live="polite"><p class="note">Municipal jurisdiction has not been verified. Use county resources to confirm the property’s boundaries.</p></div></div><div data-result-type="Schools &amp; Community"><h4>Schools</h4>'+schoolResources(state,county,'Find a '+state+' district or school')+'<p class="note">Confirm school assignment with the district.</p></div></div>';
 }
 if(!coverage)markup+='<p class="note">An address point or Census estimate does not verify postal delivery. Check the full mailing address separately with <a href="'+postalURL+'" target="_blank" rel="noopener noreferrer">USPS ZIP Code Lookup</a>. This page does not send your address to USPS.</p>';
 if(streetOnly)markup+='<p class="note"><strong>Street address only:</strong> This match does not identify the unit, lot, or suite. Use the full address with your provider or county.</p>';
 if(coverage){markup+='<p>'+(countyURL?'This county appears in our regional resource directory. ':'')+'Our scheduling team must check the exact property address, services, travel, and appointment availability. The address match does not confirm inspection coverage.</p><div class="actions"><a class="button" href="'+inquiry+'">Prepare coverage inquiry</a><a class="textlink" href="tel:8432094792">Call 843-209-4792</a></div><p class="note">Opens an editable email draft. Nothing is sent automatically.</p><p><a href="relocation-resources.html?state='+state+'#utility-finder">Research utilities and moving resources for '+state+'</a></p>'}
 else{markup+='<div data-result-type="Utilities"><h3>Verify each service for this property.</h3><p>No utility provider has been verified at this address. A city name, ZIP code, map pin, or municipal boundary does not establish service.</p>'+utilityStack(state,county,utilityCity,countyLink,{includeServiceNotes:true})+'<div class="actions"><button type="button" class="small-button" id="copy-address">Copy matched address</button></div><p id="copy-address-status" role="status"></p></div>'}
 if(coverage)markup+='<p><a href="'+esc(countyLink)+'" target="_blank" rel="noopener">'+(countyURL?'Open '+esc(county)+' County resident services':'Find your local government')+' ↗</a></p>';
 if(state==='SC'&&county==='Horry')markup+='<p data-result-type="Property Maps"><a href="https://horrycountysc.gov/apps/mapyourmove" target="_blank" rel="noopener">Open Horry County Map Your Move (free account required)</a> · <a href="https://www.horrycounty.org/gis/parcels/" target="_blank" rel="noopener">Horry County parcel search (free account required)</a></p>';
 if(!coverage)markup+='<p data-result-type="Property Maps"><a href="https://msc.fema.gov/portal/home" target="_blank" rel="noopener">Research this address in FEMA’s Flood Map Service Center ↗</a><br><a href="'+(state==='SC'?'https://scfloodimpact.com/Index':'https://fris.nc.gov/')+'" target="_blank" rel="noopener">Open the state flood map</a></p><p class="note">Enter the matched address in each official tool. School assignment, flood information, service connections, and jurisdiction each require their own check.</p>';
 output.innerHTML=markup;choices.replaceChildren();filterDirectory(state);filterResult();
 if(!coverage&&!streetOnly&&(state==='SC'?['horry-county','SCDOT'].includes(m.source):m.source==='NC AddressNC')){
  if(state==='SC'&&county==='Horry')checkHorryWaterArea(m,request,countyLink,utilityCity);
  checkMunicipality(m,request,state,county);
  if(state==='SC')checkScElectricity(m,request);
 }
 if(map&&m.coordinates){const lat=Number(m.coordinates.y),lng=Number(m.coordinates.x);if(Number.isFinite(lat)&&Number.isFinite(lng)){if(pin)map.removeLayer(pin);pin=L.circleMarker([lat,lng],{radius:8,color:'#18366c',weight:3,fillColor:'#f5cc43',fillOpacity:1}).addTo(map);pin.bindTooltip(label);map.setView([lat,lng],14)}}
 const region=document.getElementById('resource-region');if(region){region.value=state;region.dispatchEvent(new Event('change'))}
 const copy=document.getElementById('copy-address');if(copy)copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(label);document.getElementById('copy-address-status').textContent='Address copied. Paste it into the official address lookup.'}catch{document.getElementById('copy-address-status').textContent='Copy this address: '+label}});
 status.textContent='Address selected. '+(coverage?'Contact the team to confirm inspection coverage.':'Utility availability has not been verified.');
}
input.addEventListener('input',()=>{request++;choices.replaceChildren();output.innerHTML='<h3>'+(coverage?'Your coverage request':'Your property research')+'</h3><p>Search the current full address to see its results. No service has been verified.</p>';if(pin&&map){map.removeLayer(pin);pin=null}status.textContent='Enter a location or keyword, or choose a resource type.'});
const countyFallback='<p><a href="'+postalURL+'" target="_blank" rel="noopener noreferrer">Check the mailing address on USPS</a>. USPS opens separately; no address is sent automatically. A postal match does not confirm a parcel location or utility service.</p><p><a href="#resource-directory" data-open-resource-directory>Browse Resources By County</a></p><p><a href="https://horrycountysc.gov/apps/mapyourmove" target="_blank" rel="noopener">Horry County Map Your Move (free account required)</a><br><a href="https://www.sccounties.org/county-information" target="_blank" rel="noopener">SC local government directory</a><br><a href="https://www.nc.gov/your-government/county-government-websites" target="_blank" rel="noopener">NC county directory</a></p><a class="button" href="tel:8432094792">Ask the Sloan team</a>';
output.addEventListener('click',e=>{if(e.target.closest('[data-open-resource-directory]')){const browser=document.getElementById('resource-directory');if(browser)browser.open=true}});
// A local city directory avoids sending city-only searches to an address matcher.
const cityDirectory={
 SC:{
  'conway':['Conway',['Horry'],'https://www.conwaysc.gov/'],
  'bucksport':['Bucksport',['Horry']],
  'longs':['Longs',['Horry']],
  'myrtle beach':['Myrtle Beach',['Horry'],'https://www.cityofmyrtlebeach.com/'],
  'north myrtle beach':['North Myrtle Beach',['Horry'],'https://www.nmb.us/'],
  'surfside beach':['Surfside Beach',['Horry'],'https://www.surfsidebeach.org/'],
  'aynor':['Aynor',['Horry'],'https://townofaynor.gov/'],
  'loris':['Loris',['Horry'],'https://cityoflorissc.com/'],
  'georgetown':['Georgetown',['Georgetown'],'https://www.georgetownsc.gov/'],
  'florence':['Florence',['Florence'],'https://www.cityofflorencesc.gov/']
 },
 NC:{
  'leland':['Leland',['Brunswick'],'https://www.townofleland.com/336/Contact-Us'],
  'wilmington':['Wilmington',['New Hanover'],'https://www.wilmingtonnc.gov/Home'],
  'shallotte':['Shallotte',['Brunswick']],
  'calabash':['Calabash',['Brunswick']],
  'sunset beach':['Sunset Beach',['Brunswick']],
  'ocean isle beach':['Ocean Isle Beach',['Brunswick']],
  'southport':['Southport',['Brunswick']],
  'surf city':['Surf City',['Pender','Onslow'],'https://www.surfcitync.gov/']
 }
};
const extraCountyLinks={Pender:'https://www.nc.gov/your-government/county-government-websites',Onslow:'https://www.onslowcountync.gov/'};
const stateDir=state=>state==='SC'?'https://www.sccounties.org/county-information':'https://www.nc.gov/your-government/county-government-websites';
const stateSchool=state=>state==='SC'?'https://ed.sc.gov/districts-schools/schools/school-directory/':'https://www.dpi.nc.gov/about-dpi/education-directory';
const statePower=state=>state==='SC'?'https://energysaver.sc.gov/contact/utility-contact-information/electric-utilities':'https://www.ncuc.gov/Industries/electric/electric.html';
const external=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+'</a>';
const countySchoolDirectory={
 "SC": {
  "Chesterfield": [
   [
    [
     "https://www.chesterfieldschools.org/student-registration",
     "Chesterfield · school attendance map (PDF) and registration"
    ]
   ]
  ],
  "Kershaw": [
   [
    [
     "https://locator.pea.powerschool.com/?studyId=237346",
     "Kershaw School Attendance Zone Search"
    ],
    [
     "https://www.kcsdschools.net/services/register/registration-for-new-students/school-zoning-designations",
     "Kershaw County Schools · zoning guidance"
    ]
   ]
  ],
  "Sumter": [
   [
    [
     "https://croppermap.com/sumter/",
     "Sumter School Attendance Zone Map"
    ],
    [
     "https://www.sumterschools.net/board/realignment-study",
     "Sumter School District · current map and realignment guidance"
    ]
   ]
  ],
  "Williamsburg": [
   [
    [
     "https://www.wcsd.k12.sc.us/studentregistration",
     "Williamsburg County School District · confirm assignment at registration"
    ]
   ]
  ],
  "Georgetown": [
   [
    [
     "https://www.gcsd.k12.sc.us/page/online-registration",
     "Georgetown County School District · school resources and assignment confirmation"
    ]
   ]
  ],
  "Florence": [
   [
    [
     "https://www.f1s.org/our-district/about-us",
     "Florence 1 Schools · open School Zone Locator"
    ]
   ],
   [
    [
     "https://www.fsd2.org/parents/student-registration",
     "Florence County School District 2 · district confirmation"
    ]
   ],
   [
    [
     "https://www.florence3.k12.sc.us/",
     "Florence County School District 3 · district confirmation"
    ]
   ],
   [
    [
     "https://www.fsd5.org/registration",
     "Florence County School District 5 · district confirmation"
    ]
   ]
  ],
  "Marion": [
   [
    [
     "https://www.marion.k12.sc.us/families/student-registration",
     "Marion County School District · confirm assignment at registration"
    ]
   ]
  ],
  "Dillon": [
   [
    [
     "https://www.dillon3.k12.sc.us/",
     "Dillon School District 3 · district confirmation"
    ]
   ],
   [
    [
     "https://www.dillon.k12.sc.us/parent_resources/new_student_information",
     "Dillon School District 4 · district confirmation"
    ]
   ]
  ],
  "Darlington": [
   [
    [
     "https://www.dcsdschools.org/departments/administration-operations/transportation",
     "Darlington County School District · ask Transportation to confirm assignment"
    ]
   ]
  ],
  "Marlboro": [
   [
    [
     "https://www.marlboro.k12.sc.us/",
     "Marlboro County School District · district confirmation"
    ]
   ]
  ],
  "Lee": [
   [
    [
     "https://www.leeschooldistrictsc.org/apps/pages/index.jsp?pREC_ID=1543429&type=d&uREC_ID=1354366",
     "Lee County School District · new-student enrollment"
    ]
   ]
  ],
  "Clarendon": [
   [
    [
     "https://www.clarendoncsd.org/documents/student-registration/18849665",
     "Clarendon County School District · confirm assignment at registration"
    ]
   ]
  ]
 },
 "NC": {
  "Columbus": [
   [
    [
     "https://www.columbus.k12.nc.us/o/ccsd/page/enrollment",
     "Columbus County Schools · enrollment and assignment confirmation"
    ]
   ],
   [
    [
     "https://www.whiteville.k12.nc.us/",
     "Whiteville City Schools · confirm assignment with the district"
    ]
   ]
  ],
  "Bladen": [
   [
    [
     "https://www.bladen.k12.nc.us/",
     "Bladen County Schools · confirm assignment with the district"
    ]
   ]
  ],
  "Robeson": [
   [
    [
     "https://www.robeson.k12.nc.us/",
     "Public Schools of Robeson County · confirm assignment with the district"
    ]
   ]
  ]
 }
};
const localSchoolDirectories={"SC":[["https://ed.sc.gov/districts-schools/schools/school-directory/","Find South Carolina private schools (partial state directory)"],["https://www.homeschoolingsc.org/support-groups-directory/sc-support-groups/","Find South Carolina homeschool groups by area"]],"NC":[["https://www.doa.nc.gov/divisions/non-public-education/private-schools","Find North Carolina private schools by county"],["https://nche.com/community/regions/","Find North Carolina homeschool groups by region"]]};
function schoolResources(state,county,fallbackLabel){
 const links=[...(localSchoolDirectories[state]||[])];
 if(state==='NC'&&['New Hanover','Brunswick','Pender'].includes(county))links.push(['https://nche.com/community/regions/nine/','Browse homeschool groups in coastal North Carolina']);
 const sources='<details class="relocation-school-options"><summary>Find private schools and homeschool groups</summary><ul>'+links.map(([url,label])=>'<li>'+external(url,label)+'</li>').join('')+'</ul></details>';
 return publicSchoolResources(state,county,fallbackLabel)+sources;
}
function publicSchoolResources(state,county,fallbackLabel){
 if(state==='SC'&&county==='Horry')return external(horryZoneMap,'Horry School Search')+'<br>'+external(horrySchoolURL,'Horry County Schools · attendance resources')+'<p class="note">The interactive map may require a WebGL2-compatible browser.</p>';
 if(state==='NC'&&county==='New Hanover')return external(newHanoverMap,'New Hanover School Attendance Zone Map')+'<br>'+external(newHanoverLocator,'New Hanover County Schools · district locator and enrollment guidance');
 if(state==='NC'&&county==='Brunswick')return external(brunswickLocator,'Brunswick School Search by Address and Grade');
 const districts=Object.hasOwn(countySchoolDirectory[state]||{},county)?countySchoolDirectory[state][county]:null;
 if(districts){
  if(districts.length===1)return districts[0].map(([url,label])=>external(url,label)).join('<br>');
  const help=state==='SC'?external('https://rfa.maps.arcgis.com/apps/instant/lookup/index.html?appid=689fd82b343045988251f0cbad8f1620','Find your school district by address (not an assigned-school lookup)'):'';
  return '<p class="note">This county has more than one school district. Choose a district below and confirm the full property address with it.</p>'+help+'<ul class="school-district-options">'+districts.map(group=>'<li>'+group.map(([url,label])=>external(url,label)).join('<br>')+'</li>').join('')+'</ul>';
 }
 return external(stateSchool(state),fallbackLabel);
}

function cityResults(raw){
 const place=raw.match(/^(.+?)[,\s]+(SC|NC|South Carolina|North Carolina)$/i);
 if(!place){
  status.textContent='Enter a city and state, for example Conway, SC.';
  output.innerHTML='<h3>Search by city and state.</h3>'+countyFallback;return;
 }
 const state=/^(sc|south carolina)$/i.test(place[2])?'SC':'NC';
 const key=place[1].replace(/[,.]+$/g,'').trim().toLowerCase();
 const namedCounty=/ county$/.test(key)?[...Object.keys(countySchoolDirectory[state]),...(state==='SC'?['Horry']:['New Hanover','Brunswick'])].find(c=>c.toLowerCase()+' county'===key):null;
 const entry=Object.hasOwn(cityDirectory[state],key)?cityDirectory[state][key]:namedCounty?[namedCounty+' County',[namedCounty]]:null;
 const name=entry?.[0]||place[1], matches=entry?.[1]||[];
 const citySite=municipalSite(state,name),municipality=citySite?.[1]||entry?.[2];
 const render=chosen=>{
  const countyLink=chosen?(counties[state]?.[chosen]||extraCountyLinks[chosen]||stateDir(state)):stateDir(state);
  const countyLabel=chosen&&countyLink!==stateDir(state)?'Open '+chosen+' County resources':'Find your county';
  output.innerHTML='<span class="status-pill">City-level resources · no property matched</span><h3>'+esc(name)+', '+state+'</h3><p>'+(!entry?'This city isn’t in our local directory yet. Use the state links below to find its resources.':chosen?'Browsing resources for '+esc(chosen)+' County. City and mailing boundaries may differ.':'This town spans '+esc(matches.join(' and '))+' counties. Choose a county if you know it.')+'</p><div class="address-link-groups"><div data-result-type="Local Government"><h4>Local Government</h4>'+external(countyLink,countyLabel)+(municipality?'<br>'+external(municipality,(citySite?.[0]||name)+' official website'):'')+'</div><div data-result-type="Schools &amp; Community"><h4>Schools</h4>'+schoolResources(state,chosen,'Find school or district information')+'</div><div data-result-type="Utilities"><h3>Utilities</h3>'+utilityStack(state,chosen,key.toUpperCase(),countyLink)+'</div></div><p class="note">Use the exact street address to confirm utility availability, school assignment, municipal boundaries and inspection coverage.</p><p><a href="#resource-directory" data-open-resource-directory>Browse Resources By County</a></p>';
 };
 filterDirectory(state);render(matches.length===1?matches[0]:null);filterResult();
 if(matches.length>1)matches.forEach(county=>{const b=document.createElement('button');b.type='button';b.textContent=county+' County';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{choices.querySelectorAll('button').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));render(county);filterResult();status.textContent='Showing city-level resources for '+county+' County.'});choices.append(b)});
 status.textContent=matches.length>1?'Choose a county to narrow the city-level resources.':entry?'Showing city-level resources.':'Showing state directories; no local city match.';
}
// The finder discloses county lookup up front; only send a normalized street when jurisdiction is clear.
const streetSuffixes={STREET:'ST',ROAD:'RD',DRIVE:'DR',AVENUE:'AVE',LANE:'LN',COURT:'CT',CIRCLE:'CIR',BOULEVARD:'BLVD',TRAIL:'TRL',TERRACE:'TER',PARKWAY:'PKWY',PLACE:'PL',HIGHWAY:'HWY',LOOP:'LOOP',WAY:'WAY'};
function horryStreet(value){
 const v=value.trim().toUpperCase().replace(/\./g,'').replace(/\s+/g,' ');
 if(/(?:^|[, ])(?:NC|NORTH CAROLINA)(?=$|[, ])/i.test(v))return null;
 const zip=v.match(/(?:^|[ ,])([0-9]{5})(?:-[0-9]{4})?$/)?.[1];
 if(zip&&!/^295(?:11|26|27|44|45|66|68|69|72|75|76|77|78|79|81|82|87|88|97|98)$/.test(zip))return null;
 const street=v.match(/^([0-9]{1,7} [A-Z0-9 -]+?) (STREET|ROAD|DRIVE|AVENUE|LANE|COURT|CIRCLE|BOULEVARD|TRAIL|TERRACE|PARKWAY|PLACE|HIGHWAY|LOOP|WAY|ST|RD|DR|AVE|LN|CT|CIR|BLVD|TRL|TER|PKWY|PL|HWY)(?=$|[, ])/);
 if(!street||street[1].length>42)return null;
 const rest=v.slice(street[0].length).trim();
 if(/(?:^|[ ,#])(?:APT|APARTMENT|UNIT|STE|SUITE|LOT)(?:[ #]|$)|#/.test(rest))return null;
 const explicitSC=/(?:^|[, ])(?:SC|SOUTH CAROLINA)(?=$|[, ])/.test(rest);
 const horryLocality=/(?:^|[, ])(?:LONGS|LORIS|CONWAY|MYRTLE BEACH|NORTH MYRTLE BEACH|AYNOR|GALIVANTS FERRY|LITTLE RIVER|SURFSIDE BEACH)(?=$|[, ])/.test(rest);
 const locality=rest.replace(/^[, ]+/, '').match(/^(.+?)[, ]+(?:SC|SOUTH CAROLINA)(?:$|[, ])/i)?.[1]?.replace(/[, ]+$/, '');
 return {zip,locality,auto:explicitSC&&horryLocality,street:street[1]+' '+(streetSuffixes[street[2]]||street[2])};
}
function offerHorryLookup(value,id,{onUnconfirmed,onSelected}={}){
 const parsed=horryStreet(value);if(!parsed||coverage)return;
 const line=document.createElement('p');line.className='note';line.textContent='For an address in Horry County, you can check the county’s public address points. This sends the street address to the county lookup.';
 const button=document.createElement('button');button.type='button';button.className='button';button.textContent='Check Horry County address records';
 output.prepend(line,button);
 button.addEventListener('click',async()=>{
  if(id!==request)return;
  button.disabled=true;choices.replaceChildren();status.textContent='Checking Horry County address records…';
  const q=new URL('https://gisportal.horrycounty.org/server/rest/services/OpenData/AddressPoints/FeatureServer/0/query');
  const terms=["ADDRESS = '"+parsed.street+"'"];

  q.search=new URLSearchParams({where:terms.join(' AND '),outFields:'ADDRESS,CITY,ZIPCODE',outSR:'4326',resultRecordCount:'8',f:'json'});
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8500);
  let exactFound=false;
  try{
   const response=await fetch(q,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!response.ok)throw Error('unavailable');
   const data=await response.json();if(!Array.isArray(data.features))throw Error('unavailable');if(id!==request)return;
   const seen=new Set(), confirmed=[];
   for(const f of data.features){
    const a=f.attributes,g=f.geometry;
    if(a?.ADDRESS?.toUpperCase()!==parsed.street||!a.CITY||!a.ZIPCODE||!Number.isFinite(g?.x)||!Number.isFinite(g?.y))continue;
    const matchedAddress=a.ADDRESS+', '+a.CITY+', SC '+a.ZIPCODE;if(seen.has(matchedAddress))continue;seen.add(matchedAddress);
    const match={matchedAddress,source:'horry-county',addressComponents:{state:'SC',city:a.CITY},geographies:{Counties:[{NAME:'Horry',STATE:'45'}]},coordinates:g};
    confirmed.push({match,zipDiff:!!parsed.zip&&String(a.ZIPCODE)!==parsed.zip,cityDiff:!!parsed.locality&&a.CITY.toUpperCase()!==parsed.locality});
    const choice=document.createElement('button');choice.type='button';choice.textContent=matchedAddress;choice.addEventListener('click',()=>selectMatch(match));choices.append(choice);
   }
   const exact=confirmed.filter(x=>!x.zipDiff&&!x.cityDiff);
   exactFound=exact.length>0;
   if(parsed.auto&&exact.length===1){selectMatch(exact[0].match);onSelected?.(request);return}
   if(confirmed.length&&confirmed.every(x=>x.zipDiff||x.cityDiff)){
    status.textContent='Horry County found the street address with a different city or ZIP. Compare the result below before selecting it; use USPS to check the mailing address.';
    return;
   }
   status.textContent=seen.size?'Horry County found a matching address point. Choose it to see local resources.':'Horry County did not return an exact address point. Check the spelling or use the county parcel search.';
  }catch{if(id===request)status.textContent='Horry County’s address lookup did not load. Use the county parcel or address resources below.';}
  finally{clearTimeout(timer);button.disabled=false;if(id===request&&!exactFound)onUnconfirmed?.();}
 }); if(parsed.auto)button.click();
}
const stateAddressSources={
 NC:{name:'NC AddressNC',url:'https://services.nconemap.gov/secure/rest/services/AddressNC/AddressNC_geocoder/GeocodeServer/findAddressCandidates'},
 SC:{name:'SCDOT',url:'https://gis.scdot.org/hosting/rest/services/SC_Geolocator_2025/GeocodeServer/findAddressCandidates'}
};
function canonicalStreet(v){
 const dirs={NORTH:'N',SOUTH:'S',EAST:'E',WEST:'W',NORTHEAST:'NE',NORTHWEST:'NW',SOUTHEAST:'SE',SOUTHWEST:'SW'};
 return String(v||'').trim().toUpperCase().replace(/\./g,'').replace(/\s+/g,' ').split(' ').map((w,i)=>i?streetSuffixes[w]||dirs[w]||w:w).join(' ');
}
function parseStateStreet(value){
 const z=value.trim().match(/^(.+?)[ ,]+(NC|SC|NORTH CAROLINA|SOUTH CAROLINA)(?:[ ,]+([0-9]{5})(?:-[0-9]{4})?)?$/i);
 if(!z||!/^\d/.test(z[1])||/#|\b(?:APT|APARTMENT|UNIT|SUITE|STE|LOT)[ .]+\w/i.test(z[1]))return null;
 const parts=z[1].split(',').map(x=>x.trim()).filter(Boolean);
 let street,city;
 if(parts.length===2){[street,city]=parts}
 else if(parts.length===1){
  const split=parts[0].match(/^(\d+ .+? (?:STREET|ROAD|DRIVE|AVENUE|LANE|COURT|CIRCLE|BOULEVARD|TRAIL|TERRACE|PARKWAY|PLACE|HIGHWAY|LOOP|WAY|ST|RD|DR|AVE|LN|CT|CIR|BLVD|TRL|TER|PKWY|PL|HWY)) ([A-Z][A-Z .'-]+)$/i);
  if(split){street=split[1];city=split[2]}
 }
 if(!street||!city||street.length>95||city.length>45)return null;
 const state=/^(NC|NORTH CAROLINA)$/i.test(z[2])?'NC':'SC';
 return {street,city:city.toUpperCase(),state,zip:z[3]||''};
}
function offerStateLookup(value,id,{automatic=false,keepExisting=false,crossCheck=false,selectedCounty=false}={}){
 const parsed=parseStateStreet(value);if(!parsed||coverage)return;
 const provider=stateAddressSources[parsed.state];
 const wrapper=document.createElement('div');wrapper.className='state-address-action';
 const btnState=document.createElement('button');btnState.type='button';btnState.className='small-button';btnState.textContent='Check '+provider.name+' address points';
 const note=document.createElement('p');note.className='note';note.textContent='Checks the street address with '+provider.name+'. This does not verify mail delivery, utilities or school assignment.';
 wrapper.append(btnState,note);output.prepend(wrapper);
 btnState.addEventListener('click',async()=>{
  if(id!==request)return;btnState.disabled=true;status.textContent='Checking '+provider.name+' address points…';
  if(!keepExisting)choices.replaceChildren();
  const q=new URL(provider.url);
  q.search=new URLSearchParams({SingleLine:[parsed.street,parsed.city,parsed.state,parsed.zip].filter(Boolean).join(', '),outFields:'Addr_type,StAddr,City,Region,Subregion,Postal,Match_addr,AddNum',outSR:'4326',maxLocations:'8',f:'json'});
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8500);
  try{
   const response=await fetch(q,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!response.ok)throw Error();
   const data=await response.json();if(!Array.isArray(data.candidates))throw Error();if(id!==request)return;
   const out=[], seen=new Set();
   for(const c of data.candidates){
    const a=c.attributes,g=c.location;
    if(a?.Addr_type!=='PointAddress'||a.Region?.toUpperCase()!==parsed.state||canonicalStreet(a.StAddr)!==canonicalStreet(parsed.street)||c.score<90||!Number.isFinite(g?.x)||!Number.isFinite(g?.y)||!a.City)continue;
    const zip=String(a.Postal||'').slice(0,5);
    const county=String(a.Subregion||'').trim().replace(/ County$/i,'').toLowerCase().replace(/\b[a-z]/g,l=>l.toUpperCase());
    const label=String(a.Match_addr||c.address||'');if(!label||seen.has(label))continue;seen.add(label);
    const same=a.City.toUpperCase()===parsed.city&&(!parsed.zip||zip===parsed.zip);
    const m={matchedAddress:label,source:provider.name,addressComponents:{state:parsed.state,city:a.City},geographies:{Counties:county?[{NAME:county,STATE:parsed.state==='SC'?'45':'37'}]:[]},coordinates:g};
    out.push({same,m});
   }
   const exact=out.filter(x=>x.same);
   if(crossCheck){
    status.textContent=exact.length===1?provider.name+' independently matched the entered street, city'+(parsed.zip?' and ZIP':'')+'. '+(selectedCounty?'The Horry County result remains selected.':'Select a result.')+' Mail delivery is not verified.':out.length?provider.name+' did not return one exact match. Compare the candidates before selecting. Mail delivery is not verified.':'No exact address point was confirmed by '+provider.name+'. '+(selectedCounty?'The Horry County result remains selected.':'The original Census result is still listed.');
   }
   if(automatic&&exact.length===1){selectMatch(exact[0].m);return}
   for(const {m,same} of out){
    if(selectedCounty&&exact.length===1&&same)continue;
    const b=document.createElement('button');b.type='button';b.textContent=m.matchedAddress+' · '+provider.name;b.addEventListener('click',()=>selectMatch(m));choices.append(b);
   }
   const existingWarning=keepExisting&&choices.children.length?' Review the listed address before selecting it; its city or ZIP may differ.':' Use the county parcel or addressing resources.';
   if(!crossCheck)status.textContent=out.length?(exact.length?'Address point found. Choose the matching result.':provider.name+' found the street with a different city or ZIP. Review the address before selecting it.'):'No matching address point from '+provider.name+'.'+existingWarning;
  }catch{if(id===request)status.textContent=provider.name+' did not load. '+(selectedCounty?'The Horry County result remains selected.':keepExisting&&choices.children.length?'Review the listed address before selecting it; its city or ZIP may differ.':'Use county parcel or addressing resources instead.');}
  finally{clearTimeout(timer);btnState.disabled=false;}
 });
 if(automatic||crossCheck)btnState.click();
}
function offerOfficialFallbacks(value,id){
 const local=horryStreet(value);
 if(local?.auto){
  let stateOffered=false;
  offerHorryLookup(value,id,{onUnconfirmed:()=>{
   if(stateOffered)return;
   stateOffered=true;
   offerStateLookup(value,id,{automatic:true,keepExisting:true});
  },onSelected:selectedId=>offerStateLookup(value,selectedId,{keepExisting:true,crossCheck:true,selectedCounty:true})});
 }
 else if(parseStateStreet(value)){offerStateLookup(value,id,{automatic:true});}
 else if(local){offerHorryLookup(value,id);}
}
function censusLookup(address,id,attempt){
 return new Promise((resolve,reject)=>{
  const callback='sloanAddress'+Date.now()+'_'+id+'_'+attempt,script=document.createElement('script');let timer,finished=false;
  function finish(error,data){if(finished)return;finished=true;clearTimeout(timer);script.remove();delete window[callback];if(error)reject(error);else resolve(data)}
  window[callback]=data=>{const matches=data?.result?.addressMatches;Array.isArray(matches)?finish(null,matches):finish(new Error('unavailable'))};
  script.onerror=()=>finish(new Error('unavailable'));
  timer=setTimeout(()=>finish(new Error('timeout')),10000);
  const url=new URL('https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress');
  url.search=new URLSearchParams({address,benchmark:'Public_AR_Current',vintage:'Current_Current',layers:'Counties',format:'jsonp',callback});script.src=url;document.body.append(script)
 })
}
const inCarolinas=m=>['SC','NC'].includes(m.addressComponents?.state)||(m.geographies?.Counties||[]).some(c=>['45','37'].includes(c.STATE));
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}});
form.addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;
 const value=input.value.trim().replace(/\s*[\r\n]+\s*/g,', ').replace(/\s+/g,' ').replace(/,\s*,/g,',');
 if(!/^[0-9]/.test(value)&&!coverage){
  ++request;choices.replaceChildren();if(pin&&map){map.removeLayer(pin);pin=null}
  if(/[,\s](SC|NC|South Carolina|North Carolina)$/i.test(value)){cityResults(value);return}
  if(!value&&!categoryInput?.value){status.textContent='Enter an address, city and state, or keyword, or choose a resource type.';return}
  filterDirectory('',value);directoryPanel.open=true;
  output.innerHTML='<h3>Directory results</h3><p>No property was matched. The optional resource type and keyword narrow the official links below.</p><p><a href="#resource-directory" data-open-resource-directory>View matching directory resources</a></p>';
  status.textContent='Directory results are ready below.';return;
 }
 const stateHint=value.match(/[,\s](SC|NC)(?:[ ,]+[0-9]{5}(?:-[0-9]{4})?)?$/i);
 filterDirectory(stateHint?.[1]?.toUpperCase()||'');
 if(value.length<10||!/[0-9]/.test(value)){status.textContent='Include the street number, street, city, and state. Add the ZIP if you know it.';return}
 busy=true;const id=++request;choices.replaceChildren();output.innerHTML='<p>Searching the address. No service has been verified.</p>';status.textContent='Searching the U.S. Census address service…';btn.disabled=true;
 try{
  let all=await censusLookup(value,id,1);if(id!==request)return;
  let matches=all.filter(inCarolinas),streetOnly=false;
  // If Census cannot match a secondary address, retry the street with the same service.
  const base=value.replace(/(?:[, ]+)(?:(?:apt\.?|apartment|unit|suite|ste\.?|lot)\s*#?\s*|#\s*)[a-z0-9-]+(?=,|\s+(?:NC|SC)\b|$)/i,'').trim();
  if(!coverage&&!all.length&&base!==value){
   status.textContent='No unit or lot match. Checking the street address…';
   all=await censusLookup(base,id,2);if(id!==request)return;
   matches=all.filter(inCarolinas);streetOnly=!!matches.length;
  }
  if(!matches.length){
   status.textContent=all.length?'The address matched outside North or South Carolina.':'No Census address match found. Check the street number, city, state and ZIP. New construction may not be listed yet.';
   output.innerHTML='<h3>Try official local records.</h3><p>No address or utility provider was verified. Use your county’s GIS or parcel search for the exact property. For a new build, ask the builder for the assigned street address or parcel number.</p>'+countyFallback;offerOfficialFallbacks(value,id);return;
  }
  status.textContent=streetOnly?'Street address match only. Choose it to see county resources; your unit or lot has not been verified.':'Choose the matching address to see county resources.';
  matches.forEach(m=>{const button=document.createElement('button');button.type='button';button.textContent=m.matchedAddress;button.addEventListener('click',()=>selectMatch(m,streetOnly));choices.append(button)});
  if(!streetOnly)offerStateLookup(value,id,{keepExisting:true,crossCheck:true});
 }catch(error){
  if(id!==request)return;
  status.textContent=error.message==='timeout'?'Address search took too long. Please try again or use county GIS.':'Address search is unavailable right now. Try again or use county GIS.';
  output.innerHTML='<h3>Continue with official resources.</h3><p>The address service did not return a result. No utility or coverage result has been verified.</p>'+countyFallback;offerOfficialFallbacks(value,id);
 }finally{busy=false;btn.disabled=false}
});
})();
