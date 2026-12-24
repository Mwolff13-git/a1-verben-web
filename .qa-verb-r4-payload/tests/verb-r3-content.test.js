import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createLevelBank,gradeLevelAnswer} from '../modules/verb-level-model.js';

const read=path=>fs.readFileSync(new URL('../data/'+path,import.meta.url),'utf8');
const digest=s=>createHash('sha256').update(s).digest('hex');
const bank=JSON.parse(read('verb-levels-v1.json'));
const row=(v,l,id)=>bank.verbs[v][l].find(r=>r.id===id);
const r4Delta=[["sein","2","l2-s07-a",[[["answers"],["Du bist heute zu Hause."],["Du bist heute zu Hause.","Du bist heute zuhause."]]]],["sein","3","l3-s07-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["wohnen","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["gehen","2","l2-s08-a",[[["answers"],["Meine Eltern gehen zu Fuß nach Hause."],["Meine Eltern gehen zu Fuß nach Hause.","Meine Eltern gehen zu Fuß nachhause."]]]],["gehen","2","l2-s12-a",[[["answers"],["Du gehst zu Fuß nach Hause."],["Du gehst zu Fuß nach Hause.","Du gehst zu Fuß nachhause."]]]],["gehen","2","l2-s07-b",[[["answers"],["Meine Eltern gehen zu Fuß nach Hause."],["Meine Eltern gehen zu Fuß nach Hause.","Meine Eltern gehen zu Fuß nachhause."]]]],["gehen","2","l2-s08-b",[[["answers"],["Ich gehe zu Fuß nach Hause."],["Ich gehe zu Fuß nach Hause.","Ich gehe zu Fuß nachhause."]]]],["gehen","2","l2-s11-b",[[["answers"],["Wir gehen zu Fuß nach Hause."],["Wir gehen zu Fuß nach Hause.","Wir gehen zu Fuß nachhause."]]]],["fahren","3","l3-s07-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["fahren","3","l3-s08-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["arbeiten","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["abfahren","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["einkaufen","3","l3-s07-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["einkaufen","3","l3-s08-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["abholen","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["anfangen","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["anfangen","3","l3-s08-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["besuchen","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["bleiben","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["dauern","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["drucken","2","l2-s08-b",[[["answers"],["Ich drucke das Ticket zu Hause."],["Ich drucke das Ticket zu Hause.","Ich drucke das Ticket zuhause."]]]],["dürfen","2","l2-s02-a",[[["model","zh"],"孩子可晚睡。","孩子今天可以晚一点睡。"],[["context","zh"],"孩子可晚睡。","孩子今天可以晚一点睡。"]]],["dürfen","2","l2-s11-a",[[["model","zh"],"您不能进去。","这里您不能进去。"]]],["dürfen","2","l2-s12-a",[[["model","zh"],"我们可以拍照。","我们可以在这里拍照。"]]],["dürfen","2","l2-s04-b",[[["model","zh"],"我们可以拍照。","我们可以在这里拍照。"]]],["dürfen","2","l2-s08-b",[[["model","zh"],"您不能进去。","这里您不能进去。"],[["context","zh"],"您不能进去。","这里您不能进去。"]]],["dürfen","2","l2-s11-b",[[["model","zh"],"孩子可晚睡。","孩子今天可以晚一点睡。"]]],["dürfen","3","l3-s05-a",[[["model","zh"],"从明天起，阿米尔可以回学校了。 / 孩子可晚睡。","从明天起，阿米尔可以回学校了。 / 孩子今天可以晚一点睡。"],[["context","zh"],"从明天起，阿米尔可以回学校了。 / 孩子可晚睡。","从明天起，阿米尔可以回学校了。 / 孩子今天可以晚一点睡。"]]],["dürfen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我可以停车。 / 我们可以拍照。","两项信息：我可以在这里停车。 / 我们可以在这里拍照。"],[["objective","model","zh"],"我可以停车。 / 我们可以拍照。","我可以在这里停车。 / 我们可以在这里拍照。"]]],["dürfen","3","l3-s11-b",[[["model","zh"],"我可以停车。 / 我们可以拍照。","我可以在这里停车。 / 我们可以在这里拍照。"],[["context","zh"],"两项信息：我可以停车。 / 我们可以拍照。","两项信息：我可以在这里停车。 / 我们可以在这里拍照。"]]],["dürfen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们可以拍照。 / 我可以停车。","两项信息：我们可以在这里拍照。 / 我可以在这里停车。"],[["objective","model","zh"],"我们可以拍照。 / 我可以停车。","我们可以在这里拍照。 / 我可以在这里停车。"]]],["dürfen","3","l3-s12-b",[[["model","zh"],"我们可以拍照。 / 我可以停车。","我们可以在这里拍照。 / 我可以在这里停车。"],[["context","zh"],"两项信息：我们可以拍照。 / 我可以停车。","两项信息：我们可以在这里拍照。 / 我可以在这里停车。"]]],["empfehlen","3","l3-s05-a",[[["model","zh"],"我推荐你试试不加肉的沙拉。 / 你们推荐咖啡馆。","我推荐你试试不加肉的沙拉。 / 你们给我们推荐一家咖啡馆。"],[["context","zh"],"我推荐你试试不加肉的沙拉。 / 你们推荐咖啡馆。","我推荐你试试不加肉的沙拉。 / 你们给我们推荐一家咖啡馆。"]]],["empfehlen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我推荐你试试不加肉的沙拉。 / 我推荐这汤。","两项信息：我推荐你试试不加肉的沙拉。 / 我给你推荐这碗汤。"],[["objective","model","zh"],"我推荐你试试不加肉的沙拉。 / 我推荐这汤。","我推荐你试试不加肉的沙拉。 / 我给你推荐这碗汤。"]]],["empfehlen","3","l3-s11-b",[[["model","zh"],"我推荐你试试不加肉的沙拉。 / 我推荐这汤。","我推荐你试试不加肉的沙拉。 / 我给你推荐这碗汤。"],[["context","zh"],"两项信息：我推荐你试试不加肉的沙拉。 / 我推荐这汤。","两项信息：我推荐你试试不加肉的沙拉。 / 我给你推荐这碗汤。"]]],["empfehlen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我推荐你试试不加肉的沙拉。 / 我们推荐车站旁的酒店。","两项信息：我推荐你试试不加肉的沙拉。 / 我们给你们推荐火车站旁的那家酒店。"],[["objective","model","zh"],"我推荐你试试不加肉的沙拉。 / 我们推荐车站旁的酒店。","我推荐你试试不加肉的沙拉。 / 我们给你们推荐火车站旁的那家酒店。"]]],["empfehlen","3","l3-s12-b",[[["model","zh"],"我推荐你试试不加肉的沙拉。 / 我们推荐车站旁的酒店。","我推荐你试试不加肉的沙拉。 / 我们给你们推荐火车站旁的那家酒店。"],[["context","zh"],"两项信息：我推荐你试试不加肉的沙拉。 / 我们推荐车站旁的酒店。","两项信息：我推荐你试试不加肉的沙拉。 / 我们给你们推荐火车站旁的那家酒店。"]]],["enden","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我以提问结束。 / 我们以游戏结束。","两项信息：我以提问结束。 / 我们今天以游戏结束。"],[["objective","model","zh"],"我以提问结束。 / 我们以游戏结束。","我以提问结束。 / 我们今天以游戏结束。"]]],["enden","3","l3-s11-b",[[["model","zh"],"我以提问结束。 / 我们以游戏结束。","我以提问结束。 / 我们今天以游戏结束。"],[["context","zh"],"两项信息：我以提问结束。 / 我们以游戏结束。","两项信息：我以提问结束。 / 我们今天以游戏结束。"]]],["enden","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们以游戏结束。 / 我以提问结束。","两项信息：我们今天以游戏结束。 / 我以提问结束。"],[["objective","model","zh"],"我们以游戏结束。 / 我以提问结束。","我们今天以游戏结束。 / 我以提问结束。"]]],["enden","3","l3-s12-b",[[["model","zh"],"我们以游戏结束。 / 我以提问结束。","我们今天以游戏结束。 / 我以提问结束。"],[["context","zh"],"两项信息：我们以游戏结束。 / 我以提问结束。","两项信息：我们今天以游戏结束。 / 我以提问结束。"]]],["erklären","3","l3-s05-a",[[["model","zh"],"昨天诺拉给大家讲解了这个游戏。 / 你们解释计划。","昨天诺拉给大家讲解了这个游戏。 / 你们给我们解释这个计划。"],[["context","zh"],"昨天诺拉给大家讲解了这个游戏。 / 你们解释计划。","昨天诺拉给大家讲解了这个游戏。 / 你们给我们解释这个计划。"]]],["erklären","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我解释单词。 / 我们讲解游戏。","两项信息：我给你解释这个词。 / 我们给你们讲解这个游戏。"],[["objective","model","zh"],"我解释单词。 / 我们讲解游戏。","我给你解释这个词。 / 我们给你们讲解这个游戏。"]]],["erklären","3","l3-s11-b",[[["model","zh"],"我解释单词。 / 我们讲解游戏。","我给你解释这个词。 / 我们给你们讲解这个游戏。"],[["context","zh"],"两项信息：我解释单词。 / 我们讲解游戏。","两项信息：我给你解释这个词。 / 我们给你们讲解这个游戏。"]]],["erklären","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们讲解游戏。 / 我解释单词。","两项信息：我们给你们讲解这个游戏。 / 我给你解释这个词。"],[["objective","model","zh"],"我们讲解游戏。 / 我解释单词。","我们给你们讲解这个游戏。 / 我给你解释这个词。"]]],["erklären","3","l3-s12-b",[[["model","zh"],"我们讲解游戏。 / 我解释单词。","我们给你们讲解这个游戏。 / 我给你解释这个词。"],[["context","zh"],"两项信息：我们讲解游戏。 / 我解释单词。","两项信息：我们给你们讲解这个游戏。 / 我给你解释这个词。"]]],["erlauben","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我准许休息。 / 我们屋里不许有狗。","两项信息：我允许你休息一下。 / 我们屋里不许有狗。"],[["objective","model","zh"],"我准许休息。 / 我们屋里不许有狗。","我允许你休息一下。 / 我们屋里不许有狗。"]]],["erlauben","3","l3-s11-b",[[["model","zh"],"我准许休息。 / 我们屋里不许有狗。","我允许你休息一下。 / 我们屋里不许有狗。"],[["context","zh"],"两项信息：我准许休息。 / 我们屋里不许有狗。","两项信息：我允许你休息一下。 / 我们屋里不许有狗。"]]],["erlauben","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们屋里不许有狗。 / 我准许休息。","两项信息：我们屋里不许有狗。 / 我允许你休息一下。"],[["objective","model","zh"],"我们屋里不许有狗。 / 我准许休息。","我们屋里不许有狗。 / 我允许你休息一下。"]]],["erlauben","3","l3-s12-b",[[["model","zh"],"我们屋里不许有狗。 / 我准许休息。","我们屋里不许有狗。 / 我允许你休息一下。"],[["context","zh"],"两项信息：我们屋里不许有狗。 / 我准许休息。","两项信息：我们屋里不许有狗。 / 我允许你休息一下。"]]],["fliegen","2","l2-s11-a",[[["answers"],["Heute fliege ich von Köln nach Hause."],["Heute fliege ich von Köln nach Hause.","Heute fliege ich von Köln nachhause."]]]],["fliegen","2","l2-s12-a",[[["answers"],["Wir fliegen morgen nach Hause."],["Wir fliegen morgen nach Hause.","Wir fliegen morgen nachhause."]]]],["fliegen","2","l2-s07-b",[[["answers"],["Heute fliege ich von Köln nach Hause."],["Heute fliege ich von Köln nach Hause.","Heute fliege ich von Köln nachhause."]]]],["freuen","2","l2-s11-a",[[["model","zh"],"收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"]]],["freuen","2","l2-s10-b",[[["model","zh"],"收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"],[["context","zh"],"收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"]]],["freuen","3","l3-s04-a",[[["model","zh"],"收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"],[["context","zh"],"收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"]]],["glauben","2","l2-s04-a",[[["context","de"],"Glaubst du , dass es heute regnet?","Glaubst du, dass es heute regnet?"]]],["glauben","2","l2-s03-b",[[["context","de"],"Glaube ich , dass der Bus gleich kommt?","Glaube ich, dass der Bus gleich kommt?"]]],["glauben","3","l3-s03-a",[[["answers"],["In diesem Beispiel glauben wir , dass der Bus gleich kommt."],["In diesem Beispiel glauben wir, dass der Bus gleich kommt."]],[["model","de"],"In diesem Beispiel glauben wir , dass der Bus gleich kommt.","In diesem Beispiel glauben wir, dass der Bus gleich kommt."],[["context","de"],"Glaube ich , dass der Bus gleich kommt?","Glaube ich, dass der Bus gleich kommt?"]]],["glauben","3","l3-s01-b",[[["answers"],["In diesem Beispiel glaubt ihr , dass es heute regnet."],["In diesem Beispiel glaubt ihr, dass es heute regnet."]],[["model","de"],"In diesem Beispiel glaubt ihr , dass es heute regnet.","In diesem Beispiel glaubt ihr, dass es heute regnet."],[["context","de"],"Glaubst du , dass es heute regnet?","Glaubst du, dass es heute regnet?"]]],["kennenlernen","3","l3-s05-a",[[["model","zh"],"旅行中，我认识了两位友善的人。 / 米娅在聚会上认识邻居。","旅行中，我认识了两位友善的人。 / 米娅在聚会上认识我们的邻居。"],[["context","zh"],"旅行中，我认识了两位友善的人。 / 米娅在聚会上认识邻居。","旅行中，我认识了两位友善的人。 / 米娅在聚会上认识我们的邻居。"]]],["kochen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我先把水烧开。 / 我煮米饭。","两项信息：我先把水烧开。 / 我今天煮米饭。"],[["objective","model","zh"],"我先把水烧开。 / 我煮米饭。","我先把水烧开。 / 我今天煮米饭。"]]],["kochen","3","l3-s11-b",[[["model","zh"],"我先把水烧开。 / 我煮米饭。","我先把水烧开。 / 我今天煮米饭。"],[["context","zh"],"两项信息：我先把水烧开。 / 我煮米饭。","两项信息：我先把水烧开。 / 我今天煮米饭。"]]],["kriegen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我收到包裹。 / 我们得到靠窗的桌子。","两项信息：我今天收到一个包裹。 / 我们在这里得到一张靠窗的桌子。"],[["objective","model","zh"],"我收到包裹。 / 我们得到靠窗的桌子。","我今天收到一个包裹。 / 我们在这里得到一张靠窗的桌子。"]]],["kriegen","3","l3-s11-b",[[["model","zh"],"我收到包裹。 / 我们得到靠窗的桌子。","我今天收到一个包裹。 / 我们在这里得到一张靠窗的桌子。"],[["context","zh"],"两项信息：我收到包裹。 / 我们得到靠窗的桌子。","两项信息：我今天收到一个包裹。 / 我们在这里得到一张靠窗的桌子。"]]],["kriegen","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们得到靠窗的桌子。 / 我收到包裹。","两项信息：我们在这里得到一张靠窗的桌子。 / 我今天收到一个包裹。"],[["objective","model","zh"],"我们得到靠窗的桌子。 / 我收到包裹。","我们在这里得到一张靠窗的桌子。 / 我今天收到一个包裹。"]]],["kriegen","3","l3-s12-b",[[["model","zh"],"我们得到靠窗的桌子。 / 我收到包裹。","我们在这里得到一张靠窗的桌子。 / 我今天收到一个包裹。"],[["context","zh"],"两项信息：我们得到靠窗的桌子。 / 我收到包裹。","两项信息：我们在这里得到一张靠窗的桌子。 / 我今天收到一个包裹。"]]],["laufen","2","l2-s12-a",[[["answers"],["Wir laufen zusammen nach Hause."],["Wir laufen zusammen nach Hause.","Wir laufen zusammen nachhause."]]]],["legen","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我把钥匙放到碗里。 / 我把手机放到桌上。","两项信息：我把钥匙放到碗里。 / 我把自己的手机放到桌上。"],[["objective","model","zh"],"我把钥匙放到碗里。 / 我把手机放到桌上。","我把钥匙放到碗里。 / 我把自己的手机放到桌上。"]]],["legen","3","l3-s11-b",[[["model","zh"],"我把钥匙放到碗里。 / 我把手机放到桌上。","我把钥匙放到碗里。 / 我把自己的手机放到桌上。"],[["context","zh"],"两项信息：我把钥匙放到碗里。 / 我把手机放到桌上。","两项信息：我把钥匙放到碗里。 / 我把自己的手机放到桌上。"]]],["lieben","2","l2-s01-a",[[["model","zh"],"喜爱巧克力。","孩子们喜爱巧克力。"],[["context","zh"],"喜爱巧克力。","孩子们喜爱巧克力。"]]],["lieben","2","l2-s08-b",[[["model","zh"],"喜爱巧克力。","孩子们喜爱巧克力。"],[["context","zh"],"喜爱巧克力。","孩子们喜爱巧克力。"]]],["lieben","3","l3-s06-a",[[["model","zh"],"爱她的狗。 / 孩子们喜爱巧克力。","米娅爱自己的狗。 / 孩子们喜爱巧克力。"],[["context","zh"],"爱她的狗。 / 孩子们喜爱巧克力。","米娅爱自己的狗。 / 孩子们喜爱巧克力。"]]],["mitbringen","2","l2-s12-a",[[["model","zh"],"尼尔斯和莱娅今天带一个蛋糕来野餐。","尼尔斯和莱娅带一个蛋糕来。"]]],["mitbringen","2","l2-s08-b",[[["model","zh"],"尼尔斯和莱娅今天带一个蛋糕来野餐。","尼尔斯和莱娅带一个蛋糕来。"],[["context","zh"],"尼尔斯和莱娅今天带一个蛋糕来野餐。","尼尔斯和莱娅带一个蛋糕来。"]]],["mitbringen","3","l3-s07-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["mitbringen","3","l3-s08-a",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["rad-fahren","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["regnen","3","l3-s07-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["regnen","3","l3-s08-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["reparieren","3","l3-s11-a",[[["objective","context","zh"],"两项信息：我修自行车。 / 我们修收音机。","两项信息：我修自己的自行车。 / 我们修收音机。"],[["objective","model","zh"],"我修自行车。 / 我们修收音机。","我修自己的自行车。 / 我们修收音机。"]]],["reparieren","3","l3-s11-b",[[["model","zh"],"我修自行车。 / 我们修收音机。","我修自己的自行车。 / 我们修收音机。"],[["context","zh"],"两项信息：我修自行车。 / 我们修收音机。","两项信息：我修自己的自行车。 / 我们修收音机。"]]],["reparieren","3","l3-s12-a",[[["objective","context","zh"],"两项信息：我们修收音机。 / 我修自行车。","两项信息：我们修收音机。 / 我修自己的自行车。"],[["objective","model","zh"],"我们修收音机。 / 我修自行车。","我们修收音机。 / 我修自己的自行车。"]]],["reparieren","3","l3-s12-b",[[["model","zh"],"我们修收音机。 / 我修自行车。","我们修收音机。 / 我修自己的自行车。"],[["context","zh"],"两项信息：我们修收音机。 / 我修自行车。","两项信息：我们修收音机。 / 我修自己的自行车。"]]],["scheinen","3","l3-s08-course",[[["rubric"],[{"de":"Nenne beide gehörten Angaben und ordne sie richtig zu.","zh":"正确写出并对应两段听到的信息。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}],[{"de":"Nenne alle gehörten Angaben und ordne sie richtig zu.","zh":"准确写出所有听到的信息，并正确对应。"},{"de":"Nutze das verlangte Antwortformat.","zh":"使用要求的答题格式。"}]]]],["sollen","2","l2-s08-b",[[["answers"],["Die Kinder sollen nach Hause gehen."],["Die Kinder sollen nach Hause gehen.","Die Kinder sollen nachhause gehen."]]]],["tun","2","l2-s11-a",[[["answers"],["Mira tut heute etwas für ihre Gesundheit; sie geht zu Fuß nach Hause."],["Mira tut heute etwas für ihre Gesundheit; sie geht zu Fuß nach Hause.","Mira tut heute etwas für ihre Gesundheit; sie geht zu Fuß nachhause."]]]],["wissen","2","l2-s04-a",[[["context","de"],"Weißt du , wann der Bus kommt?","Weißt du, wann der Bus kommt?"]]],["wissen","2","l2-s03-b",[[["context","de"],"Weiß ich , wo das Café ist?","Weiß ich, wo das Café ist?"]]],["wissen","3","l3-s03-a",[[["answers"],["In diesem Beispiel wissen wir , wo das Café ist."],["In diesem Beispiel wissen wir, wo das Café ist."]],[["model","de"],"In diesem Beispiel wissen wir , wo das Café ist.","In diesem Beispiel wissen wir, wo das Café ist."],[["context","de"],"Weiß ich , wo das Café ist?","Weiß ich, wo das Café ist?"]]],["wissen","3","l3-s01-b",[[["answers"],["In diesem Beispiel wisst ihr , wann der Bus kommt."],["In diesem Beispiel wisst ihr, wann der Bus kommt."]],[["model","de"],"In diesem Beispiel wisst ihr , wann der Bus kommt.","In diesem Beispiel wisst ihr, wann der Bus kommt."],[["context","de"],"Weißt du , wann der Bus kommt?","Weißt du, wann der Bus kommt?"]]],["wollen","2","l2-s07-b",[[["answers"],["Ich will heute zu Hause bleiben."],["Ich will heute zu Hause bleiben.","Ich will heute zuhause bleiben."]]]]];
const r4Sources=[[2,"dürfen|U|darf,darfst,darf,dürfen,dürft,dürfen|Ich ~ hier parken.§Du ~ jetzt gehen.§Das Kind ~ heute länger wach bleiben.§Wir ~ hier Fotos machen.§Ihr ~ eure Fahrräder hier lassen.§Die Kinder ~ draußen spielen.|我可以在这里停车§你可以走了§孩子可晚睡§我们可以拍照§你们可以把自己的自行车放在这里§孩子们可以在外面玩","dürfen|U|darf,darfst,darf,dürfen,dürft,dürfen|Ich ~ hier parken.§Du ~ jetzt gehen.§Das Kind ~ heute länger wach bleiben.§Wir ~ hier Fotos machen.§Ihr ~ eure Fahrräder hier lassen.§Die Kinder ~ draußen spielen.|我可以在这里停车§你可以走了§孩子今天可以晚一点睡§我们可以在这里拍照§你们可以把自己的自行车放在这里§孩子们可以在外面玩"],[3,"lieben|R|liebe,liebst,liebt,lieben,liebt,lieben|Ich ~ Musik.§Du ~ den Sommer.§Mia ~ ihren Hund.§Wir ~ Pizza.§Ihr ~ dieses Lied.§Die Kinder ~ Schokolade.|我喜爱音乐§你喜爱夏天§米娅爱自己的狗§我们喜爱比萨§你们喜爱这首歌§喜爱巧克力","lieben|R|liebe,liebst,liebt,lieben,liebt,lieben|Ich ~ Musik.§Du ~ den Sommer.§Mia ~ ihren Hund.§Wir ~ Pizza.§Ihr ~ dieses Lied.§Die Kinder ~ Schokolade.|我喜爱音乐§你喜爱夏天§米娅爱自己的狗§我们喜爱比萨§你们喜爱这首歌§孩子们喜爱巧克力"]];
const r4Vertiefung=[["dürfen",5,"Sie dürfen hier nicht hinein.","您不能进去。","这里您不能进去。"],["freuen",3,"Das Paket ist schon da. Ich freue mich über das Geschenk.","收到这份礼物，我很高兴。","包裹已经到了。我很高兴收到这份礼物。"],["mitbringen",1,"Nils und Lea bringen einen Kuchen mit.","尼尔斯和莱娅今天带一个蛋糕来野餐。","尼尔斯和莱娅带一个蛋糕来。"]];

function beforeR4(){
  const restored=JSON.parse(JSON.stringify(bank));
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
    const raw=sourceBeforeR4(n,read('v17-source/batch-'+n+'.txt'));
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
    ['schicken','l3-s06-a','main','你们把地址发给我们。 / 孩子们给自己的奶奶寄一张卡片。']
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
  assert.equal(digest(read('verb-levels-v1.json')),'7181dde062925b55eed6aa62b18ee989f053d4fd5835b2dd3f5f55b24418e8c6');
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
  const extra=JSON.parse(read('verb-vertiefung-v1.json'));
  assert.equal(digest(read('verb-vertiefung-v1.json')),'a0a63a00f93c6929aeb8be8cca4c698a72bedfcc2e81bd3f0ffbfca96c27121a');
  for(const [v,slot,de,before,after] of r4Vertiefung){
    const item=extra.find(e=>e.verbId===v).items.find(x=>x.slot===slot);
    assert.equal(item.modelDe,de);assert.equal(item.modelZh,after);item.modelZh=before;
  }
  assert.equal(digest(JSON.stringify(extra)+'\n'),'29ed62c8ef6c7c8ec6534901ea92ea8ab8442a50b447690d62483b83cea32229');
  assert.equal(digest(read('v17-source/batch-2.txt')),'dfe1158e7c0118f1bc98052f8a13f5927021d5a4af55d116b936c5d5a9220781');
  assert.equal(digest(read('v17-source/batch-3.txt')),'7d2949ec0b416fb235005b26817a6a9af8a6d7732afb642e9d5805aa508576a7');
});
