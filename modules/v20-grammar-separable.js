// A1 topic: standalone grammar; no runtime imports or side effects.
const b=(de,zh)=>({de,zh});
const id=key=>'trennbar-'+key;
const choose=(key,de,zh,choices,correct,why,whyZh)=>({
 id:id(key),kind:'choose',prompt:b(de,zh),choices:choices.map(x=>Array.isArray(x)?b(...x):b(x,'')),correct,explain:b(why,whyZh)
});
const order=(key,de,zh,tokens,answers,why,whyZh)=>({
 id:id(key),kind:'order',prompt:b(de,zh),tokens,answers:Array.isArray(answers)?answers:[answers],explain:b(why,whyZh)
});
const write=(key,de,zh,answers,why,whyZh)=>({
 id:id(key),kind:'write',prompt:b(de,zh),answers:Array.isArray(answers)?answers:[answers],explain:b(why,whyZh)
});
const listen=(key,de,zh,choices,correct,why,whyZh,hash,text)=>({
 ...choose(key,de,zh,choices,correct,why,whyZh),listen:{clip:'audio/'+hash+'.mp3',text}
});
const section=(id,de,zh,rule,examples)=>({id,de,zh,rule,examples});
export const separableTopic={
 id:'trennbare-verben',standalone:true,de:'Trennbare Verben',zh:'可分动词',
 searchTerms:['trennbar','untrennbar','nicht trennbar','Vorsilbe','Präfix','Praefix','Verbzusatz','Satzklammer','aufstehen','anmelden','abholen','anrufen','可分动词','不可分动词','前缀','动词框架'],
 relatedVerbIds:['aufstehen','anrufen','anmelden','abholen','einkaufen','ausfüllen','ankommen','verstehen','bezahlen','besuchen'],
 relatedTopicIds:['personalpronomen','bitten','modal','aussage','ja-nein','w-fragen'],
 lead:b('Wo steht das an? Vergleiche „Ich melde dich an“ mit „Ich möchte dich anmelden“.','an 放在哪里？比较“我给你报名”和“我想给你报名”的两种德语说法。'),
 contrast:[
  {de:'Ich melde dich an.',zh:'我给你报名。',focus:'an.',focusZh:'报名'},
  {de:'Ich möchte dich anmelden.',zh:'我想给你报名。',focus:'anmelden.',focusZh:'想'}
 ],
 summary:b('Im einfachen Hauptsatz steht bei einem trennbaren Verb die gebeugte Form links und der Verbzusatz am Ende: Ich stehe früh auf. Nach einem Modalverb bleibt der Infinitiv zusammen: Ich muss früh aufstehen.','在简单主句里，可分动词的变位部分靠前，前缀放在句末：Ich stehe früh auf。情态动词后用完整的不定式，不拆开：Ich muss früh aufstehen。'),
 why:b('Zusammen bilden gebeugtes Verb und Verbzusatz die Satzklammer: „Heute [ruft] Ben seine Oma [an].“ Die gebeugte Form steht an zweiter Satzgliedstelle, nicht unbedingt als zweites Wort.','变位动词和分离的前缀构成“动词框架”：Heute [ruft] Ben seine Oma [an]。变位部分位于第二个句子成分的位置，不一定是第二个单词。'),
 trap:b('Lerne die Trennbarkeit mit dem einzelnen Verb. Be-, ent-, er-, ver- und zer- sind in den hier geübten Verben untrennbar. Zusätze wie über- oder um- können je nach Verb und Bedeutung unterschiedlich funktionieren; eine Liste allein reicht nicht.','请和每个动词一起记它是否可分。本课所举动词中的 be-、ent-、er-、ver- 和 zer- 不分开。über-、um- 等有时因动词和含义而异，不能只看一张前缀表。'),
 lessonSections:[
  section('vorsilben','1. Trennbar oder nicht?','1. 可分还是不可分？',
   b('In aufstehen, anrufen, abholen, ausgehen, einkaufen und mitkommen ist der erste Teil trennbar und im Infinitiv betont. In bezahlen, erklären, verstehen, entschuldigen und zerbrechen bleibt die Vorsilbe am Verb. Die Betonung hilft, aber lerne das Wort als Ganzes.','在 aufstehen、anrufen、abholen、ausgehen、einkaufen 和 mitkommen 中，第一个部分可分，在不定式中重读。bezahlen、erklären、verstehen、entschuldigen 和 zerbrechen 的前缀不分开。重音有助于判断，最好把每个词整体记住。'),
   [b('abholen → Ich hole dich ab.','我去接你。'),b('bezahlen → Ich bezahle die Rechnung.','我付账。')]),
  section('aussage','2. Aussage','2. 陈述句',
   b('Bei einem einfachen Aussagesatz ist ein Platz vor dem gebeugten Verb besetzt. Davor kann das Subjekt oder z. B. eine Zeitangabe stehen. Der Verbzusatz steht am Ende des einfachen Hauptsatzes.','简单陈述句中，变位动词前有一个句子成分，可以是主语，也可以是时间等成分。可分前缀放在句末。'),
   [b('Mia kauft heute ein.','米娅今天去采购。'),b('Am Samstag kauft Mia ein.','米娅周六去采购。')]),
  section('fragen','3. W-Frage und Ja/Nein-Frage','3. 疑问词问句和一般疑问句',
   b('Bei der W-Frage steht das Fragewort oder die Fragewortgruppe zuerst und danach das gebeugte Verb. Bei der Ja/Nein-Frage steht das gebeugte Verb zuerst. Der Zusatz bleibt am Ende.','在疑问词问句里，疑问词或疑问词短语在最前，紧接变位动词；在一般疑问句里，变位动词在最前。可分前缀都在句末。'),
   [b('Wann rufst du an?','你什么时候打电话？'),b('Rufst du heute an?','你今天打电话吗？')]),
  section('imperativ','4. Bitten mit du und Sie','4. 用 du 或 Sie 提出请求',
   b('Bei du steht die Befehlsform meist ohne du am Anfang: Ruf … an! Mit Sie folgt das höfliche Sie auf die Verbform: Rufen Sie … an! Der Zusatz steht wieder am Ende.','在 du 的祈使句里，通常省略 du，祈使形式放在开头：Ruf … an! 用敬称时，Sie 紧跟动词：Rufen Sie … an! 前缀仍在句末。'),
   [b('Mach bitte das Radio an!','请打开收音机！'),b('Füllen Sie bitte das Formular aus!','请您填写表格！')]),
  section('modal-pronomen','5. Modalverben und Pronomen','5. 情态动词和代词',
   b('Mit einem Modalverb wird dieses gebeugt, und der vollständige Infinitiv steht am Ende. In diesen Sätzen steht das Objektpronomen im Mittelfeld, vor dem Verbzusatz oder Infinitiv. Bei „Ich melde mich an“ meldet sich die sprechende Person selbst an; bei „Ich melde dich an“ wird die angesprochene Person angemeldet.','和情态动词连用时，情态动词变位，完整的不定式放在句末。在这些句子里，宾语代词放在句中，在分开的前缀或不定式之前。Ich melde mich an 表示给自己报名；Ich melde dich an 表示给对方报名。'),
   [b('Ich kann dich abholen.','我能去接你。'),b('Ich melde mich an. / Ich melde dich an.','我给自己报名。／我给你报名。'),b('Meldest du dich an?','你给自己报名吗？')])
 ],
 drills:[
 choose('prefix-auf','Welches Verb wird im einfachen Aussagesatz getrennt?','哪个动词在简单陈述句中要分开？',['aufstehen','verstehen','bezahlen'],0,'Aufstehen → Ich stehe auf. Die Vorsilben von verstehen und bezahlen bleiben am Verb.','aufstehen → Ich stehe auf；verstehen 和 bezahlen 的前缀不分开。'),
 choose('prefix-ab','Welches Wort gehört in die Lücke? „Ich hole dich morgen ___.“ (abholen)','根据 abholen 填空。含义：我明天去接你。',['an','ab','aus'],1,'Hol(e) und ab bilden zusammen das Verb abholen.','hole 与 ab 一起构成 abholen。'),
 choose('prefix-be','Welche Aussage ist richtig?','哪句正确？',['Mia zahlt die Rechnung be.','Mia be die Rechnung zahlt.','Mia bezahlt die Rechnung.'],2,'Be- ist in bezahlen untrennbar; die Form bezahlt bleibt zusammen.','bezahlen 的 be- 不可分，bezahlt 写在一起。'),
 choose('prefix-ver','Was passt zu „Wir verstehen dich“?','哪项对 Wir verstehen dich 的说明正确？',[['ver bleibt am Verb.','ver 留在动词上。'],['ver muss ans Satzende.','ver 必须放在句末。']],0,'In verstehen ist ver- untrennbar.','verstehen 的 ver- 不可分。'),
 choose('prefix-er','Welche Form gehört zu erklären? „Ben ___ mir die Aufgabe.“','哪一项是 erklären 的正确形式？',['klärt er','erklärt','er klärt'],1,'Erklären bleibt zusammen: Ben erklärt mir die Aufgabe.','erklären 不拆开：Ben erklärt mir die Aufgabe。'),
 choose('prefix-tone','Auf welcher Silbe liegt die Betonung im Infinitiv „aufstehen“?','aufstehen 的不定式重音在哪一部分？',['auf','steh','en'],0,'Auf- ist hier betont und wird im einfachen Hauptsatz getrennt.','这里 auf- 重读，在简单主句里可分。'),
 write('prefix-korr-ver','Korrigiere: „Ich stehe dich ver.“ Verwende verstehen und beginne mit „Ich“.','修改这个病句。请使用 verstehen，以 Ich 开头。','Ich verstehe dich.','Ver- bleibt mit stehe verbunden: verstehe.','ver- 与 stehe 连写成 verstehe。'),
 order('satz-tag','Ordne den Satz. Beginne mit „Am Samstag“.','请以 Am Samstag 开头排列句子。',['ein.','Mia','Am Samstag','kauft'],'Am Samstag kauft Mia ein.','„Am Samstag“ ist ein Satzglied. Danach kommt kauft; ein steht am Ende.','Am Samstag 是一个句子成分；其后是 kauft，ein 放句末。'),
 choose('satz-ankunft','Welcher Satz bedeutet: „公交车马上到“?','含义：公交车马上到。',['Der Bus kommt gleich an.','Der Bus ankommt gleich.','Der Bus kommt an gleich.'],0,'Kommt ist gebeugt; an steht in diesem einfachen Hauptsatz am Ende.','kommt 是变位部分，an 放在这个简单主句的末尾。'),
 order('satz-verb','Bilde eine Aussage. Beginne mit „Wir“.','请以 Wir 开头排列陈述句。',['aus.','Wir','das Formular','füllen'],'Wir füllen das Formular aus.','Füllen steht nach Wir. Aus schließt die Satzklammer.','füllen 紧跟 Wir；aus 在句末合上动词框架。'),
 write('satz-wechsle','Ändere „Ich stehe früh auf“ zu „Mia …“. Behalte früh.','把主语改为 Mia，保留 früh，写出完整句子。','Mia steht früh auf.','Für Mia brauchst du steht; auf bleibt am Ende.','Mia 对应 steht；auf 仍在句末。'),
 write('satz-korrektur','Korrigiere: „Wir einkaufen heute.“ Beginne mit „Wir“.','改正句子，以 Wir 开头。',['Wir kaufen heute ein.'],'Bei wir heißt es kaufen. Der Zusatz ein steht ganz hinten.','wir 对应 kaufen；前缀 ein 放在句末。'),
 choose('satz-anklicken','Welche Aussage ist richtig?','哪句正确？',['Ben an klickt den Link.','Ben anklickt den Link.','Ben klickt den Link an.'],2,'Anklicken wird hier getrennt: klickt … an.','anklicken 在这里要拆成 klickt … an。'),
 write('satz-stadt','Übersetze mit ankommen. Beginne mit „Heute“. „我们今天到柏林。“','请用 ankommen 翻译，以 Heute 开头。','Heute kommen wir in Berlin an.','Heute besetzt den ersten Platz. Dann folgen kommen und wir; an steht am Ende.','Heute 在首位，其后是 kommen 和 wir；an 在句末。'),
 order('frage-w','Bilde eine W-Frage. Beginne mit „Wann“.','以 Wann 开头组成疑问词问句。',['du','Wann','an?','rufst'],'Wann rufst du an?','Auf Wann folgt rufst, dann du; an steht vor dem Fragezeichen.','Wann 后面是 rufst，再是 du；an 位于问号前。'),
 order('frage-ja-nein','Bilde eine Ja/Nein-Frage. Verwende alle Teile.','用所有语块组成一般疑问句。',['aus?','ihr','Steigt','hier'],'Steigt ihr hier aus?','Ohne Fragewort steht Steigt zuerst. Aus bleibt am Ende.','没有疑问词时 Steigt 放最前；aus 仍在句末。'),
 write('frage-umform','Mache aus „Du holst Mia morgen ab“ eine Ja/Nein-Frage. Beginne mit „Holst“.','把陈述句变成一般疑问句，以 Holst 开头。',['Holst du Mia morgen ab?','Holst du morgen Mia ab?'],'Die Verbform Holst steht am Anfang, ab weiterhin am Ende.','变位形式 Holst 放最前，ab 仍放在句末。'),
 choose('frage-w-verb','Welche Frage ist richtig? „你几点起床？“','哪句正确？意思是“你几点起床？”',['Wann du aufstehst?','Um wie viel Uhr stehst du auf?','Um wie viel Uhr du stehst auf?'],1,'„Um wie viel Uhr“ ist hier das erste Satzglied. Danach steht stehst; auf kommt ans Ende.','Um wie viel Uhr 是一个句子成分。随后是 stehst，auf 放末尾。'),
 write('frage-ankunft','Frage nach dem Zeitpunkt: „Der Zug kommt um acht Uhr an“. Ersetze „um acht Uhr“ durch „Wann“.','询问到达时间，把 um acht Uhr 换成 Wann。','Wann kommt der Zug an?','W-Frage: Wann + kommt + der Zug + an.','疑问词问句的顺序是 Wann + kommt + der Zug + an。'),
 choose('frage-nicht-trennen','Welche Ja/Nein-Frage mit verstehen passt?','哪一个用 verstehen 的一般疑问句正确？',['Stehst du mich ver?','Ver du verstehst mich?','Verstehst du mich?'],2,'Verstehst bleibt zusammen und steht in der Ja/Nein-Frage zuerst.','Verstehst 不拆开；在一般疑问句中放最前。'),
 choose('bitte-du-an','Ihr sagt du zueinander. Wähle den du-Imperativ für „请给我打电话“.','你们互相用 du 称呼。请选择对应“请给我打电话”的祈使句。',['Anruf mich bitte!','Ruf mich bitte an!','Rufst du mich bitte an!'],1,'Im geübten du-Imperativ steht Ruf ohne du vorne, an am Ende.','本题要求用 du 的祈使句：Ruf 在句首，不加 du，an 在句末。'),
 choose('bitte-sie-aus','Welche direkte Aufforderung an eine Kundin ist höflich mit Sie formuliert?','对女顾客说话，哪句用敬称 Sie？',['Füllen Sie bitte das Formular aus.','Füll bitte das Formular aus.','Sie füllst bitte das Formular aus.'],0,'Füllen Sie ist hier die höfliche Aufforderung. Aus steht am Ende.','Füllen Sie 是礼貌的祈使形式；aus 放在末尾。'),
 order('bitte-du-schuhe','Ordne eine Bitte an einen Freund. Beginne mit „Zieh“.','请以 Zieh 开头，排列对朋友说的请求。',['die Schuhe','Zieh','aus!','bitte'],['Zieh bitte die Schuhe aus!','Zieh die Schuhe bitte aus!'],'Hier ist Zieh die Form für du. Der Zusatz aus folgt am Schluss.','这里 Zieh 是对 du 的祈使形式；aus 在句末。'),
 write('bitte-sie-umform','Bitte höflich mit Sie: „Ruf mich bitte an!“ Beginne mit „Rufen“.','把请求改为使用敬称 Sie 的形式，以 Rufen 开头。',['Rufen Sie mich bitte an!','Rufen Sie bitte mich an!'],'Die höfliche Form ist Rufen Sie; an bleibt am Ende.','敬称形式是 Rufen Sie；an 仍在句末。'),
 write('bitte-du-korrektur','Korrigiere: „Ausfüll bitte das Formular!“ Mit du, beginne mit „Füll“.','修改病句，用 du 的祈使形式，以 Füll 开头。',['Füll bitte das Formular aus!','Fülle bitte das Formular aus!','Füll das Formular bitte aus!','Fülle das Formular bitte aus!'],'Du kannst Füll oder Fülle sagen. Aus steht am Ende.','Füll 和 Fülle 都可以；aus 放末尾。'),
 order('bitte-sie-link','Bitte jemanden höflich, einen Link anzuklicken. Beginne mit „Klicken“.','请礼貌地请对方点击链接，以 Klicken 开头。',['bitte','Klicken','an.','Sie','den Link'],['Klicken Sie bitte den Link an.','Klicken Sie den Link bitte an.'],'Auf Klicken folgt das höfliche Sie. An beendet die Aufforderung.','Klicken 后紧跟敬称 Sie，an 位于句末。'),
 choose('modal-moechte','Welche Fassung bedeutet „我想给你报名“?','哪句意思是“我想给你报名”？',['Ich möchte dich melden an.','Ich anmelde dich möchte.','Ich möchte dich anmelden.'],2,'Möchte ist die veränderte Form vorne. Der Infinitiv anmelden steht ungetrennt am Ende.','möchte 是靠前的变位形式；完整的不定式 anmelden 放在句末。'),
 order('modal-kann','Ordne den Satz. Beginne mit „Ich“: „我能去接你“。','以 Ich 开头排列“我能去接你”。',['dich','abholen.','Ich','kann'],'Ich kann dich abholen.','Nach kann bleibt der Infinitiv abholen zusammen.','kann 后的不定式 abholen 不拆开。'),
 write('modal-muss','Ergänze müssen: „Ich stehe um sieben Uhr auf.“ Beginne mit „Ich muss“.','加入 müssen，以 Ich muss 开头，保留时间。','Ich muss um sieben Uhr aufstehen.','Muss wird gebeugt; aufstehen steht zusammen am Ende.','muss 变位；完整的 aufstehen 放在句末。'),
 choose('pronom-dich','Was sagst du, wenn du eine andere Person anmeldest, mit der du gerade sprichst?','如果你要给正在和你说话的对方报名，应说什么？',['Ich melde dich an.','Ich melde mich an.','Ich melde sich an.'],0,'Dich bezeichnet die angesprochene Person. Mich wäre die sprechende Person selbst.','dich 指对方，mich 则指说话者自己。'),
 write('pronom-mich-korr','Korrigiere: „Ich anmelde mich.“ Gemeint ist: Ich selbst nehme teil.','修改病句。意思是我给自己报名。','Ich melde mich an.','Melde und an gehören zusammen. Mich bezieht sich auf das Subjekt ich.','melde 和 an 是同一个动词的两部分。mich 回指主语 ich。'),
 order('pronom-frage','Frage einen Freund, ob er sich selbst anmeldet. Beginne mit „Meldest“.','问朋友是否给他自己报名。以 Meldest 开头。',['dich','Meldest','an?','du'],'Meldest du dich an?','In dieser Frage folgt dich auf du und der Zusatz an steht am Ende.','这句话中 dich 跟在 du 后面，an 放在句末。'),
 listen('hoer-zeit','Hör zu. Welche Aussage beschreibt die gehörte Verbform richtig?','听录音，选出正确描述录音动词结构的一项。',[['stehst … auf','你起床：第二人称单数'],['steht … auf','他或她起床：第三人称单数'],['musst … aufstehen','你必须起床：带情态动词']],0,'Du hörst stehst und am Ende auf.','听到的是 stehst，句末是 auf。录音说的是起床，不是出发。','17a92ea15007e5d41e1ea5ed','Am Sonntag stehst du erst gegen zehn auf.'),
 listen('hoer-kurs','Hör zu. Um welche Art Kurs geht es?','听录音。说的是哪种课程？',[['Schwimmkurs','游泳课'],['Kochkurs','烹饪课'],['Deutschkurs','德语课']],0,'Du hörst „für den Schwimmkurs“. Die Frage trennt meldest und an.','听到的是 für den Schwimmkurs。问句中 meldest 和 an 分开。','ba0b02c4a1ed7c79f6e08e47','Wo meldest du dich für den Schwimmkurs an?'),
 listen('hoer-lampe','Hör zu. Was soll die angesprochene Person tun?','听录音。对方要做什么？',[['Die Lampe anmachen.','开灯。'],['Die Lampe ausmachen.','关灯。'],['Das Radio ausmachen.','关收音机。']],1,'„Machen Sie … aus“ ist die höfliche Bitte, etwas auszuschalten.','Machen Sie … aus 是礼貌地请对方关闭某物。','f0d9e930196a8b0d84390c94','Machen Sie bitte die Lampe aus.'),
 listen('hoer-gleis','Hör zu. Von welchem Gleis fährt der Zug ab?','听录音。火车从几号站台出发？',[['Gleis sieben','七号站台'],['Gleis neun','九号站台'],['Gleis acht','八号站台']],1,'Du hörst „von Gleis neun“. Das Verb lautet abfahren; im Satz steht fährt … ab.','听到的是 von Gleis neun。动词 abfahren 在句中拆成 fährt … ab。','af8fcd2636b7474e1b66f76b','Unser Zug fährt von Gleis neun ab.'),
 listen('hoer-radio','Hör zu. Welche beiden Wörter bilden im gehörten Satz das trennbare Verb?','听录音。哪两个词一起构成句中的可分动词？',['mache … an','möchte … hören','mache … aus'],2,'Du hörst mache und am Ende aus: ausmachen.','听到的是 mache，句末是 aus；合起来是不定式 ausmachen。','280fa5169968ba3517c733aa','Ich mache das Radio aus.'),
 listen('hoer-bahn','Hör zu. Wo wird um das Abholen gebeten?','听录音。对方请求去哪里接自己？',[['Am Bahnsteig.','站台上。'],['Vor dem Hotel.','旅馆前。'],['Am Flughafen.','机场。']],0,'Du hörst „am Bahnsteig“. Nach Kannst steht der volle Infinitiv abholen am Ende.','听到的是 am Bahnsteig。Kannst 变位，完整不定式 abholen 放在句末。','30d0ce3c6a24dbd845a86583','Kannst du mich um acht am Bahnsteig abholen?'),
 listen('hoer-bus','Hör zu. Wo steigen die Personen aus?','听录音。他们在哪里下车？',[['Am Rathaus.','市政厅。'],['Am Hauptbahnhof.','中央火车站。'],['Am Museum.','博物馆。']],0,'Du hörst „Am Rathaus“. Das Verb aussteigen wird im Satz als steigen … aus getrennt.','听到的是 Am Rathaus。aussteigen 在句中拆成 steigen … aus。','77f6080f9af449db487ef5e3','Am Rathaus steigen wir aus dem Bus aus.'),
 listen('hoer-herd','Hör zu. Was muss ausgeschaltet werden?','听录音。必须关掉什么？',[['Das Licht.','灯。'],['Der Herd.','炉灶。'],['Das Radio.','收音机。']],1,'Du hörst „den Herd“. Nach muss steht der Infinitiv ausmachen ungetrennt am Ende.','听到的是 den Herd（炉灶）。muss 后的完整不定式 ausmachen 不拆开，放在句末。','cba63f8dcca1207f72c04d55','Ich muss den Herd ausmachen.')
 ]
};
