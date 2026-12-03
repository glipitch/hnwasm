import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderStories(items){
  const stories=items.filter(s=>Number.isSafeInteger(s?.id)&&s.id>0&&s.type==='story'&&!s.dead&&!s.deleted&&typeof s.title==='string'&&s.title.trim()).slice(0,20);
  if(stories.length<5)throw Error('Not enough public stories for the initial page');
  const rows=stories.map((s,i)=>{
    const discussion='https://news.ycombinator.com/item?id='+s.id;
    let destination=discussion;
    try{const url=new URL(s.url);if(['http:','https:'].includes(url.protocol)&&!url.username&&!url.password)destination=url.href;}catch{}
    return `<span class="initial-ordinal">${i+1}.</span><article><a href="${escape(destination)}"><h2>${escape(s.title)}</h2></a><a class="initial-comments" href="${discussion}">${Math.max(0,Number(s.score)||0)} points · ${Math.max(0,Number(s.descendants)||0)} comments</a></article>`;
  }).join('');
  const schema={'@context':'https://schema.org','@type':'ItemList',name:'Hacker News top stories',itemListElement:stories.map((s,i)=>({'@type':'ListItem',position:i+1,name:s.title,url:'https://news.ycombinator.com/item?id='+s.id}))};
  return `<main class="initial-stories" aria-label="Hacker News top stories">${rows}</main><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>`;
}

export async function updateSearchSnapshot(file,fetcher=fetch){
  async function json(url){
    for(let attempt=0;attempt<3;attempt++){
      try{const response=await fetcher(url,{signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error('HN feed returned '+response.status);return await response.json();}
      catch(error){if(attempt===2)throw error;await new Promise(r=>setTimeout(r,200*(attempt+1)));}
    }
  }
  const ids=await json('https://hacker-news.firebaseio.com/v0/topstories.json');
  if(!Array.isArray(ids)||ids.some(id=>!Number.isSafeInteger(id)||id<=0))throw Error('Invalid public story IDs');
  const stories=[];
  for(let i=0;i<Math.min(ids.length,20);i+=5)stories.push(...await Promise.all(ids.slice(i,i+5).map(id=>json(`https://hacker-news.firebaseio.com/v0/item/${id}.json`))));
  const html=readFileSync(file,'utf8'),snapshot=renderStories(stories);
  if(!html.includes('<!-- search-snapshot:start -->')||!html.includes('<!-- search-snapshot:end -->'))throw Error('Search snapshot markers missing');
  writeFileSync(file,html.replace(/<!-- search-snapshot:start -->[\s\S]*?<!-- search-snapshot:end -->/,()=>`<!-- search-snapshot:start -->${snapshot}<!-- search-snapshot:end -->`));
  return stories.filter(Boolean).length;
}

if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
  if(!process.argv[2])throw Error('Pass the published index.html path');
  console.log('Rendered '+await updateSearchSnapshot(resolve(process.argv[2]))+' public stories into the initial HTML');
}
