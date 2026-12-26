// Restore only the two exact, independently reviewed P6 prompt fields for historical assertions.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(x).digest('hex');
export function restoreBeforeContentP6(candidate,scope){
 if(scope!=='levels')return candidate;
 // Strict suites are also run against historical immutable sources.
 if(sha(candidate)==='ede0ab58a3baeef569299383a6c04f917a9618aaff32153c516705e83ded00f1')return candidate;
 assert.equal(sha(candidate),'80fefb94597057f75b9da1ed44cb348443d3f751f873ec43b387a3ebe7934e54','exact P6 levels bank');
 const obj=JSON.parse(candidate),hits=obj.verbs.scheinen[2].filter(r=>r.id==='l2-s04-a');
 assert.equal(hits.length,1);
 const row=hits[0];assert.equal(row.slot,4);assert.equal(row.objective,undefined);
 assert.deepEqual(row.prompt,{"de":"Lass die Ortsangabe „in Frankfurt“ weg. Beginne mit der Zeitangabe „Am Abend“ und ändere „die Sterne“ zu „der Mond“.","zh":"去掉地点状语 „in Frankfurt“，用时间状语 „Am Abend“ 开头，再把 „die Sterne“ 改成 „der Mond“。"});
 row.prompt={"de":"Ersetze den Ort durch „Am Abend“ am Satzanfang und ändere „die Sterne“ zu „der Mond“.","zh":"用句首的 „Am Abend“ 替换地点，把星星改为月亮。"};
 const restored=JSON.stringify(obj)+'\n';
 assert.equal(sha(restored),'ede0ab58a3baeef569299383a6c04f917a9618aaff32153c516705e83ded00f1','exact pre-P6 levels bank');
 return restored;
}
