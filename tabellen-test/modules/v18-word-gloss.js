/**
 * Sentence-specific glosses precede the base card/word glossary when separable
 * particles, polysemy or grammar make the otherwise available gloss misleading.
 * No machine translation or reverse inference from a full sentence translation.
 */
const bySentence = new Map(`Der Zug fährt um acht Uhr ab.|fährt:发车（fährt … ab 合起来表示“出发”）|um:在（几点）|ab:abfahren 的可分前缀
Ich fliege morgen früh ab.|fliege:乘飞机出发（与 ab 连用）|ab:abfliegen 的可分前缀
Das Flugzeug fliegt gleich ab.|fliegt:起飞（与 ab 连用）|ab:abfliegen 的可分前缀
Ich gebe den Schlüssel ab.|gebe:交上（与 ab 连用）|ab:abgeben 的可分前缀
Er gibt das Paket heute ab.|gibt:交上（与 ab 连用）|ab:abgeben 的可分前缀
Ich hole dich am Bahnhof ab.|hole:接（某人，与 ab 连用）|ab:abholen 的可分前缀
Mia holt ihr Kind um vier Uhr ab.|holt:接（某人，与 ab 连用）|ab:abholen 的可分前缀|ihr:她的
Ich fahre jeden Tag Rad.|fahre:骑（自行车，与 Rad 连用）|rad:自行车
Er fährt am Sonntag Rad.|fährt:骑（自行车，与 Rad 连用）|rad:自行车
Ich steige am Bahnhof aus.|steige:下车（与 aus 连用）|aus:aussteigen 的可分前缀
Ich fülle das Formular aus.|fülle:填写（与 aus 连用）|aus:ausfüllen 的可分前缀
Mia füllt den Zettel zu Hause aus.|füllt:填写（与 aus 连用）|aus:ausfüllen 的可分前缀
Ich mache den Fernseher aus.|mache:关掉（与 aus 连用）|aus:ausmachen 的可分前缀
Er macht das Radio aus.|macht:关掉（与 aus 连用）|aus:ausmachen 的可分前缀
Ich sehe auf dem Foto müde aus.|sehe:看起来（与 aus 连用）|aus:aussehen 的可分前缀
Das Brot sieht lecker aus.|sieht:看起来（与 aus 连用）|aus:aussehen 的可分前缀
Ich ziehe meine Schuhe aus.|ziehe:脱掉（与 aus 连用）|aus:ausziehen 的可分前缀
Das Kind zieht seine Jacke aus.|zieht:脱掉（与 aus 连用）|aus:ausziehen 的可分前缀
Ich mache das Licht an.|mache:打开（与 an 连用）|an:anmachen 的可分前缀
Er macht die Lampe an.|macht:打开（与 an 连用）|an:anmachen 的可分前缀
Ich komme heute in Berlin an.|komme:到达（与 an 连用）|an:ankommen 的可分前缀
Der Zug kommt gleich an.|kommt:到达（与 an 连用）|an:ankommen 的可分前缀
Ich ziehe mich jetzt an.|ziehe:穿衣（与 an 连用）|an:anziehen 的可分前缀
Das Kind zieht sich allein an.|zieht:穿衣（与 an 连用）|an:anziehen 的可分前缀
Ich ziehe nächste Woche nach Bonn um.|ziehe:搬家（与 um 连用）|um:umziehen 的可分前缀
Lena zieht in eine größere Wohnung um.|zieht:搬家（与 um 连用）|um:umziehen 的可分前缀
Ich stelle mich kurz vor.|stelle:介绍（与 vor 连用）|vor:vorstellen 的可分前缀
Anna stellt sich im Kurs vor.|stellt:介绍（与 vor 连用）|vor:vorstellen 的可分前缀
Ich frage Anna nach dem Weg.|weg:路
Ich kenne den Weg zum Bahnhof.|weg:路`.split('\n').map(row=>{
  const [sentence,...items]=row.split('|');
  return [sentence,new Map(items.map(field=>field.split(':')))];
}));

export function contextualGloss(form, sentence) {
  return typeof form==='string'
    ? bySentence.get(sentence)?.get(form.normalize('NFC').toLocaleLowerCase('de-DE')) ?? null
    : null;
}
