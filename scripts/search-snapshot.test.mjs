import test from 'node:test';
import assert from 'node:assert/strict';
import {renderStories} from './search-snapshot.mjs';

const stories=Array.from({length:6},(_,i)=>({id:i+1,type:'story',title:'Story '+(i+1),url:'https://example.com/'+i,score:10,descendants:2}));
test('initial stories provide meaningful links, bounded markup and safe structured data',()=>{
  const data=structuredClone(stories);data[0].title='<script>alert("x")</script>';data[0].url='javascript:alert(1)';data[1].url='https://private:password@example.com';
  const html=renderStories(data);
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('javascript:')&&!html.includes('private:password'));
  assert.ok(html.includes('href="https://news.ycombinator.com/item?id=1"'));
  assert.equal((html.match(/<article>/g)||[]).length,6);
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*)<\/script>/)[1]);
  assert.equal(schema.itemListElement.length,6);
  assert.equal(schema.itemListElement[0].name,data[0].title);
});
test('failed or unusable feed data cannot replace the deployed page with an empty shell',()=>{
  assert.throws(()=>renderStories(stories.slice(0,2)),/Not enough/);
  assert.throws(()=>renderStories(stories.map(s=>({...s,deleted:true}))),/Not enough/);
});
