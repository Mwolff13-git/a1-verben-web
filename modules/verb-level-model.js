/** One release-time catalogue; a syntactically incomplete level is never startable. */
export const LEVEL_SLOTS = Object.freeze({
  2:Object.freeze(['form','form','transform','transform','case','case','correct','correct','translate','translate','listen','listen']),
  3:Object.freeze(['transform','transform','transform','translate','translate','translate','listen','listen','dialogue','dialogue','writing','writing'])
});
export const LEVEL_SIZE=12;
export const LEVEL_MIN_FIVE=11;
export const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
export const levelRowId=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9._:-]{0,119}$/.test(x);
export const levelValue=x=>x===2||x===3;
const text=(x,max=1200)=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=max;
const pair=x=>record(x)&&text(x.de)&&text(x.zh);
const contextPair=x=>record(x)&&(text(x.de)||x.de==='')&&text(x.zh);
const answerList=(a,empty=false)=>Array.isArray(a)&&a.length>=(empty?0:1)&&a.length<=16&&a.every(x=>text(x,450));
const own=(o,k)=>Object.hasOwn(o,k);
export const exactLevelText=s=>typeof s==='string'?s.trim().normalize('NFC'):'';

export function levelAudioPath(repo,clip){
  if(typeof clip!=='string')return false;
  return repo==='verben'?/^audio\/[a-f0-9]{24}\.(?:mp3|wav)$/.test(clip):
    repo==='kurs'&&/^medien\/lernen\/[a-f0-9]{64}\.wav$/.test(clip);
}
function validAudio(a,model){
  return record(a)&&['prompt','model'].includes(a.role)&&text(a.text)&&levelAudioPath(a.repo,a.clip)&&
    (a.role!=='model'||exactLevelText(a.text)===exactLevelText(model.de));
}
const validObjective=x=>record(x)&&pair(x.prompt)&&(!own(x,'context')||contextPair(x.context))&&answerList(x.answers)&&pair(x.model)&&(!own(x,'closed')||typeof x.closed==='boolean');
export function validLevelTask(row,level){
  if(!record(row)||!levelRowId(row.id)||!Number.isInteger(row.slot)||LEVEL_SLOTS[level]?.[row.slot-1]!==row.kind||
     !pair(row.prompt)||!pair(row.model)||!answerList(row.answers,!!row.objective)||
     (own(row,'context')&&!contextPair(row.context))||(own(row,'why')&&!pair(row.why))||
     (own(row,'objective')&&!validObjective(row.objective))||!Array.isArray(row.sources)||row.sources.length<1||
     row.sources.length>12||!row.sources.every(s=>text(s,500)))return false;
  if(own(row,'rubric')&&(!Array.isArray(row.rubric)||row.rubric.length>8||!row.rubric.every(pair)))return false;
  const audio=row.audio??[];
  if(!Array.isArray(audio)||audio.length>6||!audio.every(a=>validAudio(a,row.model)))return false;
  if(row.kind==='listen'&&!audio.some(a=>a.role==='prompt'))return false;
  if(['dialogue','writing'].includes(row.kind)&&!row.objective)return false;
  if(row.objective&&normalizeLevelAnswer(row.objective.model.de)===normalizeLevelAnswer(row.model.de))return false;
  return true;
}
export function createLevelBank(raw,ids){
  const out=new Map();
  if(raw?.version!==1||!record(raw.verbs))return out;
  for(const id of ids){
    const source=own(raw.verbs,id)?raw.verbs[id]:null;
    if(!record(source))continue;
    const levels={};
    const claimed=new Set();
    for(const level of [2,3]){
      const rows=source[level];
      if(!Array.isArray(rows)||rows.length<LEVEL_SIZE||rows.length>LEVEL_SIZE*12)continue;
      const slots=Array.from({length:LEVEL_SIZE},()=>[]), byId=new Map();
      let intact=true;
      for(const row of rows){
        if(!validLevelTask(row,level)||byId.has(row.id)||claimed.has(row.id)){intact=false;break;}
        byId.set(row.id,row);slots[row.slot-1].push(row);
      }
      if(intact&&slots.every(s=>s.length)&&pickLevelRows({slots})){
        for(const key of byId.keys())claimed.add(key);
        levels[level]={slots,byId};
      }
    }
    if(levels[2])out.set(id,levels);
  }
  return out;
}
// Keep inner punctuation, grammar, capitalization, tokens and accent distinctions.
// A terminal full stop/question mark is not the intended skill in these tasks.
export function normalizeLevelAnswer(value){
  return typeof value==='string'?value.trim().normalize('NFC').replace(/[’‘]/g,"'").replace(/\s+/gu,' ').replace(/\s*[.!?]+$/u,''):'';
}
export const answerMatches=(raw,answers)=>answers.some(a=>normalizeLevelAnswer(raw)===normalizeLevelAnswer(a));

// Strict numeric clock aliases, only in verified clock-labelled fact fields,
// with at least one numeric author answer. Spoken forms remain authored aliases.
const clockFields=new Set(['Uhrzeit (24-Stunden-Format)','neue Uhrzeit im 24-Stunden-Format',
  'Abfahrt im 24-Stunden-Format','späteste Uhrzeit','Arbeitsbeginn','Beginn der Pause',
  'Filmbeginn','Treffzeit','Beginn vom Kurs','Uhrzeit','Startzeit']);
const numberWords=Object.freeze(Object.fromEntries(['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn','zwanzig','einundzwanzig','zweiundzwanzig','dreiundzwanzig','vierundzwanzig'].map((word,i)=>[word,String(i)])));
function factNumber(s){
  return Object.hasOwn(numberWords,s)?numberWords[s]:/^[0-9]{1,2}$/u.test(s)?String(Number(s)):null;
}
function spokenClock(value){
  const input=value.toLocaleLowerCase('de-DE');
  const m=input.match(/^(halb|viertel nach|viertel vor) ([\p{L}]+|\d{1,2})$/u);
  if(!m)return null;
  const number=factNumber(m[2]);
  return number!==null&&Number(number)>=1&&Number(number)<=12?m[1]+' '+number:null;
}
function numericClock(value){
  const s=value.trim().replace(/\s+/gu,' ').replace(/\s*:\s*/gu,':');
  const m=s.match(/^(\d{1,2}):(\d{2})(?: Uhr)?$/u)??s.match(/^(\d{1,2}) Uhr(?: (\d{2}))?$/u);
  if(!m||Number(m[1])>23||Number(m[2]??0)>59)return null;
  return m[1].padStart(2,'0')+':'+(m[2]??'00');
}

// These reviewed V1 tasks explicitly demand the finite verb first. The
// exact declarative inverse violates that instruction; other paraphrases
// are not interpreted as grammatical failures. Include the full task
// signature because row IDs repeat in different verb banks.
const reviewedV1Reverse=new Map([
  [3,"l3-s02-a","Fahrt ihr am Sonntag mit dem Fahrrad zum See?","Formuliere daraus eine Ja-nein-Frage an zwei Freunde. Ändere Samstag zu Sonntag und Auto zu Fahrrad. Beginne mit dem gebeugten Verb.","Ihr fahrt am Sonntag mit dem Fahrrad zum See."],
  [2,"l2-s04-a","Kostet ein Brötchen fünfzig Cent?","Formuliere eine Ja-nein-Frage für nur ein Brötchen und den Preis „fünfzig Cent“. Beginne mit dem gebeugten Verb.","Ein Brötchen kostet fünfzig Cent."],
  [3,"l3-s02-a","Kostet eine Tasse Tee zwei Euro?","Ändere Brötchen und Preis zu „eine Tasse Tee“ und „zwei Euro“. Die Frage bleibt eine Ja-nein-Frage. Beginne mit dem gebeugten Verb.","Eine Tasse Tee kostet zwei Euro."],
  [2,"l2-s04-a","Dauert der Kurs zwei Wochen?","Bilde eine Ja-nein-Frage zu einem Kurs und zwei Wochen. Beginne mit dem gebeugten Verb.","Der Kurs dauert zwei Wochen."],
  [3,"l3-s02-a","Dauert die Pause fünf Minuten?","Ändere Kurs und Wochen zu „die Pause“ und „fünf Minuten“. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb.","Die Pause dauert fünf Minuten."],
  [2,"l2-s04-a","Gefällt dir das Bild?","Bilde eine Ja-nein-Frage mit „dir“ und mit dem Bild statt den Blumen. Beginne mit dem gebeugten Verb.","Dir gefällt das Bild."],
  [3,"l3-s01-a","Gefallen meinem Vater die Schuhe?","Verwende „meinem Vater“ und „die Schuhe“. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb.","Meinem Vater gefallen die Schuhe."],
  [2,"l2-s04-a","Regnet es am Sonntag in Bonn?","Frage nach Sonntag statt Samstag. Stelle das Verb an den Anfang.","Es regnet am Sonntag in Bonn."],
  [3,"l3-s01-a","Regnet es am Sonntag in Bonn?","Ändere Tag und Ort zu Sonntag und Bonn. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb.","Es regnet am Sonntag in Bonn."],
  [3,"l3-s02-a","Regnet es am Freitag in Köln?","Ändere den Tag zu Freitag und den Ort zu Köln. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb.","Es regnet am Freitag in Köln."],
  [2,"l2-s03-a","Scheint morgen die Sonne?","Ändere die Zeit zu „morgen“. Bilde eine Ja-nein-Frage mit Verb am Anfang.","Morgen scheint die Sonne."],
  [3,"l3-s02-a","Scheint morgen die Sonne?","Ändere Zeit und Subjekt zu „morgen“ und „die Sonne“. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb.","Morgen scheint die Sonne."],
  [3,"l3-s01-a","Schmecken dir die Birnen gut?","Ändere die Person zu „dir“ und die Äpfel zu Birnen. Formuliere eine Ja-nein-Frage. Beginne mit dem gebeugten Verb.","Dir schmecken die Birnen gut."],
  [3,"l3-s02-a","Schmecken euch die Tomaten gut?","Verwende „euch“ und die Tomaten statt der Suppe. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb.","Euch schmecken die Tomaten gut."],
  [2,"l2-s04-a","Tut dir ein Fuß weh?","Frage die Person nach einem einzelnen Fuß. Gib zuerst das Verb an.","Dir tut ein Fuß weh."]
].map(([level,id,model,prompt,reverse])=>[JSON.stringify([level,id,model,prompt]),normalizeLevelAnswer(reverse).toLocaleLowerCase('de-DE')]));

function reviewedV1Failure(task,raw,fallback,level){
  if(fallback||task.kind!=='transform'||(level!==2&&level!==3))return false;
  const reverse=reviewedV1Reverse.get(JSON.stringify([level,task.id,task.model?.de,task.prompt?.de]));
  return reverse!==undefined&&normalizeLevelAnswer(raw).toLocaleLowerCase('de-DE')===reverse;
}

// Only known explicit opening constraints are graded negatively. This is
// not a grammar parser; a different continuation remains unassessed.
function requiresOpeningFailure(task,raw,fallback,level){
  const item=fallback?task.objective:task, p=item?.prompt?.de??'';
  const normalized=normalizeLevelAnswer(raw).toLocaleLowerCase('de-DE');
  const lower=s=>normalizeLevelAnswer(s).toLocaleLowerCase('de-DE');
  const starts=(value,prefix)=>value.startsWith(prefix)&&
    (value.length===prefix.length||!/[\p{L}\p{N}_-]/u.test(value[prefix.length]));
  if((!fallback&&task.kind==='transform'&&(level===2||level===3))||
     (fallback&&level===2&&task.kind==='translate'&&p.startsWith('Neue Übersetzung:'))){
    const literal=p.match(/(?:[Bb]eginne mit (?:der Zeitangabe )?„([^“]+)“|Aussagesatz mit „([^“]+)“ am Anfang|Aussage mit „([^“]+)“ am Anfang|Stelle „([^“]+)“ an den Anfang|Ersetze den Ort durch „([^“]+)“ am Satzanfang)/u);
    const prefix=literal?.slice(1).find(Boolean);
    if(prefix&&starts(lower(item.model.de),lower(prefix))){
      if(!starts(normalized,lower(prefix)))return true;
      const stock=!fallback&&level===3&&prefix==='In diesem Beispiel'&&
        p.match(/^Formuliere aus der Vorlage einen Aussagesatz\. Verwende „(ich|du|wir|ihr)“ als Subjekt,/u);
      if(stock){
        const required=stock[1], tail=normalized.slice(lower(prefix).length).trim().split(' '),
          example=lower(item.model.de).slice(lower(prefix).length).trim().split(' ');
        if(example[1]===required&&/^(ich|du|wir|ihr)$/u.test(tail[1]??'')&&
           tail[1]!==required&&!normalized.split(/[^\p{L}]+/u).includes(required)&&
           !/[,;:]|\b(?:und|oder|aber|denn|sondern)\b/u.test(normalized)){
          if(tail[0]===example[0])return true;
          // An explicit subject instruction remains violated when the learner
          // conjugates for the other subject. Grade only the identical simple
          // model continuation; unrecognized paraphrases are not interpreted.
          const simple=/^in diesem beispiel (\p{L}+) (ich|du|wir|ihr) (.+)$/u;
          const answer=normalized.match(simple), model=lower(item.model.de).match(simple);
          if(answer&&model&&model[2]===required&&answer[2]!==required&&answer[3]===model[3])return true;
        }
      }
    }
    if(!fallback&&level===3&&/\bbeginne mit dem Verb\b/iu.test(p)&&
       /^(ich|du|er|sie|es|wir|ihr|wer|was|wann|wo|wohin|woher|warum|wieso|weshalb|wie|wem|wen|welche[rs]?)\b/u.test(normalized))return true;
  }
  if(level===3&&task.kind==='dialogue'&&
    /^Neue Situation: Frage in einer Ja-nein-Frage, ob (Frau Ebert|Herr Sato) dasselbe tut\. Behalte die Details der Notiz bei und stelle das gebeugte Verb an den Anfang\.$/u.test(p)&&
    (/^(frau ebert|herr sato)\b/u.test(normalized)||
     /^(wer|was|wann|wo|wohin|woher|warum|wieso|weshalb|wie|wem|wen|welche[rs]?)\b/u.test(normalized)))return true;
  return false;
}

// A report's two labels name the recordings, not the grammatical subjects
// of the spoken sentences. Extend only the two reviewed catalogue shapes.
const reportPrompt='Gib für den Bericht aus jeder Aufnahme nur die Zusatzinformation direkt nach der Verbform an. Schreibe beide als „Name: Angabe | Name: Angabe“, ohne Satzpunkte.';
const reportGroups=new Map([
  ['Nora hat dir Aufnahme 1 geschickt, Emil und Tanja haben Aufnahme 2 geschickt.', ['Nora','Emil','Tanja']],
  ['Lara schickt Aufnahme 1 an Ivo und Aufnahme 2 an Nora und Amal.', ['Ivo','Nora','Amal']],
]);
function reportPart(s){
  const m=s.match(/^([^:]+):([^:]+)$/u);
  return m&&m[1].trim()&&m[2].trim()?[m[1].trim(),m[2].trim()]:null;
}

// A different numerical value in an otherwise unchanged report fact
// is an observable contradiction, not a guess about a free paraphrase.
function wrongReportNumber(value,expected){
  const got=value.split(' '), want=expected.split(' ');
  if(got.length!==want.length)return false;
  const differences=want.map((word,i)=>word===got[i]?-1:i).filter(i=>i>=0);
  if(differences.length!==1)return false;
  const i=differences[0];
  const number=s=>{
    const word=s.toLocaleLowerCase('de-DE');
    return own(numberWords,word)?numberWords[word]:/^\d+$/u.test(s)?s.replace(/^0+(?=\d)/u,''):null;
  };
  const a=number(got[i]),b=number(want[i]);
  return a!==null&&b!==null&&a!==b;
}

function gradeReviewedReport(task,allowed,input,split){
  const item=task.objective,group=reportGroups.get(item.context?.de);
  if(!group||item.prompt.de!==reportPrompt||
     !/^l3-s0[78]-report$/u.test(task.id)||task.slot!==Number(task.id.slice(4,6))||
     task.audio?.filter(a=>a.role==='prompt').length!==2||input.length!==2)return null;
  const [single,a,b]=group, pair=a+' und '+b, reverse=b+' und '+a;
  const model=split(item.model?.de).map(reportPart), rows=allowed.map(x=>x.map(reportPart));
  const hasLabels=x=>x.length===2&&x[0]?.[0]===single&&x[1]?.[0]===pair;
  if(!hasLabels(model)||!rows.every(hasLabels)||
     !rows.some(x=>x.every((p,i)=>p[1]===model[i][1])))return null;
  const parts=input.map(reportPart);
  if(parts.some(x=>!x))return 'format';
  const index=label=>label===single?0:label===pair||label===reverse?1:-1;
  const keys=parts.map(p=>index(p[0]));
  if(keys.includes(-1)||keys[0]===keys[1])return 'wrong';
  let known=true;
  for(let i=0;i<2;i++){
    const k=keys[i],fact=parts[i][1];
    if(rows.some(x=>x[k][1]===fact))continue;
    if(rows.some(x=>x[1-k][1]===fact)||wrongReportNumber(fact,model[k][1]))return 'wrong';
    known=false;
  }
  // The format still expects recording 1, then 2. Reversed blocks with
  // their factual assignments intact are not a wrong listening fact.
  return known&&keys[0]===0?'right':'unclear';
}

const factPrompt='Höre den Ausschnitt und gib die geforderten Fakten kurz an. Verwende die Reihenfolge und das Trennzeichen unten.';
// Independent aliases and counter-examples for just three verified open
// cells. Closed neighbouring fields retain their original exact rules.
const reviewedOpenFacts=new Map([
  [['l3-s07-a', 'Name der Anruferin | Art der Nummer | neue Nummer in Ziffern',
    'Mona | Büronummer | 0304872',
    'Hallo Kai, hier ist Mona. Die Nummer vom Büro ist neu. Sie ist null drei null, vier acht, sieben zwei. Ich sage sie noch einmal: null drei null, vier acht, sieben zwei. Bis bald!'],
   [1,'Büronummer','Telefonnummer vom Büro',['Telefonnummer vom Privatanschluss','Privatnummer','Handynummer']]],
  [['l3-s07-course','Samstagsaktivität | Begleitperson | Grund gegen Schwimmen',
    'Rad fahren | Lea | Bad zu',
    'Gehst du am Samstag wieder schwimmen? Nein, das Bad ist zu. Ich fahre mit Lea Rad. Schön! Und am Sonntag? Da bleibe ich zu Hause und lese.'],
   [2,'Bad zu','Schwimmbad ist geschlossen',['Bad ist offen','Das Bad ist offen','Schwimmbad ist offen','Schwimmbad ist geöffnet','Bad war gestern geschlossen']]],
  [['l3-s07-course','Wetter vormittags | Temperatur vormittags | Wetter nachmittags',
    'sonnig | zwölf Grad | Regen und Wind',
    'Hier ist das Wetter für morgen in Linden. Am Vormittag ist es sonnig bei zwölf Grad. Am Nachmittag regnet es und es wird windig. Am Abend sind es nur noch acht Grad.'],
   [2,'Regen und Wind','windig und regnerisch',['sonnig','windstill','trocken','morgens regnerisch']]],
].map(([signature,rule])=>[JSON.stringify(signature),rule]));

function gradeReviewedOpenFact(task,allowed,input,split){
  const item=task.objective, clips=task.audio?.filter(a=>a.role==='prompt');
  if(item.prompt.de!==factPrompt||clips?.length!==1||input.length!==3)return null;
  const rule=reviewedOpenFacts.get(JSON.stringify([task.id,item.context?.de,item.model?.de,clips[0].text]));
  if(!rule)return null;
  const [open,original,alias,wrong]=rule, model=split(item.model.de);
  if(model[open]!==original||!allowed.some(x=>x.every((part,i)=>part===model[i])))return null;
  for(let i=0;i<input.length;i++){
    if(i!==open&&!allowed.some(x=>x[i]===input[i]))return 'wrong';
  }
  if(input[open]===alias)return 'right';
  return wrong.includes(input[open])?'wrong':'unclear';
}

// A Level 3 listening alternative asks for an authored, finite tuple of facts.
function gradeListeningTuple(task,raw){
  const item=task.objective;
  if(!Array.isArray(item?.answers)||!item.answers.length||!item.answers.every(a=>a.includes('|')))return null;
  const fields=item.context?.de?.split('|').map(x=>x.trim())??[];
  const explicit=item.prompt.de.includes('geforderten Fakten');
  // Only separately labelled factual fields have independent aliases. The two
  // interchangeable goods of einkaufen form a coupled pair.
  const coupled=explicit&&fields[0]==='Ware 1'&&fields[1]==='Ware 2';
  const numericFields=fields.map((label,i)=>explicit&&clockFields.has(label)&&
    item.answers.some(a=>numericClock(a.split('|')[i]??'')!==null));
  const canonical=(value,i)=>{
    let v=String(value).trim().normalize('NFC').replace(/[’‘]/g,"'").replace(/\s+/gu,' ').replace(/\s*:\s*/gu,':');
    if(explicit&&/Nummer in Ziffern/i.test(fields[i]??'')&&/^\d(?:[\d ]*\d)?$/u.test(v))v=v.replace(/ /g,'');
    if(explicit&&fields[i]==='Gleisnummer'){
      const number=factNumber(v.toLocaleLowerCase('de-DE').replace(/^gleis\s+/u,''));
      if(number!==null)v=number;
    }
    if(explicit&&['Hinreisetag','Rückreisetag'].includes(fields[i])){
      const m=v.match(/^(\d{1,2})\.\s*(\d{1,2})\.?$/u);
      if(m&&+m[1]>=1&&+m[1]<=31&&+m[2]>=1&&+m[2]<=12)v=+m[1]+'.'+ +m[2]+'.';
    }
    if(explicit&&/preis/i.test(fields[i]??'')){
      const m=v.match(/^(\d+)(?:[,.](\d{1,2}))?\s*(?:€|euro|eur)$/iu);
      if(m)v=String(+m[1]*100+Number((m[2]??'').padEnd(2,'0')))+' ct';
    }
    if(numericFields[i])v=numericClock(v)??spokenClock(v)??v;
    return v;
  };
  const split=a=>normalizeLevelAnswer(a).split('|').map(canonical);
  const allowed=item.answers.map(split), size=allowed[0].length;
  if(size<2||size>4||allowed.some(a=>a.length!==size||a.some(v=>!v)))return null;
  const report=item.prompt.de.includes('Name: Angabe');
  const input=split(raw);
  if(input.length!==size||input.some(v=>!v)||(report&&input.some(v=>!/^.+:.+$/u.test(v))))return 'format';
  if(allowed.some(a=>a.every((v,i)=>v===input[i])))return 'right';
  if(explicit&&fields.length===size){
    const aliasesMatch=allowed[0].every((_,i)=>allowed.some(a=>a[i]===input[i]));
    if(aliasesMatch&&(!coupled||allowed.some(a=>a[0]===input[0]&&a[1]===input[1])))return 'right';
  }
  return (report?gradeReviewedReport(task,allowed,input,split):
    gradeReviewedOpenFact(task,allowed,input,split))??'wrong';
}

// The two numbered primary hearing notes remain open to paraphrase. Only an
// exact reversal of the two recorded notes is a demonstrably wrong assignment.
function gradePrimaryListeningNotes(task,raw){
  const prompt='Schreib für jede Meldung einen Stichpunkt: zuerst die Person oder Sache, danach die Ergänzung. Lass das gebeugte Verb weg. Format: 1: Subjekt | Ergänzung; 2: Subjekt | Ergänzung. Zahlen als Wörter.';
  if(!task.id?.endsWith('-notes')||task.kind!=='listen'||task.prompt?.de!==prompt||
     task.audio?.filter(a=>a.role==='prompt').length!==2)return null;
  const parse=value=>{
    const m=normalizeLevelAnswer(value).match(/^1\s*:\s*([^|;]+)\|([^|;]+);\s*2\s*:\s*([^|;]+)\|([^|;]+)$/u);
    if(!m)return null;
    const parts=m.slice(1).map(v=>v.trim());
    return parts.every(Boolean)?parts:null;
  };
  const input=parse(raw), model=parse(task.model?.de);
  if(!input||!model)return null;
  const equal=(a,b)=>a.every((v,i)=>v===b[i]);
  const allowed=task.answers.map(parse).filter(Boolean);
  if(allowed.some(p=>equal(input,p)))return 'right';
  // Do not invent a grammar/semantic parser; this known reversed tuple is
  // enough to detect a false recording-to-person assignment objectively.
  if(allowed.some(p=>equal(p,model))&&
     (model[0]!==model[2]||model[1]!==model[3])&&
     equal(input,[model[2],model[3],model[0],model[1]]))return 'wrong';
  return null;
}

export function gradeLevelAnswer(task,raw,fallback=false,level=2){
  if(!task||typeof raw!=='string'||raw.length>450)return null;
  const item=fallback?task.objective:task;
  if(!item)return null;
  if(answerMatches(raw,item.answers))return 'right';
  if(!fallback&&level===3&&task.kind==='listen'){
    const notes=gradePrimaryListeningNotes(task,raw);
    if(notes!==null)return notes;
  }
  if(fallback&&level===3&&task.kind==='listen'){
    const tuple=gradeListeningTuple(task,raw);
    if(tuple!==null)return tuple;
  }
  if(!normalizeLevelAnswer(raw))return null;
  if(reviewedV1Failure(task,raw,fallback,level)||requiresOpeningFailure(task,raw,fallback,level))return 'wrong';
  if(!fallback&&task.objective)return 'unclear';
  if(fallback&&!item.closed&&item.answers.some(a=>/\s/u.test(a.trim())))return 'unclear';
  // If the author supplies no objectively finite answer space, unknown is
  // not wrong. Do not turn guesses or self-reports into scoring evidence.
  if(!fallback&&(['transform','translate','dialogue','writing'].includes(task.kind)||(level===3&&task.kind==='listen')))return 'unclear';
  return 'wrong';
}
export function levelScore(results){
  if(!Array.isArray(results)||results.length!==LEVEL_SIZE||!results.every(x=>x===1||x===0))return null;
  return results.reduce((a,b)=>a+b,0);
}
export const levelStars=n=>Number.isInteger(n)&&n>=0&&n<=LEVEL_SIZE?Math.round(5*n/LEVEL_SIZE):0;
export const displayLevel=({l1,2:l2,3:l3}={})=>l3?.best>=LEVEL_MIN_FIVE?3:l2?.best>=LEVEL_MIN_FIVE?2:l1?1:0;
export const unlockedLevel=({l1,2:l2}={})=>l2?.best>=LEVEL_MIN_FIVE?3:l1?2:1;
export const canStartLevel=(bank,progress,id,level)=>levelValue(level)&&unlockedLevel(progress.verbs[id])>=level&&!!bank.get(id)?.[level];
export function pickLevelRows(entry,previous=[]){
  const choices=entry.slots.map((slot,i)=>{
    const past=slot.findIndex(task=>task.id===previous[i]);
    return slot.slice(past+1).concat(slot.slice(0,past+1));
  });
  const used=new Map(), picked=Array(LEVEL_SIZE);
  function place(slot,visited){
    for(const candidate of choices[slot]){
      const key=normalizeLevelAnswer(candidate.model.de);
      if(visited.has(key))continue;
      visited.add(key);
      const owner=used.get(key);
      if(owner===undefined||place(owner,visited)){
        used.set(key,slot);picked[slot]=candidate.id;return true;
      }
    }
    return false;
  }
  for(let i=0;i<choices.length;i++)if(!place(i,new Set()))return null;
  return picked;
}
export function assessedL1History(log){
  const results=new Set();
  for(const [,lane,id,positions,date] of log?.rounds??[]){
    if(lane!=='verb'||date===null||![6,11].includes(positions.length)||
       !positions.every(([pos,,ok],i)=>pos===i&&typeof ok==='boolean'))continue;
    if(Math.round(5*positions.filter(([, ,ok])=>ok).length/positions.length)===5)results.add(id);
  }
  return results;
}
export function isBankRound(bank,round){
  if(!round)return false;
  const level=bank.get(round.id)?.[round.level];
  if(!level)return false;
  const items=round.picked.map(id=>level.byId.get(id));
  return items.every((task,i)=>task&&(round.errors||task.slot===i+1))&&
    (!round.objective||!!items[round.i]?.objective);
}
export function planVerbDay(verbs,progress,bank,{due=[],fresh=[],day=0}={}){
  const allIds=new Set(verbs.map(x=>x.id));
  const valid=xs=>Array.from(new Set(xs)).filter(id=>allIds.has(id));
  const levels=verbs.map(({id})=>{
    const data=progress.verbs[id], level=unlockedLevel(data);
    return level>1&&displayLevel(data)<level&&canStartLevel(bank,progress,id,level)?{id,level,lane:'open'}:null;
  }).filter(Boolean);
  const rev=id=>{
    const data=progress.verbs[id], level=[3,2].find(n=>canStartLevel(bank,progress,id,n)&&data?.[n]?.errors?.length)??1;
    return {id,level,lane:'due'};
  };
  const rotate=xs=>xs.length?xs.slice(day%xs.length).concat(xs.slice(0,day%xs.length)):xs;
  const stock=[valid(due).map(rev),rotate(valid(fresh)).map(id=>({id,level:1,lane:'new'})),rotate(levels)];
  const out=[], seen=new Set();
  for(let i=0;i<2;i++)for(const rows of stock){
    const row=rows.find(x=>!seen.has(x.id));
    if(row){out.push(row);seen.add(row.id);}
  }
  return out;
}

// A day advances only after its currently launched item reaches its terminal
// screen. A cancelled launch, stale history entry or unrelated round cannot
// consume that position.
export function matchesDailyCompletion(queue,index,completed,attempt,round){
  const item=queue[index];
  return !!item&&index===completed+1&&!!attempt&&!!round&&attempt.index===index&&
    typeof attempt.token==='string'&&attempt.token.length>0&&attempt.token===round.token&&
    item.id===attempt.id&&item.id===round.id&&item.level===attempt.level&&item.level===round.level&&
    item.lane===attempt.lane&&item.lane===round.lane;
}
