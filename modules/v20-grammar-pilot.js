import {prepositionPractice} from './v20-grammar-prepositions.js?v=22-praep';
// Vertiefung A/B: Lehrdaten, keine Änderungen an den bisherigen Runden.
const pair = (de, zh) => ({de, zh});
const sample = (de, zh, focus, focusZh) => ({de, zh, focus, focusZh});
const choose = (id, prompt, choices, correct, explain, wrong, follow) => ({
  id, kind:'choose', prompt, choices, correct, explain, wrong, ...(follow ? {follow} : {})
});
const order = (id, prompt, tokens, answers, explain) => ({id, kind:'order', prompt, tokens, answers, explain});
const write = (id, prompt, answers, explain, hint) => ({id, kind:'write', prompt, answers, explain, hint});
const p = pair, c = choose, o = order, w = write, s = sample;

const statementFollow = c('aussage-neu', p('Beginne mit „Um acht“: Der Kurs beginnt um acht.','用 Um acht 开头，把这句陈述句换一种说法。'),[
  p('Um acht der Kurs beginnt.',''),p('Um acht beginnt der Kurs.','')
], 1, p('„Um acht“ zählt als eine Zeitangabe. Danach kommt „beginnt“.','Um acht 整体是一个时间成分，后面接变位动词 beginnt。'),[
  p('Nach der Zeitangabe kommt das Verb, nicht „der Kurs“.','这里放完时间成分后先接变位动词，不是主语 der Kurs。'),null
]);

const yesFollow = c('ja-nein-neu',p('Du möchtest wissen, ob Ben morgen da ist. Wähle eine neutrale Ja/Nein-Frage mit dem Verb am Anfang.','你想确认本明天在不在。请选择变位动词开头的一般疑问句。'),[
  p('Ben ist morgen da?',''), p('Ist Ben morgen da?','')
],1,p('Die neutrale Frage beginnt mit „ist“.','这里一般疑问句以变位动词 ist 开头。'),[
  p('„Ben ist …?“ kann als Rückfrage vorkommen. Gesucht ist hier die neutrale Frage mit Verb am Anfang.','Ben ist …? 有时可用于追问。本题要求变位动词开头的普通问句。'),null
]);

const wFollow = c('w-fragen-neu',p('Du kennst die Uhrzeit nicht: ___ öffnet das Café?','你不知道咖啡馆几点开门。请选择合适的疑问词。'),[
  p('Wo',''),p('Wann','')
],1,p('„Wann?“ fragt nach der Zeit.','Wann 问时间。'),[
  p('„Wo?“ fragt nach dem Ort, nicht nach der Uhrzeit.','Wo 问地点，不问几点。'),null
]);

const placeFollow = c('ort-zeit-neu',p('Nico ist schon im Kino. Dort wartet er: Nico wartet ___ Kino.','尼科已经到了电影院，在那里等。选合适的词。'),[
  p('im',''),p('ins','')
],0,p('„Im Kino“ sagt, wo Nico wartet.','im Kino 表示尼科等待的地点。'),[
  null,p('„Ins Kino“ würde ein Ziel angeben. Nico ist schon dort.','ins Kino 表示要去电影院；这里尼科已经在那里了。')
]);

export const pilot = [
  {
    id:'aussage', de:'Aussagesatz', zh:'陈述句',
    contrast:[s('Ich lerne am Montag Deutsch.','我星期一学德语。','lerne','星期一'),s('Am Montag lerne ich Deutsch.','星期一我学德语。','lerne','星期一')],
    lead:p('Was ändert sich? Wo steht „lerne“ in beiden Sätzen?','哪些成分换了位置？两句中的 lerne 分别在哪里？'),
    summary:p('Im einfachen Aussagesatz steht das konjugierte Verb an zweiter Stelle.','在简单陈述句中，变位动词位于第二位。'),
    why:p('Zähle Satzteile, nicht Wörter. „Am Montag“ ist zusammen eine Zeitangabe. Steht sie zuerst, kommt danach „lerne“ und erst danach „ich“.','数的是句子成分，不是单词。Am Montag 整体算一个时间成分。它放句首时，先接 lerne，再接主语 ich。'),
    trap:p('Nicht „Am lerne Montag …“: Die Zeitangabe bleibt zusammen.','不要把 Am Montag 拆开：两个词合在一起表示时间。'),
    drills:[
      c('aussage-bedeutung',p('„Ich arbeite am Freitag.“ / „Am Freitag arbeite ich.“ Was ändert sich?','两句有什么不同？'),[
        p('Nur der Anfang des Satzes.','只有句子的开头不同。'),p('Der Wochentag.','星期几不同。'),p('Wer arbeitet.','上班的人不同。')
      ],0,p('Beide sagen, dass ich am Freitag arbeite. Nur der Satzanfang wechselt.','两句都说我星期五上班，只是句子开头不同。'),[
        null,p('In beiden Sätzen steht „am Freitag“.','两句都是 am Freitag，也就是星期五。'),p('In beiden Sätzen arbeitet „ich“.','两句的主语都是 ich。')
      ]),
      c('aussage-form-zeit',p('Beginne mit „Am Samstag“: Ich kaufe am Samstag Obst.','用 Am Samstag 开头改写，句意不变。'),[
        p('Am Samstag ich kaufe Obst.',''),p('Am kaufe Samstag ich Obst.',''),p('Am Samstag kaufe ich Obst.','')
      ],2,p('„Am Samstag“ ist ein Satzglied; danach steht „kaufe“.','Am Samstag 是一个时间成分，后接 kaufe。'),[
        p('„Am Samstag“ besetzt die erste Stelle. Setze „kaufe“ direkt danach.','Am Samstag 已占第一位，后面直接放 kaufe。'),p('Trenne „Am Samstag“ nicht. Beide Wörter gehören zur Zeitangabe.','别拆开 Am Samstag；两个词一起表示时间。'),null
      ],statementFollow),
      c('aussage-form-subjekt',p('Wähle den normalen Aussagesatz. Er soll mit „Mia“ anfangen.','选择以 Mia 开头的普通陈述句。'),[
        p('Mia heute lernt Deutsch.',''),p('Mia lernt heute Deutsch.',''),p('Lernt Mia heute Deutsch?','')
      ],1,p('Wenn „Mia“ zuerst steht, folgt „lernt“ direkt.','Mia 放句首，紧接着是 lernt。'),[
        p('„Heute“ schiebt das Verb an die dritte Stelle. Im Aussagesatz kommt „lernt“ hier direkt nach „Mia“.','把 heute 插在这里会让动词落到第三位。lernt 应紧跟在 Mia 后面。'),null,p('Das ist eine Frage: „Lernt“ steht zuerst. Gesucht ist eine Aussage mit „Mia“ zuerst.','这是动词开头的问句。本题要 Mia 开头的陈述句。')
      ]),
      o('aussage-ordnen',p('Baue einen Aussagesatz. Beginne mit „Am Abend“.','排列成陈述句，以 Am Abend 开头。'),['wir','Tee.','Am Abend','trinken'],['Am Abend trinken wir Tee.'],p('„Am Abend“ bleibt zusammen; „trinken“ steht gleich danach.','Am Abend 合在一起，后面紧接 trinken。')),
      w('aussage-schreiben',p('Schreibe „Wir kaufen am Dienstag Brot.“ mit „Am Dienstag“ am Anfang.','把给出的句子改成 Am Dienstag 开头，保持原意。'),['Am Dienstag kaufen wir Brot.'],p('Die Zeitangabe steht zuerst, dann kommen „kaufen“ und „wir“.','时间成分放第一位，然后是 kaufen 和 wir。'),p('Behandle die Zeitangabe wie einen Baustein.','把整个时间成分看成一块。'))
    ]
  },
  {
    id:'ja-nein', de:'Ja/Nein-Frage', zh:'一般疑问句',
    contrast:[s('Du lernst heute Deutsch.','你今天学德语。','Du lernst','学德语。'),s('Lernst du heute Deutsch?','你今天学德语吗？','Lernst du','吗？')],
    lead:p('Was sagt etwas aus? Was kann man mit Ja oder Nein beantworten?','哪一句在陈述？哪一句可以用“是”或“不是”回答？'),
    summary:p('In einer neutralen Ja/Nein-Frage steht das konjugierte Verb zuerst.','普通的是非问句以变位动词开头。'),
    why:p('Du fragst, ob etwas stimmt. Du brauchst kein Fragewort: „Lernst“ steht zuerst, „du“ folgt. Beim Antworten reicht oft Ja oder Nein.','你想确认一件事。句首不用疑问词，先说 Lernst，再说 du。回答时常可用“是”或“不是”。'),
    trap:p('„Du lernst heute Deutsch?“ kann eine Rückfrage sein. Für eine neutrale Frage nimm die Form mit Verb zuerst.','Du lernst heute Deutsch? 可以用来追问。这里练的是变位动词在前的普通问句。'),
    drills:[
      c('ja-nein-bedeutung',p('„Ist der Laden offen?“ / „Wann öffnet der Laden?“ Welche Frage passt zu „Ja, er ist offen“?','哪一句可以用 „Ja, er ist offen“ 来回答？'),[
        p('Wann öffnet der Laden?',''),p('Ist der Laden offen?','')
      ],1,p('Die Frage mit „Ist“ prüft, ob der Laden offen ist.','Ist 开头的问句问商店是否开门。'),[
        p('„Wann“ fragt nach einer Zeit. „Ja“ allein beantwortet das nicht.','Wann 问时间，只用“是”并没有回答时间。'),null
      ]),
      c('ja-nein-form-a',p('Frage neutral mit „kommen“: Du möchtest wissen, ob Lina morgen kommt.','用 kommen 提一个普通的是非问句，确认莉娜明天来不来。'),[
        p('Kommt Lina morgen?',''),p('Wann kommt Lina?',''),p('Lina morgen kommt?','')
      ],0,p('„Kommt“ steht zuerst; die Frage fragt nicht nach einem Zeitpunkt, sondern ob Lina morgen kommt.','Kommt 放句首。问题是莉娜明天来不来，而不是问何时来。'),[
        null,p('Mit „Wann“ fragst du nach dem Zeitpunkt, nicht nach Ja oder Nein.','Wann 是问什么时候，不是问来不来。'),p('In der neutralen Frage gehört „kommt“ hier an den Anfang.','普通的是非问句中，kommt 应放在开头。')
      ],yesFollow),
      c('ja-nein-form-b',p('Bilde zu „Du hast heute Zeit.“ die neutrale Frage mit dem Verb am Anfang.','把这句话改成变位动词开头的一般疑问句。'),[
        p('Du hast heute Zeit?',''),p('Haben du heute Zeit?',''),p('Hast du heute Zeit?','')
      ],2,p('Zu „du“ passt „hast“; es steht bei dieser Frage zuerst.','du 要配 hast；这里把 hast 放在句首。'),[
        p('Das kann als Rückfrage vorkommen. Hier soll „hast“ zuerst stehen.','这句话可以作追问；这里要求 hast 放在最前面。'),p('Die Form für „du“ heißt „hast“, nicht „haben“.','du 要用 hast，不用 haben。'),null
      ]),
      o('ja-nein-ordnen',p('Frage neutral, ob Paul heute arbeitet.','排列成普通的是非问句，问保罗今天上不上班。'),['Paul','heute?','Arbeitet'],['Arbeitet Paul heute?'],p('Mit „Arbeitet“ beginnt die Frage; danach kommt „Paul“.','Arbeitet 放句首，后面是 Paul。')),
      w('ja-nein-schreiben',p('Mache aus „Mia trinkt Tee.“ eine neutrale Ja/Nein-Frage.','把给出的陈述句改成普通的一般疑问句。'),['Trinkt Mia Tee?'],p('Schiebe „trinkt“ an den Anfang und setze „Mia“ dahinter.','让 trinkt 到句首，Mia 放在动词后。'),p('Deine Frage soll ohne Fragewort auskommen.','这句不需要疑问词。'))
    ]
  },
  {
    id:'w-fragen', de:'W-Frage', zh:'特殊疑问句',
    contrast:[s('Wo lernst du Deutsch?','你在哪里学德语？','Wo lernst','在哪里'),s('Wann lernst du Deutsch?','你什么时候学德语？','Wann lernst','什么时候')],
    lead:p('Welche Antwort erwartest du: einen Ort oder eine Zeit?','你想知道的是地点还是时间？'),
    summary:p('Bei diesen W-Fragen kommt das Fragewort zuerst und das konjugierte Verb direkt danach.','这类问句先放疑问词，紧接着放变位动词。'),
    why:p('Das Fragewort zeigt, welche Information fehlt: „Wo“ fragt nach dem Ort, „wann“ nach der Zeit. In unseren Beispielen folgt dem Verb das Subjekt.','疑问词告诉对方你缺少哪类信息：Wo 问地点，wann 问时间。这里的例子中，主语在动词后面。'),
    trap:p('„Wo du lernst Deutsch?“ hat für eine direkte Frage die falsche Reihenfolge.','直接提问时不要用 Wo du lernst Deutsch? 这种语序。'),
    drills:[
      c('w-fragen-bedeutung',p('„Wo ist der Kurs?“ / „Wann ist der Kurs?“ Zu welcher Frage passt „In Raum 4“?','哪一个问题可以用 „In Raum 4“ 回答？'),[
        p('Wo ist der Kurs?',''),p('Wann ist der Kurs?','')
      ],0,p('„In Raum 4“ nennt einen Ort, also passt „wo“.','In Raum 4 说的是地点，所以搭配 wo。'),[
        null,p('„Wann?“ fragt nach der Zeit. „In Raum 4“ nennt einen Ort.','Wann 问时间；In Raum 4 说的是地点。')
      ]),
      c('w-fragen-form-zeit',p('Frage nach der Zeit: „___ fängt der Film an?“','你想问电影什么时候开始。选合适的疑问词。'),[
        p('Wo',''),p('Wie',''),p('Wann','')
      ],2,p('„Wann?“ fragt nach der Zeit. „An“ gehört zu „anfangen“ und bleibt hier am Ende.','Wann 问时间。an 属于 anfangen，在这里留在句尾。'),[
        p('„Wo“ fragt nach einem Ort. Hier suchst du eine Zeit.','Wo 问地点；这里要问时间。'),p('„Wie“ fragt hier nicht nach der Uhrzeit.','Wie 在这儿不是询问时间。'),null
      ],wFollow),
      c('w-fragen-form-stellung',p('Du kennst den Ort nicht. Welche direkte Frage passt?','你不知道地点，哪一句直接问地点且语序正确？'),[
        p('Wo ihr wohnt?',''),p('Wo wohnt ihr?',''),p('Wohnt ihr hier?','')
      ],1,p('In der direkten Frage steht „wohnt“ direkt nach „Wo“.','直接提问时，wohnt 紧跟在 Wo 后面。'),[
        p('In einer direkten Frage steht „wohnt“ hier nach „Wo“, vor „ihr“.','这里直接提问时，wohnt 放在 Wo 后、ihr 前。'),null,p('Das ist eine Ja/Nein-Frage. Sie fragt nicht offen nach dem Wohnort.','这是一般疑问句，没有直接问住在哪里。')
      ]),
      o('w-fragen-ordnen',p('Frage mit „Wo“ nach dem Arbeitsort von Mia.','用 Wo 问米娅在哪里上班。'),['Mia?','Wo','arbeitet'],['Wo arbeitet Mia?'],p('„Wo“ zuerst, danach „arbeitet“ und dann „Mia“.','先用 Wo，然后接 arbeitet，最后接 Mia。')),
      w('w-fragen-schreiben',p('„Der Bus kommt um sieben.“ Frage nach der Uhrzeit. Benutze „der Bus“ und „kommen“.','根据这句话问公交车几点来。请用 der Bus 和 kommen。'),['Wann kommt der Bus?','Um wie viel Uhr kommt der Bus?'],p('„Wann“ und „Um wie viel Uhr“ fragen hier beide nach der Zeit; danach steht „kommt“.','Wann 和 Um wie viel Uhr 都可以问时间，后面接 kommt。'),p('Die Zeit ist die gesuchte Information; nenne sie nicht in der Frage.','时间就是你想问的信息，不用在问句里直接说出时间。'))
    ]
  },
  {
    id:'ort-zeit', de:'Präpositionen: Ort, Richtung, Zeit und Fälle', zh:'介词：地点、方向、时间与格',
    practiceSections:prepositionPractice,
    contrast:[s('Ich laufe im Park.','我在公园里跑步。','im Park','在公园里'),s('Ich laufe in den Park.','我跑进公园。','in den Park','跑进公园')],
    lead:p('Laufe ich schon dort oder laufe ich von draußen hinein?','是在公园里跑，还是从外面跑进去？'),
    summary:p('Bei „in“ unterscheidest du: Wo? „im Park“; wohin? „in den Park“.','用 in 时，区分“在哪里”（im Park）和“去哪里”（in den Park）。'),
    why:p('„Im“ bedeutet „in dem“. „Im Park“ sagt, wo etwas stattfindet. „In den Park“ sagt, wohin jemand läuft. Auch beim Laufen kann die Antwort ein Ort sein.\n\nZeitangaben: Wochentag mit „am“ (am Montag), Uhrzeit mit „um“ (um acht Uhr), Monat mit „im“ (im Mai). Dieses „im“ beantwortet die Frage „Wann?“, nicht „Wo?“.','im 是 in dem 的缩写。im Park 说明动作在哪里发生；in den Park 说明人往哪里跑。跑步时也可以描述所在的地点。\n\n时间表达：星期几用 am（am Montag），具体钟点用 um（um acht Uhr），月份用 im（im Mai）。这里的 im 回答“什么时候”，不是“在哪里”。'),
    trap:p('Nicht „Bewegung = immer Ziel“. „Wir tanzen im Park“ enthält Bewegung, aber wir sind schon im Park.','不要把“有动作”当成“有目的地”。Wir tanzen im Park 有动作，但人已经在公园里。'),
    drills:[
      c('ort-zeit-bedeutung',p('„Lina läuft im Park.“ / „Lina läuft in den Park.“ In welchem Satz ist Lina bereits dort, während sie läuft?','哪一句表示莉娜跑步时已经身处公园？'),[
        p('Lina läuft in den Park.',''),p('Lina läuft im Park.','')
      ],1,p('„Im Park“ beschreibt den Ort des Laufens.','im Park 描述跑步所在的地点。'),[
        p('„In den Park“ nennt das Ziel. Lina läuft von draußen hinein.','in den Park 描述目的地：莉娜从外面跑进去。'),null
      ]),
      c('ort-zeit-form-ort',p('Ben ist schon im Garten und liest dort: „Ben liest ___ Garten.“','本已经在花园里，在那里看书。选择合适的词。'),[
        p('in den',''),p('im',''),p('um','')
      ],1,p('„Im Garten“ beantwortet die Frage „Wo liest Ben?“','im Garten 回答“本在哪里看书？”。'),[
        p('„In den Garten“ wäre ein Ziel. Gelesen wird hier schon im Garten.','in den Garten 表示往花园去。本已经在花园里看书。'),null,p('„Um“ passt etwa vor eine Uhrzeit, aber nicht für „wo?“ in diesem Satz.','um 可以用在钟点前，但这里要问“在哪里”。')
      ],placeFollow),
      c('ort-zeit-form-ziel',p('Mei steht draußen und geht hinein: „Mei geht ___ Küche.“','梅在厨房外，现在走进去。请填空。'),[
        p('in der',''),p('im',''),p('in die','')
      ],2,p('„In die Küche“ ist das Ziel. „Küche“ ist feminin.','in die Küche 指去厨房。Küche 是阴性名词。'),[
        p('„In der Küche“ würde sagen, wo etwas passiert. Hier geht Mei erst hinein.','in der Küche 说的是所在的地点；这里梅还在走进去。'),p('„Im“ steht für „in dem“ und passt weder zur Form von „die Küche“ noch zum Ziel hier.','im 来自 in dem，不适合阴性名词 Küche，也不是这里要表达的方向。'),null
      ]),
      o('ort-zeit-ordnen',p('Baue den Satz. Mia ist im Bus und liest dort. Beginne mit „Mia“.','米娅已经在公交车里，在那里看书。用 Mia 开头排列。'),['im Bus.','Mia','liest'],['Mia liest im Bus.'],p('„Im Bus“ sagt, wo Mia liest.','im Bus 回答米娅在哪里看书。')),
      w('ort-zeit-schreiben',p('Du stehst vor dem Kino. Schreib, dass du jetzt hineingehst. Beginne mit „Ich gehe …“.','你在电影院门外。写一个句子，表示你现在走进去。用 Ich gehe 开头。'),['Ich gehe ins Kino.','Ich gehe in das Kino.','Ich gehe jetzt ins Kino.','Ich gehe jetzt in das Kino.','Ich gehe ins Kino hinein.','Ich gehe jetzt ins Kino hinein.','Ich gehe in das Kino hinein.','Ich gehe jetzt in das Kino hinein.','Ich gehe jetzt hinein.','Ich gehe hinein.'],p('„Ins Kino“ und „in das Kino“ nennen beide das Ziel. „Hinein“ allein kann hier mit dem gegebenen Kontext ebenfalls passen.','ins Kino 和 in das Kino 都指出目的地。有了题目的上下文，单用 hinein 也可以。'),p('Beschreibe das Ziel, nicht nur den Ort, an dem du schon bist.','描述你要去的地方，而不是已经所在的地点。')),
      c('ort-zeit-wochentag',p('Zeit: „Der Kurs ist ___ Donnerstag.“','时间小题：课程在星期四。'),[p('um',''),p('im',''),p('am','')],2,p('Vor einem Wochentag: am Donnerstag.','星期几前用 am：am Donnerstag。'),[p('„Um“ passt zu einer Uhrzeit. Donnerstag ist ein Wochentag.','um 配具体钟点，Donnerstag 是星期几。'),p('„Im“ passt etwa zu einem Monat. Donnerstag ist ein Wochentag.','im 可搭配月份，Donnerstag 是星期几。'),null]),
      c('ort-zeit-uhrzeit',p('Zeit: „Der Bus fährt ___ neun Uhr.“','时间小题：公交车九点发车。'),[p('um',''),p('am',''),p('im','')],0,p('Vor der Uhrzeit steht „um“.','具体钟点前用 um。'),[null,p('„Am“ passt zum Wochentag, nicht zu neun Uhr.','am 配星期几，不配九点。'),p('„Im“ passt etwa zu einem Monat, nicht zu neun Uhr.','im 可配月份，不配九点。')]),
      c('ort-zeit-monat',p('Zeit: „Wir machen ___ Juli Urlaub.“','时间小题：我们七月份休假。'),[p('am',''),p('im',''),p('um','')],1,p('Vor dem Monat steht „im“: im Juli. Das ist eine Zeitangabe.','月份前用 im：im Juli。这里表示时间。'),[p('„Am“ steht zum Beispiel vor Wochentagen, nicht vor „Juli“.','am 可配星期几，不配 Juli。'),null,p('„Um“ passt zu einer Uhrzeit. Juli ist ein Monat.','um 配具体钟点；Juli 是月份。')])
    ]
  }
];
