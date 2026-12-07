import {mkdir, readdir, readFile, writeFile, cp, rm} from 'node:fs/promises';
const root=new URL('./',import.meta.url), out=new URL('production-public/',root);
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
await cp(new URL('assets/',root),new URL('assets/',out),{recursive:true});
const live='https://sloanhomeinspections.com';
const redirects={
 '/services':'/residential-inspections',
 '/coverage-areas':'/sloan-home-inspections-coverage-area',
 '/manufactured-home-certifications':'/manufactured-home-inspections'
};
const pages=[];
for(const name of (await readdir(root)).sort()){
 if(!name.endsWith('.html'))continue;
 const slug='/'+name.replace(/\.html$/,'');
 if(Object.hasOwn(redirects,slug))continue;
 const original=await readFile(new URL(name,root),'utf8');
 const content=original.replace(/<meta\s+name=["']robots["'][^>]*>/gi,'')
 .replace(/<link\s+rel=["']canonical["'][^>]*>/gi,'')
 .replaceAll('https://sloan-home-inspections-demo.christine-086.workers.dev',live);
 const canonical=live+(name==='index.html'?'/':slug);
 if(content.split('</head>').length!==2)throw Error('Head missing: '+name);
 const marker=name==='404.html'?'<meta name="robots" content="noindex">':'<link rel="canonical" href="'+canonical+'">';
 const html=content.replace('</head>',marker+'</head>');
 if(name==='index.html'&&(!html.includes('app.spectora.com/home-inspectors/sloan-home-inspections/schedule')||!/tel:(?:\+1)?8432094792/.test(html)))throw Error('Homepage booking or phone link missing');
 await writeFile(new URL(name,out),html);
 if(name!=='404.html')pages.push(canonical);
}
if(pages.length<22)throw Error('Missing public pages');
await writeFile(new URL('robots.txt',out),'User-agent: *\nAllow: /\nSitemap: '+live+'/sitemap.xml\n');
await writeFile(new URL('sitemap.xml',out),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>\n');
await writeFile(new URL('_redirects',out),Object.entries(redirects).flatMap(([from,to])=>['','.html','/'].map(end=>from+end+' '+to+' 301')).join('\n')+'\n');
console.log('Prepared '+pages.length+' public pages, sitemap, and redirects.');