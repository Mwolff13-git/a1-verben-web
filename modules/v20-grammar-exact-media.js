// Metadata for already verified exact recordings, not a speech synthesis fallback.
export const exactGrammarRecordings={
  "Ich helfe dir.": "audio/345088801f20e87c6e1bf8f9.mp3",
  "Ich gebe dir die Adresse.": "audio/8185b203c87a3b0528fb4b55.mp3",
  "Er heißt Ben.": "audio/5b9bd054a384524126f76eae.mp3",
  "Kann ich dich etwas fragen?": "audio/1bf8f9639142ddcb34b0133e.mp3",
  "Du meldest dich an.": "audio/677ee92a6d567ea311e09ca7.mp3",
  "Ich lerne Deutsch.": "audio/91c2ccc21a71f1321ef05026.mp3",
  "Du bist heute früh hier.": "audio/14ddc6104b8ec32b0438a6b0.mp3",
  "Sie wohnt in Berlin.": "audio/4121cfcdbc2128cea290b936.mp3",
  "Wir kommen heute.": "audio/16e9d2acfbcce82acf8a616a.mp3",
  "Ihr kommt am Montag.": "audio/45282c8dcb096997206cf02e.mp3",
  "Du hilfst mir heute.": "audio/4f49f366f87318d64a24f8ef.mp3",
  "Meldest du dich an?": "audio/e6d59953a681150d92f2db0b.mp3",
  "Du arbeitest morgen im Büro.": "audio/4e7f27cc91144d4a07753b67.mp3",
  "Ich stehe morgen um sieben Uhr auf.": "audio/fcf9b46cec64adcbc3d77965.mp3",
  "Du hast schon gegessen. Die Rechnung liegt auf dem Tisch. Was möchtest du jetzt tun?": "audio/3179729ca65800d55752bd8e.mp3",
  "Im Garten konnte ich die Vögel hören.": "audio/c8a10f65b544e73188ee83fe.mp3",
  "Entschuldigen Sie bitte, das war mein Fehler.": "audio/47bbb3f61a245fe117c56ea0.mp3"
};
const grammarWordTips={
  "Ich lerne Deutsch.": {
    "Ich": "我（第一格主语）",
    "lerne": "学习（lernen 的现在时）"
  },
  "Du bist heute früh hier.": {
    "Du": "你（第一格主语）"
  },
  "Er heißt mit Nachnamen Li.": {
    "Er": "他或阳性名词所指的事物（第一格主语）"
  },
  "Sie wohnt in Berlin.": {
    "Sie": "她或阴性名词所指的事物（第一格主语）"
  },
  "Es ist neu.": {
    "Es": "中性名词所指的人或事物（第一格主语）"
  },
  "Wir kommen heute.": {
    "Wir": "我们（第一格主语）"
  },
  "Ihr kommt am Montag.": {
    "Ihr": "你们（熟人）（第一格主语）"
  },
  "In Berlin wohnen sie.": {
    "sie": "他们／她们（第一格主语）"
  },
  "Suchen Sie einen Tisch?": {
    "Sie": "您（礼貌称呼）（第一格主语）"
  },
  "Ben sieht mich.": {
    "mich": "我（第四格宾语）"
  },
  "Kann ich dich etwas fragen?": {
    "dich": "你（第四格宾语）"
  },
  "Ich sehe ihn vor dem Kino.": {
    "ihn": "他或阳性名词所指的事物（第四格宾语）"
  },
  "Ich besuche sie am Sonntag.": {
    "sie": "她或阴性名词所指的事物（第四格宾语）"
  },
  "Ich nehme es.": {
    "es": "中性名词所指的人或事物（第四格宾语）"
  },
  "Mia besucht uns morgen.": {
    "uns": "我们（第四格宾语）"
  },
  "Ich sehe euch morgen im Kurs.": {
    "euch": "你们（熟人）（第四格宾语）"
  },
  "Ich sehe sie schon.": {
    "sie": "他们／她们（第四格宾语）"
  },
  "Darf ich Sie etwas fragen?": {
    "Sie": "您（礼貌称呼）（第四格宾语）"
  },
  "Du hilfst mir heute.": {
    "mir": "我（第三格宾语）"
  },
  "Ich antworte dir morgen.": {
    "dir": "你（第三格宾语）"
  },
  "Ich danke ihm.": {
    "ihm": "他或阳性名词所指的事物（第三格宾语）"
  },
  "Ich zeige ihr den Weg.": {
    "ihr": "她或阴性名词所指的事物（第三格宾语）"
  },
  "Ich helfe ihm.": {
    "ihm": "他／它，表示得到帮助的人（第三格）"
  },
  "Ben gibt uns das Wasser.": {
    "uns": "我们（第三格宾语）"
  },
  "Ich gebe euch die Adresse.": {
    "euch": "你们（熟人）（第三格宾语）"
  },
  "Ich danke ihnen für die Hilfe.": {
    "ihnen": "他们／她们（第三格宾语）"
  },
  "Kann ich Ihnen helfen?": {
    "Ihnen": "您（礼貌称呼）（第三格宾语）"
  },
  "Ich sehe dich.": {
    "dich": "你（sehen 的第四格宾语）"
  },
  "Ich helfe dir.": {
    "dir": "你（helfen 的第三格宾语）"
  },
  "Ich gebe dir die Adresse.": {
    "dir": "你（收到地址的人，第三格）"
  },
  "Ich melde mich an. / Ich melde dich an.": {
    "4": "办理报名（anmelden 的变位部分）",
    "15": "anmelden（报名）的可分前缀",
    "25": "办理报名（anmelden 的变位部分）",
    "36": "anmelden（报名）的可分前缀",
    "mich": "我自己：给自己报名",
    "dich": "你：给对方报名"
  },
  "Er heißt Ben.": {
    "Er": "他（主语，第一格）"
  },
  "Ich sehe ihn.": {
    "ihn": "他（看见的对象，第四格）"
  },
  "Ich zeige ihm die Karte.": {
    "ihm": "他（看地图的人，第三格）"
  },
  "Ich gebe sie dir.": {
    "sie": "它（指 die Adresse，第四格）",
    "dir": "你（拿到地址的人，第三格）"
  },
  "Er besucht uns.": {
    "uns": "我们（被拜访的人，第四格）"
  },
  "Er hilft uns.": {
    "uns": "我们（得到帮助的人，第三格）"
  },
  "Ich melde mich an.": {
    "mich": "我自己：给自己报名",
    "melde": "办理报名（anmelden 的变位部分）",
    "an": "anmelden（报名）的可分前缀"
  },
  "Ich melde dich an.": {
    "dich": "你：报名对象是对方",
    "melde": "办理报名（anmelden 的变位部分）",
    "an": "anmelden（报名）的可分前缀"
  },
  "Du meldest dich an.": {
    "dich": "你自己（反身用法，和 Du 指同一人）"
  },
  "Ich helfe ihr.": {
    "ihr": "她（得到帮助的人，第三格）"
  },
  "Das ist ihr Buch.": {
    "ihr": "她的（物主形式，不是第三格人称代词）"
  },
  "Ich antworte ihr morgen.": {
    "ihr": "她（收到答复的人，第三格）"
  },
  "Ich zeige ihm den Plan.": {
    "ihm": "他（看图的人，第三格）"
  },
  "Ich besuche euch morgen.": {
    "euch": "你们（熟人，被拜访的人，第四格）"
  },
  "Ich gebe Ihnen die Adresse.": {
    "Ihnen": "您（礼貌称呼，收到地址的人，第三格）"
  },
  "Können Sie mir bitte helfen?": {
    "Sie": "您（礼貌称呼，主语）",
    "mir": "我（得到帮助的人，第三格）"
  },
  "Ich melde mich am Dienstag für den Deutschkurs an.": {
    "mich": "我自己（反身用法，和 Ich 指同一人）"
  },
  "Ich möchte dich anmelden.": {
    "möchte": "想（礼貌表达）",
    "dich": "你：报名对象是对方",
    "anmelden": "给某人报名；情态动词后不拆开"
  },
  "abholen → Ich hole dich ab.": {
    "abholen": "去接人；去取东西",
    "hole": "去接（abholen 的变位部分）",
    "dich": "你：被接的人",
    "ab": "abholen（去接）的可分前缀"
  },
  "bezahlen → Ich bezahle die Rechnung.": {
    "bezahlen": "付款",
    "bezahle": "付（这里指结账），be- 不分开",
    "Rechnung": "账单"
  },
  "Mia kauft heute ein.": {
    "kauft": "采购（einkaufen 的变位部分）",
    "ein": "einkaufen（购物）的可分前缀，不是数词"
  },
  "Am Samstag kauft Mia ein.": {
    "Am": "在（星期六）；am 相当于 an dem",
    "kauft": "采购（einkaufen 的变位部分）",
    "ein": "einkaufen（购物）的可分前缀，不是数词"
  },
  "Wann rufst du an?": {
    "rufst": "打电话（anrufen 的变位部分）",
    "an": "anrufen（打电话）的可分前缀"
  },
  "Rufst du heute an?": {
    "Rufst": "打电话（anrufen 的变位部分）",
    "an": "anrufen（打电话）的可分前缀"
  },
  "Mach bitte das Radio an!": {
    "Mach": "打开（anmachen 的祈使形式）",
    "an": "anmachen（打开电器）的可分前缀"
  },
  "Füllen Sie bitte das Formular aus!": {
    "Füllen": "填写（ausfüllen 的祈使形式）",
    "Sie": "您（敬称）",
    "Formular": "表格",
    "aus": "ausfüllen（填写）的可分前缀"
  },
  "Ich kann dich abholen.": {
    "kann": "能；可以",
    "dich": "你：被接的人",
    "abholen": "去接人；情态动词后不拆开"
  },
  "Meldest du dich an?": {
    "Meldest": "报名（anmelden 的变位部分）",
    "dich": "你自己：报名对象和主语 du 相同",
    "an": "anmelden（报名）的可分前缀"
  },
  "Am Sonntag stehst du erst gegen zehn auf.": {
    "Am": "在（星期日）；am 相当于 an dem",
    "stehst": "起床（aufstehen 的变位部分）",
    "erst": "才",
    "gegen": "大约（说时间）",
    "auf": "aufstehen（起床）的可分前缀"
  },
  "Wo meldest du dich für den Schwimmkurs an?": {
    "meldest": "报名（anmelden 的变位部分）",
    "dich": "你自己；和主语 du 相同",
    "für": "报名参加（后接要参加的课程）",
    "Schwimmkurs": "游泳课",
    "an": "anmelden（报名）的可分前缀"
  },
  "Machen Sie bitte die Lampe aus.": {
    "Machen": "关掉（ausmachen 的祈使形式）",
    "Sie": "您（敬称）",
    "Lampe": "灯",
    "aus": "ausmachen（关掉电器）的可分前缀"
  },
  "Unser Zug fährt von Gleis neun ab.": {
    "fährt": "发车（abfahren 的变位部分）",
    "von": "从（发车地点）",
    "Gleis": "站台（本句指从几号站台乘车）",
    "ab": "abfahren（发车）的可分前缀"
  },
  "Ich mache das Radio aus.": {
    "mache": "关掉（ausmachen 的变位部分）",
    "Radio": "收音机",
    "aus": "ausmachen（关闭电器）的可分前缀"
  },
  "Kannst du mich um acht am Bahnsteig abholen?": {
    "Kannst": "能；可以",
    "mich": "我：被接的人",
    "um": "在（具体钟点）",
    "am": "在（这个站台上），相当于 an dem",
    "Bahnsteig": "站台",
    "abholen": "去接；情态动词后不拆开"
  },
  "Am Rathaus steigen wir aus dem Bus aus.": {
    "23": "从……里（介词，后接第三格 dem Bus）",
    "35": "aussteigen（下车）的可分前缀",
    "Am": "在（这里指市政厅这一站）",
    "Rathaus": "市政厅",
    "steigen": "下车（aussteigen 的变位部分）"
  },
  "Ich muss den Herd ausmachen.": {
    "muss": "必须",
    "Herd": "炉灶",
    "ausmachen": "关闭（炉灶），情态动词后不拆开"
  },
  "Aufstehen → Ich stehe auf. Die Vorsilben von verstehen und bezahlen bleiben am Verb.": {
    "Aufstehen": "起床（这里只是以大写字母起句）",
    "stehe": "起床（aufstehen 的变位部分）",
    "auf": "aufstehen（起床）的可分前缀",
    "Vorsilben": "前缀",
    "verstehen": "理解，ver- 不分开",
    "bezahlen": "付款，be- 不分开"
  },
  "Hol(e) und ab bilden zusammen das Verb abholen.": {
    "ab": "abholen（去接、去取）的可分前缀",
    "abholen": "去接人；去取东西"
  },
  "Be- ist in bezahlen untrennbar; die Form bezahlt bleibt zusammen.": {
    "Be": "be-：不可分前缀",
    "bezahlen": "付款",
    "untrennbar": "不可分开",
    "bezahlt": "支付（bezahlen 的变位形式）"
  },
  "In verstehen ist ver- untrennbar.": {
    "verstehen": "理解",
    "ver": "ver-：不可分前缀",
    "untrennbar": "不可分开"
  },
  "Erklären bleibt zusammen: Ben erklärt mir die Aufgabe.": {
    "Erklären": "解释，er- 不分开",
    "erklärt": "解释（变位形式）",
    "mir": "给我：听解释的人，用第三格"
  },
  "Auf- ist hier betont und wird im einfachen Hauptsatz getrennt.": {
    "Auf": "auf-：这里指 aufstehen 的可分前缀",
    "betont": "重读",
    "getrennt": "分开"
  },
  "Ver- bleibt mit stehe verbunden: verstehe.": {
    "Ver": "ver-：不可分前缀",
    "verstehe": "理解（verstehen 的变位形式）"
  },
  "„Am Samstag“ ist ein Satzglied. Danach kommt kauft; ein steht am Ende.": {
    "17": "一个（这里是不定冠词）",
    "52": "einkaufen（购物）的可分前缀",
    "Satzglied": "句子成分",
    "kauft": "采购（einkaufen 的变位部分）"
  },
  "Kommt ist gebeugt; an steht in diesem einfachen Hauptsatz am Ende.": {
    "Kommt": "到达（ankommen 的变位部分）",
    "an": "ankommen（到达）的可分前缀",
    "gebeugt": "已经变位"
  },
  "Füllen steht nach Wir. Aus schließt die Satzklammer.": {
    "Füllen": "填写（ausfüllen 的变位部分）",
    "Aus": "ausfüllen（填写）的可分前缀",
    "Satzklammer": "动词框架"
  },
  "Für Mia brauchst du steht; auf bleibt am Ende.": {
    "steht": "起床（aufstehen 的变位部分）",
    "auf": "aufstehen（起床）的可分前缀"
  },
  "Bei wir heißt es kaufen. Der Zusatz ein steht ganz hinten.": {
    "kaufen": "采购（这里是 einkaufen 的变位部分）",
    "ein": "einkaufen（购物）的可分前缀"
  },
  "Anklicken wird hier getrennt: klickt … an.": {
    "Anklicken": "点击",
    "klickt": "点击（anklicken 的变位部分）",
    "an": "anklicken（点击）的可分前缀"
  },
  "Heute besetzt den ersten Platz. Dann folgen kommen und wir; an steht am Ende.": {
    "kommen": "到达（ankommen 的变位部分）",
    "an": "ankommen（到达）的可分前缀"
  },
  "Auf Wann folgt rufst, dann du; an steht vor dem Fragezeichen.": {
    "Auf": "跟在……之后（Auf … folgt … 的说法）",
    "rufst": "打电话（anrufen 的变位部分）",
    "an": "anrufen（打电话）的可分前缀"
  },
  "Ohne Fragewort steht Steigt zuerst. Aus bleibt am Ende.": {
    "Steigt": "下车（aussteigen 的变位部分）",
    "Aus": "aussteigen（下车）的可分前缀"
  },
  "Die Verbform Holst steht am Anfang, ab weiterhin am Ende.": {
    "Holst": "去接（abholen 的变位部分）",
    "ab": "abholen（去接）的可分前缀"
  },
  "„Um wie viel Uhr“ ist hier das erste Satzglied. Danach steht stehst; auf kommt ans Ende.": {
    "Um": "在（具体钟点），这里用在询问几点的短语里",
    "stehst": "起床（aufstehen 的变位部分）",
    "auf": "aufstehen（起床）的可分前缀"
  },
  "W-Frage: Wann + kommt + der Zug + an.": {
    "kommt": "到达（ankommen 的变位部分）",
    "an": "ankommen（到达）的可分前缀"
  },
  "Verstehst bleibt zusammen und steht in der Ja/Nein-Frage zuerst.": {
    "Verstehst": "理解（verstehen 的变位形式），ver- 不分开"
  },
  "Im geübten du-Imperativ steht Ruf ohne du vorne, an am Ende.": {
    "Ruf": "打电话（anrufen 的祈使形式）",
    "an": "anrufen（打电话）的可分前缀"
  },
  "Füllen Sie ist hier die höfliche Aufforderung. Aus steht am Ende.": {
    "Füllen": "填写（ausfüllen 的祈使形式）",
    "Sie": "您（敬称）",
    "Aus": "ausfüllen（填写）的可分前缀"
  },
  "Hier ist Zieh die Form für du. Der Zusatz aus folgt am Schluss.": {
    "Zieh": "脱（ausziehen 的祈使形式）",
    "aus": "ausziehen（脱下）的可分前缀"
  },
  "Die höfliche Form ist Rufen Sie; an bleibt am Ende.": {
    "Rufen": "打电话（anrufen 的祈使形式）",
    "Sie": "您（敬称）",
    "an": "anrufen（打电话）的可分前缀"
  },
  "Du kannst Füll oder Fülle sagen. Aus steht am Ende.": {
    "Füll": "填（ausfüllen 的祈使形式）",
    "Fülle": "填（ausfüllen 的另一种祈使形式）",
    "Aus": "ausfüllen（填写）的可分前缀"
  },
  "Auf Klicken folgt das höfliche Sie. An beendet die Aufforderung.": {
    "Auf": "跟在……之后（Auf … folgt … 的说法）",
    "Klicken": "点击（anklicken 的祈使形式）",
    "Sie": "您（敬称）",
    "An": "anklicken（点击）的可分前缀"
  },
  "Möchte ist die veränderte Form vorne. Der Infinitiv anmelden steht ungetrennt am Ende.": {
    "Möchte": "想（礼貌表达）",
    "anmelden": "报名",
    "ungetrennt": "不分开"
  },
  "Nach kann bleibt der Infinitiv abholen zusammen.": {
    "kann": "能；可以",
    "abholen": "去接；这里使用完整的不定式"
  },
  "Muss wird gebeugt; aufstehen steht zusammen am Ende.": {
    "Muss": "必须（这里是变位形式）",
    "aufstehen": "起床；这里使用完整的不定式"
  },
  "Dich bezeichnet die angesprochene Person. Mich wäre die sprechende Person selbst.": {
    "Dich": "你：这里指听话的人",
    "Mich": "我自己：这里指说话的人自己"
  },
  "Melde und an gehören zusammen. Mich bezieht sich auf das Subjekt ich.": {
    "Melde": "办理报名（anmelden 的变位部分）",
    "an": "anmelden（报名）的可分前缀",
    "Mich": "我自己：和主语 ich 相同",
    "auf": "指向（sich auf … beziehen 表示‘指……’）"
  },
  "In dieser Frage folgt dich auf du und der Zusatz an steht am Ende.": {
    "dich": "你自己：和主语 du 相同",
    "auf": "跟在……之后（folgt auf …）",
    "an": "anmelden（报名）的可分前缀"
  },
  "Du hörst stehst und am Ende auf.": {
    "stehst": "起床（aufstehen 的变位部分）",
    "auf": "aufstehen（起床）的可分前缀"
  },
  "Du hörst „für den Schwimmkurs“. Die Frage trennt meldest und an.": {
    "Schwimmkurs": "游泳课",
    "meldest": "报名（anmelden 的变位部分）",
    "an": "anmelden（报名）的可分前缀"
  },
  "„Machen Sie … aus“ ist die höfliche Bitte, etwas auszuschalten.": {
    "Machen": "关闭（ausmachen 的祈使形式）",
    "Sie": "您（敬称）",
    "aus": "ausmachen（关闭电器）的可分前缀"
  },
  "Du hörst „von Gleis neun“. Das Verb lautet abfahren; im Satz steht fährt … ab.": {
    "Gleis": "站台（本句指从几号站台发车）",
    "abfahren": "发车",
    "fährt": "发车（abfahren 的变位部分）",
    "ab": "abfahren（发车）的可分前缀"
  },
  "Du hörst mache und am Ende aus: ausmachen.": {
    "mache": "关闭（ausmachen 的变位部分）",
    "aus": "ausmachen（关闭电器）的可分前缀",
    "ausmachen": "关闭（电器）"
  },
  "Du hörst „am Bahnsteig“. Nach Kannst steht der volle Infinitiv abholen am Ende.": {
    "Bahnsteig": "站台",
    "Kannst": "能；可以",
    "abholen": "去接；这里使用完整的不定式"
  },
  "Du hörst „Am Rathaus“. Das Verb aussteigen wird im Satz als steigen … aus getrennt.": {
    "Rathaus": "市政厅",
    "aussteigen": "下车",
    "steigen": "下车（aussteigen 的变位部分）",
    "aus": "aussteigen（下车）的可分前缀"
  },
  "Du hörst „den Herd“. Nach muss steht der Infinitiv ausmachen ungetrennt am Ende.": {
    "Herd": "炉灶",
    "muss": "必须",
    "ausmachen": "关闭（炉灶）",
    "ungetrennt": "不分开"
  },
  "aufstehen": {
    "aufstehen": "起床；在简单主句中拆成变位形式和 auf"
  },
  "ab": {
    "ab": "abholen（去接、去取）的可分前缀"
  },
  "Mia bezahlt die Rechnung.": {
    "bezahlt": "付账（bezahlen 不拆开）",
    "Rechnung": "账单"
  },
  "ver bleibt am Verb.": {
    "ver": "ver-：这里指 verstehen 的不可分前缀"
  },
  "erklärt": {
    "erklärt": "解释（erklären 的变位形式），er- 不分开"
  },
  "auf": {
    "auf": "aufstehen（起床）的可分前缀"
  },
  "Ich verstehe dich.": {
    "verstehe": "理解（verstehen 的变位形式），ver- 不分开",
    "dich": "你：被理解的对象"
  },
  "Der Bus kommt gleich an.": {
    "kommt": "到达（ankommen 的变位部分）",
    "gleich": "马上；很快",
    "an": "ankommen（到达）的可分前缀"
  },
  "Wir füllen das Formular aus.": {
    "füllen": "填写（ausfüllen 的变位部分）",
    "Formular": "表格",
    "aus": "ausfüllen（填写）的可分前缀"
  },
  "Mia steht früh auf.": {
    "steht": "起床（aufstehen 的变位部分）",
    "früh": "早",
    "auf": "aufstehen（起床）的可分前缀"
  },
  "Wir kaufen heute ein.": {
    "kaufen": "采购（einkaufen 的变位部分）",
    "ein": "einkaufen（购物）的可分前缀，不是数词"
  },
  "Ben klickt den Link an.": {
    "klickt": "点击（anklicken 的变位部分）",
    "Link": "链接",
    "an": "anklicken（点击）的可分前缀"
  },
  "Heute kommen wir in Berlin an.": {
    "kommen": "到达（ankommen 的变位部分）",
    "in": "在（本句说到达的地点）",
    "an": "ankommen（到达）的可分前缀"
  },
  "Steigt ihr hier aus?": {
    "Steigt": "下车（aussteigen 的变位部分）",
    "ihr": "你们",
    "aus": "aussteigen（下车）的可分前缀"
  },
  "Holst du Mia morgen ab?": {
    "Holst": "去接（abholen 的变位部分）",
    "ab": "abholen（去接）的可分前缀"
  },
  "Holst du morgen Mia ab?": {
    "Holst": "去接（abholen 的变位部分）",
    "ab": "abholen（去接）的可分前缀"
  },
  "Um wie viel Uhr stehst du auf?": {
    "Um": "在（具体钟点），这里用来问几点",
    "stehst": "起床（aufstehen 的变位部分）",
    "auf": "aufstehen（起床）的可分前缀"
  },
  "Wann kommt der Zug an?": {
    "kommt": "到达（ankommen 的变位部分）",
    "Zug": "火车",
    "an": "ankommen（到达）的可分前缀"
  },
  "Verstehst du mich?": {
    "Verstehst": "理解（verstehen 的变位形式），ver- 不分开",
    "mich": "我：被理解的对象"
  },
  "Ruf mich bitte an!": {
    "Ruf": "打电话（anrufen 的祈使形式）",
    "mich": "我：接电话的人",
    "an": "anrufen（打电话）的可分前缀"
  },
  "Füllen Sie bitte das Formular aus.": {
    "Füllen": "填写（ausfüllen 的祈使形式）",
    "Sie": "您（敬称）",
    "Formular": "表格",
    "aus": "ausfüllen（填写）的可分前缀"
  },
  "Zieh bitte die Schuhe aus!": {
    "Zieh": "脱（ausziehen 的祈使形式）",
    "Schuhe": "鞋",
    "aus": "ausziehen（脱下）的可分前缀"
  },
  "Zieh die Schuhe bitte aus!": {
    "Zieh": "脱（ausziehen 的祈使形式）",
    "Schuhe": "鞋",
    "aus": "ausziehen（脱下）的可分前缀"
  },
  "Rufen Sie mich bitte an!": {
    "Rufen": "打电话（anrufen 的祈使形式）",
    "Sie": "您（敬称）",
    "mich": "我：接电话的人",
    "an": "anrufen（打电话）的可分前缀"
  },
  "Rufen Sie bitte mich an!": {
    "Rufen": "打电话（anrufen 的祈使形式）",
    "Sie": "您（敬称）",
    "mich": "我：这里特意强调打给我",
    "an": "anrufen（打电话）的可分前缀"
  },
  "Klicken Sie bitte den Link an.": {
    "Klicken": "点击（anklicken 的祈使形式）",
    "Sie": "您（敬称）",
    "Link": "链接",
    "an": "anklicken（点击）的可分前缀"
  },
  "Klicken Sie den Link bitte an.": {
    "Klicken": "点击（anklicken 的祈使形式）",
    "Sie": "您（敬称）",
    "Link": "链接",
    "an": "anklicken（点击）的可分前缀"
  },
  "Ich muss um sieben Uhr aufstehen.": {
    "muss": "必须",
    "um": "在（具体钟点）",
    "aufstehen": "起床；情态动词后不拆开"
  },
  "stehst … auf": {
    "stehst": "起床（aufstehen 的变位部分）",
    "auf": "aufstehen（起床）的可分前缀"
  },
  "Schwimmkurs": {
    "Schwimmkurs": "游泳课"
  },
  "Die Lampe ausmachen.": {
    "Lampe": "灯",
    "ausmachen": "关掉（电器）"
  },
  "Gleis neun": {
    "Gleis": "站台（本句指乘车的站台）",
    "neun": "九"
  },
  "mache … aus": {
    "mache": "关闭（ausmachen 的变位部分）",
    "aus": "ausmachen（关掉电器）的可分前缀"
  },
  "Am Bahnsteig.": {
    "Am": "在（站台上），相当于 an dem",
    "Bahnsteig": "站台"
  },
  "Am Rathaus.": {
    "Am": "在（市政厅这一站），相当于 an dem",
    "Rathaus": "市政厅"
  },
  "Der Herd.": {
    "Herd": "炉灶"
  },
  "Füll bitte das Formular aus!": {
    "Füll": "填写（ausfüllen 的祈使形式）",
    "Formular": "表格",
    "aus": "ausfüllen（填写）的可分前缀"
  },
  "Füll das Formular bitte aus!": {
    "Füll": "填写（ausfüllen 的祈使形式）",
    "Formular": "表格",
    "aus": "ausfüllen（填写）的可分前缀"
  },
  "Fülle bitte das Formular aus!": {
    "Fülle": "填写（ausfüllen 的祈使形式）",
    "Formular": "表格",
    "aus": "ausfüllen（填写）的可分前缀"
  },
  "Fülle das Formular bitte aus!": {
    "Fülle": "填写（ausfüllen 的祈使形式）",
    "Formular": "表格",
    "aus": "ausfüllen（填写）的可分前缀"
  },
  "Ich gehe morgen zur Schule.": {
    "gehe": "去（gehen 的现在时形式，虽然动作在明天）",
    "morgen": "明天",
    "zur": "去往（zu der）"
  },
  "Ich bin zur Schule gegangen.": {
    "bin": "sein 的现在时变位，这里是构成现在完成时的助动词",
    "gegangen": "gehen 的第二分词（去了）"
  },
  "Ich ging zur Schule.": {
    "ging": "gehen 的简单过去时形式（去了）"
  },
  "Ich arbeite jeden Montag.": {
    "arbeite": "工作（arbeiten 的现在时）",
    "jeden": "每一个",
    "Montag": "星期一"
  },
  "Berlin liegt in Deutschland.": {
    "liegt": "位于（liegen 的现在时）"
  },
  "Du arbeitest morgen im Büro.": {
    "arbeitest": "工作（arbeiten 的现在时第二人称单数）",
    "morgen": "明天",
    "Büro": "办公室"
  },
  "Ich stehe morgen um sieben Uhr auf.": {
    "stehe": "起床（aufstehen 的现在时变位部分）",
    "auf": "aufstehen（起床）的可分前缀",
    "morgen": "明天"
  },
  "Ich habe gestern Deutsch gelernt.": {
    "habe": "haben 的变位，这里是构成现在完成时的助动词",
    "gelernt": "lernen 的第二分词（学了）",
    "gestern": "昨天"
  },
  "Ich bin nach Hause gegangen.": {
    "bin": "构成现在完成时的助动词 sein 的变位",
    "gegangen": "gehen 的第二分词（去了）",
    "nach": "朝向，此处与 Hause 搭配表示回家"
  },
  "Du hast schon gegessen. Die Rechnung liegt auf dem Tisch. Was möchtest du jetzt tun?": {
    "hast": "构成现在完成时的助动词 haben 的变位",
    "gegessen": "essen 的第二分词（吃过）",
    "schon": "已经"
  },
  "Ich habe gearbeitet.": {
    "habe": "构成现在完成时的助动词 haben",
    "gearbeitet": "arbeiten 的第二分词（工作过）"
  },
  "Wir sind nach Hause gegangen.": {
    "sind": "sein 的复数变位，这里构成现在完成时",
    "gegangen": "gehen 的第二分词（去了）"
  },
  "Ich bin zu Hause geblieben.": {
    "bin": "这里是构成现在完成时的助动词",
    "geblieben": "bleiben 的第二分词（留下了）"
  },
  "Ich habe eingekauft.": {
    "habe": "这里是构成现在完成时的助动词",
    "eingekauft": "einkaufen 的第二分词（买东西了）；ge- 位于可分前缀 ein- 之后"
  },
  "Ich habe bezahlt.": {
    "habe": "这里是构成现在完成时的助动词",
    "bezahlt": "bezahlen 的第二分词（付款了），be- 为不可分前缀"
  },
  "Ich habe in Berlin studiert.": {
    "habe": "这里是构成现在完成时的助动词",
    "studiert": "studieren 的第二分词（读大学），-ieren 动词不加 ge-"
  },
  "Ich habe das Buch gelesen.": {
    "habe": "这里是构成现在完成时的助动词",
    "gelesen": "lesen 的第二分词（读过）"
  },
  "Ich war gestern zu Hause.": {
    "war": "sein 的简单过去时形式（当时在）",
    "gestern": "昨天"
  },
  "Ich hatte keine Zeit.": {
    "hatte": "haben 的简单过去时形式（当时有）",
    "keine": "没有"
  },
  "Ich musste gestern arbeiten.": {
    "musste": "müssen 的简单过去时形式（当时不得不）",
    "arbeiten": "工作（原形）",
    "gestern": "昨天"
  },
  "Im Garten konnte ich die Vögel hören.": {
    "konnte": "können 的简单过去时形式（当时能够）",
    "hören": "听见（原形）"
  },
  "Entschuldigen Sie bitte, das war mein Fehler.": {
    "war": "sein 的简单过去时（当时是）",
    "Fehler": "错误"
  },
  "Ich lernte gestern Deutsch.": {
    "lernte": "lernen 的简单过去时形式（学了）",
    "gestern": "昨天"
  },
  "Ich werde morgen arbeiten.": {
    "werde": "构成第一将来时的助动词 werden",
    "arbeiten": "工作（原形）",
    "morgen": "明天"
  },
  "Ich arbeite morgen.": {
    "arbeite": "工作（现在时形式，此处表达明天的计划）",
    "morgen": "明天"
  },
  "Es wird morgen regnen.": {
    "wird": "构成第一将来时的助动词 werden",
    "regnen": "下雨（原形）"
  },
  "Als ich ankam, hatte Mia schon gegessen.": {
    "Als": "当……时（过去的一次事件）",
    "ankam": "ankommen 的简单过去时形式（到达了，位于从句末）",
    "hatte": "构成过去完成时的助动词 haben 的过去时形式",
    "gegessen": "essen 的第二分词（吃过）",
    "schon": "已经"
  },
  "Als ich ankam, war Ben schon gegangen.": {
    "Als": "当……时（过去的一次事件）",
    "ankam": "ankommen 的简单过去时形式（到达了）",
    "war": "构成过去完成时的助动词 sein 的过去时形式",
    "gegangen": "gehen 的第二分词（走了）"
  },
  "Bis morgen werde ich die Aufgabe erledigt haben.": {
    "Bis": "直到……，此处表示截止时间",
    "werde": "第一将来时或第二将来时的助动词 werden",
    "erledigt": "erledigen 的第二分词（完成）",
    "haben": "与 erledigt 一起构成第二将来时的完成结构",
    "Aufgabe": "任务"
  },
  "Ich gehe heute zur Schule.": {
    "gehe": "去（现在时）",
    "heute": "今天"
  },
  "Ich bin gestern zur Schule gegangen.": {
    "bin": "构成现在完成时的助动词",
    "gestern": "昨天",
    "gegangen": "gehen 的第二分词（去了）"
  },
  "Ich ging gestern zur Schule.": {
    "ging": "gehen 的简单过去时形式（去了）",
    "gestern": "昨天"
  },
  "Ich werde morgen zur Schule gehen.": {
    "werde": "构成第一将来时的助动词 werden",
    "gehen": "去（原形）",
    "morgen": "明天"
  },
  "Ich habe gestern gearbeitet.": {
    "habe": "构成现在完成时的助动词",
    "gearbeitet": "arbeiten 的第二分词（工作过）",
    "gestern": "昨天"
  }
};
// Word IDs from the common renderer contain the token's UTF-16 offset.
// Position-specific notes come before literal-token notes, never global glosses.
export function grammarWordMeaning(sentence,word,wordId){
  if(!Object.hasOwn(grammarWordTips,sentence))return null;
  const glosses=grammarWordTips[sentence], offset=wordId?.match(/,(\d+)\]$/)?.[1];
  return Object.hasOwn(glosses,offset)?glosses[offset]:Object.hasOwn(glosses,word)?glosses[word]:null;
}
