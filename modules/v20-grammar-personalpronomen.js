// Personalpronomen A1, additive to the legacy pronomen lesson. Rule and task data only.
const p=(de,zh)=>({de,zh});
const s=(de,zh,focus,focusZh)=>({de,zh,focus,focusZh});
const c=(id,de,zh,options,correct,exDe,exZh,wrong=null)=>{
  const choices=options.map(o=>Array.isArray(o)?p(...o):p(o,''));
  return {id:'personalpronomen-'+id,kind:'choose',prompt:p(de,zh),choices,correct,explain:p(exDe,exZh),
    wrong:wrong?wrong.map(x=>x?p(...x):null):choices.map((_,i)=>i===correct?null:p(exDe,exZh))};
};
const o=(id,de,zh,tokens,answers,exDe,exZh)=>({id:'personalpronomen-'+id,kind:'order',prompt:p(de,zh),tokens,answers,explain:p(exDe,exZh)});
const w=(id,de,zh,answers,exDe,exZh,hint)=>({id:'personalpronomen-'+id,kind:'write',prompt:p(de,zh),answers,explain:p(exDe,exZh),...(hint?{hint:p(...hint)}:{})});
const section=(id,de,zh,ruleDe,ruleZh,examples)=>({id,de,zh,rule:p(ruleDe,ruleZh),examples:examples.map(x=>p(...x))});
const row=(id,de,zh,nom,akk,dat)=>({id,person:p(de,zh),nom,akk,dat});

export const personalPronouns={
  id:'personalpronomen',
  standalone:true,
  de:'Personalpronomen: ich, mich, mir',
  zh:'人称代词：第一格、第四格和第三格',
  relatedTopicIds:['pronomen','trennbare-verben'],
  relatedVerbIds:['sehen','fragen','besuchen','helfen','danken','antworten','geben','anmelden'],
  lead:p('Mia sagt zu Ben: „Ich sehe dich. Ich helfe dir.“ In beiden Sätzen ist Ben gemeint. Warum ändert sich das Pronomen?','米娅对本说：“Ich sehe dich. Ich helfe dir.” 两句话里，dich 和 dir 都指本。为什么形式不同？'),
  contrast:[
    s('Ich sehe dich.','我看见你。','dich','你'),
    s('Ich helfe dir.','我帮你。','dir','你'),
    s('Ich gebe dir die Adresse.','我把地址给你。','dir','给你'),
    s('Ich melde mich an. / Ich melde dich an.','我给自己报名。／我给你报名。','mich','自己'),
  ],
  summary:p('Personalpronomen ersetzen Namen oder Nomen. Die Person bleibt gleich, die Form hängt von ihrer Rolle im Satz und vom Verb ab.','人称代词可以代替姓名或名词。指的人或事物不变，但代词的形式取决于它在句中的作用以及所用的动词。'),
  why:p('Nominativ: Das Pronomen ist Subjekt und bestimmt die Verbform. Akkusativ: Das Pronomen ist bei vielen Verben das direkte Objekt. Dativ: Er steht oft bei der Person, die etwas bekommt; manche Verben wie helfen brauchen ihn auch ohne zweites Objekt.','第一格：代词作主语，决定动词的变位。第四格：许多动词的直接宾语用第四格。第三格：常用于接收东西的人；helfen 等动词即使没有第二个宾语，也要求用第三格。'),
  trap:p('Nicht einfach das chinesische „你“ in eine einzige deutsche Form übersetzen. Vergleiche du fragst (Subjekt), ich frage dich (Akkusativ), ich antworte dir (Dativ).','中文的“你”不能总译成同一个德语形式。对比 du fragst（主语，第一格）、ich frage dich（第四格）、ich antworte dir（第三格）。'),
  caseTable:{
    title:p('Alle Personalpronomen im Überblick','人称代词变格一览'),
    columns:[
      p('Person','人称'),p('Nominativ','第一格'),p('Akkusativ','第四格'),p('Dativ','第三格'),
    ],
    rows:[
      row('ich','1. Person Singular','第一人称单数：我','ich','mich','mir'),
      row('du','2. Person Singular, vertraut','第二人称单数：你（熟人）','du','dich','dir'),
      row('er','3. Person Singular, maskulin','第三人称单数阳性：他／它','er','ihn','ihm'),
      row('sie-sg','3. Person Singular, feminin','第三人称单数阴性：她／它','sie','sie','ihr'),
      row('es','3. Person Singular, neutral','第三人称单数中性：它','es','es','ihm'),
      row('wir','1. Person Plural','第一人称复数：我们','wir','uns','uns'),
      row('ihr','2. Person Plural, vertraut','第二人称复数：你们（熟人）','ihr','euch','euch'),
      row('sie-pl','3. Person Plural','第三人称复数：他们／她们／它们','sie','sie','ihnen'),
      row('sie-formal','Höfliche Anrede, eine oder mehrere Personen','礼貌称呼：您／各位','Sie','Sie','Ihnen'),
    ],
  },
  ruleSections:[
    section('rollen','Wer? Wen oder was? Wem?','谁？动作的对象是谁或是什么？对谁？',
      'Wer oder was ist das Subjekt? Wen oder was sehe ich? Wem helfe ich? Diese Fragen helfen beim Erkennen der Fälle. Lerne auch das Verb zusammen mit seinem Fall.',
      '先找主语，再区分第四格宾语（如看见谁或什么）和第三格宾语（如帮谁）。提问可以辅助判断，但也要把动词和它要求的格一起记。',
      [['Er heißt Ben.','他叫本。'],['Ich sehe ihn.','我看见他。'],['Ich helfe ihm.','我帮他。']]),
    section('verb-kasus','Das Verb entscheidet mit','动词决定宾语用什么格',
      'Die Person steht bei sehen, fragen und besuchen im Akkusativ. Die Person steht bei helfen, danken und antworten im Dativ. Bei „auf eine Frage antworten“ gehört die Frage zur Präposition auf; das ist eine andere Konstruktion.',
      'sehen（看见）、fragen（问）、besuchen（拜访）后，表示人的宾语用第四格。helfen（帮助）、danken（感谢）、antworten（回答）后，表示人的宾语用第三格。auf eine Frage antworten（回答一个问题）是另一种结构：eine Frage 跟在介词 auf 后面。',
      [['Kann ich dich etwas fragen?','我可以问你一件事吗？'],['Ich helfe dir.','我帮你。'],['Ich antworte dir morgen.','我明天回复你。']]),
    section('zwei-objekte','Zwei Objekte: geben und zeigen','两个宾语：geben 和 zeigen',
      'In „Ich gebe dir die Adresse“ ist dir die empfangende Person (Dativ), die Adresse ist das Gegebene (Akkusativ). Sind beide Objekte unbetonte Pronomen, steht der Akkusativ im neutralen Satz meist vor dem Dativ: Ich gebe sie dir.',
      '在 Ich gebe dir die Adresse 中，dir 表示接收地址的人（第三格），die Adresse 表示给出去的东西（第四格）。两个宾语都是不重读的代词时，中性语序通常是第四格在第三格前：Ich gebe sie dir。',
      [['Ich gebe dir die Adresse.','我把地址给你。'],['Ich zeige ihm die Karte.','我把地图给他看。'],['Ich zeige dem Kind die Karte.','我把地图给孩子看。'],['Ich gebe sie dir.','我把它给你。这里的它指地址。']]),
    section('gleichlautend','Gleiche Form, andere Rolle','形式一样，作用不同',
      '„Wir“ hat in Akkusativ und Dativ dieselbe Form: uns. Bei ihr ist es euch. „sie“ kann eine Person oder mehrere meinen. In der höflichen Anrede schreibt man Sie und Ihnen groß, auch mitten im Satz. Bei Sachen richtet sich das Pronomen nach dem grammatischen Geschlecht: der Schlüssel → er, die Karte → sie, das Handy → es.',
      'wir 的第四格和第三格都是 uns；ihr 的第四格和第三格都是 euch。sie 可以指一个人，也可以指多个人。礼貌称呼 Sie 和 Ihnen 在句中也要大写。代指事物时要看原名词的语法性：der Schlüssel 用 er，die Karte 用 sie，das Handy 用 es。',
      [['Er besucht uns.','他来看我们。'],['Er hilft uns.','他帮我们。'],['Kann ich Ihnen helfen?','我能帮您吗？']]),
    section('reflexiv','Sich selbst oder eine andere Person?','给自己，还是给别人？',
      '„Ich melde mich an“: Die anmeldende Person und die Person, die angemeldet wird, sind dieselbe; mich ist hier reflexiv. „Ich melde dich an“: Ich melde eine andere Person an; dich ist hier ein Personalpronomen. „Du meldest dich an“: Hier ist dich wiederum reflexiv. Die Form allein genügt also nicht.',
      'Ich melde mich an：报名的人给自己报名，mich 是反身代词。Ich melde dich an：我给另一人报名，dich 是人称代词。Du meldest dich an：你给自己报名，这里的 dich 又是反身代词。不能只看形式，要看两者是否指同一人。',
      [['Ich melde mich an.','我给自己报名。'],['Ich melde dich an.','我给你报名。'],['Du meldest dich an.','你给自己报名。']]),
    section('besitz','Nicht mit Besitzformen verwechseln','别和物主形式混淆',
      'In „Ich helfe ihr“ ersetzt ihr einen Namen, etwa Mia. In „ihr Buch“ steht ihr vor einem Nomen und zeigt, wem das Buch gehört. Besitzformen übst du im anderen Thema „Pronomen: Wer? Wessen?“.',
      'Ich helfe ihr 中的 ihr 代替一个人名，例如米娅。ihr Buch 中的 ihr 放在名词前，表示书是谁的。物主形式可在另一个代词主题中练习。',
      [['Ich helfe ihr.','我帮她。'],['Das ist ihr Buch.','这是她的书。']]),
  ],
  drills:[
    // A. Subjekte: alle neun Tabellenzeilen.
    c('nom-ich','Fülle die Lücke: Du sprichst über dich selbst. „___ lerne Deutsch.“','你说自己在学德语。选出主语。',['Ich','Mich','Mir'],0,'Ich ist das Subjekt: Wer lernt? Ich.','Ich 是主语：谁在学？我。'),
    c('nom-du','Zu einem Freund: „___ bist heute früh hier.“','对一位朋友说：“你今天来得早。”选出主语。',['Dich','Dir','Du'],2,'Zur Verbform „bist“ passt das Subjekt du.','bist 搭配主语 du。'),
    c('nom-er','Ersetze „Ben“: Ben heißt mit Nachnamen Li. „___ heißt mit Nachnamen Li.“','本姓李。用代词代替 Ben。',['Ihn','Er','Ihm'],1,'Ben ist Subjekt; für Ben steht er.','Ben 是主语，用 er 代替。'),
    c('nom-sie-sg','Mia wohnt in Berlin. Ersetze „Mia“: „___ wohnt in Berlin.“','米娅住在柏林。用代词代替 Mia。',['Ihr','Sie','Ihnen'],1,'Sie meint hier eine Frau. Das Verb wohnt steht im Singular.','Sie 在这里指一位女性。动词 wohnt 是单数形式。'),
    c('nom-es','Das Fahrrad ist neu. Ersetze „das Fahrrad“: „___ ist neu.“','这辆自行车是新的。用代词代替 das Fahrrad。',['Es','Ihm','Er'],0,'Fahrrad ist sächlich (das). Als Subjekt heißt das Pronomen es.','Fahrrad 是中性名词（das），作主语时用 es。'),
    c('nom-wir','Du sprichst für dich und Mia: „___ kommen heute.“','你代表自己和米娅说：“我们今天来。”选出主语。',['Uns','Ihr','Wir'],2,'Ich und Mia zusammen sind wir.','我和米娅合起来是 wir（我们）。'),
    c('nom-ihr','Du sprichst direkt zu zwei Freunden: „___ kommt am Montag.“','你对两位朋友说：“你们星期一来。”选出主语。',['Euch','Ihr','Du'],1,'Zwei vertraute Personen direkt ansprechen: ihr kommt.','直接对几位熟人说话时用 ihr kommt。'),
    c('nom-sie-pl','Ben und Mia wohnen in Berlin. „Ben und Mia“ steht im nächsten Satz nicht noch einmal: „In Berlin wohnen ___.“','本和米娅住在柏林。下一句不重复名字，用哪个代词？',['ihnen','ihr','sie'],2,'Das Subjekt für Ben und Mia ist sie im Plural.','代替本和米娅作主语的是复数 sie。'),
    c('nom-sie-formal','Du fragst eine Kundin höflich: „Suchen ___ einen Tisch?“','你礼貌地问一位顾客：“您在找桌位吗？”选出主语。',['sie','Sie','Ihnen'],1,'Das höfliche Subjekt Sie ist auch mitten im Satz groß.','礼貌称呼作主语用 Sie，即使在句中也要大写。',[
      ['Kleines sie spricht hier nicht höflich direkt zu der Kundin.','小写 sie 在这里不是对这位顾客的礼貌称呼。'],null,['Ihnen ist die höfliche Dativform, kein Subjekt.','Ihnen 是礼貌称呼的第三格，不作主语。']
    ]),
    // B. Akkusativ: alle neun Tabellenzeilen.
    c('akk-ich','Ben sieht dich. Aus deiner Sicht: „Ben sieht ___.“','本看见你。换成你自己的角度：“本看见我。”',['mir','mich','ich'],1,'Das Objekt zu sehen steht im Akkusativ: ich → mich.','sehen 的宾语用第四格：ich → mich。'),
    c('akk-du','Zu einem Freund: „Kann ich ___ etwas fragen?“','向一位朋友说：“我可以问你一件事吗？”',['dich','dir','du'],0,'Die Person nach fragen steht im Akkusativ: dich.','fragen 后指人的宾语用第四格：dich。'),
    c('akk-er','Ben wartet vor dem Kino. „Ich sehe ___ vor dem Kino.“ Gemeint ist Ben.','本在电影院门外等。“我在电影院门外看见他。”',['ihm','ihn','er'],1,'Ben ist hier das Ziel von sehen: er → ihn.','本在这里是 sehen 的宾语：er → ihn。'),
    c('akk-sie-sg','Am Sonntag besuche ich Mia. „Ich besuche ___ am Sonntag.“','星期日我去看望米娅。用代词代替 Mia。',['ihr','ihnen','sie'],2,'Die Person nach besuchen steht im Akkusativ; bei Mia lautet die Form sie.','besuchen 后的人用第四格；代替米娅用 sie。'),
    c('akk-es','Das Handy liegt auf dem Tisch. „Ich nehme ___.“ Gemeint ist das Handy.','手机在桌上。“我拿起它。”',['es','ihm','ihn'],0,'Das Handy ist neutral. Im Akkusativ steht es.','Handy 是中性名词，第四格用 es。'),
    c('akk-wir','Mia besucht dich und Ben. Du bist eine dieser Personen: „Mia besucht ___ morgen.“','米娅明天来看你和本。你从自己这一方说：“米娅明天来看我们。”',['wir','euch','uns'],2,'Das Akkusativpronomen zu wir lautet uns.','wir 的第四格是 uns。'),
    c('akk-ihr','Du sagst zu zwei Freunden: „Ich sehe ___ morgen im Kurs.“','你对两位朋友说：“明天上课我会见到你们。”',['euch','ihr','ihnen'],0,'Die beiden Angesprochenen sind Objekt zu sehen: ihr → euch.','被称呼的两位朋友是 sehen 的宾语：ihr → euch。'),
    c('akk-sie-pl','Ben und Mia warten am Bahnhof. „Ich sehe ___ schon.“ Gemeint sind beide.','本和米娅在火车站等着。“我已经看见他们了。”',['ihnen','sie','ihn'],1,'Für Ben und Mia steht im Akkusativ Plural sie.','代替本和米娅的第四格复数形式是 sie。'),
    c('akk-sie-formal','Zur Ärztin, höflich: „Darf ich ___ etwas fragen?“','礼貌地问女医生：“我可以问您一件事吗？”',['Ihnen','dich','Sie'],2,'Die Person nach fragen steht im Akkusativ. Höfliche Anrede: Sie.','fragen 后指人的宾语用第四格；礼貌称呼用 Sie。'),
    // C. Dativ: alle neun Tabellenzeilen.
    c('dat-ich','Du brauchst Hilfe. Zu einem Freund: „Du hilfst ___ heute.“','你需要帮助。对朋友说：“你今天帮我。”',['mich','mir','ich'],1,'Nach helfen steht die Person im Dativ: ich → mir.','helfen 后表示人的宾语用第三格：ich → mir。'),
    c('dat-du','Ein Freund hat eine Frage. Zu ihm: „Ich antworte ___ morgen.“','朋友问了你一个问题。对他说：“我明天回复你。”',['dir','dich','du'],0,'Der Empfänger einer Antwort steht bei antworten im Dativ: dir.','antworten 后，收到答复的人用第三格：dir。'),
    c('dat-er','Ben hilft dir beim Umzug. Du sagst über ihn: „Ich danke ___.“','本帮你搬家。你谈到他时说：“我谢谢他。”',['ihn','er','ihm'],2,'Danken verlangt für die Person den Dativ: er → ihm.','danken 后表示人的宾语用第三格：er → ihm。'),
    c('dat-sie-sg','Mia sucht den Bahnhof. „Ich zeige ___ den Weg.“ Gemeint ist Mia.','米娅在找火车站。“我给她指路。”',['sie','ihr','ihnen'],1,'Mia bekommt den Weg gezeigt: sie (Singular) → ihr.','米娅是听指路的人，用第三格：sie（单数）→ ihr。'),
    c('dat-es','Das Kind findet seine Jacke nicht. „Ich helfe ___.“ Gemeint ist das Kind.','这个孩子找不到自己的外套。“我帮这个孩子。”',['ihm','es','ihn'],0,'Das Nomen Kind ist neutral. Nach helfen steht die Dativform ihm.','Kind 是中性名词。helfen 后用第三格 ihm。'),
    c('dat-wir','Ben bringt dir und Mia Wasser. Aus eurer Sicht: „Ben gibt ___ das Wasser.“','本给你和米娅拿来了水。你们说：“本把水给了我们。”',['euch','wir','uns'],2,'Die empfangenden Personen stehen im Dativ: wir → uns.','收到水的人用第三格：wir → uns。'),
    c('dat-ihr','Du sagst zu zwei Freunden: „Ich gebe ___ die Adresse.“','你对两位朋友说：“我把地址给你们。”',['euch','ihr','ihnen'],0,'Die beiden Freunde bekommen die Adresse: ihr → euch.','两位朋友收到地址，用第三格：ihr → euch。'),
    c('dat-sie-pl','Ben und Mia helfen beim Umzug. „Ich danke ___ für die Hilfe.“','本和米娅帮忙搬家。“我感谢他们的帮助。”',['sie','ihnen','ihm'],1,'Die Dativform für mehrere andere Personen lautet ihnen.','“他们／她们”的第三格形式是 ihnen。'),
    c('dat-sie-formal','Höflich zu einem Kunden: „Kann ich ___ helfen?“','礼貌地问一位顾客：“我能帮您吗？”',['Sie','dir','Ihnen'],2,'Bei helfen braucht die höflich angesprochene Person Ihnen.','helfen 后用第三格；对顾客用礼貌称呼 Ihnen。'),
    // D. Satzbau, Fehlerkorrektur und Transfer.
    o('ordnung-zwei-objekte','Baue den Satz. Beginne mit „Ich“. Danach kommt das Verb, dann die Person und am Ende die Sache.','排列句子。先写 Ich，再写动词，然后是人，最后是给出去的东西。',['die Adresse.','dir','Ich','gebe'],['Ich gebe dir die Adresse.'],'Dir ist Dativ (Empfänger); die Adresse ist Akkusativ (Sache).','dir 是第三格（接收者），die Adresse 是第四格（给出去的东西）。'),
    o('ordnung-zwei-pronomen','Die Adresse ist schon bekannt. Ordne neutral; beginne mit „Ich“, ohne eines der beiden Objektpronomen zu betonen.','双方已经知道说的是哪个地址。以 Ich 开头排列句子，两个宾语代词都不重读。',['dir.','sie','Ich','gebe'],['Ich gebe sie dir.'],'Sind beide Objektpronomen unbetont, steht hier sie (Akkusativ) vor dir (Dativ).','两个宾语代词都不重读时，这里 sie（第四格）放在 dir（第三格）前。'),
    o('ordnung-reflexiv','Du willst selbst zum Kurs. Baue den Satz mit „Ich“ am Anfang.','你想给自己报这门课。以 Ich 开头排列句子。',['mich','an.','Ich','melde'],['Ich melde mich an.'],'Ich und mich bezeichnen dieselbe Person. An steht am Ende.','Ich 和 mich 指同一个人。可分前缀 an 放在句末。'),
    w('fehler-helfen','Verbessere nur das falsche Pronomen: „Ich helfe dich.“','只改正用错的代词：Ich helfe dich.',['Ich helfe dir.'],'Die Person nach helfen steht im Dativ: dir.','helfen 后的人用第三格：dir。'),
    w('fehler-akk','Ben wartet vor der Tür. Verbessere nur das falsche Pronomen: „Ich sehe ihm.“','本在门外等。只改正 Ich sehe ihm. 中用错的代词。',['Ich sehe ihn.'],'Bei sehen ist Ben Akkusativ: ihn.','本是 sehen 的宾语，用第四格 ihn。'),
    w('fehler-antworten','Du schreibst an Mia. Verbessere nur das falsche Pronomen: „Ich antworte sie morgen.“','你写信给米娅。只改正 Ich antworte sie morgen. 中用错的代词。',['Ich antworte ihr morgen.'],'Bei antworten im Dativ lautet die Form für Mia ihr.','antworten 后表示答复对象的人用第三格；米娅对应 ihr。'),
    w('fehler-zeigen','Ben möchte den Plan sehen. Verbessere nur das falsche Pronomen: „Ich zeige ihn den Plan.“','本想看这张图。只改正 Ich zeige ihn den Plan. 中用错的代词。',['Ich zeige ihm den Plan.'],'Ben ist die empfangende Person: ihm im Dativ. „Den Plan“ steht im Akkusativ.','本是看图的人，用第三格 ihm；den Plan 是第四格。'),
    w('transfer-besuchen','Schreibe „Ich besuche …“. Verwende das Pronomen für zwei Freunde, zu denen du direkt sprichst. Ergänze „morgen“.','对两位朋友说“我明天来看你们”。以 Ich besuche 开头，用代词和 morgen。',['Ich besuche euch morgen.','Ich besuche morgen euch.'],'Für die beiden angesprochenen Freunde ist euch das Akkusativpronomen. „Euch morgen“ ist die neutrale Reihenfolge.','代替这两位听话人的第四格形式是 euch。中性语序通常是 euch morgen；强调“你们”时也可用 morgen euch。'),
    c('transfer-geben','Wähle für die Kundin, die du höflich ansprichst: „Ich gebe ___ die Adresse.“','你把地址给面前的顾客，用礼貌称呼。选择正确形式。',['ihnen','Sie','Ihnen'],2,'Die Kundin bekommt etwas, also höflicher Dativ: Ihnen.','顾客收到地址，用礼貌称呼的第三格 Ihnen。',[['Kleines ihnen meint mehrere andere Personen, nicht die direkt höflich angesprochene Person.','小写 ihnen 指另外几个人，不是与顾客直接说话时的礼貌称呼。'],['Sie ist die höfliche Form im Nominativ und Akkusativ, nicht im Dativ.','Sie 是礼貌称呼的第一格和第四格形式，不是第三格。'],null]),
    w('transfer-fragen','Du fragst einen Freund höflich, aber mit du: „我可以问你一件事吗？“ Beginne mit „Kann ich“ und verwende etwas und fragen.','向一位用 du 称呼的朋友说“我可以问你一件事吗？”以 Kann ich 开头，用 etwas 和 fragen。',['Kann ich dich etwas fragen?'],'Fragen verlangt für die Person dich im Akkusativ; fragen steht nach kann am Ende.','fragen 后表示人的宾语用第四格 dich；和 kann 一起用时，fragen 放句末。'),
    c('reflexiv-du','„Du meldest dich an.“ Wer nimmt am Kurs teil?','Du meldest dich an. 这句话里，谁要参加课程？',[
      ['Die Person, die ich anspreche.','被我称呼的那个人。'],['Ich, die sprechende Person.','我，也就是说话的人。']
    ],0,'Du und dich meinen hier dieselbe Person. Dich ist hier reflexiv.','这里 du 和 dich 指同一人，所以 dich 是反身代词。'),
    c('personal-dich','„Ich melde dich an.“ Wer soll am Kurs teilnehmen?','Ich melde dich an. 这句话里，谁要参加课程？',[
      ['Ich, die sprechende Person.','我，也就是说话的人。'],['Die Person, mit der ich spreche.','和我说话的那个人。']
    ],1,'Ich erledige die Anmeldung, aber dich bezeichnet die Person, die am Kurs teilnehmen soll.','我办理报名，但参加课程的是 dich 指的那个人。'),
    c('besitz-ihr','„Ich helfe ihr. Das ist ihr Buch.“ Welches ihr ersetzt den Namen der Person, der ich helfe?','Ich helfe ihr. Das ist ihr Buch. 哪一个 ihr 代替我所帮助的人的姓名？',[
      ['Das erste ihr.','第一个 ihr。'],['Das zweite ihr.','第二个 ihr。']
    ],0,'Im ersten Satz ist ihr ein Personalpronomen im Dativ. Im zweiten steht ihr vor Buch und drückt Besitz aus.','第一句的 ihr 是第三格人称代词。第二句的 ihr 放在 Buch 前，表示书的归属。'),
  ],
};

// Full model sentences are presentation metadata. Never pass these to the
// prompt renderer for a gap or show the audio button before feedback.
const choiceModels=[
 ['Ich lerne Deutsch.','我学德语。'],
 ['Du bist heute früh hier.','你今天来得早。'],
 ['Er heißt mit Nachnamen Li.','他姓李。'],
 ['Sie wohnt in Berlin.','她住在柏林。'],
 ['Es ist neu.','它是新的。'],
 ['Wir kommen heute.','我们今天来。'],
 ['Ihr kommt am Montag.','你们星期一来。'],
 ['In Berlin wohnen sie.','他们住在柏林。'],
 ['Suchen Sie einen Tisch?','您在找桌位吗？'],
 ['Ben sieht mich.','本看见我。'],
 ['Kann ich dich etwas fragen?','我可以问你一件事吗？'],
 ['Ich sehe ihn vor dem Kino.','我在电影院门外看见他。'],
 ['Ich besuche sie am Sonntag.','我星期日去看望她。'],
 ['Ich nehme es.','我拿起它。'],
 ['Mia besucht uns morgen.','米娅明天来看我们。'],
 ['Ich sehe euch morgen im Kurs.','明天上课我会见到你们。'],
 ['Ich sehe sie schon.','我已经看见他们了。'],
 ['Darf ich Sie etwas fragen?','我可以问您一件事吗？'],
 ['Du hilfst mir heute.','你今天帮我。'],
 ['Ich antworte dir morgen.','我明天回复你。'],
 ['Ich danke ihm.','我谢谢他。'],
 ['Ich zeige ihr den Weg.','我给她指路。'],
 ['Ich helfe ihm.','我帮这个孩子。'],
 ['Ben gibt uns das Wasser.','本把水给我们。'],
 ['Ich gebe euch die Adresse.','我把地址给你们。'],
 ['Ich danke ihnen für die Hilfe.','我感谢他们的帮助。'],
 ['Kann ich Ihnen helfen?','我能帮您吗？'],
];
const laterModels=[
 ['Ich gebe dir die Adresse.','我把地址给你。'],
 ['Ich gebe sie dir.','我把它给你。这里的它指地址。'],
 ['Ich melde mich an.','我给自己报名。'],
 ['Ich helfe dir.','我帮你。'],
 ['Ich sehe ihn.','我看见他。'],
 ['Ich antworte ihr morgen.','我明天回复她。'],
 ['Ich zeige ihm den Plan.','我把图给他看。'],
 ['Ich besuche euch morgen.','明天我来看你们。'],
 ['Ich gebe Ihnen die Adresse.','我把地址给您。'],
 ['Kann ich dich etwas fragen?','我可以问你一件事吗？'],
 ['Du meldest dich an.','你给自己报名。'],
 ['Ich melde dich an.','我给你报名。'],
 ['Ich helfe ihr.','我帮她。'],
];
for(const [i,[de,zh]] of [...choiceModels,...laterModels].entries())personalPronouns.drills[i].model=p(de,zh);

// The V20 model treats unmatched writing as comparison, not as a wrong
// response. Its insight hook intentionally excludes every writing exercise.
const askForHelp=w('frei-bahnhof','Du brauchst am Bahnhof Hilfe. Bitte eine Person höflich um Hilfe oder um eine Auskunft. Formuliere deinen eigenen Satz und benutze „mir“.','你在火车站需要帮助。请用 mir 自己写一句礼貌的求助或询问。',['Können Sie mir bitte helfen?','Können Sie mir helfen?','Können Sie mir den Weg zum Gleis zeigen?'],'Prüfe selbst: Ist die Bitte höflich? Steht bei helfen oder beim Empfänger von zeigen das Dativpronomen mir? Die Beispiele sind nur Vorschläge.','自己检查：请求是否礼貌？helfen 的宾语或 zeigen 的接收者是否用了第三格 mir？例句只是参考。');
askForHelp.open=true;
askForHelp.model=p(askForHelp.answers[0],'您能帮我一下吗？');
const signUp=w('frei-anmelden','Schreibe einer Freundin oder einem Freund eine kurze Nachricht: Du meldest dich selbst für einen Kurs an. Wähle selbst den Kurs und den Tag.','给朋友写一条短消息，说你哪天给自己报哪门课。课程和日期由你决定。',['Ich melde mich am Dienstag für den Deutschkurs an.','Am Dienstag melde ich mich für den Deutschkurs an.'],'Prüfe selbst: Du meldest dich selbst an, also passt mich zu ich. Im Hauptsatz steht an am Ende. Andere Tage und Kurse sind ebenfalls möglich.','自己检查：给自己报名，所以 ich 搭配 mich；陈述主句中 an 放在句末。换成别的日期和课程也可以。');
signUp.open=true;
signUp.model=p(signUp.answers[0],'我星期二给自己报名德语课。');
personalPronouns.drills.push(askForHelp,signUp);
