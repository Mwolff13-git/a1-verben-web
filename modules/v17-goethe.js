import {norm} from './learning-model.js';

const oldIrregular=new Set('sein haben heißen kommen sprechen gehen fahren essen trinken möchten können müssen lesen schreiben anrufen finden abfahren einsteigen aussteigen helfen geben nehmen verstehen aufstehen schließen'.split(' '));
const tails={abfliegen:'ab',abgeben:'ab',abholen:'ab',anbieten:'an',anfangen:'an',anklicken:'an',ankommen:'an',ankreuzen:'an',anmachen:'an',anmelden:'an',anziehen:'an',aufhören:'auf',ausfüllen:'aus',ausmachen:'aus',aussehen:'aus',ausziehen:'aus',einladen:'ein',fernsehen:'fern',kennenlernen:'kennen',mitbringen:'mit',mitkommen:'mit',mitmachen:'mit',mitnehmen:'mit','rad-fahren':'Rad',umziehen:'um',vorstellen:'vor','weh-tun':'weh'};
const reflexive=new Set(['anmelden','anziehen','ausziehen','duschen','entschuldigen','freuen','kümmern','treffen','vorstellen','waschen']);
const pron=['mich','dich','sich','uns','euch','sich'];
const idFor=de=>norm(de.replace(/^(?:\(sich\)|sich) /u,'')).replace(/\s+/g,'-');
const have=t=>typeof t==='string'&&t.trim()===t&&t.length>0;
const assert=(ok,label)=>{if(!ok)throw new Error('V17: '+label);};
const finish=s=>/[.?!]$/.test(s)?s:s+'。';
const prefix=(word,replace)=>word.replace(word[0],replace);
const lessonNotes={
 bringen:['Im Präsens kein Stammwechsel; Vergangenheit: brachte, gebracht.','现在时词干不变；过去形式是 brachte、gebracht。'],
 mitbringen:['Wie bringen: im Präsens kein Stammwechsel; Vergangenheit: brachte mit, mitgebracht.','像 bringen 一样，现在时词干不变；过去形式是 brachte mit、mitgebracht。'],
 kennen:['Im Präsens kein Stammwechsel; Vergangenheit: kannte, gekannt.','现在时词干不变；过去形式是 kannte、gekannt。'],
 regnen:['Im Wortsinn verwendet man nur „es regnet“.','表示天气时只用 es regnet（下雨）。'],
 'weh-tun':['Meist steht die Körperstelle als Subjekt: Mein Kopf tut weh. Meine Füße tun weh.','通常用身体部位作主语：Mein Kopf tut weh（我头疼），Meine Füße tun weh（我脚疼）。'],
 möchten:['Höfliche Wunschform von mögen; nicht der Infinitiv eines eigenen Verbs.','mögen 的礼貌愿望形式，并不是一个独立的动词原形。']
};
const restricted={regnen:[2], 'weh-tun':[2,5], dauern:[2,5]};
const variants=[
 ['an sein','开着（电器、灯光）','Das Licht ist an.','灯开着。'],
 ['auf sein','开着（门窗）','Das Fenster ist auf.','窗户开着。'],
 ['aus sein','关着；结束了','Der Fernseher ist aus.','电视关着。'],
 ['weg sein','不在；已经离开','Anna ist schon weg.','安娜已经走了。'],
 ['zu sein','关着（门窗）','Die Tür ist zu.','门关着。']
];
export function extendGoethe(original,meta,batches){
 assert(original.verbs.length===40&&Array.isArray(meta.rows)&&batches.length===4,'Ausgangsdaten');
 const catalogue=new Map(meta.rows.map(r=>[r[0],r]));
 const groups=meta.groups.map(([id,de,zh,ids])=>({id,de,zh,verbIds:ids.split(' ')}));
 const groupFor=id=>groups.find(g=>g.verbIds.includes(id))?.id;
 const originalVerbs=original.verbs.map(v=>({...v,grammar:oldIrregular.has(v.id)?'irregular':'regular',
   separable:['anrufen','abfahren','einsteigen','aussteigen','aufstehen','einkaufen'].includes(v.id),
   ...(v.id==='sein'?{expressions:variants,aliases:[...(v.aliases||[]),...variants.flatMap(x=>x.slice(0,2))]}:{})}));
 assert(catalogue.size===157&&variants.every(x=>catalogue.get(x[0])?.[2]==='sein'),'Sein-Ausdrücke');
 for(const v of original.verbs)assert(catalogue.get(v.de)?.[2]==='base','V16-Bestand '+v.de);
 const seen=new Set(originalVerbs.map(v=>v.id));
 const entries=new Map();
 const verbs=batches.flatMap(batch=>{
   const lines=batch.trim().split(/\r?\n/u);
   assert(lines.length===28,'Paketgröße '+lines.length);
   return lines.map(line=>{
     const bits=line.split('|'),[de,flag,formsTxt,deTxt,zhTxt]=bits;
     const def=catalogue.get(de),id=idFor(de),group=groupFor(id);
     assert(bits.length===5&&def?.[2]==='new'&&group&&!seen.has(id)&&['R','U'].includes(flag),'Verb '+de);
     seen.add(id);
     const forms=formsTxt.split(','),p=deTxt.split('§'),zh=zhTxt.split('§');
     assert(forms.length===6&&forms.every(x=>/^[\p{L}]+$/u.test(x))&&p.length===6&&zh.length===6&&zh.every(have),'Daten für '+de);
     const tail=tails[id], refl=reflexive.has(id), grammar=flag==='R'?'regular':'irregular';
     const rows=p.map((line,i)=>{
       const marked=line.match(/@([1-6])$/u),person=marked?Number(marked[1])-1:i;
       const source=marked?line.slice(0,-2):line;
       assert((source.match(/~/g)||[]).length===1&&/[.?!]$/u.test(source),'Lücke '+de+' '+i);
       const first=source.replace('~','___'), f=forms[person];
       if(tail)assert(new RegExp('\\b'+tail+'(?:, oder)?[.!?]$','u').test(first),'Verbzusatz '+de);
       if(restricted[id])assert(restricted[id].includes(person),'Unübliche Person '+de);
       const at=first.indexOf('___'),answer=at===0?prefix(f,f[0].toUpperCase()):f;
       return {de:first,zh:finish(zh[i]),answer,person};
     });
     assert(new Set(rows.map(r=>r.de)).size===6,'Doppelte Lücke '+de);
     const showForms=forms.map((f,i)=>restricted[id]&&!restricted[id].includes(i)?'—':[f,refl?pron[i]:null,tail].filter(Boolean).join(' '));
     const candidates=(id==='regnen'?['regne','regnest','regnet','regnen']:forms);
     const byForm=new Set(candidates.map(norm));
     assert(byForm.size>=3,'Antwortoptionen '+de);
     const row=rows[0],options=[row.answer,...[...new Set(candidates)].filter(f=>norm(f)!==norm(row.answer))].slice(0,3);
     const presentShift=new Set(['anfangen','aussehen','dürfen','einladen','empfehlen','fernsehen','gefallen','halten','laufen','mitnehmen','mögen','rad-fahren','schlafen','sehen','sollen','treffen','tun','waschen','weh-tun','werden','wissen','wollen','abgeben']);
     const indexes=presentShift.has(id)?[1,2]:[];
     if(['dürfen','mögen','sollen','wollen','wissen','werden','tun'].includes(id))indexes.push(0,4);
     const lesson=lessonNotes[id]??(grammar==='regular'?
       ['Das Verb folgt einem regelmäßigen Muster.','这个动词按规则变位。']:
       indexes.length?['Achte im Präsens auf die markierten Formen.','注意现在时中标出的特殊形式。']:
       ['Im Präsens ohne Stammwechsel; unregelmäßig in der Vergangenheit.','现在时词干不变；过去形式不规则。']);
     const exOrder=rows.some(r=>r.person===0)?[0,2]:[0,3];
     const examples=exOrder.map(i=>[rows[i].de.replace('___',rows[i].answer),rows[i].zh]);
     const v={id,de,zh:def[1],group,grammar,reflexive:refl,separable:!!tail&&!['Rad','weh'].includes(tail),newGoethe:true,forms,showForms,
       aliases:[de.replace(/^\(sich\) /,'')],examples,spokenLemma:de.replace(/^\(sich\) /,'sich '),
       task:{...row,options,correct:0,hintDe:lesson[0],hintZh:lesson[1]}};
     entries.set(id,{goethe:true,rounds:rows.map(r=>({first:r,retry:r,person:r.person})),
        notes:{de:lesson[0],zh:lesson[1],highlightRows:indexes.filter(i=>showForms[i]!=='—')}});
     return v;
   });
 });
 assert(verbs.length===112&&meta.rows.filter(r=>r[2]==='new').every(r=>seen.has(idFor(r[0]))),'Vollständigkeit');
 for(const g of groups)g.verbIds=verbs.filter(v=>v.group===g.id).map(v=>v.id);
 return {verbs:[...originalVerbs,...verbs],groups:[...original.groups,...groups],entries};
}
export function grammarMarkup(v,words){
 const labels=v.grammar==='regular'?words('规则动词','regelmäßig'):words('不规则动词','unregelmäßig');
 return '<span class="gv-grammar gv-grammar-'+v.grammar+'">'+labels+'</span>'+
   (v.separable?' <span class="gv-grammar">'+words('可分','trennbar')+'</span>':'')+
   (v.reflexive?' <span class="gv-grammar">'+words('反身用法','reflexiv')+'</span>':'');
}
