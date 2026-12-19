import test from 'node:test';
import assert from 'node:assert/strict';
import {createRouteHistory, ROUTE_HISTORY_SLOT} from '../modules/v16-history.js';

const clone = x => structuredClone(x);
const root = {view:'home', routeKey:'home', manual:null, query:{query:''}, listScroll:0};
const list = {view:'overview', routeKey:'list', manual:null,
  query:{query:'付', group:'restaurant-einkauf'}, listScroll:244, focusVerb:'bezahlen'};
const card = {...list, view:'flow', routeKey:'verb:bezahlen',
  manual:{cursor:{kind:'card',id:'bezahlen'}}};

function browser(other={integration:'leave alone'}) {
  const location = {href:'https://example.test/a1-verben-web/'};
  const entries = [{url:'https://example.test/previous', state:{foreign:true}}, {url:location.href, state:other}];
  let index=1, writes=0;
  const listeners = new Set();
  const history = {
    get state() { return clone(entries[index].state); },
    replaceState(s) { entries[index].state=clone(s); writes++; },
    pushState(s) { entries.splice(++index,entries.length,{url:location.href,state:clone(s)}); writes++; }
  };
  const win = {location, history,
    addEventListener(t, f) { assert.equal(t,'popstate'); listeners.add(f); },
    removeEventListener(t, f) { assert.equal(t,'popstate'); listeners.delete(f); }};
  function emit(state) { for(const f of listeners) f({state:clone(state)}); }
  function step(n) { index+=n; location.href=entries[index].url; emit(entries[index].state); }
  return {win, step, emit, count:()=>entries.length, writes:()=>writes, state:()=>history.state};
}

test('initial replace preserves unrelated state and does not insert a root history trap', () => {
  const b=browser(), restored=[];
  const h=createRouteHistory(b.win,{onRestore:s=>restored.push(s)});
  assert.equal(h.init(root),true);
  assert.equal(h.init(root),false);
  assert.equal(b.count(),2);
  assert.equal(b.state().integration,'leave alone');
  assert.equal(b.state()[ROUTE_HISTORY_SLOT].snapshot.view,'home');
  b.step(-1);
  assert.equal(b.win.location.href,'https://example.test/previous');
  assert.deepEqual(restored,[]);
  assert.equal(h.replace(root),false);
  assert.equal(b.writes(),1);
});

test('filters and exercise stages replace; native Back restores card, list and root without writes', () => {
  const b=browser(), restored=[];
  let h=createRouteHistory(b.win,{onRestore:s=>{restored.push(s);assert.equal(h.push(s),false);assert.equal(h.replace(s),false);}});
  h.init(root);
  h.push({...list, query:{query:''}});
  h.replace(list);
  assert.equal(b.count(),3);
  h.push(card);
  const exercise = {...card, routeKey:'free:verb:bezahlen',manual:{cursor:{kind:'task',id:'bezahlen'}}};
  h.push(exercise);
  h.push({...exercise, manual:{cursor:{kind:'feedback',id:'bezahlen'}}});
  assert.equal(b.count(),5);
  const before=b.writes();
  b.step(-1); b.step(-1); b.step(-1);
  assert.deepEqual(restored,[card,list,root]);
  assert.equal(b.writes(),before);
  b.step(1); b.step(1);
  assert.deepEqual(restored.slice(-2),[list,card]);
});

test('snapshots are detached and foreign state, version and URL are ignored', () => {
  const b=browser(), restored=[];
  const h=createRouteHistory(b.win,{onRestore:s=>restored.push(s)});
  h.init(root);
  const input=clone(list);
  h.push(input);
  input.query.query='not stored';
  const saved=b.state(), slot=saved[ROUTE_HISTORY_SLOT];
  assert.equal(slot.snapshot.query.query,'付');
  b.emit({foreign:true});
  b.emit({[ROUTE_HISTORY_SLOT]:{...slot,version:999}});
  b.emit({[ROUTE_HISTORY_SLOT]:{...slot,page:'https://example.test/other'}});
  b.emit(saved);
  restored[0].query.query='not stored either';
  assert.equal(b.state()[ROUTE_HISTORY_SLOT].snapshot.query.query,'付');
  assert.equal(restored.length,1);
  h.dispose();
  b.emit(saved);
  assert.equal(restored.length,1);
  assert.equal(h.push(card),false);
});

test('browser restrictions and non-object state keep route memory an optional enhancement', () => {
  const withScalar=browser('belongs to another app');
  assert.equal(createRouteHistory(withScalar.win).init(root),false);
  assert.equal(withScalar.state(),'belongs to another app');
  const restricted=browser();
  restricted.win.history.replaceState=()=>{throw Error('blocked');};
  const h=createRouteHistory(restricted.win);
  assert.equal(h.init(root),false);
  assert.equal(h.push(card),false);
  assert.equal(restricted.count(),2);
  const cycle={...root};cycle.cycle=cycle;
  assert.equal(createRouteHistory(browser().win).init(cycle),false);
});
