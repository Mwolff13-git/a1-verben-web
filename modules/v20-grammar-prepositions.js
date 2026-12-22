// A1 supplement for the existing ort-zeit lesson, shared by both sites.
// Scope: everyday uses. Exercises reuse the established grammar model.
const b=(de,zh)=>({de,zh});
const q=(key,de,zh,choices,correct,why,whyZh)=>({
 id:'praep-'+key,kind:'choose',prompt:b(de,zh),choices:choices.map(de=>b(de,'')),correct,explain:b(why,whyZh)
});
const order=(key,de,zh,tokens,answer,why,whyZh)=>({
 id:'praep-'+key,kind:'order',prompt:b(de,zh),tokens,answers:[answer],explain:b(why,whyZh)
});
const section=(id,de,zh,rule,examples,drills)=>({id,de,zh,rule,examples,drills});

export const prepositionPractice=[
 section('wechsel','Ort und Richtung: Wo? Wohin?','地点与方向：在哪里？去哪里？',
  b('Die Wechselpräpositionen an, auf, hinter, in, neben, über, unter, vor und zwischen haben in Ortsangaben zwei Formen: Wo findet etwas statt? Dativ (dem/der/dem, im Plural den). Wohin kommt jemand oder etwas? Akkusativ (den/die/das, im Plural die). Bewegung am selben Ort bleibt Dativ.',
    'an、auf、hinter、in、neben、über、unter、vor、zwischen 表示空间关系时可接两种格。问“在哪里？”用第三格（阳性 dem、阴性 der、中性 dem，复数 den）；问“到哪里去？”用第四格（阳性 den、阴性 die、中性 das，复数 die）。只在同一地点活动，仍用第三格。'),
  [
   b('Das Buch liegt auf dem Tisch. → Ich lege es auf den Tisch.','书在桌上。→ 我把书放到桌上。'),
   b('Das Bild hängt an der Wand. → Ich hänge das Bild an die Wand.','画挂在墙上。→ 我把画挂到墙上。'),
   b('Die Kinder spielen im Garten. → Die Kinder laufen in den Garten.','孩子们在花园里玩。→ 孩子们跑进花园。'),
   b('Die Tasche steht neben dem Stuhl. → Ich stelle sie neben den Stuhl.','包在椅子旁边。→ 我把包放到椅子旁边。'),
   b('Die Lampe hängt über dem Tisch, der Teppich liegt unter dem Tisch.','灯挂在桌子上方，地毯在桌子下面。'),
   b('Der Hund sitzt vor der Tür, die Katze hinter der Tür.','狗坐在门前，猫在门后。'),
   b('Die Bank steht zwischen den Bäumen.','长椅在树木之间。')
  ],[
   q('wechsel-tisch-ort','Das Buch liegt auf ___ Tisch. (der Tisch)','书在桌上。请选择冠词。',['den','der','dem'],2,'Wo liegt es? Auf dem Tisch. Der Tisch steht hier im Dativ: dem Tisch.','问书在哪里：auf dem Tisch。阳性 der Tisch 的第三格是 dem Tisch。'),
   q('wechsel-tisch-ziel','Das Buch ist noch in meiner Hand. Ich lege es auf ___ Tisch. (der Tisch)','书还在我手里。我要把它放到桌上。',['den','dem','der'],0,'Wohin lege ich es? Auf den Tisch. Das Ziel steht nach „auf“ hier im Akkusativ.','问把书放到哪里：auf den Tisch。这里 auf 后的目的地用第四格。'),
   q('wechsel-garten','Die Kinder sind schon im Garten und rennen dort hin und her. Sie rennen ___ Garten.','孩子们已经在花园里，在里面来回跑。',['in den','im','ins'],1,'Die Kinder bleiben beim Rennen im Garten. „Im“ = „in dem“: Dativ für den Ort.','孩子们跑步时一直在花园里。im = in dem，表示地点，用第三格。'),
   q('wechsel-neben','Mia steht. Jetzt setzt sie sich neben ___ Mutter. (die Mutter)','米娅站着。现在她坐到妈妈旁边。',['der','dem','die'],2,'Mia nimmt einen Platz neben ihrer Mutter ein: Wohin? Neben die Mutter (Akkusativ).','米娅坐到妈妈旁边，问“坐到哪里？”，用第四格 neben die Mutter。'),
   q('wechsel-unter','Der Ball rollt quer durchs Zimmer unter ___ Tisch und bleibt dort. (der Tisch)','球穿过房间，滚到桌子底下并停在那里。',['den','dem','der'],0,'Unter den Tisch ist das Ziel des Balls. Bei „unter“ steht dafür der Akkusativ.','球滚到桌子底下，桌子底下是目的地。unter 后面用第四格 den Tisch。'),
   q('wechsel-vor','Das Fahrrad steht vor ___ Tür. (die Tür)','自行车在门前。',['die','der','den'],1,'Vor der Tür beantwortet „Wo steht es?“. Bei „die Tür“ lautet der Dativ „der Tür“.','vor der Tür 回答“自行车在哪里？”。阴性 die Tür 的第三格是 der Tür。'),
   order('wechsel-hinter','Ordne den Satz. Beginne mit „Der Hund“. Er bleibt an diesem Ort, nicht vor dem Haus.','狗一直待在房子后面。请以 Der Hund 开头排列句子。',['hinter dem Haus.','bleibt','Der Hund'],'Der Hund bleibt hinter dem Haus.','Hinter dem Haus ist der Ort, an dem der Hund bleibt: Dativ.','hinter dem Haus 指狗所在的地点，用第三格。')
  ]),
 section('zeit','Zeit: Wann? Von wann bis wann?','时间：什么时候？从什么时候到什么时候？',
  b('am bei Wochentagen und vielen Tageszeiten (am Montag, am Morgen; aber in der Nacht). um bei einer genauen Uhrzeit, im bei Monaten und Jahreszeiten. von … bis nennt Anfang und Ende. seit nennt den Anfang von etwas, das bis heute dauert.',
    '星期几和许多表示一天中时段的词前用 am（am Montag、am Morgen；但说 in der Nacht）。具体钟点前用 um，月份和季节前用 im。von … bis 表示起止时间，seit 表示某事从什么时候开始并持续至今。'),
  [
   b('Am Montag beginnt der Kurs um acht Uhr.','课程星期一八点开始。'),
   b('Im Mai ist der Laden von neun bis achtzehn Uhr offen.','五月，商店从九点开到十八点。'),
   b('Seit Montag lerne ich hier.','我从星期一开始就在这里学习，现在还在学。')
  ],[
   q('zeit-tag','Die Schule beginnt ___ Dienstag.','学校星期二开学。',['im','am','um'],1,'Dienstag ist ein Wochentag. Deshalb: am Dienstag.','Dienstag 是星期几，所以说 am Dienstag。'),
   q('zeit-punkt','Der Film beginnt ___ halb neun.','电影八点半开始。',['um','im','am'],0,'Halb neun ist eine genaue Uhrzeit. Dafür steht „um“.','halb neun 是具体钟点八点半，前面用 um。'),
   q('zeit-jahreszeit','___ Winter ist es kalt.','冬天很冷。',['Um','Am','Im'],2,'Winter ist eine Jahreszeit. Wir sagen: im Winter.','Winter 是季节，所以说 im Winter。'),
   q('zeit-zeitraum','Die Bibliothek ist ___ neun ___ sechzehn Uhr geöffnet.','图书馆从九点开放到十六点。',['von / bis','seit / bis','um / am'],0,'„Von neun bis sechzehn Uhr“ nennt Anfang und Ende der Öffnungszeit.','von neun bis sechzehn Uhr 给出开放的起止时间。'),
   q('zeit-seit','Heute ist Freitag. ___ Montag lerne ich hier, und nächste Woche komme ich wieder.','今天是星期五。我从星期一开始就在这里学习，下周还会来。',['Bis','Seit','Um'],1,'„Seit Montag“ nennt den Anfang: Das Lernen dauert bis heute an.','seit Montag 指从星期一开始，这里一直学到现在。'),
   order('zeit-ordnen','Beginne mit „Am Samstag“. Das Konzert fängt um zehn Uhr an.','音乐会星期六十点开始。请以 Am Samstag 开头排列。',['um zehn Uhr.','beginnt das Konzert','Am Samstag'],'Am Samstag beginnt das Konzert um zehn Uhr.','Am Samstag ist der Tag; um zehn Uhr ist die genaue Uhrzeit.','am Samstag 表示哪一天，um zehn Uhr 表示具体几点。')
  ]),
 section('dativ','Fester Dativ: mit, bei, nach, aus, von, zu','固定第三格：mit、bei、nach、aus、von、zu',
  b('Nach diesen Präpositionen steht der Dativ, auch bei einem Ziel: „Ich gehe zu meiner Ärztin.“ Die Form des Artikels ändert sich: der/das → dem, die → der, Plural die → den (oft mit zusätzlichem -n am Nomen, z. B. mit den Kindern).',
    '这些介词后固定用第三格，即使表示目的地也是如此，如 Ich gehe zu meiner Ärztin。定冠词：阳性 der 和中性 das 变 dem，阴性 die 变 der，复数 die 变 den（名词往往也加 -n，如 mit den Kindern）。'),
  [
   b('mit dem Bus fahren, bei der Oma sein','坐公交车、在奶奶家'),
   b('nach dem Essen warten, aus der Schule kommen','饭后等候、从学校出来'),
   b('vom Bahnhof kommen, zur Ärztin gehen','从火车站过来、去找女医生')
  ],[
   q('dativ-mit','Wir fahren mit ___ Bus zur Arbeit. (der Bus)','我们坐公交车去上班。',['den','dem','der'],1,'„Mit“ verlangt den Dativ. Aus „der Bus“ wird „mit dem Bus“.','mit 后固定用第三格：der Bus 变为 mit dem Bus。'),
   q('dativ-bei','Heute bin ich bei ___ Oma. (meine Oma)','今天我在奶奶家。',['meine','meinen','meiner'],2,'„Bei“ verlangt Dativ. Oma ist feminin: bei meiner Oma.','bei 后固定用第三格。Oma 是阴性，用 bei meiner Oma。'),
   q('dativ-nach','Nach ___ Essen trinke ich Tee. (das Essen)','饭后我喝茶。',['dem','das','den'],0,'„Nach“ steht hier vor einer Zeitangabe, verlangt aber wie in seinen anderen Verwendungen den Dativ.','nach 在这里表示“在……之后”，后面仍用第三格 dem Essen。'),
   q('dativ-aus','Die Kinder kommen gerade aus ___ Schule. (die Schule)','孩子们刚从学校出来。',['die','der','den'],1,'„Aus“ heißt hier „von drinnen nach draußen“ und verlangt den Dativ: aus der Schule.','aus 在这里表示“从里面出来”，后面用第三格 aus der Schule。'),
   q('dativ-von','Sie kommt von ___ Bahnhof. (der Bahnhof)','她从火车站过来。',['den','der','dem'],2,'„Von“ verlangt Dativ: von dem Bahnhof. Häufig sagt man kurz „vom Bahnhof“.','von 后固定用第三格：von dem Bahnhof，常缩写为 vom Bahnhof。'),
   q('dativ-zu','Ich gehe zu ___ Ärztin. (meine Ärztin)','我要去找我的女医生看病。',['meiner','meine','meinen'],0,'Auch bei einem Ziel verlangt „zu“ den Dativ: zu meiner Ärztin.','即使表示去哪里，zu 后也固定用第三格：zu meiner Ärztin。')
  ]),
 section('akkusativ','Fester Akkusativ: für, ohne, durch, gegen, um','固定第四格：für、ohne、durch、gegen、um',
  b('Nach diesen Präpositionen steht in den Beispielen immer der Akkusativ. Das sieht man am besten bei maskulinen Nomen: der → den und ein → einen. „Ohne Schirm“ ohne Artikel ist ebenfalls richtig; wenn du einen unbestimmten Artikel benutzt, heißt es „ohne einen Schirm“.',
    '这些例子里的介词后用第四格。阳性名词的变化最明显：der → den，ein → einen。ohne Schirm 不带冠词也可以；若要用不定冠词，则说 ohne einen Schirm。'),
  [
   b('Das ist für meinen Bruder. Ich gehe ohne einen Schirm.','这是给我哥哥（或弟弟）的。我不带伞出门。'),
   b('Wir gehen durch den Park. Der Radfahrer fährt gegen den Wind.','我们穿过公园。骑车人逆风骑行。'),
   b('Wir laufen um den See. Der Film beginnt um acht Uhr.','我们绕湖跑。电影八点开始。（第一个 um 表示“绕着”，第二个用在钟点前。）')
  ],[
   q('akk-fuer','Das Geschenk ist für ___ Bruder. (mein Bruder)','这份礼物是给我哥哥（或弟弟）的。',['meinen','meinem','mein'],0,'„Für“ verlangt Akkusativ. Bei „mein Bruder“ heißt das „für meinen Bruder“.','für 后固定用第四格，阳性 mein Bruder 变为 für meinen Bruder。'),
   q('akk-ohne','Er geht ohne ___ Schirm aus dem Haus. (ein Schirm)','他没带伞就出门了。请填入不定冠词。',['ein','einem','einen'],2,'„Ohne“ verlangt Akkusativ. Der unbestimmte Artikel lautet hier „einen“.','ohne 后固定用第四格，阳性不定冠词用 einen。'),
   q('akk-durch','Der Weg führt durch ___ Park. (der Park)','这条路穿过公园。',['dem','den','der'],1,'„Durch“ verlangt Akkusativ. Deshalb heißt es „durch den Park“.','durch 后固定用第四格，所以说 durch den Park。'),
   q('akk-gegen','Der Radfahrer fährt gegen ___ Wind. (der Wind)','骑车人逆风骑行。',['den','dem','der'],0,'„Gegen“ bedeutet hier „entgegen der Richtung“ und verlangt den Akkusativ: gegen den Wind.','gegen 在这里表示“逆着”，后面用第四格 gegen den Wind。'),
   q('akk-um','Wir laufen einmal um ___ See herum. (der See)','我们绕着湖跑一圈。',['dem','der','den'],2,'„Um … herum“ beschreibt einen Weg rund um etwas. Nach „um“ steht der Akkusativ: um den See.','um … herum 表示绕着某物走。um 后用第四格：um den See。')
  ]),
 section('kurzformen','Kurzformen: im, ins, am, ans, zum, zur, beim, vom','介词和冠词的合写形式',
  b('Häufig verschmelzen Präposition und bestimmter Artikel. Lerne die kurze und die lange Form zusammen. Der Kasus bleibt gleich: „im“ enthält dem (Dativ), „ins“ enthält das (hier Akkusativ). „Zum“ und „zur“ bleiben Dativ, auch wenn sie ein Ziel nennen.',
    '介词经常和定冠词合写。请把缩写与完整形式一起记。合写不改变格：im 里面是第三格 dem；ins 里面是第四格 das。zum 和 zur 即使用来表示目的地，也仍是第三格。'),
  [
   b('im = in dem, ins = in das','im Kino（在电影院里），ins Kino（去电影院）。'),
   b('am = an dem, ans = an das','am Fenster（在窗边），ans Fenster（到窗边去）。'),
   b('zum = zu dem, zur = zu der','zum Bahnhof（去火车站），zur Post（去邮局）。'),
   b('beim = bei dem, vom = von dem','beim Arzt（在医生那里），vom Bahnhof（从火车站过来）。')
  ],[
   q('kurz-im','Welche Kurzform ersetzt „in dem“ in „Wir sitzen in dem Café“?','Wir sitzen in dem Café 中，in dem 可以缩写成什么？',['ins','im','am'],1,'Im = in dem. Wir sitzen bereits im Café: Dativ.','im = in dem。我们已经坐在咖啡馆里，用第三格。'),
   q('kurz-ins','Welche Kurzform ersetzt „in das“ in „Wir gehen in das Café“?','Wir gehen in das Café 中，in das 可以缩写成什么？',['ins','im','ans'],0,'Ins = in das. Das Café ist hier das Ziel: Akkusativ.','ins = in das。咖啡馆是目的地，用第四格。'),
   q('kurz-am','Welche Kurzform ersetzt „an dem“ in „Ich stehe an dem Fenster“?','Ich stehe an dem Fenster 中，an dem 可以缩写成什么？',['ans','im','am'],2,'Am = an dem. Es ist der Ort, an dem ich stehe.','am = an dem。这里表示我站着的地点。'),
   q('kurz-ans','Welche Kurzform ersetzt „an das“ in „Ich gehe an das Fenster“?','Ich gehe an das Fenster 中，an das 可以缩写成什么？',['am','ans','ins'],1,'Ans = an das. „An das Fenster“ beantwortet hier „Wohin?“.','ans = an das。an das Fenster 回答“去哪里？”。'),
   q('kurz-zum','Welche Kurzform ersetzt „zu dem“ in „Sie geht zu dem Bahnhof“?','Sie geht zu dem Bahnhof 中，zu dem 可以缩写成什么？',['zum','zur','vom'],0,'Zum = zu dem. „Zu“ verlangt Dativ: dem Bahnhof.','zum = zu dem。zu 后固定用第三格 dem Bahnhof。'),
   q('kurz-zur','Welche Kurzform ersetzt „zu der“ in „Er geht zu der Post“?','Er geht zu der Post 中，zu der 可以缩写成什么？',['zum','beim','zur'],2,'Zur = zu der. Die Post ist feminin; der ist hier der Dativartikel.','zur = zu der。Post 是阴性名词，der 在这里是第三格冠词。'),
   q('kurz-beim','Welche Kurzform ersetzt „bei dem“ in „Sie wartet bei dem Arzt“?','Sie wartet bei dem Arzt 中，bei dem 可以缩写成什么？',['beim','vom','zum'],0,'Beim = bei dem. Es beschreibt hier, wo sie wartet, nicht wohin sie geht.','beim = bei dem。这里说她在哪里等候，不是去哪里。'),
   q('kurz-vom','Welche Kurzform ersetzt „von dem“ in „Ich komme von dem Bahnhof“?','Ich komme von dem Bahnhof 中，von dem 可以缩写成什么？',['zum','vom','beim'],1,'Vom = von dem. „Vom Bahnhof“ beschreibt, woher du kommst.','vom = von dem。vom Bahnhof 说明你从哪里来。')
  ])
];
