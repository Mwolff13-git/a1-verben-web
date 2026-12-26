import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createLevelBank,gradeLevelAnswer} from '../modules/verb-level-model.js';

import {restoreBeforeContentP1} from './verb-content-p1-history.mjs';
import {restoreBeforeContentP2} from './verb-content-p2-history.mjs';
import {restoreBeforeContentP3} from './verb-content-p3-history.mjs';
const read=path=>{const raw=fs.readFileSync(new URL('../data/'+path,import.meta.url),'utf8');return path==='verb-vertiefung-v1.json'?restoreBeforeContentP1(restoreBeforeContentP2(restoreBeforeContentP3(raw,'extra'),'extra'),'extra'):path==='v17-source/batch-2.txt'?restoreBeforeContentP2(raw,'batch2'):raw;};
const digest=s=>createHash('sha256').update(s).digest('hex');
import {restoreR11} from './qa-20261226-verb-history.mjs';
const bank=restoreR11(read('verb-levels-v1.json'));
const row=(v,l,id)=>bank.verbs[v][l].find(r=>r.id===id);
const r4Delta=[["sein","2","l2-s07-a",[[["answers"],["Du bist heute zu Hause."],["Du bist heute zu Hause.","Du bist heute zuhause."]]]],["sein","3","l3-s07-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["wohnen","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["gehen","2","l2-s08-a",[[["answers"],["Meine Eltern gehen zu Fuß nach Hause."],["Meine Eltern gehen zu Fuß nach Hause.","Meine Eltern gehen zu Fuß nachhause."]]]],["gehen","2","l2-s12-a",[[["answers"],["Du gehst zu Fuß nach Hause."],["Du gehst zu Fuß nach Hause.","Du gehst zu Fuß nachhause."]]]],["gehen","2","l2-s07-b",[[["answers"],["Meine Eltern gehen zu Fuß nach Hause."],["Meine Eltern gehen zu Fuß nach Hause.","Meine Eltern gehen zu Fuß nachhause."]]]],["gehen","2","l2-s08-b",[[["answers"],["Ich gehe zu Fuß nach Hause."],["Ich gehe zu Fuß nach Hause.","Ich gehe zu Fuß nachhause."]]]],["gehen","2","l2-s11-b",[[["answers"],["Wir gehen zu Fuß nach Hause."],["Wir gehen zu Fuß nach Hause.","Wir gehen zu Fuß nachhause."]]]],["fahren","3","l3-s07-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["fahren","3","l3-s08-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["arbeiten","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["abfahren","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["einkaufen","3","l3-s07-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["einkaufen","3","l3-s08-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["abholen","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["anfangen","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["anfangen","3","l3-s08-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["besuchen","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["bleiben","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["dauern","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["drucken","2","l2-s08-b",[[["answers"],["Ich drucke das Ticket zu Hause."],["Ich drucke das Ticket zu Hause.","Ich drucke das Ticket zuhause."]]]],["dürfen","2","l2-s02-a",[[["model","zh"],"孩子可晚睡。","孩子今天可以晚一点睡。"],[["context","zh"],"孩子可晚睡。","孩子今天可以晚一点睡。"]]],["dürfen","2","l2-s11-a",[[["model","zh"],"您不能进去。","这里您不能进去。"]]],["dürfen","2","l2-s12-a",[[["model","zh"],"我们可以拍照。","我们可以在这里拍照。"]]],["dürfen","2","l2-s04-b",[[["model","zh"],"我们可以拍照。","我们可以在这里拍照。"]]],["dürfen","2","l2-s08-b",[[["model","zh"],"您不能进去。","这里您不能进去。"],[["context","zh"],"您不能进去。","这里您不能进去。"]]],["dürfen","2","l2-s11-b",[[["model","zh"],"孩子可晚睡。","孩子今天可以晚一点睡。"]]],["dürfen","3","l3-s05-a",[[["model","zh"],"从明天起，阿米尔可以回学校了。 / 孩子可晚睡。","从明天起，阿米尔可以回学校了。 / 孩子今天可以晚一点睡。"],[["context","zh"],"从明天起，阿米尔可以回学校了。 / 孩子可晚睡。","从明天起，阿米尔可以回学校了。 / 孩子今天可以晚一点睡。"]]],["dürfen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我可以停车。 / 我们可以拍照。","两项信息：我可以在这里停车。 / 我们可以在这里拍照。"],[["objective","model","zh"],"我可以停车。 / 我们可以拍照。","我可以在这里停车。 / 我们可以在这里拍照。"]]],["dürfen","3","l3-s11-b",[[["model","zh"],"我可以停车。 / 我们可以拍照。","我可以在这里停车。 / 我们可以在这里拍照。"],[["context","zh"],"两项信息：我可以停车。 / 我们可以拍照。","两项信息：我可以在这里停车。 / 我们可以在这里拍照。"]]],["dürfen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们可以拍照。 / 我可以停车。","两项信息：我们可以在这里拍照。 / 我可以在这里停车。"],[["objective","model","zh"],"我们可以拍照。 / 我可以停车。","我们可以在这里拍照。 / 我可以在这里停车。"]]],["dürfen","3","l3-s12-b",[[["model","zh"],"我们可以拍照。 / 我可以停车。","我们可以在这里拍照。 / 我可以在这里停车。"],[["context","zh"],"两项信息：我们可以拍照。 / 我可以停车。","两项信息：我们可以在这里拍照。 / 我可以在这里停车。"]]],["empfehlen","3","l3-s05-a",[[["model","zh"],"我推荐你试试不加肉的沙拉。 / 你们推荐咖啡馆。","我推荐你试试不加肉的沙拉。 / 你们给我们推荐一家咖啡馆。"],[["context","zh"],"我推荐你试试不加肉的沙拉。 / 你们推荐咖啡馆。","我推荐你试试不加肉的沙拉。 / 你们给我们推荐一家咖啡馆。"]]],["empfehlen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我推荐你试试不加肉的沙拉。 / 我推荐这汤。","两项信息：我推荐你试试不加肉的沙拉。 / 我给你推荐这碗汤。"],[["objective","model","zh"],"我推荐你试试不加肉的沙拉。 / 我推荐这汤。","我推荐你试试不加肉的沙拉。 / 我给你推荐这碗汤。"]]],["empfehlen","3","l3-s11-b",[[["model","zh"],"我推荐你试试不加肉的沙拉。 / 我推荐这汤。","我推荐你试试不加肉的沙拉。 / 我给你推荐这碗汤。"],[["context","zh"],"两项信息：我推荐你试试不加肉的沙拉。 / 我推荐这汤。","两项信息：我推荐你试试不加肉的沙拉。 / 我给你推荐这碗汤。"]]],["empfehlen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我推荐你试试不加肉的沙拉。 / 我们推荐车站旁的酒店。","两项信息：我推荐你试试不加肉的沙拉。 / 我们给你们推荐火车站旁的那家酒店。"],[["objective","model","zh"],"我推荐你试试不加肉的沙拉。 / 我们推荐车站旁的酒店。","我推荐你试试不加肉的沙拉。 / 我们给你们推荐火车站旁的那家酒店。"]]],["empfehlen","3","l3-s12-b",[[["model","zh"],"我推荐你试试不加肉的沙拉。 / 我们推荐车站旁的酒店。","我推荐你试试不加肉的沙拉。 / 我们给你们推荐火车站旁的那家酒店。"],[["context","zh"],"两项信息：我推荐你试试不加肉的沙拉。 / 我们推荐车站旁的酒店。","两项信息：我推荐你试试不加肉的沙拉。 / 我们给你们推荐火车站旁的那家酒店。"]]],["enden","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我以提问结束。 / 我们以游戏结束。","两项信息：我以提问结束。 / 我们今天以游戏结束。"],[["objective","model","zh"],"我以提问结束。 / 我们以游戏结束。","我以提问结束。 / 我们今天以游戏结束。"]]],["enden","3","l3-s11-b",[[["model","zh"],"我以提问结束。 / 我们以游戏结束。","我以提问结束。 / 我们今天以游戏结束。"],[["context","zh"],"两项信息：我以提问结束。 / 我们以游戏结束。","两项信息：我以提问结束。 / 我们今天以游戏结束。"]]],["enden","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们以游戏结束。 / 我以提问结束。","两项信息：我们今天以游戏结束。 / 我以提问结束。"],[["objective","model","zh"],"我们以游戏结束。 / 我以提问结束。","我们今天以游戏结束。 / 我以提问结束。"]]],["enden","3","l3-s12-b",[[["model","zh"],"我们以游戏结束。 / 我以提问结束。","我们今天以游戏结束。 / 我以提问结束。"],[["context","zh"],"两项信息：我们以游戏结束。 / 我以提问结束。","两项信息：我们今天以游戏结束。 / 我以提问结束。"]]],["erklären","3","l3-s05-a",[[["model","zh"],"昨天诺拉给大家讲解了这个游戏。 / 你们解释计划。","昨天诺拉给大家讲解了这个游戏。 / 你们给我们解释这个计划。"],[["context","zh"],"昨天诺拉给大家讲解了这个游戏。 / 你们解释计划。","昨天诺拉给大家讲解了这个游戏。 / 你们给我们解释这个计划。"]]],["erklären","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我解释单词。 / 我们讲解游戏。","两项信息：我给你解释这个词。 / 我们给你们讲解这个游戏。"],[["objective","model","zh"],"我解释单词。 / 我们讲解游戏。","我给你解释这个词。 / 我们给你们讲解这个游戏。"]]],["erklären","3","l3-s11-b",[[["model","zh"],"我解释单词。 / 我们讲解游戏。","我给你解释这个词。 / 我们给你们讲解这个游戏。"],[["context","zh"],"两项信息：我解释单词。 / 我们讲解游戏。","两项信息：我给你解释这个词。 / 我们给你们讲解这个游戏。"]]],["erklären","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们讲解游戏。 / 我解释单词。","两项信息：我们给你们讲解这个游戏。 / 我给你解释这个词。"],[["objective","model","zh"],"我们讲解游戏。 / 我解释单词。","我们给你们讲解这个游戏。 / 我给你解释这个词。"]]],["erklären","3","l3-s12-b",[[["model","zh"],"我们讲解游戏。 / 我解释单词。","我们给你们讲解这个游戏。 / 我给你解释这个词。"],[["context","zh"],"两项信息：我们讲解游戏。 / 我解释单词。","两项信息：我们给你们讲解这个游戏。 / 我给你解释这个词。"]]],["erlauben","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我准许休息。 / 我们屋里不许有狗。","两项信息：我允许你休息一下。 / 我们屋里不许有狗。"],[["objective","model","zh"],"我准许休息。 / 我们屋里不许有狗。","我允许你休息一下。 / 我们屋里不许有狗。"]]],["erlauben","3","l3-s11-b",[[["model","zh"],"我准许休息。 / 我们屋里不许有狗。","我允许你休息一下。 / 我们屋里不许有狗。"],[["context","zh"],"两项信息：我准许休息。 / 我们屋里不许有狗。","两项信息：我允许你休息一下。 / 我们屋里不许有狗。"]]],["erlauben","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们屋里不许有狗。 / 我准许休息。","两项信息：我们屋里不许有狗。 / 我允许你休息一下。"],[["objective","model","zh"],"我们屋里不许有狗。 / 我准许休息。","我们屋里不许有狗。 / 我允许你休息一下。"]]],["erlauben","3","l3-s12-b",[[["model","zh"],"我们屋里不许有狗。 / 我准许休息。","我们屋里不许有狗。 / 我允许你休息一下。"],[["context","zh"],"两项信息：我们屋里不许有狗。 / 我准许休息。","两项信息：我们屋里不许有狗。 / 我允许你休息一下。"]]],["fliegen","2","l2-s11-a",[[["answers"],["Heute fliege ich von Köln nach Hause."],["Heute fliege ich von Köln nach Hause.","Heute fliege ich von Köln nachhause."]]]],["fliegen","2","l2-s12-a",[[["answers"],["Wir fliegen morgen nach Hause."],["Wir fliegen morgen nach Hause.","Wir fliegen morgen nachhause."]]]],["fliegen","2","l2-s07-b",[[["answers"],["Heute fliege ich von Köln nach Hause."],["Heute fliege ich von Köln nach Hause.","Heute fliege ich von Köln nachhause."]]]],["freuen","2","l2-s11-a",[[["model","zh"],"收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"]]],["freuen","2","l2-s10-b",[[["model","zh"],"收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"],[["context","zh"],"收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"]]],["freuen","3","l3-s04-a",[[["model","zh"],"收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"],[["context","zh"],"收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"]]],["glauben","2","l2-s04-a",[[["context","de"],"Glaubst du , dass es heute regnet?","Glaubst du, dass es heute regnet?"]]],["glauben","2","l2-s03-b",[[["context","de"],"Glaube ich , dass der Bus gleich kommt?","Glaube ich, dass der Bus gleich kommt?"]]],["glauben","3","l3-s03-a",[[["answers"],["In diesem Beispiel glauben wir , dass der Bus gleich kommt."],["In diesem Beispiel glauben wir, dass der Bus gleich kommt."]],[["model","de"],"In diesem Beispiel glauben wir , dass der Bus gleich kommt.","In diesem Beispiel glauben wir, dass der Bus gleich kommt."],[["context","de"],"Glaube ich , dass der Bus gleich kommt?","Glaube ich, dass der Bus gleich kommt?"]]],["glauben","3","l3-s01-b",[[["answers"],["In diesem Beispiel glaubt ihr , dass es heute regnet."],["In diesem Beispiel glaubt ihr, dass es heute regnet."]],[["model","de"],"In diesem Beispiel glaubt ihr , dass es heute regnet.","In diesem Beispiel glaubt ihr, dass es heute regnet."],[["context","de"],"Glaubst du , dass es heute regnet?","Glaubst du, dass es heute regnet?"]]],["kennenlernen","3","l3-s05-a",[[["model","zh"],"旅行中，我认识了两位友善的人。 / 米娅在聚会上认识邻居。","旅行中，我认识了两位友善的人。 / 米娅在聚会上认识我们的邻居。"],[["context","zh"],"旅行中，我认识了两位友善的人。 / 米娅在聚会上认识邻居。","旅行中，我认识了两位友善的人。 / 米娅在聚会上认识我们的邻居。"]]],["kochen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我先把水烧开。 / 我煮米饭。","两项信息：我先把水烧开。 / 我今天煮米饭。"],[["objective","model","zh"],"我先把水烧开。 / 我煮米饭。","我先把水烧开。 / 我今天煮米饭。"]]],["kochen","3","l3-s11-b",[[["model","zh"],"我先把水烧开。 / 我煮米饭。","我先把水烧开。 / 我今天煮米饭。"],[["context","zh"],"两项信息：我先把水烧开。 / 我煮米饭。","两项信息：我先把水烧开。 / 我今天煮米饭。"]]],["kriegen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我收到包裹。 / 我们得到靠窗的桌子。","两项信息：我今天收到一个包裹。 / 我们在这里得到一张靠窗的桌子。"],[["objective","model","zh"],"我收到包裹。 / 我们得到靠窗的桌子。","我今天收到一个包裹。 / 我们在这里得到一张靠窗的桌子。"]]],["kriegen","3","l3-s11-b",[[["model","zh"],"我收到包裹。 / 我们得到靠窗的桌子。","我今天收到一个包裹。 / 我们在这里得到一张靠窗的桌子。"],[["context","zh"],"两项信息：我收到包裹。 / 我们得到靠窗的桌子。","两项信息：我今天收到一个包裹。 / 我们在这里得到一张靠窗的桌子。"]]],["kriegen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们得到靠窗的桌子。 / 我收到包裹。","两项信息：我们在这里得到一张靠窗的桌子。 / 我今天收到一个包裹。"],[["objective","model","zh"],"我们得到靠窗的桌子。 / 我收到包裹。","我们在这里得到一张靠窗的桌子。 / 我今天收到一个包裹。"]]],["kriegen","3","l3-s12-b",[[["model","zh"],"我们得到靠窗的桌子。 / 我收到包裹。","我们在这里得到一张靠窗的桌子。 / 我今天收到一个包裹。"],[["context","zh"],"两项信息：我们得到靠窗的桌子。 / 我收到包裹。","两项信息：我们在这里得到一张靠窗的桌子。 / 我今天收到一个包裹。"]]],["laufen","2","l2-s12-a",[[["answers"],["Wir laufen zusammen nach Hause."],["Wir laufen zusammen nach Hause.","Wir laufen zusammen nachhause."]]]],["legen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我把钥匙放到碗里。 / 我把手机放到桌上。","两项信息：我把钥匙放到碗里。 / 我把自己的手机放到桌上。"],[["objective","model","zh"],"我把钥匙放到碗里。 / 我把手机放到桌上。","我把钥匙放到碗里。 / 我把自己的手机放到桌上。"]]],["legen","3","l3-s11-b",[[["model","zh"],"我把钥匙放到碗里。 / 我把手机放到桌上。","我把钥匙放到碗里。 / 我把自己的手机放到桌上。"],[["context","zh"],"两项信息：我把钥匙放到碗里。 / 我把手机放到桌上。","两项信息：我把钥匙放到碗里。 / 我把自己的手机放到桌上。"]]],["lieben","2","l2-s01-a",[[["model","zh"],"喜爱巧克力。","孩子们喜爱巧克力。"],[["context","zh"],"喜爱巧克力。","孩子们喜爱巧克力。"]]],["lieben","2","l2-s08-b",[[["model","zh"],"喜爱巧克力。","孩子们喜爱巧克力。"],[["context","zh"],"喜爱巧克力。","孩子们喜爱巧克力。"]]],["lieben","3","l3-s06-a",[[["model","zh"],"爱她的狗。 / 孩子们喜爱巧克力。","米娅爱自己的狗。 / 孩子们喜爱巧克力。"],[["context","zh"],"爱她的狗。 / 孩子们喜爱巧克力。","米娅爱自己的狗。 / 孩子们喜爱巧克力。"]]],["mitbringen","2","l2-s12-a",[[["model","zh"],"尼尔斯和莱娅今天带一个蛋糕来野餐。","尼尔斯和莱娅带一个蛋糕来。"]]],["mitbringen","2","l2-s08-b",[[["model","zh"],"尼尔斯和莱娅今天带一个蛋糕来野餐。","尼尔斯和莱娅带一个蛋糕来。"],[["context","zh"],"尼尔斯和莱娅今天带一个蛋糕来野餐。","尼尔斯和莱娅带一个蛋糕来。"]]],["mitbringen","3","l3-s07-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["mitbringen","3","l3-s08-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["rad-fahren","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["regnen","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["regnen","3","l3-s08-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["reparieren","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我修自行车。 / 我们修收音机。","两项信息：我修自己的自行车。 / 我们修收音机。"],[["objective","model","zh"],"我修自行车。 / 我们修收音机。","我修自己的自行车。 / 我们修收音机。"]]],["reparieren","3","l3-s11-b",[[["model","zh"],"我修自行车。 / 我们修收音机。","我修自己的自行车。 / 我们修收音机。"],[["context","zh"],"两项信息：我修自行车。 / 我们修收音机。","两项信息：我修自己的自行车。 / 我们修收音机。"]]],["reparieren","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们修收音机。 / 我修自行车。","两项信息：我们修收音机。 / 我修自己的自行车。"],[["objective","model","zh"],"我们修收音机。 / 我修自行车。","我们修收音机。 / 我修自己的自行车。"]]],["reparieren","3","l3-s12-b",[[["model","zh"],"我们修收音机。 / 我修自行车。","我们修收音机。 / 我修自己的自行车。"],[["context","zh"],"两项信息：我们修收音机。 / 我修自行车。","两项信息：我们修收音机。 / 我修自己的自行车。"]]],["scheinen","3","l3-s08-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["sollen","2","l2-s08-b",[[["answers"],["Die Kinder sollen nach Hause gehen."],["Die Kinder sollen nach Hause gehen.","Die Kinder sollen nachhause gehen."]]]],["tun","2","l2-s11-a",[[["answers"],["Mira tut heute etwas für ihre Gesundheit; sie geht zu Fuß nach Hause."],["Mira tut heute etwas für ihre Gesundheit; sie geht zu Fuß nach Hause.","Mira tut heute etwas für ihre Gesundheit; sie geht zu Fuß nachhause."]]]],["wissen","2","l2-s04-a",[[["context","de"],"Weißt du , wann der Bus kommt?","Weißt du, wann der Bus kommt?"]]],["wissen","2","l2-s03-b",[[["context","de"],"Weiß ich , wo das Café ist?","Weiß ich, wo das Café ist?"]]],["wissen","3","l3-s03-a",[[["answers"],["In diesem Beispiel wissen wir , wo das Café ist."],["In diesem Beispiel wissen wir, wo das Café ist."]],[["model","de"],"In diesem Beispiel wissen wir , wo das Café ist.","In diesem Beispiel wissen wir, wo das Café ist."],[["context","de"],"Weiß ich , wo das Café ist?","Weiß ich, wo das Café ist?"]]],["wissen","3","l3-s01-b",[[["answers"],["In diesem Beispiel wisst ihr , wann der Bus kommt."],["In diesem Beispiel wisst ihr, wann der Bus kommt."]],[["model","de"],"In diesem Beispiel wisst ihr , wann der Bus kommt.","In diesem Beispiel wisst ihr, wann der Bus kommt."],[["context","de"],"Weißt du , wann der Bus kommt?","Weißt du, wann der Bus kommt?"]]],["wollen","2","l2-s07-b",[[["answers"],["Ich will heute zu Hause bleiben."],["Ich will heute zu Hause bleiben.","Ich will heute zuhause bleiben."]]]]];
const r4Sources=[[2,"dürfen|U|darf,darfst,darf,dürfen,dürft,dürfen|Ich ~ hier parken.§Du ~ jetzt gehen.§Das Kind ~ heute länger wach bleiben.§Wir ~ hier Fotos machen.§Ihr ~ eure Fahrräder hier lassen.§Die Kinder ~ draußen spielen.|我可以在这里停车§你可以走了§孩子可晚睡§我们可以拍照§你们可以把自己的自行车放在这里§孩子们可以在外面玩","dürfen|U|darf,darfst,darf,dürfen,dürft,dürfen|Ich ~ hier parken.§Du ~ jetzt gehen.§Das Kind ~ heute länger wach bleiben.§Wir ~ hier Fotos machen.§Ihr ~ eure Fahrräder hier lassen.§Die Kinder ~ draußen spielen.|我可以在这里停车§你可以走了§孩子今天可以晚一点睡§我们可以在这里拍照§你们可以把自己的自行车放在这里§孩子们可以在外面玩"],[3,"lieben|R|liebe,liebst,liebt,lieben,liebt,lieben|Ich ~ Musik.§Du ~ den Sommer.§Mia ~ ihren Hund.§Wir ~ Pizza.§Ihr ~ dieses Lied.§Die Kinder ~ Schokolade.|我喜爱音乐§你喜爱夏天§米娅爱自己的狗§我们喜爱比萨§你们喜爱这首歌§喜爱巧克力","lieben|R|liebe,liebst,liebt,lieben,liebt,lieben|Ich ~ Musik.§Du ~ den Sommer.§Mia ~ ihren Hund.§Wir ~ Pizza.§Ihr ~ dieses Lied.§Die Kinder ~ Schokolade.|我喜爱音乐§你喜爱夏天§米娅爱自己的狗§我们喜爱比萨§你们喜爱这首歌§孩子们喜爱巧克力"]];
const r4Vertiefung=[["dürfen",5,"Sie dürfen hier nicht hinein.","您不能进去。","这里您不能进去。"],["freuen",3,"Das Paket ist schon da. Ich freue mich über das Geschenk.","收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"],["mitbringen",1,"Nils und Lea bringen einen Kuchen mit.","尼尔斯和莱娅今天带一个蛋糕来野餐。","尼尔斯和莱娅带一个蛋糕来。"]];

const r5Delta=[["sein","2","l2-s05-a",[[["model","zh"],"米娅和她哥哥已经在入口处了。","米娅和她哥哥或弟弟已经在入口处了。"],[["context","zh"],"米娅和她哥哥已经在入口处了。","米娅和她哥哥或弟弟已经在入口处了。"]]],["sein","2","l2-s06-b",[[["model","zh"],"米娅和她哥哥已经在入口处了。","米娅和她哥哥或弟弟已经在入口处了。"],[["context","zh"],"米娅和她哥哥已经在入口处了。","米娅和她哥哥或弟弟已经在入口处了。"]]],["sein","3","l3-s02-a",[[["context","zh"],"米娅和她哥哥已经在入口处了。","米娅和她哥哥或弟弟已经在入口处了。"]]],["sein","3","l3-s04-a-context",[[["model","zh"],"米娅和她哥哥已经在入口处了。 / 证件在包里，不在桌上。","米娅和她哥哥或弟弟已经在入口处了。 / 证件在包里，不在桌上。"],[["context","zh"],"米娅和她哥哥已经在入口处了。 / 证件在包里，不在桌上。","米娅和她哥哥或弟弟已经在入口处了。 / 证件在包里，不在桌上。"]]],["kommen","2","l2-s06-a",[[["model","zh"],"我在家等妹妹。她今晚来我这儿。","我在家等姐姐或妹妹。她今晚来我这儿。"],[["context","zh"],"我在家等妹妹。她今晚来我这儿。","我在家等姐姐或妹妹。她今晚来我这儿。"]]],["kommen","2","l2-s05-b",[[["model","zh"],"我在家等妹妹。她今晚来我这儿。","我在家等姐姐或妹妹。她今晚来我这儿。"],[["context","zh"],"我在家等妹妹。她今晚来我这儿。","我在家等姐姐或妹妹。她今晚来我这儿。"]]],["kommen","3","l3-s04-a",[[["model","zh"],"我在家等妹妹。她今晚来我这儿。","我在家等姐姐或妹妹。她今晚来我这儿。"],[["context","zh"],"我在家等妹妹。她今晚来我这儿。","我在家等姐姐或妹妹。她今晚来我这儿。"]]],["wohnen","2","l2-s09-a",[[["model","zh"],"我和弟弟已经不住在同一条街上了。","我和哥哥或弟弟已经不住在同一条街上了。"],[["context","zh"],"我和弟弟已经不住在同一条街上了。","我和哥哥或弟弟已经不住在同一条街上了。"]]],["wohnen","3","l3-s05-a",[[["model","zh"],"我和弟弟已经不住在同一条街上了。 / 新租客住在我们楼下。","我和哥哥或弟弟已经不住在同一条街上了。 / 新租客住在我们楼下。"],[["context","zh"],"我和弟弟已经不住在同一条街上了。 / 新租客住在我们楼下。","我和哥哥或弟弟已经不住在同一条街上了。 / 新租客住在我们楼下。"]]],["sprechen","2","l2-s06-a",[[["model","zh"],"米拉和我说德语，跟奶奶说土耳其语。","米拉和我说德语，跟奶奶或外婆说土耳其语。"],[["context","zh"],"米拉和我说德语，跟奶奶说土耳其语。","米拉和我说德语，跟奶奶或外婆说土耳其语。"]]],["sprechen","2","l2-s05-b",[[["model","zh"],"米拉和我说德语，跟奶奶说土耳其语。","米拉和我说德语，跟奶奶或外婆说土耳其语。"],[["context","zh"],"米拉和我说德语，跟奶奶说土耳其语。","米拉和我说德语，跟奶奶或外婆说土耳其语。"]]],["sprechen","3","l3-s05-a",[[["model","zh"],"米拉和我说德语，跟奶奶说土耳其语。 / 我明天和老师聊我的课程。","米拉和我说德语，跟奶奶或外婆说土耳其语。 / 我明天和老师聊我的课程。"],[["context","zh"],"米拉和我说德语，跟奶奶说土耳其语。 / 我明天和老师聊我的课程。","米拉和我说德语，跟奶奶或外婆说土耳其语。 / 我明天和老师聊我的课程。"]]],["fahren","2","l2-s09-a",[[["model","zh"],"你姐姐这次坐夜班火车。","你姐姐或妹妹这次坐夜班火车。"],[["context","zh"],"你姐姐这次坐夜班火车。","你姐姐或妹妹这次坐夜班火车。"]]],["fahren","3","l3-s02-a",[[["prompt","de"],"Formuliere daraus eine Ja-nein-Frage an zwei Freunde. Ändere Samstag zu Sonntag und Auto zu Fahrrad.","Formuliere daraus eine Ja-nein-Frage an zwei Freunde. Ändere Samstag zu Sonntag und Auto zu Fahrrad. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"向两位朋友提出一般疑问句，把周六改成周日，把汽车改成自行车。","向两位朋友提出一般疑问句，把周六改成周日，把汽车改成自行车。把变位动词放在句首。"]]],["fahren","3","l3-s05-a-context",[[["model","zh"],"你姐姐这次坐夜班火车。 / 我们坐公共汽车到终点站。","你姐姐或妹妹这次坐夜班火车。 / 我们坐公共汽车到终点站。"],[["context","zh"],"你姐姐这次坐夜班火车。 / 我们坐公共汽车到终点站。","你姐姐或妹妹这次坐夜班火车。 / 我们坐公共汽车到终点站。"]]],["kaufen","2","l2-s05-a",[[["model","zh"],"我奶奶买一件冬天穿的大衣。","我奶奶或外婆买一件冬天穿的大衣。"],[["context","zh"],"我奶奶买一件冬天穿的大衣。","我奶奶或外婆买一件冬天穿的大衣。"]]],["kaufen","2","l2-s10-b",[[["model","zh"],"我奶奶买一件冬天穿的大衣。","我奶奶或外婆买一件冬天穿的大衣。"],[["context","zh"],"我奶奶买一件冬天穿的大衣。","我奶奶或外婆买一件冬天穿的大衣。"]]],["kaufen","3","l3-s05-a",[[["model","zh"],"克拉拉和马克斯为聚会买饮料。 / 我奶奶买一件冬天穿的大衣。","克拉拉和马克斯为聚会买饮料。 / 我奶奶或外婆买一件冬天穿的大衣。"],[["context","zh"],"克拉拉和马克斯为聚会买饮料。 / 我奶奶买一件冬天穿的大衣。","克拉拉和马克斯为聚会买饮料。 / 我奶奶或外婆买一件冬天穿的大衣。"]]],["lesen","3","l3-s09-a",[[["context","zh"],"对方回答的大意：我在火车上读一本书。这书是我姐姐的。","对方回答的大意：我在火车上读一本书。这书是我姐姐或妹妹的。"]]],["lesen","3","l3-s09-b",[[["objective","context","zh"],"对方回答的大意：我在火车上读一本书。这书是我姐姐的。","对方回答的大意：我在火车上读一本书。这书是我姐姐或妹妹的。"]]],["lesen","3","l3-s11-a",[[["model","zh"],"我在火车上读一本书。这书是我姐姐的。","我在火车上读一本书。这书是我姐姐或妹妹的。"],[["context","zh"],"对方问：你在火车上读什么？  你的便条：我在火车上读一本书。这书是我姐姐的。","对方问：你在火车上读什么？  你的便条：我在火车上读一本书。这书是我姐姐或妹妹的。"]]],["lesen","3","l3-s11-b",[[["objective","context","zh"],"对方问：你在火车上读什么？  你的便条：我在火车上读一本书。这书是我姐姐的。","对方问：你在火车上读什么？  你的便条：我在火车上读一本书。这书是我姐姐或妹妹的。"],[["objective","model","zh"],"我在火车上读一本书。这书是我姐姐的。","我在火车上读一本书。这书是我姐姐或妹妹的。"]]],["schreiben","2","l2-s10-a",[[["model","zh"],"我写信祝我哥哥生日快乐。","我写信祝我哥哥或弟弟生日快乐。"],[["context","zh"],"我写信祝我哥哥生日快乐。","我写信祝我哥哥或弟弟生日快乐。"]]],["schreiben","2","l2-s05-b",[[["model","zh"],"我写信祝我哥哥生日快乐。","我写信祝我哥哥或弟弟生日快乐。"],[["context","zh"],"我写信祝我哥哥生日快乐。","我写信祝我哥哥或弟弟生日快乐。"]]],["schreiben","3","l3-s05-a",[[["model","zh"],"休息时我同事写一条短消息。 / 我写信祝我哥哥生日快乐。","休息时我同事写一条短消息。 / 我写信祝我哥哥或弟弟生日快乐。"],[["context","zh"],"休息时我同事写一条短消息。 / 我写信祝我哥哥生日快乐。","休息时我同事写一条短消息。 / 我写信祝我哥哥或弟弟生日快乐。"]]],["schreiben","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我写信祝我哥哥生日快乐。 / 我写一条消息。","两项信息：我写信祝我哥哥或弟弟生日快乐。 / 我写一条消息。"],[["objective","model","zh"],"我写信祝我哥哥生日快乐。 / 我写一条消息。","我写信祝我哥哥或弟弟生日快乐。 / 我写一条消息。"]]],["schreiben","3","l3-s11-b",[[["model","zh"],"我写信祝我哥哥生日快乐。 / 我写一条消息。","我写信祝我哥哥或弟弟生日快乐。 / 我写一条消息。"],[["context","zh"],"两项信息：我写信祝我哥哥生日快乐。 / 我写一条消息。","两项信息：我写信祝我哥哥或弟弟生日快乐。 / 我写一条消息。"]]],["schreiben","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我写信祝我哥哥生日快乐。 / 我给老师写一条消息。","两项信息：我写信祝我哥哥或弟弟生日快乐。 / 我给老师写一条消息。"],[["objective","model","zh"],"我写信祝我哥哥生日快乐。 / 我给老师写一条消息。","我写信祝我哥哥或弟弟生日快乐。 / 我给老师写一条消息。"]]],["schreiben","3","l3-s12-b",[[["model","zh"],"我写信祝我哥哥生日快乐。 / 我给老师写一条消息。","我写信祝我哥哥或弟弟生日快乐。 / 我给老师写一条消息。"],[["context","zh"],"两项信息：我写信祝我哥哥生日快乐。 / 我给老师写一条消息。","两项信息：我写信祝我哥哥或弟弟生日快乐。 / 我给老师写一条消息。"]]],["kosten","2","l2-s04-a",[[["prompt","de"],"Formuliere eine Ja-nein-Frage für nur ein Brötchen und den Preis „fünfzig Cent“.","Formuliere eine Ja-nein-Frage für nur ein Brötchen und den Preis „fünfzig Cent“. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"改成一般疑问句，把数量改成一个，价格改成五十分。","改成一般疑问句，把数量改成一个，价格改成五十分。把变位动词放在句首。"]]],["kosten","3","l3-s02-a",[[["prompt","de"],"Ändere Brötchen und Preis zu „eine Tasse Tee“ und „zwei Euro“. Die Frage bleibt eine Ja-nein-Frage.","Ändere Brötchen und Preis zu „eine Tasse Tee“ und „zwei Euro“. Die Frage bleibt eine Ja-nein-Frage. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"把小面包和价格换成一杯茶和两欧元，仍用一般疑问句。","把小面包和价格换成一杯茶和两欧元，仍用一般疑问句。把变位动词放在句首。"]]],["antworten","2","l2-s10-a",[[["model","zh"],"你什么时候回复你姐姐？","你什么时候回复你姐姐或妹妹？"],[["context","zh"],"你什么时候回复你姐姐？","你什么时候回复你姐姐或妹妹？"]]],["antworten","2","l2-s09-b",[[["model","zh"],"你什么时候回复你姐姐？","你什么时候回复你姐姐或妹妹？"],[["context","zh"],"你什么时候回复你姐姐？","你什么时候回复你姐姐或妹妹？"]]],["anrufen","2","l2-s05-a",[[["model","zh"],"吃完饭，我们儿子给奶奶打电话。","吃完饭，我们儿子给奶奶或外婆打电话。"],[["context","zh"],"吃完饭，我们儿子给奶奶打电话。","吃完饭，我们儿子给奶奶或外婆打电话。"]]],["anrufen","2","l2-s06-b",[[["model","zh"],"吃完饭，我们儿子给奶奶打电话。","吃完饭，我们儿子给奶奶或外婆打电话。"],[["context","zh"],"吃完饭，我们儿子给奶奶打电话。","吃完饭，我们儿子给奶奶或外婆打电话。"]]],["anrufen","3","l3-s05-a",[[["model","zh"],"吃完饭，我们儿子给奶奶打电话。 / 我明早给诊所打电话。","吃完饭，我们儿子给奶奶或外婆打电话。 / 我明早给诊所打电话。"],[["context","zh"],"吃完饭，我们儿子给奶奶打电话。 / 我明早给诊所打电话。","吃完饭，我们儿子给奶奶或外婆打电话。 / 我明早给诊所打电话。"]]],["aussteigen","2","l2-s09-a",[[["model","zh"],"米娅和奶奶从前面下车。","米娅和奶奶或外婆从前面下车。"],[["context","zh"],"米娅和奶奶从前面下车。","米娅和奶奶或外婆从前面下车。"]]],["aussteigen","3","l3-s05-a",[[["model","zh"],"米娅和奶奶从前面下车。 / 我们在市政厅下公共汽车。","米娅和奶奶或外婆从前面下车。 / 我们在市政厅下公共汽车。"],[["context","zh"],"米娅和奶奶从前面下车。 / 我们在市政厅下公共汽车。","米娅和奶奶或外婆从前面下车。 / 我们在市政厅下公共汽车。"]]],["helfen","2","l2-s10-a",[[["model","zh"],"那个男孩帮姐姐拿包。","那个男孩帮姐姐或妹妹拿包。"],[["context","zh"],"那个男孩帮姐姐拿包。","那个男孩帮姐姐或妹妹拿包。"]]],["helfen","2","l2-s05-b",[[["model","zh"],"那个男孩帮姐姐拿包。","那个男孩帮姐姐或妹妹拿包。"],[["context","zh"],"那个男孩帮姐姐拿包。","那个男孩帮姐姐或妹妹拿包。"]]],["helfen","3","l3-s05-a",[[["model","zh"],"我邻居明天来帮忙搬家。 / 那个男孩帮姐姐拿包。","我邻居明天来帮忙搬家。 / 那个男孩帮姐姐或妹妹拿包。"],[["context","zh"],"我邻居明天来帮忙搬家。 / 那个男孩帮姐姐拿包。","我邻居明天来帮忙搬家。 / 那个男孩帮姐姐或妹妹拿包。"]]],["nehmen","2","l2-s05-a",[[["model","zh"],"我弟弟回家时坐更快的那班火车。","我哥哥或弟弟回家时坐更快的那班火车。"],[["context","zh"],"我弟弟回家时坐更快的那班火车。","我哥哥或弟弟回家时坐更快的那班火车。"]]],["nehmen","2","l2-s09-b",[[["model","zh"],"我弟弟回家时坐更快的那班火车。","我哥哥或弟弟回家时坐更快的那班火车。"],[["context","zh"],"我弟弟回家时坐更快的那班火车。","我哥哥或弟弟回家时坐更快的那班火车。"]]],["nehmen","3","l3-s05-a",[[["model","zh"],"我弟弟回家时坐更快的那班火车。 / 我们换坐另一辆公共汽车去火车站。","我哥哥或弟弟回家时坐更快的那班火车。 / 我们换坐另一辆公共汽车去火车站。"],[["context","zh"],"我弟弟回家时坐更快的那班火车。 / 我们换坐另一辆公共汽车去火车站。","我哥哥或弟弟回家时坐更快的那班火车。 / 我们换坐另一辆公共汽车去火车站。"]]],["abholen","2","l2-s09-a",[[["model","zh"],"你什么时候去火车站接你妹妹？","你什么时候去火车站接你姐姐或妹妹？"],[["context","zh"],"你什么时候去火车站接你妹妹？","你什么时候去火车站接你姐姐或妹妹？"],[["objective","context","zh"],"我五点半去接妹妹。","我五点半去接姐姐或妹妹。"],[["objective","model","zh"],"我五点半去接妹妹。","我五点半去接姐姐或妹妹。"]]],["abholen","2","l2-s12-a",[[["model","zh"],"我们周日去接奶奶。","我们周日去接奶奶或外婆。"]]],["abholen","2","l2-s01-b",[[["model","zh"],"你什么时候去火车站接你妹妹？","你什么时候去火车站接你姐姐或妹妹？"],[["context","zh"],"你什么时候去火车站接你妹妹？","你什么时候去火车站接你姐姐或妹妹？"]]],["abholen","2","l2-s03-b",[[["model","zh"],"我们周日去接奶奶。","我们周日去接奶奶或外婆。"]]],["abholen","2","l2-s09-b",[[["objective","context","zh"],"我五点半去接妹妹。","我五点半去接姐姐或妹妹。"],[["objective","model","zh"],"我五点半去接妹妹。","我五点半去接姐姐或妹妹。"]]],["abholen","3","l3-s03-a",[[["model","zh"],"在这个例子里，我们周日去接奶奶。","在这个例子里，我们周日去接奶奶或外婆。"]]],["abholen","3","l3-s08-report",[[["model","zh"],"诺拉到火车站接我。埃米尔和塔尼娅周日去接奶奶。","诺拉到火车站接我。埃米尔和塔尼娅周日去接奶奶或外婆。"],[["objective","model","zh"],"录音原意（用于核对听力笔记）：诺拉（原录音）：我去火车站接你。 埃米尔和塔尼娅（原录音）：我们周日去接奶奶。","录音原意（用于核对听力笔记）：诺拉（原录音）：我去火车站接你。 埃米尔和塔尼娅（原录音）：我们周日去接奶奶或外婆。"]]],["abholen","3","l3-s09-a",[[["model","zh"],"你什么时候去火车站接你妹妹？","你什么时候去火车站接你姐姐或妹妹？"],[["context","zh"],"对方回答的大意：我五点半去接妹妹。她的火车到二号站台。","对方回答的大意：我五点半去接姐姐或妹妹。她的火车到二号站台。"],[["objective","context","zh"],"课程便条：我们周日去接奶奶。","课程便条：我们周日去接奶奶或外婆。"],[["objective","model","zh"],"埃伯特女士星期日去接奶奶吗？","埃伯特女士星期日去接奶奶或外婆吗？"]]],["abholen","3","l3-s09-b",[[["model","zh"],"埃伯特女士星期日去接奶奶吗？","埃伯特女士星期日去接奶奶或外婆吗？"],[["context","zh"],"课程便条：我们周日去接奶奶。","课程便条：我们周日去接奶奶或外婆。"],[["objective","context","zh"],"对方回答的大意：我五点半去接妹妹。她的火车到二号站台。","对方回答的大意：我五点半去接姐姐或妹妹。她的火车到二号站台。"],[["objective","model","zh"],"你什么时候去火车站接你妹妹？","你什么时候去火车站接你姐姐或妹妹？"]]],["abholen","3","l3-s10-a",[[["objective","context","zh"],"课程便条：我们周日去接奶奶。","课程便条：我们周日去接奶奶或外婆。"],[["objective","model","zh"],"佐藤先生星期日去接奶奶吗？","佐藤先生星期日去接奶奶或外婆吗？"]]],["abholen","3","l3-s10-b",[[["model","zh"],"佐藤先生星期日去接奶奶吗？","佐藤先生星期日去接奶奶或外婆吗？"],[["context","zh"],"课程便条：我们周日去接奶奶。","课程便条：我们周日去接奶奶或外婆。"]]],["abholen","3","l3-s11-a",[[["model","zh"],"我五点半去接妹妹。她的火车到二号站台。","我五点半去接姐姐或妹妹。她的火车到二号站台。"],[["context","zh"],"对方问：你什么时候去火车站接你妹妹？  你的便条：我五点半去接妹妹。她的火车到二号站台。","对方问：你什么时候去火车站接你姐姐或妹妹？  你的便条：我五点半去接姐姐或妹妹。她的火车到二号站台。"],[["objective","context","zh"],"两项信息：我去火车站接你。 / 我们周日去接奶奶。","两项信息：我去火车站接你。 / 我们周日去接奶奶或外婆。"],[["objective","model","zh"],"我去火车站接你。 / 我们周日去接奶奶。","我去火车站接你。 / 我们周日去接奶奶或外婆。"]]],["abholen","3","l3-s11-b",[[["model","zh"],"我去火车站接你。 / 我们周日去接奶奶。","我去火车站接你。 / 我们周日去接奶奶或外婆。"],[["context","zh"],"两项信息：我去火车站接你。 / 我们周日去接奶奶。","两项信息：我去火车站接你。 / 我们周日去接奶奶或外婆。"],[["objective","context","zh"],"对方问：你什么时候去火车站接你妹妹？  你的便条：我五点半去接妹妹。她的火车到二号站台。","对方问：你什么时候去火车站接你姐姐或妹妹？  你的便条：我五点半去接姐姐或妹妹。她的火车到二号站台。"],[["objective","model","zh"],"我五点半去接妹妹。她的火车到二号站台。","我五点半去接姐姐或妹妹。她的火车到二号站台。"]]],["abholen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们周日去接奶奶。 / 我去火车站接你。","两项信息：我们周日去接奶奶或外婆。 / 我去火车站接你。"],[["objective","model","zh"],"我们周日去接奶奶。 / 我去火车站接你。","我们周日去接奶奶或外婆。 / 我去火车站接你。"]]],["abholen","3","l3-s12-b",[[["model","zh"],"我们周日去接奶奶。 / 我去火车站接你。","我们周日去接奶奶或外婆。 / 我去火车站接你。"],[["context","zh"],"两项信息：我们周日去接奶奶。 / 我去火车站接你。","两项信息：我们周日去接奶奶或外婆。 / 我去火车站接你。"]]],["anklicken","2","l2-s08-a",[[["answers"],["Dann klicken Sie unten das Feld „Weiter“ an."],["Dann klicken Sie unten das Feld „Weiter“ an.","Dann klicken Sie unten das Feld \"Weiter\" an.","Dann klicken Sie unten das Feld »Weiter« an."]]]],["anmachen","2","l2-s12-a",[[["model","zh"],"我姐姐把走廊里的灯打开。","我姐姐或妹妹把走廊里的灯打开。"]]],["anmachen","2","l2-s06-b",[[["model","zh"],"我姐姐把走廊里的灯打开。","我姐姐或妹妹把走廊里的灯打开。"],[["context","zh"],"我姐姐把走廊里的灯打开。","我姐姐或妹妹把走廊里的灯打开。"]]],["anmachen","3","l3-s06-a",[[["model","zh"],"我姐姐把走廊里的灯打开。 / 我现在打开暖气。","我姐姐或妹妹把走廊里的灯打开。 / 我现在打开暖气。"],[["context","zh"],"我姐姐把走廊里的灯打开。 / 我现在打开暖气。","我姐姐或妹妹把走廊里的灯打开。 / 我现在打开暖气。"]]],["bedeuten","2","l2-s11-a",[[["answers"],["Das Schild bedeutet „Parken verboten“."],["Das Schild bedeutet „Parken verboten“.","Das Schild bedeutet \"Parken verboten\".","Das Schild bedeutet »Parken verboten«."]]]],["bedeuten","2","l2-s12-a",[[["answers"],["Dieses Symbol bedeutet „Ausgang“."],["Dieses Symbol bedeutet „Ausgang“.","Dieses Symbol bedeutet \"Ausgang\".","Dieses Symbol bedeutet »Ausgang«."]]]],["bedeuten","2","l2-s07-b",[[["answers"],["Dieses Symbol bedeutet „Ausgang“."],["Dieses Symbol bedeutet „Ausgang“.","Dieses Symbol bedeutet \"Ausgang\".","Dieses Symbol bedeutet »Ausgang«."]]]],["besuchen","2","l2-s02-a",[[["model","zh"],"她去科隆看奶奶。","她去科隆看奶奶或外婆。"],[["context","zh"],"她去科隆看奶奶。","她去科隆看奶奶或外婆。"]]],["besuchen","2","l2-s06-a",[[["model","zh"],"下课后，梅去看望奶奶。","下课后，梅去看望奶奶或外婆。"],[["context","zh"],"下课后，梅去看望奶奶。","下课后，梅去看望奶奶或外婆。"]]],["besuchen","2","l2-s05-b",[[["model","zh"],"下课后，梅去看望奶奶。","下课后，梅去看望奶奶或外婆。"],[["context","zh"],"下课后，梅去看望奶奶。","下课后，梅去看望奶奶或外婆。"]]],["besuchen","2","l2-s12-b",[[["model","zh"],"她去科隆看奶奶。","她去科隆看奶奶或外婆。"]]],["besuchen","3","l3-s05-a",[[["model","zh"],"下课后，梅去看望奶奶。 / 我明天去看你。","下课后，梅去看望奶奶或外婆。 / 我明天去看你。"],[["context","zh"],"下课后，梅去看望奶奶。 / 我明天去看你。","下课后，梅去看望奶奶或外婆。 / 我明天去看你。"]]],["besuchen","3","l3-s06-a",[[["model","zh"],"她去科隆看奶奶。 / 你今天去看朋友。","她去科隆看奶奶或外婆。 / 你今天去看朋友。"],[["context","zh"],"她去科隆看奶奶。 / 你今天去看朋友。","她去科隆看奶奶或外婆。 / 你今天去看朋友。"]]],["bleiben","3","l3-s07-course",[[["objective","answers"],["Rad fahren | zu Hause | lesen","Rad fahren|zu Hause|lesen","Fahrrad fahren | zu Hause | lesen","Fahrrad fahren|zu Hause|lesen","Radfahren | zu Hause | lesen","Radfahren|zu Hause|lesen"],["Rad fahren | zu Hause | lesen","Rad fahren|zu Hause|lesen","Fahrrad fahren | zu Hause | lesen","Fahrrad fahren|zu Hause|lesen","Radfahren | zu Hause | lesen","Radfahren|zu Hause|lesen","Rad fahren | zuhause | lesen"]]]],["bringen","2","l2-s12-a",[[["model","zh"],"我们今天给奶奶带花。","我们今天给奶奶或外婆带花。"]]],["bringen","2","l2-s02-b",[[["model","zh"],"我们今天给奶奶带花。","我们今天给奶奶或外婆带花。"],[["context","zh"],"我们今天给奶奶带花。","我们今天给奶奶或外婆带花。"]]],["bringen","3","l3-s03-a",[[["model","zh"],"在这个例子里，我们今天给奶奶带花。","在这个例子里，我们今天给奶奶或外婆带花。"]]],["bringen","3","l3-s07-report",[[["model","zh"],"诺拉给我拿一杯水。埃米尔和塔尼娅今天给奶奶带花。","诺拉给我拿一杯水。埃米尔和塔尼娅今天给奶奶或外婆带花。"],[["objective","model","zh"],"录音原意（用于核对听力笔记）：诺拉（原录音）：我给你拿一杯水。 埃米尔和塔尼娅（原录音）：我们今天给奶奶带花。","录音原意（用于核对听力笔记）：诺拉（原录音）：我给你拿一杯水。 埃米尔和塔尼娅（原录音）：我们今天给奶奶或外婆带花。"]]],["bringen","3","l3-s09-a",[[["objective","context","zh"],"课程便条：我们今天给奶奶带花。","课程便条：我们今天给奶奶或外婆带花。"],[["objective","model","zh"],"埃伯特女士今天给奶奶带花吗？","埃伯特女士今天给奶奶或外婆带花吗？"]]],["bringen","3","l3-s09-b",[[["model","zh"],"埃伯特女士今天给奶奶带花吗？","埃伯特女士今天给奶奶或外婆带花吗？"],[["context","zh"],"课程便条：我们今天给奶奶带花。","课程便条：我们今天给奶奶或外婆带花。"]]],["bringen","3","l3-s10-a",[[["objective","context","zh"],"课程便条：我们今天给奶奶带花。","课程便条：我们今天给奶奶或外婆带花。"],[["objective","model","zh"],"佐藤先生今天给奶奶带花吗？","佐藤先生今天给奶奶或外婆带花吗？"]]],["bringen","3","l3-s10-b",[[["model","zh"],"佐藤先生今天给奶奶带花吗？","佐藤先生今天给奶奶或外婆带花吗？"],[["context","zh"],"课程便条：我们今天给奶奶带花。","课程便条：我们今天给奶奶或外婆带花。"]]],["bringen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我马上给您拿一把勺子。 / 我们今天给奶奶带花。","两项信息：我马上给您拿一把勺子。 / 我们今天给奶奶或外婆带花。"],[["objective","model","zh"],"我马上给您拿一把勺子。 / 我们今天给奶奶带花。","我马上给您拿一把勺子。 / 我们今天给奶奶或外婆带花。"]]],["bringen","3","l3-s12-b",[[["model","zh"],"我马上给您拿一把勺子。 / 我们今天给奶奶带花。","我马上给您拿一把勺子。 / 我们今天给奶奶或外婆带花。"],[["context","zh"],"两项信息：我马上给您拿一把勺子。 / 我们今天给奶奶带花。","两项信息：我马上给您拿一把勺子。 / 我们今天给奶奶或外婆带花。"]]],["buchstabieren","2","l2-s11-a",[[["answers"],["Ich buchstabiere: M, I, L, L, E, R."],["Ich buchstabiere: M, I, L, L, E, R.","Ich buchstabiere: M-I-L-L-E-R."]]]],["buchstabieren","2","l2-s07-b",[[["answers"],["Ich buchstabiere: M, I, L, L, E, R."],["Ich buchstabiere: M, I, L, L, E, R.","Ich buchstabiere: M-I-L-L-E-R."]]]],["danken","2","l2-s06-a",[[["model","zh"],"感谢您二位的邀请。","感谢您的邀请。"],[["context","zh"],"感谢您二位的邀请。","感谢您的邀请。"]]],["danken","2","l2-s10-a",[[["model","zh"],"你们感谢奶奶送的礼物吗？","你们感谢奶奶或外婆送的礼物吗？"],[["context","zh"],"你们感谢奶奶送的礼物吗？","你们感谢奶奶或外婆送的礼物吗？"]]],["danken","2","l2-s05-b",[[["model","zh"],"感谢您二位的邀请。","感谢您的邀请。"],[["context","zh"],"感谢您二位的邀请。","感谢您的邀请。"]]],["danken","2","l2-s09-b",[[["model","zh"],"你们感谢奶奶送的礼物吗？","你们感谢奶奶或外婆送的礼物吗？"],[["context","zh"],"你们感谢奶奶送的礼物吗？","你们感谢奶奶或外婆送的礼物吗？"]]],["danken","3","l3-s05-a",[[["model","zh"],"谢谢你们带来这个愉快的夜晚。 / 感谢您二位的邀请。","谢谢你们带来这个愉快的夜晚。 / 感谢您的邀请。"],[["context","zh"],"谢谢你们带来这个愉快的夜晚。 / 感谢您二位的邀请。","谢谢你们带来这个愉快的夜晚。 / 感谢您的邀请。"]]],["dauern","2","l2-s04-a",[[["prompt","de"],"Bilde eine Ja-nein-Frage zu einem Kurs und zwei Wochen.","Bilde eine Ja-nein-Frage zu einem Kurs und zwei Wochen. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"改成一般疑问句，询问一门课程是否持续两个星期。","改成一般疑问句，询问一门课程是否持续两个星期。把变位动词放在句首。"]]],["dauern","3","l3-s02-a",[[["prompt","de"],"Ändere Kurs und Wochen zu „die Pause“ und „fünf Minuten“. Bilde eine Ja-nein-Frage.","Ändere Kurs und Wochen zu „die Pause“ und „fünf Minuten“. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"把课程和星期换成一次休息和五分钟，并写成一般疑问句。","把课程和星期换成一次休息和五分钟，并写成一般疑问句。把变位动词放在句首。"]]],["drucken","3","l3-s06-a",[[["model","zh"],"米娅给老板打印信。 / 孩子们打印图片。","米娅给她的老板打印这封信。 / 孩子们打印自己的图片。"],[["context","zh"],"米娅给老板打印信。 / 孩子们打印图片。","米娅给她的老板打印这封信。 / 孩子们打印自己的图片。"]]],["erzählen","2","l2-s02-a",[[["model","zh"],"奶奶讲大海。","奶奶或外婆讲大海。"],[["context","zh"],"奶奶讲大海。","奶奶或外婆讲大海。"]]],["erzählen","2","l2-s09-a",[[["model","zh"],"你会跟姐姐讲些什么旅行见闻？","你会跟姐姐或妹妹讲些什么旅行见闻？"],[["context","zh"],"你会跟姐姐讲些什么旅行见闻？","你会跟姐姐或妹妹讲些什么旅行见闻？"],[["objective","context","zh"],"我会跟姐姐讲讲科隆的集市。","我会跟姐姐或妹妹讲讲科隆的集市。"],[["objective","model","zh"],"我会跟姐姐讲讲科隆的集市。","我会跟姐姐或妹妹讲讲科隆的集市。"]]],["erzählen","2","l2-s10-a",[[["model","zh"],"你在跟爷爷说什么？","你在跟爷爷或外公说什么？"],[["context","zh"],"你在跟爷爷说什么？","你在跟爷爷或外公说什么？"]]],["erzählen","2","l2-s07-b",[[["model","zh"],"你会跟姐姐讲些什么旅行见闻？","你会跟姐姐或妹妹讲些什么旅行见闻？"],[["context","zh"],"你会跟姐姐讲些什么旅行见闻？","你会跟姐姐或妹妹讲些什么旅行见闻？"]]],["erzählen","2","l2-s09-b",[[["model","zh"],"你在跟爷爷说什么？","你在跟爷爷或外公说什么？"],[["context","zh"],"你在跟爷爷说什么？","你在跟爷爷或外公说什么？"],[["objective","context","zh"],"我会跟姐姐讲讲科隆的集市。","我会跟姐姐或妹妹讲讲科隆的集市。"],[["objective","model","zh"],"我会跟姐姐讲讲科隆的集市。","我会跟姐姐或妹妹讲讲科隆的集市。"]]],["erzählen","2","l2-s12-b",[[["model","zh"],"奶奶讲大海。","奶奶或外婆讲大海。"]]],["erzählen","3","l3-s06-a",[[["model","zh"],"你在跟爷爷说什么？ / 你愿意给我讲讲你的新学校吗？","你在跟爷爷或外公说什么？ / 你愿意给我讲讲你的新学校吗？"],[["context","zh"],"你在跟爷爷说什么？ / 你愿意给我讲讲你的新学校吗？","你在跟爷爷或外公说什么？ / 你愿意给我讲讲你的新学校吗？"]]],["erzählen","3","l3-s08-notes",[[["model","zh"],"第一条：奶奶讲大海。 第二条：我们给你们讲这次旅行。","第一条：奶奶或外婆讲大海。 第二条：我们给你们讲这次旅行。"],[["objective","model","zh"],"第一条：奶奶讲大海。 第二条：我们给你们讲这次旅行。","第一条：奶奶或外婆讲大海。 第二条：我们给你们讲这次旅行。"]]],["erzählen","3","l3-s09-a",[[["model","zh"],"你会跟姐姐讲些什么旅行见闻？","你会跟姐姐或妹妹讲些什么旅行见闻？"],[["context","zh"],"对方回答的大意：我会跟姐姐讲讲科隆的集市。我在那里买了一条红围巾。","对方回答的大意：我会跟姐姐或妹妹讲讲科隆的集市。我在那里买了一条红围巾。"]]],["erzählen","3","l3-s09-b",[[["objective","context","zh"],"对方回答的大意：我会跟姐姐讲讲科隆的集市。我在那里买了一条红围巾。","对方回答的大意：我会跟姐姐或妹妹讲讲科隆的集市。我在那里买了一条红围巾。"],[["objective","model","zh"],"你会跟姐姐讲些什么旅行见闻？","你会跟姐姐或妹妹讲些什么旅行见闻？"]]],["erzählen","3","l3-s11-a",[[["model","zh"],"我会跟姐姐讲讲科隆的集市。我在那里买了一条红围巾。","我会跟姐姐或妹妹讲讲科隆的集市。我在那里买了一条红围巾。"],[["context","zh"],"对方问：你会跟姐姐讲些什么旅行见闻？  你的便条：我会跟姐姐讲讲科隆的集市。我在那里买了一条红围巾。","对方问：你会跟姐姐或妹妹讲些什么旅行见闻？  你的便条：我会跟姐姐或妹妹讲讲科隆的集市。我在那里买了一条红围巾。"]]],["erzählen","3","l3-s11-b",[[["objective","context","zh"],"对方问：你会跟姐姐讲些什么旅行见闻？  你的便条：我会跟姐姐讲讲科隆的集市。我在那里买了一条红围巾。","对方问：你会跟姐姐或妹妹讲些什么旅行见闻？  你的便条：我会跟姐姐或妹妹讲讲科隆的集市。我在那里买了一条红围巾。"],[["objective","model","zh"],"我会跟姐姐讲讲科隆的集市。我在那里买了一条红围巾。","我会跟姐姐或妹妹讲讲科隆的集市。我在那里买了一条红围巾。"]]],["erzählen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：奶奶讲大海。 / 孩子们聊学校。","两项信息：奶奶或外婆讲大海。 / 孩子们聊学校。"],[["objective","model","zh"],"奶奶讲大海。 / 孩子们聊学校。","奶奶或外婆讲大海。 / 孩子们聊学校。"]]],["erzählen","3","l3-s12-b",[[["model","zh"],"奶奶讲大海。 / 孩子们聊学校。","奶奶或外婆讲大海。 / 孩子们聊学校。"],[["context","zh"],"两项信息：奶奶讲大海。 / 孩子们聊学校。","两项信息：奶奶或外婆讲大海。 / 孩子们聊学校。"]]],["fernsehen","2","l2-s02-a",[[["model","zh"],"爷爷在客厅看电视。","爷爷或外公在客厅看电视。"],[["context","zh"],"爷爷在客厅看电视。","爷爷或外公在客厅看电视。"]]],["fernsehen","2","l2-s08-a",[[["model","zh"],"孩子们在奶奶家看电视。","孩子们在奶奶或外婆家看电视。"],[["context","zh"],"孩子们在奶奶家看电视。","孩子们在奶奶或外婆家看电视。"]]],["fernsehen","2","l2-s11-b",[[["model","zh"],"孩子们在奶奶家看电视。","孩子们在奶奶或外婆家看电视。"]]],["fernsehen","2","l2-s12-b",[[["model","zh"],"爷爷在客厅看电视。","爷爷或外公在客厅看电视。"]]],["fernsehen","3","l3-s06-a",[[["model","zh"],"爷爷在客厅看电视。 / 孩子们在奶奶家看电视。","爷爷或外公在客厅看电视。 / 孩子们在奶奶或外婆家看电视。"],[["context","zh"],"爷爷在客厅看电视。 / 孩子们在奶奶家看电视。","爷爷或外公在客厅看电视。 / 孩子们在奶奶或外婆家看电视。"]]],["fliegen","2","l2-s10-a",[[["objective","context","zh"],"我五月和姐姐一起飞往维也纳。","我五月和姐姐或妹妹一起飞往维也纳。"],[["objective","model","zh"],"我五月和姐姐一起飞往维也纳。","我五月和姐姐或妹妹一起飞往维也纳。"]]],["fliegen","2","l2-s10-b",[[["objective","context","zh"],"我五月和姐姐一起飞往维也纳。","我五月和姐姐或妹妹一起飞往维也纳。"],[["objective","model","zh"],"我五月和姐姐一起飞往维也纳。","我五月和姐姐或妹妹一起飞往维也纳。"]]],["fliegen","3","l3-s10-a",[[["context","zh"],"对方回答的大意：我五月和姐姐一起飞往维也纳。我们在那里住四晚。","对方回答的大意：我五月和姐姐或妹妹一起飞往维也纳。我们在那里住四晚。"]]],["fliegen","3","l3-s10-b",[[["objective","context","zh"],"对方回答的大意：我五月和姐姐一起飞往维也纳。我们在那里住四晚。","对方回答的大意：我五月和姐姐或妹妹一起飞往维也纳。我们在那里住四晚。"]]],["fliegen","3","l3-s12-a",[[["model","zh"],"我五月和姐姐一起飞往维也纳。我们在那里住四晚。","我五月和姐姐或妹妹一起飞往维也纳。我们在那里住四晚。"],[["context","zh"],"对方问：你五月和谁一起飞往维也纳？  你的便条：我五月和姐姐一起飞往维也纳。我们在那里住四晚。","对方问：你五月和谁一起飞往维也纳？  你的便条：我五月和姐姐或妹妹一起飞往维也纳。我们在那里住四晚。"]]],["fliegen","3","l3-s12-b",[[["objective","context","zh"],"对方问：你五月和谁一起飞往维也纳？  你的便条：我五月和姐姐一起飞往维也纳。我们在那里住四晚。","对方问：你五月和谁一起飞往维也纳？  你的便条：我五月和姐姐或妹妹一起飞往维也纳。我们在那里住四晚。"],[["objective","model","zh"],"我五月和姐姐一起飞往维也纳。我们在那里住四晚。","我五月和姐姐或妹妹一起飞往维也纳。我们在那里住四晚。"]]],["frühstücken","2","l2-s07-a",[[["model","zh"],"出发前，我和妹妹在火车站吃早餐。","出发前，我和姐姐或妹妹在火车站吃早餐。"],[["context","zh"],"出发前，我和妹妹在火车站吃早餐。","出发前，我和姐姐或妹妹在火车站吃早餐。"]]],["frühstücken","2","l2-s08-b",[[["model","zh"],"出发前，我和妹妹在火车站吃早餐。","出发前，我和姐姐或妹妹在火车站吃早餐。"],[["context","zh"],"出发前，我和妹妹在火车站吃早餐。","出发前，我和姐姐或妹妹在火车站吃早餐。"]]],["frühstücken","3","l3-s04-a",[[["model","zh"],"出发前，我和妹妹在火车站吃早餐。 / 天气好时，我们在露台上吃早餐。","出发前，我和姐姐或妹妹在火车站吃早餐。 / 天气好时，我们在露台上吃早餐。"],[["context","zh"],"出发前，我和妹妹在火车站吃早餐。 / 天气好时，我们在露台上吃早餐。","出发前，我和姐姐或妹妹在火车站吃早餐。 / 天气好时，我们在露台上吃早餐。"]]],["gefallen","2","l2-s04-a",[[["prompt","de"],"Bilde eine Ja-nein-Frage mit „dir“ und mit dem Bild statt den Blumen.","Bilde eine Ja-nein-Frage mit „dir“ und mit dem Bild statt den Blumen. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"把 „mir“ 改成 „dir“，把花换成这幅画，改成一般疑问句。","把 „mir“ 改成 „dir“，把花换成这幅画，改成一般疑问句。把变位动词放在句首。"]]],["gefallen","2","l2-s07-a",[[["model","zh"],"我姐姐喜欢这两幅画。","我姐姐或妹妹喜欢这两幅画。"],[["context","zh"],"我姐姐喜欢这两幅画。","我姐姐或妹妹喜欢这两幅画。"]]],["gefallen","2","l2-s09-a",[[["model","zh"],"我儿子喜欢这件大衣，但他妹妹不喜欢。","我儿子喜欢这件大衣，但他姐姐或妹妹不喜欢。"],[["context","zh"],"我儿子喜欢这件大衣，但他妹妹不喜欢。","我儿子喜欢这件大衣，但他姐姐或妹妹不喜欢。"]]],["gefallen","2","l2-s09-b",[[["model","zh"],"我姐姐喜欢这两幅画。","我姐姐或妹妹喜欢这两幅画。"],[["context","zh"],"我姐姐喜欢这两幅画。","我姐姐或妹妹喜欢这两幅画。"]]],["gefallen","2","l2-s10-b",[[["model","zh"],"我儿子喜欢这件大衣，但他妹妹不喜欢。","我儿子喜欢这件大衣，但他姐姐或妹妹不喜欢。"],[["context","zh"],"我儿子喜欢这件大衣，但他妹妹不喜欢。","我儿子喜欢这件大衣，但他姐姐或妹妹不喜欢。"]]],["gefallen","3","l3-s01-a",[[["prompt","de"],"Verwende „meinem Vater“ und „die Schuhe“. Bilde eine Ja-nein-Frage.","Verwende „meinem Vater“ und „die Schuhe“. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"换成 „meinem Vater“ 和 „die Schuhe“，写成一般疑问句。","换成 „meinem Vater“ 和 „die Schuhe“，写成一般疑问句。把变位动词放在句首。"]]],["gefallen","3","l3-s03-seed",[[["model","zh"],"我哥哥喜欢这两件夹克。","我哥哥或弟弟喜欢这两件夹克。"]]],["gefallen","3","l3-s04-a",[[["model","zh"],"我姐姐喜欢这两幅画。 / 我儿子喜欢这件大衣，但他妹妹不喜欢。","我姐姐或妹妹喜欢这两幅画。 / 我儿子喜欢这件大衣，但他姐姐或妹妹不喜欢。"],[["context","zh"],"我姐姐喜欢这两幅画。 / 我儿子喜欢这件大衣，但他妹妹不喜欢。","我姐姐或妹妹喜欢这两幅画。 / 我儿子喜欢这件大衣，但他姐姐或妹妹不喜欢。"]]],["gefallen","3","l3-s09-a",[[["objective","model","zh"],"你姐姐喜欢这张红色沙发吗？","你姐姐或妹妹喜欢这张红色沙发吗？"]]],["gefallen","3","l3-s09-b",[[["model","zh"],"你姐姐喜欢这张红色沙发吗？","你姐姐或妹妹喜欢这张红色沙发吗？"]]],["gefallen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我儿子喜欢这件大衣，但他妹妹不喜欢。 / 他不太喜欢这部电影。","两项信息：我儿子喜欢这件大衣，但他姐姐或妹妹不喜欢。 / 他不太喜欢这部电影。"],[["objective","model","zh"],"我儿子喜欢这件大衣，但他妹妹不喜欢。 / 他不太喜欢这部电影。","我儿子喜欢这件大衣，但他姐姐或妹妹不喜欢。 / 他不太喜欢这部电影。"]]],["gefallen","3","l3-s11-b",[[["model","zh"],"我儿子喜欢这件大衣，但他妹妹不喜欢。 / 他不太喜欢这部电影。","我儿子喜欢这件大衣，但他姐姐或妹妹不喜欢。 / 他不太喜欢这部电影。"],[["context","zh"],"两项信息：我儿子喜欢这件大衣，但他妹妹不喜欢。 / 他不太喜欢这部电影。","两项信息：我儿子喜欢这件大衣，但他姐姐或妹妹不喜欢。 / 他不太喜欢这部电影。"]]],["gratulieren","2","l2-s02-a",[[["model","zh"],"爷爷祝贺孙女获胜。","爷爷或外公祝贺孙女获胜。"],[["context","zh"],"爷爷祝贺孙女获胜。","爷爷或外公祝贺孙女获胜。"]]],["gratulieren","2","l2-s12-b",[[["model","zh"],"爷爷祝贺孙女获胜。","爷爷或外公祝贺孙女获胜。"]]],["gratulieren","3","l3-s05-a",[[["model","zh"],"我们祝贺你们结婚。 / 爷爷祝贺孙女获胜。","我们祝贺你们结婚。 / 爷爷或外公祝贺孙女获胜。"],[["context","zh"],"我们祝贺你们结婚。 / 爷爷祝贺孙女获胜。","我们祝贺你们结婚。 / 爷爷或外公祝贺孙女获胜。"]]],["grillen","2","l2-s02-a",[[["model","zh"],"爷爷周日烧烤。","爷爷或外公周日烧烤。"],[["context","zh"],"爷爷周日烧烤。","爷爷或外公周日烧烤。"]]],["grillen","2","l2-s06-b",[[["model","zh"],"爷爷周日烧烤。","爷爷或外公周日烧烤。"],[["context","zh"],"爷爷周日烧烤。","爷爷或外公周日烧烤。"]]],["grillen","3","l3-s06-a",[[["model","zh"],"爷爷周日烧烤。 / 邻居们在院里烧烤。","爷爷或外公周日烧烤。 / 邻居们在院里烧烤。"],[["context","zh"],"爷爷周日烧烤。 / 邻居们在院里烧烤。","爷爷或外公周日烧烤。 / 邻居们在院里烧烤。"]]],["heiraten","2","l2-s02-a",[[["model","zh"],"我哥哥周六结婚。","我哥哥或弟弟周六结婚。"],[["context","zh"],"我哥哥周六结婚。","我哥哥或弟弟周六结婚。"]]],["heiraten","2","l2-s12-b",[[["model","zh"],"我哥哥周六结婚。","我哥哥或弟弟周六结婚。"]]],["heiraten","3","l3-s06-a",[[["model","zh"],"我哥哥周六结婚。 / 我的朋友们今天结婚。","我哥哥或弟弟周六结婚。 / 我的朋友们今天结婚。"],[["context","zh"],"我哥哥周六结婚。 / 我的朋友们今天结婚。","我哥哥或弟弟周六结婚。 / 我的朋友们今天结婚。"]]],["kennen","2","l2-s03-a",[[["model","zh"],"你认识我妹妹。","你认识我姐姐或妹妹。"]]],["kennen","2","l2-s06-a",[[["model","zh"],"尼娜认识我的哥哥，他们来自同一个合唱团。","尼娜通过合唱团认识我的哥哥或弟弟。"],[["context","zh"],"尼娜认识我的哥哥，他们来自同一个合唱团。","尼娜通过合唱团认识我的哥哥或弟弟。"]]],["kennen","2","l2-s02-b",[[["model","zh"],"你认识我妹妹。","你认识我姐姐或妹妹。"],[["context","zh"],"你认识我妹妹。","你认识我姐姐或妹妹。"]]],["kennen","2","l2-s10-b",[[["model","zh"],"尼娜认识我的哥哥，他们来自同一个合唱团。","尼娜通过合唱团认识我的哥哥或弟弟。"],[["context","zh"],"尼娜认识我的哥哥，他们来自同一个合唱团。","尼娜通过合唱团认识我的哥哥或弟弟。"]]],["kennen","3","l3-s04-a",[[["model","zh"],"我父母通过工作已经认识街区里的很多人。 / 尼娜认识我的哥哥，他们来自同一个合唱团。","我父母通过工作已经认识街区里的很多人。 / 尼娜通过合唱团认识我的哥哥或弟弟。"],[["context","zh"],"我父母通过工作已经认识街区里的很多人。 / 尼娜认识我的哥哥，他们来自同一个合唱团。","我父母通过工作已经认识街区里的很多人。 / 尼娜通过合唱团认识我的哥哥或弟弟。"]]],["kennen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我认识去车站的路。 / 我们熟悉这座城市。","两项信息：我知道去火车站怎么走。 / 我们熟悉这座城市。"],[["objective","model","zh"],"我认识去车站的路。 / 我们熟悉这座城市。","我知道去火车站怎么走。 / 我们熟悉这座城市。"]]],["kennen","3","l3-s11-b",[[["model","zh"],"我认识去车站的路。 / 我们熟悉这座城市。","我知道去火车站怎么走。 / 我们熟悉这座城市。"],[["context","zh"],"两项信息：我认识去车站的路。 / 我们熟悉这座城市。","两项信息：我知道去火车站怎么走。 / 我们熟悉这座城市。"]]],["kennen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们熟悉这座城市。 / 我认识去车站的路。","两项信息：我们熟悉这座城市。 / 我知道去火车站怎么走。"],[["objective","model","zh"],"我们熟悉这座城市。 / 我认识去车站的路。","我们熟悉这座城市。 / 我知道去火车站怎么走。"]]],["kennen","3","l3-s12-b",[[["model","zh"],"我们熟悉这座城市。 / 我认识去车站的路。","我们熟悉这座城市。 / 我知道去火车站怎么走。"],[["context","zh"],"两项信息：我们熟悉这座城市。 / 我认识去车站的路。","两项信息：我们熟悉这座城市。 / 我知道去火车站怎么走。"]]],["kennenlernen","2","l2-s02-a",[[["model","zh"],"你今天认识我哥哥。","你今天认识我哥哥或弟弟。"],[["context","zh"],"你今天认识我哥哥。","你今天认识我哥哥或弟弟。"]]],["kennenlernen","2","l2-s03-b",[[["model","zh"],"你今天认识我哥哥。","你今天认识我哥哥或弟弟。"]]],["kochen","2","l2-s10-a",[[["objective","context","zh"],"星期六我弟弟给孩子们做饭。","星期六我哥哥或弟弟给孩子们做饭。"],[["objective","model","zh"],"星期六我弟弟给孩子们做饭。","星期六我哥哥或弟弟给孩子们做饭。"]]],["kochen","2","l2-s10-b",[[["objective","context","zh"],"星期六我弟弟给孩子们做饭。","星期六我哥哥或弟弟给孩子们做饭。"],[["objective","model","zh"],"星期六我弟弟给孩子们做饭。","星期六我哥哥或弟弟给孩子们做饭。"]]],["kochen","3","l3-s10-a",[[["context","zh"],"对方回答的大意：星期六我弟弟给孩子们做饭。他做奶酪意面。","对方回答的大意：星期六我哥哥或弟弟给孩子们做饭。他做奶酪意面。"]]],["kochen","3","l3-s10-b",[[["objective","context","zh"],"对方回答的大意：星期六我弟弟给孩子们做饭。他做奶酪意面。","对方回答的大意：星期六我哥哥或弟弟给孩子们做饭。他做奶酪意面。"]]],["kochen","3","l3-s12-a",[[["model","zh"],"星期六我弟弟给孩子们做饭。他做奶酪意面。","星期六我哥哥或弟弟给孩子们做饭。他做奶酪意面。"],[["context","zh"],"对方问：星期六谁给孩子们做饭？  你的便条：星期六我弟弟给孩子们做饭。他做奶酪意面。","对方问：星期六谁给孩子们做饭？  你的便条：星期六我哥哥或弟弟给孩子们做饭。他做奶酪意面。"]]],["kochen","3","l3-s12-b",[[["objective","context","zh"],"对方问：星期六谁给孩子们做饭？  你的便条：星期六我弟弟给孩子们做饭。他做奶酪意面。","对方问：星期六谁给孩子们做饭？  你的便条：星期六我哥哥或弟弟给孩子们做饭。他做奶酪意面。"],[["objective","model","zh"],"星期六我弟弟给孩子们做饭。他做奶酪意面。","星期六我哥哥或弟弟给孩子们做饭。他做奶酪意面。"]]],["kriegen","2","l2-s06-a",[[["model","zh"],"我收到了一封我姐姐寄来的信。","我收到了一封我姐姐或妹妹寄来的信。"],[["context","zh"],"我收到了一封我姐姐寄来的信。","我收到了一封我姐姐或妹妹寄来的信。"]]],["kriegen","2","l2-s05-b",[[["model","zh"],"我收到了一封我姐姐寄来的信。","我收到了一封我姐姐或妹妹寄来的信。"],[["context","zh"],"我收到了一封我姐姐寄来的信。","我收到了一封我姐姐或妹妹寄来的信。"]]],["kriegen","3","l3-s05-a",[[["model","zh"],"我收到了一封我姐姐寄来的信。 / 是的，我已经拿到票了。","我收到了一封我姐姐或妹妹寄来的信。 / 是的，我已经拿到票了。"],[["context","zh"],"我收到了一封我姐姐寄来的信。 / 是的，我已经拿到票了。","我收到了一封我姐姐或妹妹寄来的信。 / 是的，我已经拿到票了。"]]],["kümmern","2","l2-s02-a",[[["model","zh"],"我哥哥负责食物。","我哥哥或弟弟负责食物。"],[["context","zh"],"我哥哥负责食物。","我哥哥或弟弟负责食物。"]]],["kümmern","2","l2-s12-b",[[["model","zh"],"我哥哥负责食物。","我哥哥或弟弟负责食物。"]]],["kümmern","3","l3-s06-a",[[["model","zh"],"我哥哥负责准备饭菜。 / 我父母照顾那只猫。","我哥哥或弟弟负责准备饭菜。 / 我父母照顾那只猫。"],[["context","zh"],"我哥哥负责准备饭菜。 / 我父母照顾那只猫。","我哥哥或弟弟负责准备饭菜。 / 我父母照顾那只猫。"]]],["lachen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我常和妹妹一起笑。 / 我们看搞笑电影而笑。","两项信息：我常和姐姐或妹妹一起笑。 / 我们看搞笑电影而笑。"],[["objective","model","zh"],"我常和妹妹一起笑。 / 我们看搞笑电影而笑。","我常和姐姐或妹妹一起笑。 / 我们看搞笑电影而笑。"]]],["lachen","3","l3-s11-b",[[["model","zh"],"我常和妹妹一起笑。 / 我们看搞笑电影而笑。","我常和姐姐或妹妹一起笑。 / 我们看搞笑电影而笑。"],[["context","zh"],"两项信息：我常和妹妹一起笑。 / 我们看搞笑电影而笑。","两项信息：我常和姐姐或妹妹一起笑。 / 我们看搞笑电影而笑。"]]],["lachen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们看搞笑电影而笑。 / 我常和妹妹一起笑。","两项信息：我们看搞笑电影而笑。 / 我常和姐姐或妹妹一起笑。"],[["objective","model","zh"],"我们看搞笑电影而笑。 / 我常和妹妹一起笑。","我们看搞笑电影而笑。 / 我常和姐姐或妹妹一起笑。"]]],["lachen","3","l3-s12-b",[[["model","zh"],"我们看搞笑电影而笑。 / 我常和妹妹一起笑。","我们看搞笑电影而笑。 / 我常和姐姐或妹妹一起笑。"],[["context","zh"],"两项信息：我们看搞笑电影而笑。 / 我常和妹妹一起笑。","两项信息：我们看搞笑电影而笑。 / 我常和姐姐或妹妹一起笑。"]]],["laufen","2","l2-s11-a",[[["model","zh"],"我姐姐跑得很快。","我姐姐或妹妹跑得很快。"]]],["laufen","2","l2-s07-b",[[["model","zh"],"我姐姐跑得很快。","我姐姐或妹妹跑得很快。"],[["context","zh"],"我姐姐跑得很快。","我姐姐或妹妹跑得很快。"]]],["laufen","3","l3-s05-a",[[["model","zh"],"我姐姐跑得很快。 / 我儿子步行去电影院。","我姐姐或妹妹跑得很快。 / 我儿子步行去电影院。"],[["context","zh"],"我姐姐跑得很快。 / 我儿子步行去电影院。","我姐姐或妹妹跑得很快。 / 我儿子步行去电影院。"]]],["leben","2","l2-s02-a",[[["model","zh"],"你哥哥现在生活在哪里？","你哥哥或弟弟现在生活在哪里？"],[["context","zh"],"你哥哥现在生活在哪里？","你哥哥或弟弟现在生活在哪里？"]]],["leben","2","l2-s09-a",[[["objective","context","zh"],"我哥哥现在在不来梅生活。","我哥哥或弟弟现在在不来梅生活。"],[["objective","model","zh"],"我哥哥现在在不来梅生活。","我哥哥或弟弟现在在不来梅生活。"]]],["leben","2","l2-s09-b",[[["objective","context","zh"],"我哥哥现在在不来梅生活。","我哥哥或弟弟现在在不来梅生活。"],[["objective","model","zh"],"我哥哥现在在不来梅生活。","我哥哥或弟弟现在在不来梅生活。"]]],["leben","3","l3-s09-a",[[["model","zh"],"你哥哥现在生活在哪里？","你哥哥或弟弟现在生活在哪里？"],[["context","zh"],"对方回答的大意：我哥哥现在在不来梅生活。他在那里的一家医院工作。","对方回答的大意：我哥哥或弟弟现在在不来梅生活。他在那里的一家医院工作。"]]],["leben","3","l3-s09-b",[[["objective","context","zh"],"对方回答的大意：我哥哥现在在不来梅生活。他在那里的一家医院工作。","对方回答的大意：我哥哥或弟弟现在在不来梅生活。他在那里的一家医院工作。"],[["objective","model","zh"],"你哥哥现在生活在哪里？","你哥哥或弟弟现在生活在哪里？"]]],["leben","3","l3-s11-a",[[["model","zh"],"我哥哥现在在不来梅生活。他在那里的一家医院工作。","我哥哥或弟弟现在在不来梅生活。他在那里的一家医院工作。"],[["context","zh"],"对方问：你哥哥现在生活在哪里？  你的便条：我哥哥现在在不来梅生活。他在那里的一家医院工作。","对方问：你哥哥或弟弟现在生活在哪里？  你的便条：我哥哥或弟弟现在在不来梅生活。他在那里的一家医院工作。"]]],["leben","3","l3-s11-b",[[["objective","context","zh"],"对方问：你哥哥现在生活在哪里？  你的便条：我哥哥现在在不来梅生活。他在那里的一家医院工作。","对方问：你哥哥或弟弟现在生活在哪里？  你的便条：我哥哥或弟弟现在在不来梅生活。他在那里的一家医院工作。"],[["objective","model","zh"],"我哥哥现在在不来梅生活。他在那里的一家医院工作。","我哥哥或弟弟现在在不来梅生活。他在那里的一家医院工作。"]]],["mitnehmen","3","l3-s05-a",[[["model","zh"],"我想把汤打包带走。 / 带着他的狗。","我想把汤打包带走。 / 他带上自己的狗。"],[["context","zh"],"我想把汤打包带走。 / 带着他的狗。","我想把汤打包带走。 / 他带上自己的狗。"]]],["mögen","2","l2-s08-a",[[["model","zh"],"我妹妹很喜欢吃鱼。","我姐姐或妹妹很喜欢吃鱼。"],[["context","zh"],"我妹妹很喜欢吃鱼。","我姐姐或妹妹很喜欢吃鱼。"]]],["mögen","2","l2-s09-a",[[["objective","context","zh"],"我相比之下，我更喜欢不加牛奶的咖啡。","相比之下，我更喜欢不加牛奶的咖啡。"],[["objective","model","zh"],"我相比之下，我更喜欢不加牛奶的咖啡。","相比之下，我更喜欢不加牛奶的咖啡。"]]],["mögen","2","l2-s07-b",[[["model","zh"],"我妹妹很喜欢吃鱼。","我姐姐或妹妹很喜欢吃鱼。"],[["context","zh"],"我妹妹很喜欢吃鱼。","我姐姐或妹妹很喜欢吃鱼。"]]],["mögen","2","l2-s09-b",[[["objective","context","zh"],"我相比之下，我更喜欢不加牛奶的咖啡。","相比之下，我更喜欢不加牛奶的咖啡。"],[["objective","model","zh"],"我相比之下，我更喜欢不加牛奶的咖啡。","相比之下，我更喜欢不加牛奶的咖啡。"]]],["mögen","3","l3-s04-a",[[["model","zh"],"我妹妹很喜欢吃鱼。 / 我不喜欢这杯茶，它太甜了。","我姐姐或妹妹很喜欢吃鱼。 / 我不喜欢这杯茶，它太甜了。"],[["context","zh"],"我妹妹很喜欢吃鱼。 / 我不喜欢这杯茶，它太甜了。","我姐姐或妹妹很喜欢吃鱼。 / 我不喜欢这杯茶，它太甜了。"]]],["regnen","3","l3-s01-a",[[["prompt","de"],"Ändere Tag und Ort zu Sonntag und Bonn. Bilde eine Ja-nein-Frage.","Ändere Tag und Ort zu Sonntag und Bonn. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"把日期和地点改成周日和波恩，写成一般疑问句。","把日期和地点改成周日和波恩，写成一般疑问句。把变位动词放在句首。"]]],["regnen","3","l3-s02-a",[[["prompt","de"],"Ändere den Tag zu Freitag und den Ort zu Köln. Bilde eine Ja-nein-Frage.","Ändere den Tag zu Freitag und den Ort zu Köln. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"把日期改为周五，地点改为科隆，写成一般疑问句。","把日期改为周五，地点改为科隆，写成一般疑问句。把变位动词放在句首。"]]],["reparieren","2","l2-s10-a",[[["objective","context","zh"],"我姐姐修打印机。","我姐姐或妹妹修打印机。"],[["objective","model","zh"],"我姐姐修打印机。","我姐姐或妹妹修打印机。"]]],["reparieren","2","l2-s10-b",[[["objective","context","zh"],"我姐姐修打印机。","我姐姐或妹妹修打印机。"],[["objective","model","zh"],"我姐姐修打印机。","我姐姐或妹妹修打印机。"]]],["reparieren","3","l3-s10-a",[[["context","zh"],"对方回答的大意：我姐姐修打印机。她需要一根新线。","对方回答的大意：我姐姐或妹妹修打印机。她需要一根新线。"]]],["reparieren","3","l3-s10-b",[[["objective","context","zh"],"对方回答的大意：我姐姐修打印机。她需要一根新线。","对方回答的大意：我姐姐或妹妹修打印机。她需要一根新线。"]]],["reparieren","3","l3-s12-a",[[["model","zh"],"我姐姐修打印机。她需要一根新线。","我姐姐或妹妹修打印机。她需要一根新线。"],[["context","zh"],"对方问：你们那儿谁修打印机？  你的便条：我姐姐修打印机。她需要一根新线。","对方问：你们那儿谁修打印机？  你的便条：我姐姐或妹妹修打印机。她需要一根新线。"]]],["reparieren","3","l3-s12-b",[[["objective","context","zh"],"对方问：你们那儿谁修打印机？  你的便条：我姐姐修打印机。她需要一根新线。","对方问：你们那儿谁修打印机？  你的便条：我姐姐或妹妹修打印机。她需要一根新线。"],[["objective","model","zh"],"我姐姐修打印机。她需要一根新线。","我姐姐或妹妹修打印机。她需要一根新线。"]]],["scheinen","3","l3-s02-a",[[["prompt","de"],"Ändere Zeit und Subjekt zu „morgen“ und „die Sonne“. Bilde eine Ja-nein-Frage.","Ändere Zeit und Subjekt zu „morgen“ und „die Sonne“. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"把时间和主语换成明天和太阳，改成一般疑问句。","把时间和主语换成明天和太阳，改成一般疑问句。把变位动词放在句首。"]]],["schicken","2","l2-s07-a",[[["model","zh"],"孩子们给自己的奶奶寄一张卡片。","孩子们给自己的奶奶或外婆寄一张卡片。"],[["context","zh"],"孩子们给自己的奶奶寄一张卡片。","孩子们给自己的奶奶或外婆寄一张卡片。"]]],["schicken","2","l2-s09-a",[[["model","zh"],"我们给奶奶寄一个包裹。","我们给奶奶或外婆寄一个包裹。"],[["context","zh"],"我们给奶奶寄一个包裹。","我们给奶奶或外婆寄一个包裹。"]]],["schicken","2","l2-s08-b",[[["model","zh"],"孩子们给自己的奶奶寄一张卡片。","孩子们给自己的奶奶或外婆寄一张卡片。"],[["context","zh"],"孩子们给自己的奶奶寄一张卡片。","孩子们给自己的奶奶或外婆寄一张卡片。"]]],["schicken","2","l2-s10-b",[[["model","zh"],"我们给奶奶寄一个包裹。","我们给奶奶或外婆寄一个包裹。"],[["context","zh"],"我们给奶奶寄一个包裹。","我们给奶奶或外婆寄一个包裹。"]]],["schicken","3","l3-s04-a",[[["model","zh"],"明天我们发两张照片给你。 / 我们给奶奶寄一个包裹。","明天我们发两张照片给你。 / 我们给奶奶或外婆寄一个包裹。"],[["context","zh"],"明天我们发两张照片给你。 / 我们给奶奶寄一个包裹。","明天我们发两张照片给你。 / 我们给奶奶或外婆寄一个包裹。"]]],["schicken","3","l3-s06-a",[[["model","zh"],"你们把地址发给我们。 / 孩子们给自己的奶奶寄一张卡片。","你们把地址发给我们。 / 孩子们给自己的奶奶或外婆寄一张卡片。"],[["context","zh"],"你们把地址发给我们。 / 孩子们给自己的奶奶寄一张卡片。","你们把地址发给我们。 / 孩子们给自己的奶奶或外婆寄一张卡片。"]]],["schicken","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我们给奶奶寄一个包裹。 / 我们给你们发邀请。","两项信息：我们给奶奶或外婆寄一个包裹。 / 我们给你们发邀请。"],[["objective","model","zh"],"我们给奶奶寄一个包裹。 / 我们给你们发邀请。","我们给奶奶或外婆寄一个包裹。 / 我们给你们发邀请。"]]],["schicken","3","l3-s11-b",[[["model","zh"],"我们给奶奶寄一个包裹。 / 我们给你们发邀请。","我们给奶奶或外婆寄一个包裹。 / 我们给你们发邀请。"],[["context","zh"],"两项信息：我们给奶奶寄一个包裹。 / 我们给你们发邀请。","两项信息：我们给奶奶或外婆寄一个包裹。 / 我们给你们发邀请。"]]],["schicken","3","l3-s12-a",[[["objective","context","zh"],"两项信息：孩子们给爸爸寄一张卡片。 / 孩子们给自己的奶奶寄一张卡片。","两项信息：孩子们给爸爸寄一张卡片。 / 孩子们给自己的奶奶或外婆寄一张卡片。"],[["objective","model","zh"],"孩子们给爸爸寄一张卡片。 / 孩子们给自己的奶奶寄一张卡片。","孩子们给爸爸寄一张卡片。 / 孩子们给自己的奶奶或外婆寄一张卡片。"]]],["schicken","3","l3-s12-b",[[["model","zh"],"孩子们给爸爸寄一张卡片。 / 孩子们给自己的奶奶寄一张卡片。","孩子们给爸爸寄一张卡片。 / 孩子们给自己的奶奶或外婆寄一张卡片。"],[["context","zh"],"两项信息：孩子们给爸爸寄一张卡片。 / 孩子们给自己的奶奶寄一张卡片。","两项信息：孩子们给爸爸寄一张卡片。 / 孩子们给自己的奶奶或外婆寄一张卡片。"]]],["schmecken","2","l2-s10-a",[[["model","zh"],"莉娅说她哥哥觉得面条很好吃。","莉娅说她哥哥或弟弟觉得面条很好吃。"],[["context","zh"],"莉娅说她哥哥觉得面条很好吃。","莉娅说她哥哥或弟弟觉得面条很好吃。"]]],["schmecken","2","l2-s09-b",[[["model","zh"],"莉娅说她哥哥觉得面条很好吃。","莉娅说她哥哥或弟弟觉得面条很好吃。"],[["context","zh"],"莉娅说她哥哥觉得面条很好吃。","莉娅说她哥哥或弟弟觉得面条很好吃。"]]],["schmecken","3","l3-s01-a",[[["prompt","de"],"Ändere die Person zu „dir“ und die Äpfel zu Birnen. Formuliere eine Ja-nein-Frage.","Ändere die Person zu „dir“ und die Äpfel zu Birnen. Formuliere eine Ja-nein-Frage. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"把人改成 „dir“，苹果改成梨，并写成一般疑问句。","把人改成 „dir“，苹果改成梨，并写成一般疑问句。把变位动词放在句首。"]]],["schmecken","3","l3-s02-a",[[["prompt","de"],"Verwende „euch“ und die Tomaten statt der Suppe. Bilde eine Ja-nein-Frage.","Verwende „euch“ und die Tomaten statt der Suppe. Bilde eine Ja-nein-Frage. Beginne mit dem gebeugten Verb."],[["prompt","zh"],"用 „euch“，把汤换成西红柿，改成一般疑问句。","用 „euch“，把汤换成西红柿，改成一般疑问句。把变位动词放在句首。"]]],["schmecken","3","l3-s03-seed",[[["model","zh"],"我哥哥今天觉得这汤不好喝。","我哥哥或弟弟今天觉得这汤不好喝。"]]],["schmecken","3","l3-s04-a",[[["model","zh"],"莉娅说她哥哥觉得面条很好吃。 / 这汤尝起来太咸了。","莉娅说她哥哥或弟弟觉得面条很好吃。 / 这汤尝起来太咸了。"],[["context","zh"],"莉娅说她哥哥觉得面条很好吃。 / 这汤尝起来太咸了。","莉娅说她哥哥或弟弟觉得面条很好吃。 / 这汤尝起来太咸了。"]]],["schmecken","3","l3-s11-a",[[["objective","context","zh"],"两项信息：莉娅说她哥哥觉得面条很好吃。 / 汤很好喝。","两项信息：莉娅说她哥哥或弟弟觉得面条很好吃。 / 汤很好喝。"],[["objective","model","zh"],"莉娅说她哥哥觉得面条很好吃。 / 汤很好喝。","莉娅说她哥哥或弟弟觉得面条很好吃。 / 汤很好喝。"]]],["schmecken","3","l3-s11-b",[[["model","zh"],"莉娅说她哥哥觉得面条很好吃。 / 汤很好喝。","莉娅说她哥哥或弟弟觉得面条很好吃。 / 汤很好喝。"],[["context","zh"],"两项信息：莉娅说她哥哥觉得面条很好吃。 / 汤很好喝。","两项信息：莉娅说她哥哥或弟弟觉得面条很好吃。 / 汤很好喝。"]]],["schmecken","3","l3-s12-a",[[["objective","context","zh"],"两项信息：莉娅说她哥哥觉得面条很好吃。 / 苹果吃起来甜。","两项信息：莉娅说她哥哥或弟弟觉得面条很好吃。 / 苹果吃起来甜。"],[["objective","model","zh"],"莉娅说她哥哥觉得面条很好吃。 / 苹果吃起来甜。","莉娅说她哥哥或弟弟觉得面条很好吃。 / 苹果吃起来甜。"]]],["schmecken","3","l3-s12-b",[[["model","zh"],"莉娅说她哥哥觉得面条很好吃。 / 苹果吃起来甜。","莉娅说她哥哥或弟弟觉得面条很好吃。 / 苹果吃起来甜。"],[["context","zh"],"两项信息：莉娅说她哥哥觉得面条很好吃。 / 苹果吃起来甜。","两项信息：莉娅说她哥哥或弟弟觉得面条很好吃。 / 苹果吃起来甜。"]]],["schwimmen","2","l2-s05-a",[[["model","zh"],"我哥哥喜欢在海里游泳。","我哥哥或弟弟喜欢在海里游泳。"],[["context","zh"],"我哥哥喜欢在海里游泳。","我哥哥或弟弟喜欢在海里游泳。"]]],["schwimmen","2","l2-s06-b",[[["model","zh"],"我哥哥喜欢在海里游泳。","我哥哥或弟弟喜欢在海里游泳。"],[["context","zh"],"我哥哥喜欢在海里游泳。","我哥哥或弟弟喜欢在海里游泳。"]]],["schwimmen","3","l3-s05-a",[[["model","zh"],"我哥哥喜欢在海里游泳。 / 我想在河里游泳。","我哥哥或弟弟喜欢在海里游泳。 / 我想在河里游泳。"],[["context","zh"],"我哥哥喜欢在海里游泳。 / 我想在河里游泳。","我哥哥或弟弟喜欢在海里游泳。 / 我想在河里游泳。"]]],["sitzen","2","l2-s02-a",[[["model","zh"],"奶奶坐在花园里。","奶奶或外婆坐在花园里。"],[["context","zh"],"奶奶坐在花园里。","奶奶或外婆坐在花园里。"]]],["sitzen","2","l2-s06-b",[[["model","zh"],"奶奶坐在花园里。","奶奶或外婆坐在花园里。"],[["context","zh"],"奶奶坐在花园里。","奶奶或外婆坐在花园里。"]]],["sitzen","3","l3-s06-a",[[["model","zh"],"奶奶坐在花园里。 / 孩子们坐在地上。","奶奶或外婆坐在花园里。 / 孩子们坐在地上。"],[["context","zh"],"奶奶坐在花园里。 / 孩子们坐在地上。","奶奶或外婆坐在花园里。 / 孩子们坐在地上。"]]],["spielen","2","l2-s02-a",[[["model","zh"],"莱娅和她妹妹玩。","莱娅和她姐姐或妹妹玩。"],[["context","zh"],"莱娅和她妹妹玩。","莱娅和她姐姐或妹妹玩。"]]],["spielen","2","l2-s11-b",[[["model","zh"],"莱娅和她妹妹玩。","莱娅和她姐姐或妹妹玩。"]]],["spielen","3","l3-s06-a",[[["model","zh"],"莱娅和她妹妹玩。 / 孩子们在游乐场玩。","莱娅和她姐姐或妹妹玩。 / 孩子们在游乐场玩。"],[["context","zh"],"莱娅和她妹妹玩。 / 孩子们在游乐场玩。","莱娅和她姐姐或妹妹玩。 / 孩子们在游乐场玩。"]]],["studieren","2","l2-s08-a",[[["model","zh"],"你妹妹在哪所大学读书？","你姐姐或妹妹在哪所大学读书？"],[["context","zh"],"你妹妹在哪所大学读书？","你姐姐或妹妹在哪所大学读书？"]]],["studieren","2","l2-s10-a",[[["objective","context","zh"],"我妹妹在不来梅大学读书。","我姐姐或妹妹在不来梅大学读书。"],[["objective","model","zh"],"我妹妹在不来梅大学读书。","我姐姐或妹妹在不来梅大学读书。"]]],["studieren","2","l2-s09-b",[[["model","zh"],"你妹妹在哪所大学读书？","你姐姐或妹妹在哪所大学读书？"],[["context","zh"],"你妹妹在哪所大学读书？","你姐姐或妹妹在哪所大学读书？"]]],["studieren","2","l2-s10-b",[[["objective","context","zh"],"我妹妹在不来梅大学读书。","我姐姐或妹妹在不来梅大学读书。"],[["objective","model","zh"],"我妹妹在不来梅大学读书。","我姐姐或妹妹在不来梅大学读书。"]]],["studieren","3","l3-s10-a",[[["model","zh"],"你妹妹在哪所大学读书？","你姐姐或妹妹在哪所大学读书？"],[["context","zh"],"对方回答的大意：我妹妹在不来梅大学读书。她每天骑自行车去学校。","对方回答的大意：我姐姐或妹妹在不来梅大学读书。她每天骑自行车去学校。"]]],["studieren","3","l3-s10-b",[[["objective","context","zh"],"对方回答的大意：我妹妹在不来梅大学读书。她每天骑自行车去学校。","对方回答的大意：我姐姐或妹妹在不来梅大学读书。她每天骑自行车去学校。"],[["objective","model","zh"],"你妹妹在哪所大学读书？","你姐姐或妹妹在哪所大学读书？"]]],["studieren","3","l3-s12-a",[[["model","zh"],"我妹妹在不来梅大学读书。她每天骑自行车去学校。","我姐姐或妹妹在不来梅大学读书。她每天骑自行车去学校。"],[["context","zh"],"对方问：你妹妹在哪所大学读书？  你的便条：我妹妹在不来梅大学读书。她每天骑自行车去学校。","对方问：你姐姐或妹妹在哪所大学读书？  你的便条：我姐姐或妹妹在不来梅大学读书。她每天骑自行车去学校。"]]],["studieren","3","l3-s12-b",[[["objective","context","zh"],"对方问：你妹妹在哪所大学读书？  你的便条：我妹妹在不来梅大学读书。她每天骑自行车去学校。","对方问：你姐姐或妹妹在哪所大学读书？  你的便条：我姐姐或妹妹在不来梅大学读书。她每天骑自行车去学校。"],[["objective","model","zh"],"我妹妹在不来梅大学读书。她每天骑自行车去学校。","我姐姐或妹妹在不来梅大学读书。她每天骑自行车去学校。"]]],["tanzen","2","l2-s07-a",[[["model","zh"],"婚礼上，保罗和奶奶一起跳舞。","婚礼上，保罗和奶奶或外婆一起跳舞。"],[["context","zh"],"婚礼上，保罗和奶奶一起跳舞。","婚礼上，保罗和奶奶或外婆一起跳舞。"]]],["tanzen","2","l2-s11-a",[[["model","zh"],"我和妹妹一起跳舞。","我和姐姐或妹妹一起跳舞。"]]],["tanzen","2","l2-s08-b",[[["model","zh"],"婚礼上，保罗和奶奶一起跳舞。","婚礼上，保罗和奶奶或外婆一起跳舞。"],[["context","zh"],"婚礼上，保罗和奶奶一起跳舞。","婚礼上，保罗和奶奶或外婆一起跳舞。"]]],["tanzen","2","l2-s10-b",[[["model","zh"],"我和妹妹一起跳舞。","我和姐姐或妹妹一起跳舞。"],[["context","zh"],"我和妹妹一起跳舞。","我和姐姐或妹妹一起跳舞。"]]],["tanzen","3","l3-s04-a",[[["model","zh"],"婚礼上，保罗和奶奶一起跳舞。 / 我和妹妹一起跳舞。","婚礼上，保罗和奶奶或外婆一起跳舞。 / 我和姐姐或妹妹一起跳舞。"],[["context","zh"],"婚礼上，保罗和奶奶一起跳舞。 / 我和妹妹一起跳舞。","婚礼上，保罗和奶奶或外婆一起跳舞。 / 我和姐姐或妹妹一起跳舞。"]]],["tanzen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我和妹妹一起跳舞。 / 我喜欢跳舞。","两项信息：我和姐姐或妹妹一起跳舞。 / 我喜欢跳舞。"],[["objective","model","zh"],"我和妹妹一起跳舞。 / 我喜欢跳舞。","我和姐姐或妹妹一起跳舞。 / 我喜欢跳舞。"]]],["tanzen","3","l3-s11-b",[[["model","zh"],"我和妹妹一起跳舞。 / 我喜欢跳舞。","我和姐姐或妹妹一起跳舞。 / 我喜欢跳舞。"],[["context","zh"],"两项信息：我和妹妹一起跳舞。 / 我喜欢跳舞。","两项信息：我和姐姐或妹妹一起跳舞。 / 我喜欢跳舞。"]]],["tanzen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我和妹妹一起跳舞。 / 我们今晚一起跳舞。","两项信息：我和姐姐或妹妹一起跳舞。 / 我们今晚一起跳舞。"],[["objective","model","zh"],"我和妹妹一起跳舞。 / 我们今晚一起跳舞。","我和姐姐或妹妹一起跳舞。 / 我们今晚一起跳舞。"]]],["tanzen","3","l3-s12-b",[[["model","zh"],"我和妹妹一起跳舞。 / 我们今晚一起跳舞。","我和姐姐或妹妹一起跳舞。 / 我们今晚一起跳舞。"],[["context","zh"],"两项信息：我和妹妹一起跳舞。 / 我们今晚一起跳舞。","两项信息：我和姐姐或妹妹一起跳舞。 / 我们今晚一起跳舞。"]]],["telefonieren","2","l2-s01-a",[[["model","zh"],"他们还在和奶奶打电话。","他们还在和奶奶或外婆打电话。"],[["context","zh"],"他们还在和奶奶打电话。","他们还在和奶奶或外婆打电话。"]]],["telefonieren","2","l2-s02-a",[[["model","zh"],"你每周日和奶奶通电话。","你每周日和奶奶或外婆通电话。"],[["context","zh"],"你每周日和奶奶通电话。","你每周日和奶奶或外婆通电话。"]]],["telefonieren","2","l2-s07-a",[[["model","zh"],"你哥哥正在和谁打电话？","你哥哥或弟弟正在和谁打电话？"],[["context","zh"],"你哥哥正在和谁打电话？","你哥哥或弟弟正在和谁打电话？"]]],["telefonieren","2","l2-s02-b",[[["model","zh"],"他们还在和奶奶打电话。","他们还在和奶奶或外婆打电话。"],[["context","zh"],"他们还在和奶奶打电话。","他们还在和奶奶或外婆打电话。"]]],["telefonieren","2","l2-s08-b",[[["model","zh"],"你哥哥正在和谁打电话？","你哥哥或弟弟正在和谁打电话？"],[["context","zh"],"你哥哥正在和谁打电话？","你哥哥或弟弟正在和谁打电话？"]]],["telefonieren","2","l2-s12-b",[[["model","zh"],"你每周日和奶奶通电话。","你每周日和奶奶或外婆通电话。"]]],["telefonieren","3","l3-s02-a",[[["model","zh"],"在这个例子里，你每周日和奶奶通电话。","在这个例子里，你每周日和奶奶或外婆通电话。"]]],["telefonieren","3","l3-s06-a",[[["model","zh"],"你哥哥正在和谁打电话？ / 我父母晚上打电话。","你哥哥或弟弟正在和谁打电话？ / 我父母晚上打电话。"],[["context","zh"],"你哥哥正在和谁打电话？ / 我父母晚上打电话。","你哥哥或弟弟正在和谁打电话？ / 我父母晚上打电话。"]]],["telefonieren","3","l3-s08-report",[[["model","zh"],"伊沃每周日和奶奶通电话。诺拉和阿马尔经常互相打电话。","伊沃每周日和奶奶或外婆通电话。诺拉和阿马尔经常互相打电话。"],[["objective","model","zh"],"录音原意（用于核对听力笔记）：伊沃（原录音）：你每周日和奶奶通电话。 诺拉和阿马尔（原录音）：你们经常互相打电话。","录音原意（用于核对听力笔记）：伊沃（原录音）：你每周日和奶奶或外婆通电话。 诺拉和阿马尔（原录音）：你们经常互相打电话。"]]],["überweisen","2","l2-s09-a",[[["model","zh"],"我今天给姐姐转二十欧元。","我今天给姐姐或妹妹转二十欧元。"],[["context","zh"],"我今天给姐姐转二十欧元。","我今天给姐姐或妹妹转二十欧元。"]]],["überweisen","2","l2-s10-b",[[["model","zh"],"我今天给姐姐转二十欧元。","我今天给姐姐或妹妹转二十欧元。"],[["context","zh"],"我今天给姐姐转二十欧元。","我今天给姐姐或妹妹转二十欧元。"]]],["überweisen","3","l3-s04-a",[[["model","zh"],"他们星期一转账付房租。 / 我今天给姐姐转二十欧元。","他们星期一转账付房租。 / 我今天给姐姐或妹妹转二十欧元。"],[["context","zh"],"他们星期一转账付房租。 / 我今天给姐姐转二十欧元。","他们星期一转账付房租。 / 我今天给姐姐或妹妹转二十欧元。"]]],["überweisen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我今天给姐姐转二十欧元。 / 我把三十五欧元转到这个账户。","两项信息：我今天给姐姐或妹妹转二十欧元。 / 我把三十五欧元转到这个账户。"],[["objective","model","zh"],"我今天给姐姐转二十欧元。 / 我把三十五欧元转到这个账户。","我今天给姐姐或妹妹转二十欧元。 / 我把三十五欧元转到这个账户。"]]],["überweisen","3","l3-s11-b",[[["model","zh"],"我今天给姐姐转二十欧元。 / 我把三十五欧元转到这个账户。","我今天给姐姐或妹妹转二十欧元。 / 我把三十五欧元转到这个账户。"],[["context","zh"],"两项信息：我今天给姐姐转二十欧元。 / 我把三十五欧元转到这个账户。","两项信息：我今天给姐姐或妹妹转二十欧元。 / 我把三十五欧元转到这个账户。"]]],["überweisen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我今天给姐姐转二十欧元。 / 我今天转房租。","两项信息：我今天给姐姐或妹妹转二十欧元。 / 我今天转房租。"],[["objective","model","zh"],"我今天给姐姐转二十欧元。 / 我今天转房租。","我今天给姐姐或妹妹转二十欧元。 / 我今天转房租。"]]],["überweisen","3","l3-s12-b",[[["model","zh"],"我今天给姐姐转二十欧元。 / 我今天转房租。","我今天给姐姐或妹妹转二十欧元。 / 我今天转房租。"],[["context","zh"],"两项信息：我今天给姐姐转二十欧元。 / 我今天转房租。","两项信息：我今天给姐姐或妹妹转二十欧元。 / 我今天转房租。"]]],["umziehen","2","l2-s08-a",[[["model","zh"],"只有她哥哥搬到德累斯顿。","只有她哥哥或弟弟搬到德累斯顿。"],[["context","zh"],"只有她哥哥搬到德累斯顿。","只有她哥哥或弟弟搬到德累斯顿。"]]],["umziehen","2","l2-s07-b",[[["model","zh"],"只有她哥哥搬到德累斯顿。","只有她哥哥或弟弟搬到德累斯顿。"],[["context","zh"],"只有她哥哥搬到德累斯顿。","只有她哥哥或弟弟搬到德累斯顿。"]]],["umziehen","3","l3-s04-a",[[["model","zh"],"只有她哥哥搬到德累斯顿。 / 下个月我们搬进新公寓。","只有她哥哥或弟弟搬到德累斯顿。 / 下个月我们搬进新公寓。"],[["context","zh"],"只有她哥哥搬到德累斯顿。 / 下个月我们搬进新公寓。","只有她哥哥或弟弟搬到德累斯顿。 / 下个月我们搬进新公寓。"]]],["wandern","2","l2-s02-a",[[["model","zh"],"奶奶经常在森林里徒步。","奶奶或外婆经常在森林里徒步。"],[["context","zh"],"奶奶经常在森林里徒步。","奶奶或外婆经常在森林里徒步。"]]],["wandern","2","l2-s07-a",[[["model","zh"],"我父母和哥哥今天徒步穿过森林。","我父母和哥哥或弟弟今天徒步穿过森林。"],[["context","zh"],"我父母和哥哥今天徒步穿过森林。","我父母和哥哥或弟弟今天徒步穿过森林。"]]],["wandern","2","l2-s08-b",[[["model","zh"],"我父母和哥哥今天徒步穿过森林。","我父母和哥哥或弟弟今天徒步穿过森林。"],[["context","zh"],"我父母和哥哥今天徒步穿过森林。","我父母和哥哥或弟弟今天徒步穿过森林。"]]],["wandern","2","l2-s12-b",[[["model","zh"],"奶奶经常在森林里徒步。","奶奶或外婆经常在森林里徒步。"]]],["wandern","3","l3-s04-a",[[["model","zh"],"我父母和哥哥今天徒步穿过森林。 / 我们明天徒步进山，不去海边。","我父母和哥哥或弟弟今天徒步穿过森林。 / 我们明天徒步进山，不去海边。"],[["context","zh"],"我父母和哥哥今天徒步穿过森林。 / 我们明天徒步进山，不去海边。","我父母和哥哥或弟弟今天徒步穿过森林。 / 我们明天徒步进山，不去海边。"]]],["wandern","3","l3-s06-a",[[["model","zh"],"奶奶经常在森林里徒步。 / 我父母假期去徒步。","奶奶或外婆经常在森林里徒步。 / 我父母假期去徒步。"],[["context","zh"],"奶奶经常在森林里徒步。 / 我父母假期去徒步。","奶奶或外婆经常在森林里徒步。 / 我父母假期去徒步。"]]],["weh-tun","2","l2-s10-a",[[["model","zh"],"保罗说他妹妹从昨天起就头疼。","保罗说他姐姐或妹妹从昨天起就头疼。"],[["context","zh"],"保罗说他妹妹从昨天起就头疼。","保罗说他姐姐或妹妹从昨天起就头疼。"]]],["weh-tun","3","l3-s04-a",[[["model","zh"],"我的双脚疼。 / 保罗说他妹妹从昨天起就头疼。","我的双脚疼。 / 保罗说他姐姐或妹妹从昨天起就头疼。"],[["context","zh"],"我的双脚疼。 / 保罗说他妹妹从昨天起就头疼。","我的双脚疼。 / 保罗说他姐姐或妹妹从昨天起就头疼。"]]]];
const r5Sources=[[1,"abholen|R|hole,holst,holt,holen,holt,holen|Ich ~ dich am Bahnhof ab.§Du ~ das Paket bei der Post ab.§Mia ~ ihr Kind um vier Uhr ab.§Wir ~ Oma am Sonntag ab.§Ihr ~ die Karten an der Kasse ab.§Die Eltern ~ ihre Kinder ab.|我去火车站接你§你去邮局取包裹§她四点去接孩子§我们周日去接奶奶§你们去售票处取票§家长们去接孩子","abholen|R|hole,holst,holt,holen,holt,holen|Ich ~ dich am Bahnhof ab.§Du ~ das Paket bei der Post ab.§Mia ~ ihr Kind um vier Uhr ab.§Wir ~ Oma am Sonntag ab.§Ihr ~ die Karten an der Kasse ab.§Die Eltern ~ ihre Kinder ab.|我去火车站接你§你去邮局取包裹§她四点去接孩子§我们周日去接奶奶或外婆§你们去售票处取票§家长们去接孩子"],[1,"besuchen|R|besuche,besuchst,besucht,besuchen,besucht,besuchen|Ich ~ meine Eltern am Sonntag.§Du ~ heute deinen Freund.§Mia ~ ihre Oma in Köln.§Wir ~ am Samstag das Museum.§Ihr ~ einen Deutschkurs.§Die Kinder ~ ihre Großeltern.|我周日去看父母§你今天去看朋友§她去科隆看奶奶§我们周六参观博物馆§你们参加德语课§孩子们去看祖父母","besuchen|R|besuche,besuchst,besucht,besuchen,besucht,besuchen|Ich ~ meine Eltern am Sonntag.§Du ~ heute deinen Freund.§Mia ~ ihre Oma in Köln.§Wir ~ am Samstag das Museum.§Ihr ~ einen Deutschkurs.§Die Kinder ~ ihre Großeltern.|我周日去看父母§你今天去看朋友§她去科隆看奶奶或外婆§我们周六参观博物馆§你们参加德语课§孩子们去看祖父母"],[1,"bringen|U|bringe,bringst,bringt,bringen,bringt,bringen|Ich ~ dir ein Glas Wasser.§Du ~ die Bücher zur Schule.§Er ~ das Kind zum Bahnhof.§Wir ~ heute Blumen für Oma.§Ihr ~ die Teller in die Küche.§Die Nachbarn ~ uns einen Kuchen.|我给你拿一杯水§你把书带到学校§他送孩子去火车站§我们今天给奶奶带花§你们把盘子拿到厨房§邻居们给我们带来一个蛋糕","bringen|U|bringe,bringst,bringt,bringen,bringt,bringen|Ich ~ dir ein Glas Wasser.§Du ~ die Bücher zur Schule.§Er ~ das Kind zum Bahnhof.§Wir ~ heute Blumen für Oma.§Ihr ~ die Teller in die Küche.§Die Nachbarn ~ uns einen Kuchen.|我给你拿一杯水§你把书带到学校§他送孩子去火车站§我们今天给奶奶或外婆带花§你们把盘子拿到厨房§邻居们给我们带来一个蛋糕"],[2,"erzählen|R|erzähle,erzählst,erzählt,erzählen,erzählt,erzählen|Ich ~ dir eine Geschichte.§Du ~ mir von deinem Urlaub.§Die Oma ~ vom Meer.§Wir ~ euch von der Reise.§Ihr ~ uns einen Witz.§Die Kinder ~ von der Schule.|我给你讲故事§你给我讲你的假期§奶奶讲大海§我们给你们讲旅行的事§你们给我们讲笑话§孩子们聊学校","erzählen|R|erzähle,erzählst,erzählt,erzählen,erzählt,erzählen|Ich ~ dir eine Geschichte.§Du ~ mir von deinem Urlaub.§Die Oma ~ vom Meer.§Wir ~ euch von der Reise.§Ihr ~ uns einen Witz.§Die Kinder ~ von der Schule.|我给你讲故事§你给我讲你的假期§奶奶或外婆讲大海§我们给你们讲旅行的事§你们给我们讲笑话§孩子们聊学校"],[2,"fernsehen|U|sehe,siehst,sieht,sehen,seht,sehen|Ich ~ nur am Abend fern.§Du ~ nach der Schule fern.§Der Opa ~ im Wohnzimmer fern.§Wir ~ am Samstag zusammen fern.§Ihr ~ heute lange fern.§Die Kinder ~ bei Oma fern.|我只在晚上看电视§你放学后看电视§爷爷在客厅看电视§我们周六一起看电视§你们今天看很久电视§孩子们在奶奶家看电视","fernsehen|U|sehe,siehst,sieht,sehen,seht,sehen|Ich ~ nur am Abend fern.§Du ~ nach der Schule fern.§Der Opa ~ im Wohnzimmer fern.§Wir ~ am Samstag zusammen fern.§Ihr ~ heute lange fern.§Die Kinder ~ bei Oma fern.|我只在晚上看电视§你放学后看电视§爷爷或外公在客厅看电视§我们周六一起看电视§你们今天看很久电视§孩子们在奶奶或外婆家看电视"],[2,"gratulieren|R|gratuliere,gratulierst,gratuliert,gratulieren,gratuliert,gratulieren|Ich ~ dir zum Geburtstag.§Du ~ Ben zur neuen Stelle.§Opa ~ seiner Enkelin zum Sieg.§Wir ~ dem Team zum Sieg.§Ihr ~ uns zur Hochzeit.§Die Freunde ~ dem Paar zur Hochzeit.|我祝你生日快乐§你祝贺本找到新工作§爷爷祝贺孙女获胜§我们祝贺球队获胜§你们祝我们新婚快乐§朋友祝新人新婚快乐","gratulieren|R|gratuliere,gratulierst,gratuliert,gratulieren,gratuliert,gratulieren|Ich ~ dir zum Geburtstag.§Du ~ Ben zur neuen Stelle.§Opa ~ seiner Enkelin zum Sieg.§Wir ~ dem Team zum Sieg.§Ihr ~ uns zur Hochzeit.§Die Freunde ~ dem Paar zur Hochzeit.|我祝你生日快乐§你祝贺本找到新工作§爷爷或外公祝贺孙女获胜§我们祝贺球队获胜§你们祝我们新婚快乐§朋友祝新人新婚快乐"],[2,"grillen|R|grille,grillst,grillt,grillen,grillt,grillen|Ich ~ heute Gemüse.§Du ~ Fisch im Garten.§Opa ~ am Sonntag.§Wir ~ im Sommer oft.§Ihr ~ Würstchen für alle.§Die Nachbarn ~ auf dem Hof.|我今天烤蔬菜§你在花园烤鱼§爷爷周日烧烤§我们夏天常烧烤§你们给大家烤香肠§邻居们在院里烧烤","grillen|R|grille,grillst,grillt,grillen,grillt,grillen|Ich ~ heute Gemüse.§Du ~ Fisch im Garten.§Opa ~ am Sonntag.§Wir ~ im Sommer oft.§Ihr ~ Würstchen für alle.§Die Nachbarn ~ auf dem Hof.|我今天烤蔬菜§你在花园烤鱼§爷爷或外公周日烧烤§我们夏天常烧烤§你们给大家烤香肠§邻居们在院里烧烤"],[2,"heiraten|R|heirate,heiratest,heiratet,heiraten,heiratet,heiraten|Ich ~ im Sommer.§Du ~ im Mai.§Mein Bruder ~ am Samstag.§Wir ~ in Köln.§Ihr ~ nächste Woche.§Meine Freunde ~ heute.|我夏天结婚§你五月结婚§我哥哥周六结婚§我们在科隆结婚§你们下周结婚§我的朋友们今天结婚","heiraten|R|heirate,heiratest,heiratet,heiraten,heiratet,heiraten|Ich ~ im Sommer.§Du ~ im Mai.§Mein Bruder ~ am Samstag.§Wir ~ in Köln.§Ihr ~ nächste Woche.§Meine Freunde ~ heute.|我夏天结婚§你五月结婚§我哥哥或弟弟周六结婚§我们在科隆结婚§你们下周结婚§我的朋友们今天结婚"],[3,"kennen|U|kenne,kennst,kennt,kennen,kennt,kennen|Ich ~ den Weg zum Bahnhof.§Du ~ meine Schwester.§Er ~ das Café am Markt.§Wir ~ die Stadt gut.§Ihr ~ den neuen Lehrer.§Meine Eltern ~ die Leute hier.|我知道去火车站怎么走§你认识我妹妹§他知道市场旁的那家咖啡馆§我们熟悉这座城市§你们认识新老师§我父母认识这里的人","kennen|U|kenne,kennst,kennt,kennen,kennt,kennen|Ich ~ den Weg zum Bahnhof.§Du ~ meine Schwester.§Er ~ das Café am Markt.§Wir ~ die Stadt gut.§Ihr ~ den neuen Lehrer.§Meine Eltern ~ die Leute hier.|我知道去火车站怎么走§你认识我姐姐或妹妹§他知道市场旁的那家咖啡馆§我们熟悉这座城市§你们认识新老师§我父母认识这里的人"],[3,"kennenlernen|R|lerne,lernst,lernt,lernen,lernt,lernen|Ich ~ im Kurs neue Leute kennen.§Du ~ heute meinen Bruder kennen.§Mia ~ beim Fest unsere Nachbarn kennen.§Wir ~ heute die neue Lehrerin kennen.§Ihr ~ die Stadt mit dem Fahrrad kennen.§Die Kinder ~ in der Schule neue Freunde kennen.|我在课上认识新朋友§你今天认识我哥哥§米娅在聚会上认识我们的邻居§我们今天认识新老师§你们骑自行车认识这座城市§孩子们在学校认识新朋友","kennenlernen|R|lerne,lernst,lernt,lernen,lernt,lernen|Ich ~ im Kurs neue Leute kennen.§Du ~ heute meinen Bruder kennen.§Mia ~ beim Fest unsere Nachbarn kennen.§Wir ~ heute die neue Lehrerin kennen.§Ihr ~ die Stadt mit dem Fahrrad kennen.§Die Kinder ~ in der Schule neue Freunde kennen.|我在课上认识新朋友§你今天认识我哥哥或弟弟§米娅在聚会上认识我们的邻居§我们今天认识新老师§你们骑自行车认识这座城市§孩子们在学校认识新朋友"],[3,"schicken|R|schicke,schickst,schickt,schicken,schickt,schicken|Ich ~ dir eine Nachricht.§Du ~ mir ein Foto.§Er ~ seiner Mutter einen Brief.§Wir ~ euch eine Einladung.§Ihr ~ uns die Adresse.§Die Kinder ~ ihrer Oma eine Karte.|我给你发消息§你给我发照片§他给自己的妈妈寄一封信§我们给你们发邀请§你们把地址发给我们§孩子们给自己的奶奶寄一张卡片","schicken|R|schicke,schickst,schickt,schicken,schickt,schicken|Ich ~ dir eine Nachricht.§Du ~ mir ein Foto.§Er ~ seiner Mutter einen Brief.§Wir ~ euch eine Einladung.§Ihr ~ uns die Adresse.§Die Kinder ~ ihrer Oma eine Karte.|我给你发消息§你给我发照片§他给自己的妈妈寄一封信§我们给你们发邀请§你们把地址发给我们§孩子们给自己的奶奶或外婆寄一张卡片"],[4,"sitzen|U|sitze,sitzt,sitzt,sitzen,sitzt,sitzen|Ich ~ am Fenster.§Du ~ neben Paul.§Oma ~ im Garten.§Wir ~ am Tisch.§Ihr ~ in der ersten Reihe.§Die Kinder ~ auf dem Boden.|我坐在窗边§你坐在保罗旁边§奶奶坐在花园里§我们坐在桌边§你们坐在第一排§孩子们坐在地上","sitzen|U|sitze,sitzt,sitzt,sitzen,sitzt,sitzen|Ich ~ am Fenster.§Du ~ neben Paul.§Oma ~ im Garten.§Wir ~ am Tisch.§Ihr ~ in der ersten Reihe.§Die Kinder ~ auf dem Boden.|我坐在窗边§你坐在保罗旁边§奶奶或外婆坐在花园里§我们坐在桌边§你们坐在第一排§孩子们坐在地上"],[4,"spielen|R|spiele,spielst,spielt,spielen,spielt,spielen|Ich ~ gern Gitarre.§Du ~ heute Fußball.§Lea ~ mit ihrer Schwester.§Wir ~ am Abend Karten.§Ihr ~ im Garten.§Die Kinder ~ auf dem Spielplatz.|我喜欢弹吉他§你今天踢足球§莱娅和她妹妹玩§我们晚上打牌§你们在花园里玩§孩子们在游乐场玩","spielen|R|spiele,spielst,spielt,spielen,spielt,spielen|Ich ~ gern Gitarre.§Du ~ heute Fußball.§Lea ~ mit ihrer Schwester.§Wir ~ am Abend Karten.§Ihr ~ im Garten.§Die Kinder ~ auf dem Spielplatz.|我喜欢弹吉他§你今天踢足球§莱娅和她姐姐或妹妹玩§我们晚上打牌§你们在花园里玩§孩子们在游乐场玩"],[4,"telefonieren|R|telefoniere,telefonierst,telefoniert,telefonieren,telefoniert,telefonieren|Ich ~ mit meiner Mutter.§Du ~ jeden Sonntag mit Oma.§Lea ~ gerade mit Tom.§Wir ~ heute um sieben.§Ihr ~ oft miteinander.§Meine Eltern ~ am Abend.|我和妈妈通电话§你每周日和奶奶通电话§莱娅正在和汤姆通电话§我们今天七点通电话§你们经常互相打电话§我父母晚上打电话","telefonieren|R|telefoniere,telefonierst,telefoniert,telefonieren,telefoniert,telefonieren|Ich ~ mit meiner Mutter.§Du ~ jeden Sonntag mit Oma.§Lea ~ gerade mit Tom.§Wir ~ heute um sieben.§Ihr ~ oft miteinander.§Meine Eltern ~ am Abend.|我和妈妈通电话§你每周日和奶奶或外婆通电话§莱娅正在和汤姆通电话§我们今天七点通电话§你们经常互相打电话§我父母晚上打电话"],[4,"wandern|R|wandere,wanderst,wandert,wandern,wandert,wandern|Ich ~ gern in den Bergen.§Du ~ am Samstag mit Leo.§Oma ~ oft im Wald.§Wir ~ heute bis zum See.§Ihr ~ am Wochenende zusammen.§Meine Eltern ~ in den Ferien.|我喜欢在山里徒步§你周六和莱奥徒步§奶奶经常在森林里徒步§我们今天徒步走到湖边§你们周末一起徒步§我父母假期去徒步","wandern|R|wandere,wanderst,wandert,wandern,wandert,wandern|Ich ~ gern in den Bergen.§Du ~ am Samstag mit Leo.§Oma ~ oft im Wald.§Wir ~ heute bis zum See.§Ihr ~ am Wochenende zusammen.§Meine Eltern ~ in den Ferien.|我喜欢在山里徒步§你周六和莱奥徒步§奶奶或外婆经常在森林里徒步§我们今天徒步走到湖边§你们周末一起徒步§我父母假期去徒步"]];
const r5Vertiefung=[["sein",1,[[["modelZh"],"米娅和她哥哥已经在入口处了。","米娅和她哥哥或弟弟已经在入口处了。"]]],["kommen",5,[[["modelZh"],"我在家等妹妹。她今晚来我这儿。","我在家等姐姐或妹妹。她今晚来我这儿。"]]],["wohnen",1,[[["modelZh"],"我和弟弟已经不住在同一条街上了。","我和哥哥或弟弟已经不住在同一条街上了。"]]],["sprechen",1,[[["modelZh"],"米拉和我说德语，跟奶奶说土耳其语。","米拉和我说德语，跟奶奶或外婆说土耳其语。"]]],["fahren",1,[[["modelZh"],"你姐姐这次坐夜班火车。","你姐姐或妹妹这次坐夜班火车。"]]],["kaufen",3,[[["modelZh"],"我奶奶买一件冬天穿的大衣。","我奶奶或外婆买一件冬天穿的大衣。"]]],["schreiben",3,[[["modelZh"],"我写信祝我哥哥生日快乐。","我写信祝我哥哥或弟弟生日快乐。"]]],["antworten",2,[[["modelZh"],"你什么时候回复你姐姐？","你什么时候回复你姐姐或妹妹？"]]],["anrufen",1,[[["modelZh"],"吃完饭，我们儿子给奶奶打电话。","吃完饭，我们儿子给奶奶或外婆打电话。"]]],["aussteigen",1,[[["modelZh"],"米娅和奶奶从前面下车。","米娅和奶奶或外婆从前面下车。"]]],["helfen",3,[[["modelZh"],"那个男孩帮姐姐拿包。","那个男孩帮姐姐或妹妹拿包。"]]],["nehmen",1,[[["modelZh"],"我弟弟回家时坐更快的那班火车。","我哥哥或弟弟回家时坐更快的那班火车。"]]],["anmachen",1,[[["modelZh"],"我姐姐把走廊里的灯打开。","我姐姐或妹妹把走廊里的灯打开。"]]],["besuchen",4,[[["modelZh"],"下课后，梅去看望奶奶。","下课后，梅去看望奶奶或外婆。"]]],["danken",2,[[["modelZh"],"你们感谢奶奶送的礼物吗？","你们感谢奶奶或外婆送的礼物吗？"]]],["danken",5,[[["modelZh"],"感谢您二位的邀请。","感谢您的邀请。"]]],["erzählen",2,[[["modelZh"],"你在跟爷爷说什么？","你在跟爷爷或外公说什么？"]]],["frühstücken",1,[[["modelZh"],"出发前，我和妹妹在火车站吃早餐。","出发前，我和姐姐或妹妹在火车站吃早餐。"]]],["gefallen",1,[[["modelZh"],"我姐姐喜欢这两幅画。","我姐姐或妹妹喜欢这两幅画。"]]],["gefallen",3,[[["modelZh"],"我儿子喜欢这件大衣，但他妹妹不喜欢。","我儿子喜欢这件大衣，但他姐姐或妹妹不喜欢。"]]],["kennen",3,[[["modelZh"],"尼娜认识我的哥哥，他们来自同一个合唱团。","尼娜通过合唱团认识我的哥哥或弟弟。"]]],["kriegen",4,[[["modelZh"],"我收到了一封我姐姐寄来的信。","我收到了一封我姐姐或妹妹寄来的信。"]]],["laufen",4,[[["modelZh"],"我姐姐跑得很快。","我姐姐或妹妹跑得很快。"]]],["mögen",1,[[["modelZh"],"我妹妹很喜欢吃鱼。","我姐姐或妹妹很喜欢吃鱼。"]]],["schicken",3,[[["modelZh"],"我们给奶奶寄一个包裹。","我们给奶奶或外婆寄一个包裹。"]]],["schmecken",3,[[["modelZh"],"莉娅说她哥哥觉得面条很好吃。","莉娅说她哥哥或弟弟觉得面条很好吃。"]]],["schwimmen",4,[[["modelZh"],"我哥哥喜欢在海里游泳。","我哥哥或弟弟喜欢在海里游泳。"]]],["tanzen",1,[[["modelZh"],"婚礼上，保罗和奶奶一起跳舞。","婚礼上，保罗和奶奶或外婆一起跳舞。"]]],["tanzen",3,[[["modelZh"],"我和妹妹一起跳舞。","我和姐姐或妹妹一起跳舞。"]]],["telefonieren",1,[[["modelZh"],"他们还在和奶奶打电话。","他们还在和奶奶或外婆打电话。"]]],["telefonieren",2,[[["modelZh"],"你哥哥正在和谁打电话？","你哥哥或弟弟正在和谁打电话？"]]],["überweisen",3,[[["modelZh"],"我今天给姐姐转二十欧元。","我今天给姐姐或妹妹转二十欧元。"]]],["umziehen",1,[[["modelZh"],"只有她哥哥搬到德累斯顿。","只有她哥哥或弟弟搬到德累斯顿。"]]],["wandern",1,[[["modelZh"],"我父母和哥哥今天徒步穿过森林。","我父母和哥哥或弟弟今天徒步穿过森林。"]]],["weh-tun",3,[[["modelZh"],"保罗说他妹妹从昨天起就头疼。","保罗说他姐姐或妹妹从昨天起就头疼。"]]]];
const r5Hashes=[["verb-levels-v1.json","7181dde062925b55eed6aa62b18ee989f053d4fd5835b2dd3f5f55b24418e8c6","7a33b01690b2796b4abe4d5afa88d1cb53248c941164624cf36bee775e3b3764"],["verb-vertiefung-v1.json","a0a63a00f93c6929aeb8be8cca4c698a72bedfcc2e81bd3f0ffbfca96c27121a","893ffcf92f0f582abb43ba1ba6c85b0cc00ee1f5c1c7163a4a3dbca66ebca875"],["v17-source/batch-1.txt","030ea46171790928b45e4116bb30c3e4440be124d3d62a10195fcb0203ee61b9","35e764dd1d95a3a4f17b1a559097c40312150f32bea71ec0246f17318d774e69"],["v17-source/batch-2.txt","dfe1158e7c0118f1bc98052f8a13f5927021d5a4af55d116b936c5d5a9220781","aeab0671b277e262af214fc01ce1aee65ac21bc2e64ee17ec5569419c41431c9"],["v17-source/batch-3.txt","7d2949ec0b416fb235005b26817a6a9af8a6d7732afb642e9d5805aa508576a7","cfa96cd63f4365645a271a26399f395430ae52e94f12db3730951f413b74e8f4"],["v17-source/batch-4.txt","304133821489de063b6860e33406910c3791b90ef0408ab6b308af184d0bd38f","7258958237c9afa1c1193f2a400a09757526bfdb07ac4e7213ea9a4fd9454395"]];

const r6Delta=[["trinken","2","l2-s06-a",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["kaufen","2","l2-s06-a",[[["answers"],["vor dem"],["vor dem","vorm"]]]],["warten","2","l2-s06-a",[[["answers"],["vor dem"],["vor dem","vorm"]]]],["einsteigen","2","l2-s05-b",[[["answers"],["vor dem"],["vor dem","vorm"]]]],["öffnen","2","l2-s05-a",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["schließen","2","l2-s06-a",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["schließen","2","l2-s05-b",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["anziehen","2","l2-s05-b",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["ausmachen","2","l2-s06-a",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["frühstücken","2","l2-s05-a",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["frühstücken","2","l2-s06-b",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["grillen","2","l2-s06-a",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["grillen","2","l2-s05-b",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["rauchen","2","l2-s05-a",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["rauchen","2","l2-s06-b",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["stehen","2","l2-s06-a",[[["answers"],["Vor dem"],["Vor dem","Vorm"]]]],["telefonieren","2","l2-s03-a",[[["context","de"],"Telefonierst du oft miteinander?","Telefoniert ihr oft miteinander?"],[["prompt","de"],"Schreibe einen Aussagesatz mit „Ihr“ am Anfang. Passe die auf das Subjekt bezogenen Pronomen an; die Situation bleibt gleich.","Schreibe einen Aussagesatz mit „Ihr“ am Anfang. Behalte Person und Situation bei."],[["prompt","zh"],"改写成陈述句，以 „Ihr“（你们）开头。调整指向主语的代词，保持情境不变。","把问句改成以 „Ihr“（你们）开头的陈述句。保持人称和情境不变。"]]],["telefonieren","2","l2-s04-b",[[["context","de"],"Telefonierst du oft miteinander?","Telefoniert ihr oft miteinander?"],[["prompt","de"],"Schreibe einen Aussagesatz mit „Ihr“ am Anfang. Passe die auf das Subjekt bezogenen Pronomen an; die Situation bleibt gleich.","Schreibe einen Aussagesatz mit „Ihr“ am Anfang. Behalte Person und Situation bei."],[["prompt","zh"],"改写成陈述句，以 „Ihr“（你们）开头。调整指向主语的代词，保持情境不变。","把问句改成以 „Ihr“（你们）开头的陈述句。保持人称和情境不变。"]]],["telefonieren","3","l3-s01-b",[[["context","de"],"Telefonierst du oft miteinander?","Telefoniert ihr oft miteinander?"],[["prompt","de"],"Formuliere aus der Vorlage einen Aussagesatz. Verwende „ihr“ als Subjekt, passe die Verbform an und beginne mit „In diesem Beispiel“.","Formuliere aus der Vorlage einen Aussagesatz. Verwende „ihr“ als Subjekt, behalte dieselbe Person bei und beginne mit „In diesem Beispiel“."],[["prompt","zh"],"把原句改成陈述句，主语换成 „ihr“（你们），调整动词形式，并以 „In diesem Beispiel“ 开头。","把原句改成陈述句，使用主语 „ihr“（你们），保持人称不变，并以 „In diesem Beispiel“ 开头。"],[["rubric",0,"de"],"Setze neue Person und Verbform passend ein.","Behalte die Person bei und setze das gebeugte Verb passend ein."],[["rubric",0,"zh"],"使用新的主语并正确变位。","保持人称不变，正确使用变位动词。"],[["why","de"],"Vergleiche am Modell, welche Angabe zuerst kommt und wie sich Verb und Pronomen ändern.","Vergleiche am Modell, welche Angabe zuerst kommt und wo das gebeugte Verb steht."],[["why","zh"],"对照示范，看看哪个信息放句首，动词和代词如何变化。","对照示范，看看哪个信息放句首、变位动词放在哪里。"]]],["drucken","2","l2-s08-a",[[["model","zh"],"孩子们打印图片。","孩子们打印自己的图片。"],[["context","zh"],"孩子们打印图片。","孩子们打印自己的图片。"]]],["drucken","2","l2-s12-b",[[["model","zh"],"孩子们打印图片。","孩子们打印自己的图片。"]]]];
const r6Vertiefung=[["kommen",5,[[["cueZh"],"从说话者的角度表达妹妹来自己家。","从说话者的角度表达姐姐或妹妹来自己家。"]]],["antworten",5,[[["cueZh"],"奶奶问明天来不来；你会来，十点左右到。","奶奶或外婆问明天来不来；你会来，十点左右到。"],[["modelZh"],"奶奶问：“你明天来吗？”我回复：“来，十点左右。”","奶奶或外婆问：“你明天来吗？”我回复：“来，十点左右。”"]]],["danken",2,[[["cueZh"],"问两位朋友是否感谢奶奶送的礼物。","问两位朋友是否感谢奶奶或外婆送的礼物。"]]],["erzählen",2,[[["cueZh"],"问孩子在跟爷爷说什么。","问孩子在跟爷爷或外公说什么。"]]],["frühstücken",1,[[["cueZh"],"出发前，我和妹妹在火车站吃早餐。","出发前，我和姐姐或妹妹在火车站吃早餐。"]]],["gefallen",1,[[["cueZh"],"我姐姐喜欢这两幅画。","我姐姐或妹妹喜欢这两幅画。"]]],["gefallen",3,[[["cueZh"],"我儿子喜欢这件大衣，他妹妹不喜欢。选词形。","我儿子喜欢这件大衣，他姐姐或妹妹不喜欢。选词形。"]]],["kennen",3,[[["cueZh"],"尼娜认识我哥哥，他们来自同一个合唱团。选词形。","尼娜通过合唱团认识我的哥哥或弟弟。选词形。"]]],["tanzen",3,[[["cueZh"],"我和妹妹是舞伴。请选择合适的介词。","我和姐姐或妹妹是舞伴。请选择合适的介词。"]]]];


// R10 aligns the visible Chinese cue with the explicitly female German role.
const r10Gender=[
  ["Ich spreche morgen mit der Lehrerin über den Test.","我明天跟老师谈考试的事。","我明天跟女老师谈考试的事。",[["sprechen",2,"l2-s09-a",true],["sprechen",2,"l2-s09-b",true],["sprechen",3,"l3-s11-a",false],["sprechen",3,"l3-s11-b",true]],[],null],
  ["Unsere neue Nachbarin spricht Deutsch und Chinesisch.","我们的新邻居会说德语和中文。","我们的新女邻居会说德语和中文。",[["sprechen",2,"l2-s10-a",true],["sprechen",2,"l2-s10-b",true],["sprechen",3,"l3-s12-a",false],["sprechen",3,"l3-s12-b",true]],[],"Unser neuer Nachbar spricht Deutsch und Chinesisch."],
  ["Ich schreibe meiner Lehrerin nach dem Kurs.","我下课后给老师写消息。","我下课后给我的女老师写消息。",[["schreiben",2,"l2-s09-a",true],["schreiben",2,"l2-s09-b",true],["schreiben",3,"l3-s11-a",false],["schreiben",3,"l3-s11-b",true]],[],null],
  ["Wir antworten der Lehrerin per E-Mail.","我们用邮件回复老师。","我们用邮件回复女老师。",[["antworten",2,"l2-s10-a",true],["antworten",2,"l2-s10-b",true],["antworten",3,"l3-s12-a",false],["antworten",3,"l3-s12-b",true]],[],null],
  ["Wir danken der Lehrerin für den Deutschkurs.","我们感谢老师带来的德语课。","我们感谢女老师带来的德语课。",[["danken",2,"l2-s10-a",true],["danken",2,"l2-s10-b",true],["danken",3,"l3-s12-a",false],["danken",3,"l3-s12-b",true]],[],null],
  ["Unsere Lehrerin empfiehlt einen deutschen Film.","我们的老师推荐一部德国电影。","我们的女老师推荐一部德国电影。",[["empfehlen",2,"l2-s10-a",true],["empfehlen",2,"l2-s10-b",true],["empfehlen",3,"l3-s12-a",false],["empfehlen",3,"l3-s12-b",true]],[],"Unser Lehrer empfiehlt einen deutschen Film."],
  ["Ich erkläre meiner Freundin den Fahrplan.","我向朋友解释列车时刻表。","我向我的一位女性朋友解释列车时刻表。",[["erklären",2,"l2-s09-a",true],["erklären",2,"l2-s09-b",true],["erklären",3,"l3-s11-a",false],["erklären",3,"l3-s11-b",true]],[],null],
  ["Die Verkäuferin sagt mir, dass die Jacke heute nur dreißig Euro kostet.","售货员告诉我，这件夹克今天只要三十欧元。","女售货员告诉我，这件夹克今天只要三十欧元。",[["sagen",2,"l2-s10-a",true],["sagen",2,"l2-s10-b",true],["sagen",3,"l3-s12-a",false],["sagen",3,"l3-s12-b",true]],[],"Der Verkäufer sagt mir, dass die Jacke heute nur dreißig Euro kostet."],
  ["Ich schlafe heute Nacht bei meiner Freundin.","我今晚睡在朋友家。","我今晚在我的一位女性朋友家过夜。",[["schlafen",2,"l2-s09-a",true],["schlafen",2,"l2-s09-b",true],["schlafen",3,"l3-s11-a",false],["schlafen",3,"l3-s11-b",true]],[],null],
  ["Am Samstag treffe ich meine Nachbarin auf dem Markt.","星期六我在市场上跟邻居碰面。","星期六我在市场上和我的女邻居碰面。",[["treffen",2,"l2-s10-a",true],["treffen",2,"l2-s10-b",true],["treffen",3,"l3-s12-a",false],["treffen",3,"l3-s12-b",true]],[],null],
  ["Wie heißt deine Ärztin mit Nachnamen?","你的医生姓什么？","你的女医生姓什么？",[["heißen",2,"l2-s10-a",false],["heißen",2,"l2-s09-b",false]],[["heißen",2]],null],
  ["Wo wohnt eure Nachbarin jetzt?","你们的邻居现在住在哪里？","你们的女邻居现在住在哪里？",[["wohnen",2,"l2-s10-a",false],["wohnen",2,"l2-s09-b",false]],[["wohnen",2]],null],
  ["Jeden Mittwoch lernt meine Nachbarin mit einer App.","我邻居每周三用一款应用学习。","我的女邻居每周三用一款应用学习。",[["lernen",2,"l2-s10-a",false],["lernen",2,"l2-s09-b",false],["lernen",3,"l3-s05-a",false]],[["lernen",2]],null],
  ["Wir fragen eine Passantin nach dem Weg.","向一位路人问路。","向一位女性路人问路。",[["fragen",3,"l3-s04-a",false]],[["fragen",5]],null],
  ["Kannst du die Kassiererin nach dem Preis fragen?","你能向收银员问一下价格吗？","你能向女收银员问一下价格吗？",[["fragen",2,"l2-s10-a",false],["fragen",2,"l2-s09-b",false]],[["fragen",3]],null],
  ["Wir geben die Bücher bei der Bibliothekarin ab.","我们把书交给图书管理员。","我们把书交给女图书管理员。",[["abgeben",2,"l2-s06-a",false],["abgeben",2,"l2-s10-b",false],["abgeben",3,"l3-s05-a",false],["abgeben",3,"l3-s11-a",true],["abgeben",3,"l3-s11-b",false],["abgeben",3,"l3-s12-a",true],["abgeben",3,"l3-s12-b",false]],[["abgeben",3]],null],
];

// R11 preserves the exact original key, German model and recording for each clarified cue.
const r11Cues=[
  ["mitkommen",2,"l2-s07-a",[["model","zh","你们明天和我们一起去湖边吗？","你们一起来吗？"],["context","zh","你们明天和我们一起去湖边吗？","你们一起来吗？"]]],
  ["mitkommen",2,"l2-s02-b",[["model","zh","你们明天和我们一起去湖边吗？","你们一起来吗？"],["context","zh","你们明天和我们一起去湖边吗？","你们一起来吗？"]]],
  ["mitkommen",3,"l3-s06-a",[["model","zh","你们明天和我们一起去湖边吗？ / 你要一起去市场吗？","你们一起来吗？ / 你要一起去市场吗？"],["context","zh","你们明天和我们一起去湖边吗？ / 你要一起去市场吗？","你们一起来吗？ / 你要一起去市场吗？"]]],
  ["leben",2,"l2-s12-a",[["model","zh","莉娜住在一座城市里。","她住在一座城市里。"]]],
  ["leben",2,"l2-s08-b",[["model","zh","莉娜住在一座城市里。","她住在一座城市里。"],["context","zh","莉娜住在一座城市里。","她住在一座城市里。"]]],
  ["sehen",3,"l3-s06-a",[["model","zh","你们看到出租车后面的公交车了吗？ / 本在汽车站看见谁了？","你们看见它在出租车后面了吗？ / 本在汽车站看见谁了？"],["context","zh","你们看到出租车后面的公交车了吗？ / 本在汽车站看见谁了？","你们看见它在出租车后面了吗？ / 本在汽车站看见谁了？"],["prompt","de","Übersetze die Angaben vollständig. Verwende die passende Verbform.","Übersetze die Angaben vollständig. Verwende die passende Verbform. Beziehe dich im ersten Satz mit einem Pronomen auf den Bus."],["prompt","zh","完整翻译所给的信息，使用合适的动词形式。","完整翻译所给的信息，使用合适的动词形式。 第一句请用代词指代公交车。"]]],
  ["verkaufen",3,"l3-s04-a",[["model","zh","他们今天把婴儿车卖掉。 / 莉娅在跳蚤市场卖自己的旧外套。","他们今天把它卖掉。 / 莉娅在跳蚤市场卖自己的旧外套。"],["context","zh","他们今天把婴儿车卖掉。 / 莉娅在跳蚤市场卖自己的旧外套。","他们今天把它卖掉。 / 莉娅在跳蚤市场卖自己的旧外套。"],["prompt","de","Übersetze die Angaben vollständig. Verwende die passende Verbform.","Übersetze die Angaben vollständig. Verwende die passende Verbform. Beziehe dich im ersten Satz mit einem Pronomen auf den Kinderwagen."],["prompt","zh","完整翻译所给的信息，使用合适的动词形式。","完整翻译所给的信息，使用合适的动词形式。 第一句请用代词指代婴儿车。"]]],
  ["vermieten",3,"l3-s04-a",[["model","zh","他们九月起出租这个房间。 / 我们把以前的店铺租给一家人。","他们从九月起把它租出去。 / 我们把以前的店铺租给一家人。"],["context","zh","他们九月起出租这个房间。 / 我们把以前的店铺租给一家人。","他们从九月起把它租出去。 / 我们把以前的店铺租给一家人。"],["prompt","de","Übersetze die Angaben vollständig. Verwende die passende Verbform.","Übersetze die Angaben vollständig. Verwende die passende Verbform. Beziehe dich im ersten Satz mit einem Pronomen auf das Zimmer."],["prompt","zh","完整翻译所给的信息，使用合适的动词形式。","完整翻译所给的信息，使用合适的动词形式。 第一句请用代词指代房间。"]]],
  ["machen",2,"l2-s05-a",[["prompt","de","Ergänze „an“ und den bestimmten Artikel.","Ergänze „an“ und den bestimmten Artikel. Gemeint ist das Meer."],["prompt","zh","在空格中填入介词 „an“ 和正确的定冠词。","在空格中填入介词 „an“ 和正确的定冠词。 这里指的是海。"]]],
  ["fliegen",2,"l2-s06-b",[["prompt","de","Ergänze „über“ und den bestimmten Artikel.","Ergänze „über“ und den bestimmten Artikel. Gemeint ist ein Gewässer im Landesinneren, nicht das Meer. Die Vögel fliegen von einem Ufer zum anderen."],["prompt","zh","在空格中填入介词 „über“ 和正确的定冠词。","在空格中填入介词 „über“ 和正确的定冠词。 这里指的是内陆的湖，不是海。 鸟从湖的一岸飞到另一岸。"]]],
  ["vermieten",2,"l2-s06-a",[["prompt","de","Ergänze „an“ und den bestimmten Artikel. Eine passende Kurzform geht auch.","Ergänze „an“ und den bestimmten Artikel. Eine passende Kurzform geht auch. Gemeint ist ein Gewässer im Landesinneren, nicht das Meer."],["prompt","zh","在空格中填入介词 „an“ 和正确的定冠词；也可填写合适的缩合形式。","在空格中填入介词 „an“ 和正确的定冠词；也可填写合适的缩合形式。 这里指的是内陆的湖，不是海。"]]],
  ["vermieten",2,"l2-s05-b",[["prompt","de","Ergänze „an“ und den bestimmten Artikel. Eine passende Kurzform geht auch.","Ergänze „an“ und den bestimmten Artikel. Eine passende Kurzform geht auch. Gemeint ist ein Gewässer im Landesinneren, nicht das Meer."],["prompt","zh","在空格中填入介词 „an“ 和正确的定冠词；也可填写合适的缩合形式。","在空格中填入介词 „an“ 和正确的定冠词；也可填写合适的缩合形式。 这里指的是内陆的湖，不是海。"]]],
  ["fahren",2,"l2-s05-b",[["prompt","de","Ergänze „zu“ und den bestimmten Artikel. Eine passende Kurzform geht auch.","Ergänze „zu“ und den bestimmten Artikel. Eine passende Kurzform geht auch. Gemeint ist ein Gewässer im Landesinneren, nicht das Meer."],["prompt","zh","在空格中填入介词 „zu“ 和正确的定冠词；也可填写合适的缩合形式。","在空格中填入介词 „zu“ 和正确的定冠词；也可填写合适的缩合形式。 这里指的是内陆的湖，不是海。"]]]
];
function beforeR11(){
  const restored=structuredClone(bank);
  for(const [verb,level,id,fields] of r11Cues){
    const task=restored.verbs[verb][level].find(r=>r.id===id);
    for(const [role,lang,oldText,newText] of fields){
      assert.equal(task[role][lang],newText,verb+'/'+id+' '+role+'.'+lang);
      task[role][lang]=oldText;
    }
  }
  return restored;
}

function beforeR10(){
  const restored=beforeR11();
  for(const [de,old,fixed,locations] of r10Gender)for(const [verb,level,id,objective] of locations){
    const row=restored.verbs[verb][level].find(r=>r.id===id);
    const task=objective?row.objective:row;
    assert.ok(task.model.de.includes(de),verb+' '+id);
    for(const key of ['model','context']){
      assert.equal(task[key].zh.split(fixed).length,2,verb+' '+id+' '+key);
      task[key].zh=task[key].zh.replace(fixed,old);
    }
  }
  return restored;
}
function extraBeforeR10(){
  const extra=JSON.parse(read('verb-vertiefung-v1.json'));
  for(const [de,old,fixed,,locations] of r10Gender)for(const [verb,slot] of locations){
    const task=extra.find(e=>e.verbId===verb).items.find(r=>r.slot===slot);
    assert.ok(task.modelDe.includes(de),verb+' '+slot);
    assert.equal(task.modelZh.split(fixed).length,2,verb+' '+slot);
    task.modelZh=task.modelZh.replace(fixed,old);
  }
  return extra;
}

// R9 supplies the explicitly named person in two translation cues and one mirrored dialogue note.
const r9Mia=[
  ['anklicken',' / 她点击第一个单词。',' / 米娅点击第一个单词。'],
  ['bleiben',' / 她在这里再待一小时。',' / 米娅在这里再待一小时。'],
];
const r9Note='对方回答的大意：我们周一把表格交给她。她周五不在。';
const r9TeacherNote='对方回答的大意：我们周一把表格交给那位女老师。她周五不在。';
const r9Police=[[2,'l2-s09-a'],[2,'l2-s10-b'],[3,'l3-s05-a']];
const r9PoliceOld='警员在长椅下找到钥匙。', r9PoliceFixed='女警察在长椅下找到钥匙。';
function extraBeforeR9(){
  const extra=extraBeforeR10();
  const task=extra.find(e=>e.verbId==='finden').items.find(r=>r.slot===3);
  assert.equal(task.modelZh,r9PoliceFixed);
  task.modelZh=r9PoliceOld;
  return extra;
}
function beforeR9(){
  const restored=beforeR10();
  for(const [verb,old,fixed] of r9Mia){
    const task=restored.verbs[verb][3].find(r=>r.id==='l3-s06-a');
    for(const key of ['model','context']){
      assert.ok(task[key].zh.endsWith(fixed),verb+' '+key);
      task[key].zh=task[key].zh.slice(0,-fixed.length)+old;
    }
  }
  const primary=restored.verbs.geben[3].find(r=>r.id==='l3-s10-a');
  const parallel=restored.verbs.geben[3].find(r=>r.id==='l3-s10-b');
  for(const task of [primary,parallel.objective]){
    assert.equal(task.context.zh,r9TeacherNote);
    task.context.zh=r9Note;
  }
  for(const [level,id] of r9Police){
    const task=restored.verbs.finden[level].find(r=>r.id===id);
    for(const key of ['model','context']){
      assert.ok(task[key].zh.endsWith(r9PoliceFixed),id+' '+key);
      task[key].zh=task[key].zh.slice(0,-r9PoliceFixed.length)+r9PoliceOld;
    }
  }
  return restored;
}

// R8 makes the explicit owner visible in two Chinese cues and their source records.
const r8Possession=[
  ['leben','leben',[[2,'l2-s08-a'],[2,'l2-s01-b'],[3,'l3-s06-a']],'祖父母住在德国'],
  ['rad-fahren','Rad fahren',[[2,'l2-s08-a'],[2,'l2-s07-b'],[3,'l3-s04-b']],'邻居常骑车'],
];
function beforeR8(){
  const restored=beforeR9();
  for(const [verb,,targets,zh] of r8Possession)for(const [level,id] of targets){
    const task=restored.verbs[verb][level].find(r=>r.id===id);
    assert.match(task.model.de,/Meine (Großeltern|Nachbarn) /u,verb+' '+id);
    for(const key of ['model','context']){
      const fixed='我的'+zh+'。';
      assert.ok(task[key].zh.endsWith(fixed),verb+' '+id+' '+key);
      task[key].zh=task[key].zh.slice(0,-fixed.length)+zh+'。';
    }
  }
  return restored;
}
function sourceBeforeR8(n){
  const raw=read('v17-source/batch-'+n+'.txt');
  if(n!==3)return raw;
  let changed=0;
  const result=raw.split('\n').map(line=>{
    const cols=line.split('|'), entry=r8Possession.find(([,source])=>source===cols[0]);
    if(!entry)return line;
    const zh=entry[3], segments=cols[4].split('§');
    assert.match(cols[3].split('§')[5],/^Meine (Großeltern|Nachbarn) /u);
    assert.equal(segments[5],'我的'+zh,cols[0]);
    segments[5]=zh;
    cols[4]=segments.join('§');
    changed++;
    return cols.join('|');
  }).join('\n');
  assert.equal(changed,2);
  return result;
}

// Invert only the authorized R7 fields to the byte-pinned R6 candidate.
const r7Mia={"abholen":[["2","l2-s02-a",1],["2","l2-s12-b",0],["3","l3-s06-a",1]],"anklicken":[["2","l2-s02-a",1],["2","l2-s12-b",0]],"ausfüllen":[["2","l2-s02-a",1],["2","l2-s12-b",0],["3","l3-s06-a",1]],"benutzen":[["2","l2-s02-a",1],["2","l2-s06-b",1],["3","l3-s06-a",1]],"besichtigen":[["2","l2-s05-a",1],["2","l2-s02-b",1],["3","l3-s06-a",1]],"besuchen":[["2","l2-s02-a",1],["2","l2-s12-b",0],["3","l3-s06-a",1]],"bleiben":[["2","l2-s02-a",1],["2","l2-s11-b",0]],"danken":[["2","l2-s02-a",1],["2","l2-s12-b",0],["3","l3-s06-a",1]],"hören":[["2","l2-s02-a",1],["2","l2-s12-b",0],["3","l3-s06-a",1]]};
const r7Jackets=[[2,'l2-s09-a',true],[2,'l2-s09-b',true],[3,'l3-s11-a',false],[3,'l3-s11-b',true]];
const r7Jacket='我明天穿我的蓝色夹克。';
const r7ShortDE=' Eine passende Kurzform geht auch.';
const r7ShortZH='；也可填写合适的缩合形式。';
function beforeR7(){
  const restored=beforeR8();
  let names=0,nameFields=0,jacketFields=0,short=0,answers=0;
  for(const [v,targets] of Object.entries(r7Mia))for(const [level,id,withContext] of targets){
    const task=restored.verbs[v][level].find(r=>r.id===id);
    assert.match(task.model.de,/^Mia /,v+' '+id);
    for(const key of withContext?['model','context']:['model']){
      assert.match(task[key].zh,/^米娅/,v+' '+id+' '+key);
      task[key].zh='她'+task[key].zh.slice(2);
      nameFields++;
    }
    names++;
  }
  for(const [l,id,fallback] of r7Jackets){
    const r=restored.verbs.anziehen[l].find(r=>r.id===id),q=fallback?r.objective:r;
    assert.match(q.model.de,/^Ich ziehe morgen meine blaue Jacke an\./u,id);
    for(const key of ['model','context']){
      assert.equal(q[key].zh.split(r7Jacket).length,2,id+' '+key);
      q[key].zh=q[key].zh.replace(r7Jacket,'我明天穿蓝色夹克。');
      jacketFields++;
    }
  }
  for(const levels of Object.values(restored.verbs)){
    for(const level of [2,3])for(const r of levels[level]){
      answers+=r.answers.length+(r.objective?.answers.length??0);
      if(level!==2||r.kind!=='case'||r.answers.length!==1)continue;
      const m=r.prompt.de.match(/^Ergänze „([^“]+)“ und den bestimmten Artikel\.$/u);
      if(!m)continue;
      assert.equal(r.prompt.zh,'在空格中填入介词 „'+m[1]+'“ 和正确的定冠词。',r.id);
      r.prompt.de+=r7ShortDE;
      r.prompt.zh=r.prompt.zh.slice(0,-1)+r7ShortZH;
      short++;
    }
  }
  assert.deepEqual([names,nameFields,jacketFields,short,answers],[25,43,8,177,10052]);
  return restored;
}
function sourceBeforeR7(n){
  const raw=sourceBeforeR8(n);
  if(n>2)return raw;
  let changed=0;
  const result=raw.split('\n').map(line=>{
    const cols=line.split('|'),v=cols[0];
    if(!Object.hasOwn(r7Mia,v))return line;
    assert.equal(v==='hören',n===2);
    const zs=cols[4].split('§');
    assert.match(cols[3].split('§')[2],/^Mia /,v);
    assert.match(zs[2],/^米娅/,v);
    zs[2]='她'+zs[2].slice(2);
    cols[4]=zs.join('§');
    changed++;
    return cols.join('|');
  }).join('\n');
  assert.equal(changed,n===1?8:1);
  return result;
}

function beforeR6(){
  const restored=beforeR7();
  for(const [v,l,id,fields] of r6Delta) restoreR5Fields(restored.verbs[v][l].find(r=>r.id===id),fields,v+' '+id);
  return restored;
}
function extraBeforeR6(){
  const extra=extraBeforeR9();
  for(const [v,slot,fields] of r6Vertiefung) restoreR5Fields(extra.find(e=>e.verbId===v).items.find(x=>x.slot===slot),fields,v+' '+slot);
  return extra;
}
function restoreR5Fields(target, fields, label) {
  for(const [path,oldValue,newValue] of fields) {
    const parent=path.slice(0,-1).reduce((o,k)=>o[k],target), key=path.at(-1);
    assert.deepEqual(parent[key],newValue,label+' '+path.join('.'));
    parent[key]=oldValue;
  }
}
function beforeR5(){
  const restored=beforeR6();
  for(const [v,l,id,fields] of r5Delta) restoreR5Fields(restored.verbs[v][l].find(r=>r.id===id),fields,v+' '+id);
  return restored;
}
function sourceBeforeR5(n,raw){
  for(const [,oldLine,newLine] of r5Sources.filter(x=>x[0]===n)){
    assert.equal(raw.split('\n').filter(s=>s===newLine).length,1);
    raw=raw.replace(newLine,oldLine);
  }
  return raw;
}
function extraBeforeR5(){
  const extra=extraBeforeR6();
  for(const [v,slot,fields] of r5Vertiefung) restoreR5Fields(extra.find(e=>e.verbId===v).items.find(x=>x.slot===slot),fields,v+' '+slot);
  return extra;
}

function beforeR4(){
  const restored=beforeR5();
  for(const [v,l,id,fields] of r4Delta){
    const row=restored.verbs[v][l].find(r=>r.id===id);
    for(const [path,oldValue,newValue] of fields){
      const target=path.slice(0,-1).reduce((o,k)=>o[k],row),key=path.at(-1);
      assert.deepEqual(target[key],newValue,v+' '+id+' '+path.join('.'));
      target[key]=oldValue;
    }
  }
  return restored;
}
function sourceBeforeR4(n,raw){
  raw=sourceBeforeR5(n,raw);
  const change=r4Sources.find(x=>x[0]===n);
  if(!change)return raw;
  const [,oldLine,newLine]=change;
  assert.equal(raw.split('\n').filter(s=>s===newLine).length,1);
  return raw.replace(newLine,oldLine);
}

const examples={
  kosten:{'l3-s07-course':['3 € | 2 €']},
  einkaufen:{'l3-s07-a':['Äpfel | Tomaten | 5 €','Tomaten | Äpfel | 5 €'],'l3-s08-a':['Äpfel | 1 kg | 2 €','Äpfel | 1 Kilo | 2 €','Äpfel | ein Kilo | 2 €']},
  fahren:{'l3-s08-a':['Bonn | 12.05. | 14.05.','Bonn | 12.5. | 14.5.']}
};
test('R3 reviewed translations and all original German, identities, clips and answers are preserved',()=>{
  const L2=Object.values(bank.verbs).flatMap(v=>v[2]),L3=Object.values(bank.verbs).flatMap(v=>v[3]);
  assert.equal(L2.length+L3.length,6504);
  assert.equal(createLevelBank(bank,Object.keys(bank.verbs)).size,152);
  // Revert only the reviewed exact aliases before comparing the original non-Chinese data.
  const r2=beforeR4();
  let count=0;
  for(const [v,rows] of Object.entries(examples))for(const [id,aliases] of Object.entries(rows)){
    const a=r2.verbs[v][3].find(r=>r.id===id).objective.answers;
    assert.deepEqual(a.slice(-aliases.length),aliases);
    a.splice(-aliases.length);
    count+=aliases.length;
  }
  assert.equal(count,8);
  assert.equal(digest(JSON.stringify(r2,(k,v)=>k==='zh'?undefined:v)),'c6975a09b11e58b071a73befe4663b46d455da8175a449df4f1c5b32a604f42e');
  for(const [n,reviewed,oldDE] of [
    [2,'5468206824c7b175d7655b500ddbf4fc28f361d19eee4eae6114ecfa0f87a5de','a80e13af3cb2c4fdd5427409837ac4d87f90035c2b92c457c505937564198e27'],
    [3,'07cebc7f605d593a57ce5b9ae00837f1d22e5866af9363c522424a359eea7ac4','81e9c4e063d661222477699443dede0e6b1a4b04dc7523c567073070ed4a3415']
  ]){
    const raw=sourceBeforeR4(n,sourceBeforeR7(n));
    assert.equal(digest(raw),reviewed);
    assert.equal(digest(raw.split('\n').map(l=>l.split('|').slice(0,4).join('|')).join('\n')),oldDE);
  }
  assert.equal(digest(JSON.stringify(beforeR4())+'\n'),'6fdc1ca9681dc8b9aaad068196ff40ce06e624034cb863714dcdfac980e28435');
});
test('reviewed person, indirect object and possessive cues appear in both prompt and feedback',()=>{
  for(const [v,id,zh] of [
    ['erklären','l2-s05-b','我给你解释这个词。'],
    ['erlauben','l2-s05-b','我允许你休息一下。'],
    ['mitnehmen','l2-s05-a','你带上自己的雨伞。'],
    ['sagen','l2-s06-a','你告诉我你的名字。']
  ]){
    const r=row(v,2,id);
    assert.equal(r.context.zh,zh);
    assert.equal(r.model.zh,zh);
  }
  for(const [v,id,role,expected] of [
    ['erlauben','l3-s06-a','main','老师允许课上拍照。 / 你们允许我们在此停车。'],
    ['erzählen','l3-s11-a','objective','我等会儿跟你讲我第一天上班的事。 / 我给你讲故事。'],
    ['gratulieren','l3-s06-a','main','你们祝我们新婚快乐。 / 朋友祝新人新婚快乐。'],
    ['schicken','l3-s06-a','main','你们把地址发给我们。 / 孩子们给自己的奶奶或外婆寄一张卡片。']
  ]){
    const r=row(v,3,id),q=role==='objective'?r.objective:r;
    assert.equal(q.model.zh,expected);
    assert.ok(q.context.zh.endsWith(expected));
  }
});
test('exact price and date aliases grade correctly; wrong amounts, goods or dates remain wrong',()=>{
  for(const [v,rows] of Object.entries(examples))for(const [id,answers] of Object.entries(rows)){
    const r=row(v,3,id);
    for(const a of answers){
      assert.equal(gradeLevelAnswer(r,a,true,3),'right',v+' '+id+' '+a);
      assert.equal(gradeLevelAnswer(r,a.replaceAll(' | ','|'),true,3),'right',v+' '+id+' '+a);
    }
  }
  for(const [v,id,wrong] of [
    ['kosten','l3-s07-course','2 € | 3 €'],
    ['kosten','l3-s07-course','3 € | 4 €'],
    ['einkaufen','l3-s07-a','Äpfel | Äpfel | 5 €'],
    ['einkaufen','l3-s07-a','Äpfel | Tomaten | 6 €'],
    ['einkaufen','l3-s08-a','Äpfel | 2 kg | 2 €'],
    ['einkaufen','l3-s08-a','Äpfel | 1 kg | 3 €'],
    ['fahren','l3-s08-a','Bonn | 14.05. | 12.05.'],
    ['fahren','l3-s08-a','Bonn | 12.05. | 15.05.']
  ])assert.equal(gradeLevelAnswer(row(v,3,id),wrong,true,3),'wrong',wrong);
});

test('R4 exact delta retains all earlier content, accepted forms and level IDs',()=>{
  assert.equal(r4Delta.length,92);
  const reconstructed=beforeR4();
  assert.equal(digest(JSON.stringify(reconstructed)+'\n'),'6fdc1ca9681dc8b9aaad068196ff40ce06e624034cb863714dcdfac980e28435');
  assert.equal(digest(JSON.stringify(beforeR5())+'\n'),'7181dde062925b55eed6aa62b18ee989f053d4fd5835b2dd3f5f55b24418e8c6');
  let aliases=0,rubrics=0,comma=0,zh=0;
  for(const [v,l,id,fields] of r4Delta){
    const task=row(v,l,id);
    for(const [path,oldValue,newValue] of fields){
      if(path.join('.')==='answers'){
        for(const answer of newValue)assert.equal(gradeLevelAnswer(task,answer,false,Number(l)),'right',v+' '+id+' '+answer);
        if(newValue.length>oldValue.length){
          aliases++;
          assert.deepEqual(newValue.slice(0,-1),oldValue);
          assert.match(newValue.at(-1),/\b(?:zuhause|nachhause)\b/);
        }else{comma++;assert.deepEqual(newValue,oldValue.map(x=>x.replace(' ,',',')));}
      }
      if(path.join('.')==='rubric'){rubrics++;assert(task.objective.context.de.split('|').length>2);assert.match(newValue[0].de,/alle gehörten Angaben/);}
      if(path.at(-1)==='zh')zh++;
    }
  }
  assert.deepEqual([aliases,rubrics,comma,zh],[14,20,4,94]);
  const extra=extraBeforeR5();
  assert.equal(digest(JSON.stringify(extra)+'\n'),'a0a63a00f93c6929aeb8be8cca4c698a72bedfcc2e81bd3f0ffbfca96c27121a');
  for(const [v,slot,de,before,after] of r4Vertiefung){
    const item=extra.find(e=>e.verbId===v).items.find(x=>x.slot===slot);
    assert.equal(item.modelDe,de);assert.equal(item.modelZh,after);item.modelZh=before;
  }
  assert.equal(digest(JSON.stringify(extra)+'\n'),'29ed62c8ef6c7c8ec6534901ea92ea8ab8442a50b447690d62483b83cea32229');
  assert.equal(digest(sourceBeforeR5(2,sourceBeforeR7(2))),'dfe1158e7c0118f1bc98052f8a13f5927021d5a4af55d116b936c5d5a9220781');
  assert.equal(digest(sourceBeforeR5(3,sourceBeforeR7(3))),'7d2949ec0b416fb235005b26817a6a9af8a6d7732afb642e9d5805aa508576a7');
});

test('R5 content delta reverses exactly to R4 on all six data files; prior answers and audio stay unchanged',()=>{
  assert.equal(r5Delta.length,267);
  assert.equal(r5Sources.length,15);
  assert.equal(r5Vertiefung.length,35);
  for(const [file,oldHash,newHash] of r5Hashes){
    let raw=file==='verb-levels-v1.json'?JSON.stringify(beforeR6())+'\n':file==='verb-vertiefung-v1.json'?JSON.stringify(extraBeforeR6())+'\n':sourceBeforeR7(Number(file.match(/batch-(\d)/)[1]));
    assert.equal(digest(raw),newHash,file+' R5');
    if(file==='verb-levels-v1.json')raw=JSON.stringify(beforeR5())+'\n';
    else if(file==='verb-vertiefung-v1.json')raw=JSON.stringify(extraBeforeR5())+'\n';
    else raw=sourceBeforeR5(Number(file.match(/batch-(\d)/)[1]),raw);
    assert.equal(digest(raw),oldHash,file+' R4');
  }
  let added=0,prompts=0,zhFields=0;
  for(const [v,l,id,fields] of r5Delta){
    const task=row(v,l,id);
    for(const [path,oldValue,newValue] of fields){
      const key=path.join('.');
      assert.ok(['answers','objective.answers','prompt.de','prompt.zh','model.zh','context.zh','objective.model.zh','objective.context.zh'].includes(key),key);
      if(path.at(-1)==='answers'){
        assert.deepEqual(newValue.slice(0,oldValue.length),oldValue);
        added+=newValue.length-oldValue.length;
        for(const answer of newValue)assert.equal(gradeLevelAnswer(task,answer,key==='objective.answers',Number(l)),'right',v+' '+id+' '+answer);
      }
      if(key==='prompt.de'){prompts++;assert.equal(newValue,oldValue+' Beginne mit dem gebeugten Verb.');}
      if(path.at(-1)==='zh' && key!=='prompt.zh')zhFields++;
    }
  }
  assert.deepEqual([added,prompts,zhFields],[11,12,476]);
  for(const [v,id,wrong] of [
    ['anklicken','l2-s08-a','Dann klicken Sie unten das Feld »Zurück« an.'],
    ['bedeuten','l2-s11-a','Das Schild bedeutet »Halt«.'],
    ['bedeuten','l2-s12-a','Dieses Symbol bedeutet »Eingang«.'],
    ['bedeuten','l2-s07-b','Dieses Symbol bedeutet »Eingang«.'],
    ['buchstabieren','l2-s11-a','Ich buchstabiere: M-I-L-L-E-X.'],
    ['buchstabieren','l2-s07-b','Ich buchstabiere: M-I-L-L-E-X.']
  ])assert.equal(gradeLevelAnswer(row(v,2,id),wrong,false,2),'wrong',v+' '+id);
  assert.equal(gradeLevelAnswer(row('bleiben',3,'l3-s07-course'),'Rad fahren | im Park | lesen',true,3),'wrong');
});

test('R6 exact inverse restores R5 and all source, model audio and earlier answers',()=>{
  assert.equal(r6Delta.length,21);
  assert.equal(r6Vertiefung.length,9);
  assert.equal(digest(JSON.stringify(beforeR7())+'\n'),'4ac02aa1054cb751fb3a4da1f7d3c873a3fb962a2e9cb8c9c63fb072053ab601');
  assert.equal(digest(JSON.stringify(extraBeforeR9())+'\n'),'62776b5a50f83c502732f0b71742ca5744b7cee687c57f0a2d51517a130aea10');
  assert.equal(digest(JSON.stringify(beforeR6())+'\n'),'7a33b01690b2796b4abe4d5afa88d1cb53248c941164624cf36bee775e3b3764');
  assert.equal(digest(JSON.stringify(extraBeforeR6())+'\n'),'893ffcf92f0f582abb43ba1ba6c85b0cc00ee1f5c1c7163a4a3dbca66ebca875');
  let aliases=0,contexts=0,possessives=0;
  for(const [v,l,id,fields] of r6Delta){
    const task=row(v,l,id);
    for(const [path,oldValue,newValue] of fields){
      if(path.join('.')==='answers'){
        aliases++;
        assert.equal(task.kind,'case');
        assert.match(task.prompt.de,/Kurzform/);
        assert.deepEqual(newValue.slice(0,-1),oldValue);
        for(const a of newValue)assert.equal(gradeLevelAnswer(task,a,false,2),'right',v+' '+id+' '+a);
        assert.equal(gradeLevelAnswer(task,'vor den',false,2),'wrong',v+' '+id);
      }
      if(path.join('.')==='context.de'){
        contexts++;
        assert.equal(task.context.de,'Telefoniert ihr oft miteinander?');
        assert.equal(gradeLevelAnswer(task,task.model.de,false,Number(l)),'right');
      }
      if(v==='drucken'&&path.at(-1)==='zh'){
        possessives++;assert.equal(newValue,'孩子们打印自己的图片。');
      }
    }
  }
  assert.deepEqual([aliases,contexts,possessives],[16,3,3]);
  let extraFields=0;
  for(const [v,slot,fields] of r6Vertiefung){
    assert.equal(fields[0][0].join('.'),'cueZh',v+' '+slot);
    extraFields+=fields.length;
    if(fields.length>1){assert.equal(v,'antworten');assert.equal(slot,5);assert.equal(fields[1][0][0],'modelZh');}
  }
  assert.equal(extraFields,10);
});

test('deduplicated post-generation invariants: all form, case and correction tasks reconstruct their exact model',()=>{
  const counts={form:0,case:0,correct:0};
  const contractions=new Map(Object.entries({'an dem':'am','in dem':'im','zu dem':'zum','zu der':'zur','bei dem':'beim','für das':'fürs','auf das':'aufs','durch das':'durchs','in das':'ins','vor dem':'vorm'}));
  const initial=s=>s[0].toUpperCase()+s.slice(1);
  let vorm=0;
  for(const [v,levels] of Object.entries(bank.verbs))for(const r of levels[2]){
    const kind=r.kind;
    if(!Object.hasOwn(counts,kind))continue;
    counts[kind]++;
    const label=v+' '+r.id;
    const source=r.context.de,model=r.model.de;
    if(kind==='correct'){
      const m=source.match(/^(.*?)\[[^\[\]]+\](.*?)$/u);
      assert.ok(m,label);
      assert.ok(model.startsWith(m[1])&&model.endsWith(m[2])&&model.length>m[1].length+m[2].length,label);
      assert.ok(r.answers.includes(model),label);
    }else{
      assert.equal(source.match(/___/g)?.length,1,label);
      assert.ok(r.answers.some(a=>source.replace('___',a)===model),label);
    }
    if(kind==='case'&&r.prompt.de.includes('Kurzform')){
      for(const [long,short] of contractions){
        const forms=[long,initial(long)],shortForms=[short,initial(short)];
        forms.forEach((a,i)=>{
          if(r.answers.includes(a)){
            assert.ok(r.answers.includes(shortForms[i]),label+' '+shortForms[i]);
            if(short==='vorm')vorm++;
          }
          if(r.answers.includes(shortForms[i]))assert.ok(r.answers.includes(a),label+' '+a);
        });
      }
    }
  }
  assert.deepEqual(counts,{form:608,case:601,correct:608});
  assert.equal(vorm,16);
});


test('R7 repaired cues and case wording reconstruct the exact prior bank and source, without changing grading',()=>{
  assert.equal(digest(JSON.stringify(beforeR7())+'\n'),'4ac02aa1054cb751fb3a4da1f7d3c873a3fb962a2e9cb8c9c63fb072053ab601');
  assert.equal(digest(sourceBeforeR7(1)),'35e764dd1d95a3a4f17b1a559097c40312150f32bea71ec0246f17318d774e69');
  assert.equal(digest(sourceBeforeR7(2)),'aeab0671b277e262af214fc01ce1aee65ac21bc2e64ee17ec5569419c41431c9');
  assert.equal(digest(JSON.stringify(beforeR8())+'\n'),'7a4178e39d54766d4899fb7374a4f6384c8de808c32cb3de25076bf650a19464');
  assert.equal(digest(read('v17-source/batch-1.txt')),'4755b057575e6999170881110d3e163790e6af91a8807d79322fa40db1376a76');
  assert.equal(digest(read('v17-source/batch-2.txt')),'21d9be4cd80778b733b76da629e605e3fc71e1854c80cbf1dfbcdde3e769ec6b');

  const named=row('besuchen',3,'l3-s06-a');
  assert.match(named.context.zh,/^米娅去科隆看奶奶或外婆。/u);
  assert.equal(gradeLevelAnswer(named,'Mia besucht ihre Oma in Köln. Du besuchst heute deinen Freund.',false,3),'right');
  assert.equal(gradeLevelAnswer(named,'Sie besucht ihre Oma in Köln.',false,3),'unclear');
  const jacket=row('anziehen',2,'l2-s09-a');
  assert.equal(jacket.objective.context.zh,r7Jacket);
  assert.equal(gradeLevelAnswer(jacket,'Ich ziehe morgen meine blaue Jacke an.',true,2),'right');
  assert.equal(gradeLevelAnswer(jacket,'Ich ziehe morgen eine blaue Jacke an.',true,2),'unclear');
  const caseTask=row('sein',2,'l2-s06-a');
  assert.equal(caseTask.prompt.de,'Ergänze „an“ und den bestimmten Artikel.');
  assert.equal(gradeLevelAnswer(caseTask,'An der',false,2),'right');
  assert.equal(gradeLevelAnswer(caseTask,'An den',false,2),'wrong');
  const shortTask=row('trinken',2,'l2-s06-a');
  assert.ok(shortTask.prompt.de.endsWith(r7ShortDE));
  assert.ok(shortTask.prompt.zh.endsWith(r7ShortZH));
  assert.equal(gradeLevelAnswer(shortTask,'Vorm',false,2),'right');
});

test('R8 restores explicit ownership only in the six selected variants and two source lines',()=>{
  assert.equal(digest(JSON.stringify(beforeR9())+'\n'),'4083cb7858441d3a7420f54b4b3208aa436071f61779ad74b755ecb541166525');
  assert.equal(digest(read('v17-source/batch-3.txt')),'174e9a7a9f31eddc80937b3e3565b3c5780ab1b5322e74af8cb314c2efb72635');
  assert.equal(digest(sourceBeforeR8(3)),'cfa96cd63f4365645a271a26399f395430ae52e94f12db3730951f413b74e8f4');
  const neighbor=row('bringen',2,'l2-s08-a');
  assert.equal(neighbor.model.de,'Die Nachbarn bringen uns einen Kuchen.');
  assert.equal(neighbor.model.zh,'邻居们给我们带来一个蛋糕。');
  for(const [verb,,targets] of r8Possession)for(const [level,id] of targets){
    const task=row(verb,level,id);
    for(const answer of task.answers)assert.equal(gradeLevelAnswer(task,answer,false,level),'right',verb+' '+id);
  }
});

test('R9 names Mia across sentence boundaries, identifies the teacher in the question cues, and preserves the explicit gender of Polizistin',()=>{
  assert.equal(digest(JSON.stringify(beforeR10())+'\n'),'6a6cedd376cc4c3a88e4bc31304c55334179a2f3143fefdf258588537d03a7e4');
  const all=Object.values(bank.verbs).flatMap(levels=>[...levels[2],...levels[3]]);
  assert.equal(all.length,6504);
  for(const task of all)for(const part of [task,task.objective].filter(Boolean)){
    if(/\bMia\b/u.test(part.model.de))assert.match(part.model.zh,/米娅/u,task.id);
  }
  for(const [verb,,fixed] of r9Mia){
    const task=row(verb,3,'l3-s06-a');
    assert.match(task.model.de,/\. Mia /u);
    assert.ok(task.model.zh.endsWith(fixed)&&task.context.zh.endsWith(fixed));
    for(const answer of task.answers)assert.equal(gradeLevelAnswer(task,answer,false,3),'right');
  }
  const primary=row('geben',3,'l3-s10-a'), parallel=row('geben',3,'l3-s10-b');
  assert.equal(primary.model.de,'Gebt ihr der Lehrerin das Formular?');
  assert.equal(parallel.objective.model.de,primary.model.de);
  assert.equal(primary.context.zh,r9TeacherNote);
  assert.equal(parallel.objective.context.zh,r9TeacherNote);
  assert.equal(digest(JSON.stringify(extraBeforeR10())+'\n'),'06fb8489eff529635810d6412cb44eeb2a5442d26ec0b7d3204e08575b85ff8f');
  const police=JSON.parse(read('verb-vertiefung-v1.json')).find(e=>e.verbId==='finden').items.find(r=>r.slot===3);
  assert.equal(police.stemDe,'Die Polizistin findet ___ Schlüssel unter der Bank.');
  assert.equal(police.modelDe,'Die Polizistin findet den Schlüssel unter der Bank.');
  assert.equal(police.modelZh,r9PoliceFixed);
  assert.equal(police.choices[police.key],'den');
  for(const [level,id] of r9Police){
    const task=row('finden',level,id);
    assert.match(task.model.de,/Die Polizistin findet den Schlüssel unter der Bank\./u);
    assert.ok(task.context.zh.endsWith(r9PoliceFixed)&&task.model.zh.endsWith(r9PoliceFixed));
    for(const answer of task.answers)assert.equal(gradeLevelAnswer(task,answer,false,level),'right');
  }
  const answerNote='对方问：你们把表格交给老师吗？  你的便条：我们周一把表格交给她。她周五不在。';
  assert.equal(row('geben',3,'l3-s12-a').context.zh,answerNote);
  assert.equal(row('geben',3,'l3-s12-b').objective.context.zh,answerNote);
});


test('R10 explicit feminine reference in exact Chinese cues removes ambiguity without changing scoring or source audio',()=>{
  const before=beforeR10();
  const rows=new Set(), extras=new Set();
  let fields=0, previouslyAmbiguous=0;
  assert.equal(r10Gender.length,16);
  for(const [de,old,fixed,locations,extraLocations,masculine] of r10Gender){
    for(const [verb,level,id,objective] of locations){
      const now=row(verb,level,id);
      const was=before.verbs[verb][level].find(r=>r.id===id);
      const task=objective?now.objective:now, prior=objective?was.objective:was;
      assert.ok(task.model.de.includes(de));
      for(const key of ['model','context']){
        assert.equal(task[key].zh,prior[key].zh.replace(old,fixed));
        assert.ok(task[key].zh.includes(fixed));
        fields++;
      }
      for(const answer of task.answers)assert.equal(gradeLevelAnswer(now,answer,objective,level),'right',verb+' '+id);
      if(masculine&&level===2){
        assert.equal(objective,true);
        assert.match(task.prompt.de,/Übersetzung/u);
        assert.equal(gradeLevelAnswer(now,masculine,true,2),'wrong');
        assert.equal(gradeLevelAnswer(was,masculine,true,2),'wrong');
        previouslyAmbiguous++;
      }
      rows.add([verb,level,id].join('/'));
    }
    for(const [verb,slot] of extraLocations)extras.add(verb+'/'+slot);
  }
  assert.deepEqual([rows.size,fields,extras.size,previouslyAmbiguous],[57,114,6,6]);
});

test('R11 clarifies isolated Chinese cues and the intended sense and case of See without changing accepted answers',()=>{
  const before=beforeR11();
  assert.equal(digest(JSON.stringify(before)+'\n'),'417e6a45136787d33b89d91a99014eedc4a8121cca4d7d1d0dd200afb8f0dd96');
  assert.equal(digest(read('verb-vertiefung-v1.json')),'a4b57f3f680b0947e98ba731dbdb59854d08d0b3823781a055dff6a2c5a8bed6');
  const negatives={"machen/l2-s05-a":["an dem","am"],"fliegen/l2-s06-b":["über dem","über die"],"vermieten/l2-s06-a":["an der"],"vermieten/l2-s05-b":["an der"],"fahren/l2-s05-b":["zu den"]};
  const ids=new Set();
  let fields=0;
  for(const [verb,level,id,edits] of r11Cues){
    const key=verb+'/'+id, task=row(verb,level,id);
    ids.add(key);
    fields+=edits.length;
    for(const answer of task.answers)assert.equal(gradeLevelAnswer(task,answer,false,level),'right',key+' '+answer);
    for(const answer of negatives[key]??[])assert.equal(gradeLevelAnswer(task,answer,false,level),'wrong',key+' '+answer);
  }
  assert.deepEqual([ids.size,fields,Object.keys(negatives).length],[13,31,5]);
});
