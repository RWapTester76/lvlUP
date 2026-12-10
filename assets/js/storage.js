const DB='human-os',STORE='kv';function open(){return new Promise((ok,no)=>{let r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'k'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
export async function get(k,fallback){try{let d=await open();return await new Promise((ok,no)=>{let r=d.transaction(STORE).objectStore(STORE).get(k);r.onsuccess=()=>ok(r.result?.v??fallback);r.onerror=()=>no(r.error)})}catch{return JSON.parse(localStorage.getItem('human:'+k)??'null')??fallback}}
export async function set(k,v){try{let d=await open();await new Promise((ok,no)=>{let r=d.transaction(STORE,'readwrite').objectStore(STORE).put({k,v});r.onsuccess=ok;r.onerror=()=>no(r.error)})}catch{localStorage.setItem('human:'+k,JSON.stringify(v))}}
export async function backup(){let o={product:'HUMAN OS',schemaVersion:1,exportedAt:new Date().toISOString()};for(let k of ['sessions','custom','notes','xp','settings'])o[k]=await get(k,k==='xp'?0:k==='settings'?{axelVariant:'male'}:[]);return o}
export async function restore(o){
  if(!o || o.product!=='HUMAN OS' || o.schemaVersion!==1) throw Error('Формат файла не поддерживается');
  for(const k of ['sessions','custom','notes']) if(k in o && !Array.isArray(o[k])) throw Error('Повреждён раздел: '+k);
  if('xp' in o && (!Number.isFinite(o.xp) || o.xp<0)) throw Error('Некорректное значение XP');
  if('settings' in o && (!o.settings || typeof o.settings!=='object' || Array.isArray(o.settings))) throw Error('Некорректные настройки');
  // Keep the current state recoverable if an import is interrupted.
  const before=await backup();
  try {
    for(const k of ['sessions','custom','notes','xp','settings']) if(k in o) await set(k,o[k]);
  } catch(err) {
    for(const k of ['sessions','custom','notes','xp','settings']) if(k in before) await set(k,before[k]);
    throw err;
  }
}