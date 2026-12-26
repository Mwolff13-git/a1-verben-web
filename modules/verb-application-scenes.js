/** Curated A1 application scenes. Existing V14 dialogue clips are bound to
 * their published, exact full lines. Stable numeric evidence positions never
 * depend on scene display order; append new positions rather than reusing IDs. */
import {mediaKey,sentenceWithAnswer} from './verb-exercise-media.js?v=qa-content-p3-20261226';
const speaker=(de,zh)=>Object.freeze({de,zh});
const M=speaker('Mia','米娅'), B=speaker('Ben','本'), A=speaker('Anna','安娜');
const S=speaker('Service','服务员'), G=speaker('Gast','顾客');
const context=(speaker,de,zh)=>Object.freeze({speaker,de,zh});
const line=(index,id,verbId,person,speaker,de,answer,zh,tips={},source=null,extra={})=>Object.freeze({
  index,id,verbId,person,speaker,de,answer,zh,model:sentenceWithAnswer(de,answer),
  audioId:source?mediaKey('dialogue',source[0]+'-dialogue','line',source[1]):mediaKey('application','dialogue',id),
  contextTips:Object.freeze(Object.fromEntries(Object.entries(tips).map(([k,v])=>[k,Object.freeze({zh:v})]))),...extra
});
const scene=(id,de,zh,turns)=>Object.freeze({id,de,zh,turns:Object.freeze(turns)});
export const APPLICATION_SCENES=Object.freeze([
  scene('kennenlernen','Sich kennenlernen','认识新朋友',[
    line(0,'kennenlernen-name','heißen',0,A,'Ich ___ Anna.','heiße','我叫安娜。',{Anna:'安娜（人名）'}),
    line(1,'kennenlernen-wohnen','wohnen',1,B,'Wo ___ du?','wohnst','你住在哪里？',{Wo:'在哪里'}),
    line(2,'kennenlernen-kurs','lernen',0,A,'Ich ___ Deutsch.','lerne','我在学德语。',{Deutsch:'德语'},null,{leadIn:[context(A,'Ich wohne in Wuhan.','我住在武汉。')]})
  ]),
  scene('mittagessen','Beim Mittagessen','吃午饭',[
    line(3,'mittagessen-wasser','brauchen',1,M,'___ du Wasser?','Brauchst','你需要水吗？',{Wasser:'水'}),
    line(4,'mittagessen-trinken','trinken',0,B,'Ich ___ Wasser.','trinke','我喝水。',{Wasser:'水'},null,{leadIn:[context(B,'Ja, bitte.','是的，谢谢。')]}),
    line(5,'mittagessen-essen','essen',0,B,'Ich ___ Reis.','esse','我吃米饭。',{Reis:'米饭'},null,{leadIn:[context(M,'Was isst du?','你吃什么？')]})
  ]),
  scene('restaurant','Im Restaurant','在餐厅',[
    line(6,'restaurant-tisch','suchen',5,S,'Guten Tag. ___ Sie einen Tisch?','Suchen','您好，您在找座位吗？',{Guten:'问候语 Guten Tag 的一部分',Tag:'问候语 Guten Tag 的一部分',Sie:'您（尊称）',Tisch:'餐桌'},['restaurant-einkauf',0]),
    line(7,'restaurant-suppe','möchten',0,G,'Ja. Ich ___ eine Suppe bestellen. Was kostet sie?','möchte','是的。我想点一份汤。多少钱？',{Suppe:'汤',bestellen:'点餐；订购',Was:'什么；这里问价格',kostet:'价格是',sie:'它（指汤）'},['restaurant-einkauf',1]),
    // Position 8 is reserved (the price response is context, not a scored
    // turn, because the preceding sentence already gives the finite form).
    line(9,'restaurant-bezahlen','können',0,G,'Danke. ___ ich später bezahlen?','Kann','谢谢。我可以晚点付钱吗？',{später:'晚一点',bezahlen:'付钱'},['restaurant-einkauf',3],{leadIn:[context(S,'Sie kostet sechs Euro.','六欧元。')]})
  ]),
  scene('telefon','Einen Telefontermin vereinbaren','约定通话时间',[
    line(10,'telefon-fragen','können',0,M,'___ ich dich etwas fragen?','Kann','我可以问你一件事吗？',{dich:'你（宾格）',etwas:'某件事',fragen:'问'},['kontakte-termine',0]),
    line(11,'telefon-warten','warten',0,M,'Kein Problem. Ich ___ bis fünf Uhr.','warte','没关系，我等到五点。',{Kein:'没有；与 Problem 连用',Problem:'问题',bis:'直到',Uhr:'点钟'},['kontakte-termine',2],{leadIn:[context(B,'Ja. Aber ich kann jetzt nicht antworten.','可以。不过我现在没法回答。')]}),
    line(12,'telefon-anrufen','anrufen',0,B,'Gut. Ich ___ dich um fünf Uhr an.','rufe','好。我五点给你打电话。',{dich:'你（宾格）',um:'在……点钟',Uhr:'点钟',an:'可分动词 anrufen 的句末前缀'},['kontakte-termine',3])
  ]),
  scene('bahnhof','Am Bahnhof','在火车站',[
    line(13,'bahnhof-gleis','finden',0,M,'Ich ___ Gleis drei nicht.','finde','我找不到三号站台。',{Gleis:'轨道；乘车站台',nicht:'不'},['verkehr',0]),
    line(14,'bahnhof-abfahrt','abfahren',2,B,'Komm mit. Der Zug ___ in fünf Minuten ab.','fährt','跟我来。火车五分钟后发车。',{Komm:'来（祈使形式）',mit:'一起（mitkommen 的可分前缀）',Zug:'火车',in:'……之后（表示将来时间）',Minuten:'分钟',ab:'可分动词 abfahren 的句末前缀'},['verkehr',1]),
    line(15,'bahnhof-einsteigen','einsteigen',3,M,'Wo ___ wir ein?','steigen','我们在哪儿上车？',{Wo:'在哪里',ein:'可分动词 einsteigen 的句末前缀'},['verkehr',2]),
    line(16,'bahnhof-aussteigen','aussteigen',3,B,'Hier. Wir ___ am nächsten Bahnhof aus.','steigen','这里。我们在下一站下车。',{Hier:'这里',am:'an dem，在……',nächsten:'下一个',Bahnhof:'火车站',aus:'可分动词 aussteigen 的句末前缀'},['verkehr',3])
  ]),
  scene('weg','Nach dem Weg fragen','问路',[
    line(17,'weg-plan','verstehen',0,M,'Ich ___ den Plan nicht. Kannst du mir helfen?','verstehe','我看不懂这张图。你能帮我吗？',{Plan:'地图；示意图',Kannst:'能够（du 的形式）',mir:'我（与格）',helfen:'帮助'},['verstaendigung',0]),
    line(18,'weg-adresse','geben',0,B,'Ja. Ich ___ dir die Adresse.','gebe','可以。我把地址给你。',{dir:'你（与格）',Adresse:'地址'},['verstaendigung',1]),
    line(19,'weg-bus','sollen',0,M,'Danke. Welchen Bus ___ ich nehmen?','soll','谢谢。我该乘哪路公交车？',{Welchen:'哪个（阳性宾格）',Bus:'公交车',nehmen:'乘坐'},['verstaendigung',2],{closing:[context(B,'Nimm Bus Nummer vier.','坐四路公交车。')]})
  ]),
  scene('tagesablauf','Vor der Arbeit','上班前的安排',[
    line(20,'tag-aufstehen','aufstehen',0,M,'Ich ___ morgen um sieben Uhr auf.','stehe','我明天七点起床。',{morgen:'明天',um:'在……点钟',Uhr:'点钟',auf:'可分动词 aufstehen 的句末前缀'},['tagesablauf',0]),
    line(21,'tag-oeffnen','öffnen',2,B,'Der Supermarkt ___ um acht Uhr.','öffnet','超市八点开门。',{Supermarkt:'超市',um:'在……点钟',Uhr:'点钟'},['tagesablauf',1]),
    line(22,'tag-einkaufen','einkaufen',0,M,'Dann ___ ich vor der Arbeit ein.','kaufe','那我上班前去买东西。',{Dann:'那时；然后',vor:'在……之前',Arbeit:'工作',ein:'可分动词 einkaufen 的句末前缀'},['tagesablauf',2]),
    line(23,'tag-schliessen','schließen',2,B,'Gut. Morgen ___ der Supermarkt schon um sechs Uhr.','schließt','好。超市明天六点就关门。',{Morgen:'明天',Supermarkt:'超市',schon:'就；已经',um:'在……点钟',Uhr:'点钟'},['tagesablauf',3])
  ])
]);
const turns=new Map(APPLICATION_SCENES.flatMap(s=>s.turns.map(t=>[t.index,t])));
export function applicationDialogueTurn(index,verbId){
  const turn=turns.get(index);return turn?.verbId===verbId?turn:null;
}
