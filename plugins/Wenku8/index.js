export default function createPlugin(host) {
  function tagsOf(...groups){
    const tags=[];
    for(const raw of groups.flat()){
      const value=typeof raw==='string'?raw:raw?.tag_name||raw?.name;
      if(typeof value!=='string')continue;
      for(const word of value.split(/[\s,，、|;；\/]+/)){
        const t=fold(word.replace(/^#/,''));
        if(!t||/(文库|出版社)$/.test(t)||t.length>14||/[<>&]/.test(t)||/^(?:文库|日本|日轻|小说|日本轻小说|轻小说系列|轻小说|连载中?|已完结|完结|其他|\d+年?)$/.test(t))continue;
        if(!tags.includes(t))tags.push(t);
        if(tags.length>=8)return tags;
      }
    }
    return tags;
  }
  function htmlTags(html){
    const meta=html.match(/(?:property|name)=["'](?:og:novel:)?tags["']\s+content=["']([^"']+)/i)?.[1];
    const links=Array.from(html.matchAll(/<em class=["']tag-small[^"']*["']>\s*<a[^>]*>([^<]+)<\/a>/gi),m=>m[1]);
    const local=html.match(/(?:作品Tags|作品标签|小说标签|作品TAG|作品类型|文章类型)\s*[:：]?(?:\s*<[^>]+>)*\s*([^<\r\n]{1,120})/i)?.[1];
    return tagsOf(meta,links,meta||links.length?null:local);
  }
  const source=originalSource(host,kingdomRating,tagsOf,htmlTags,pageTags);
  const variants=new Map();
  const pairs=Array.from('偽伪啟启嫻娴媯妫么幺抬擡稜棱簷檐汙污洩泄溈沩潀潨為为痺痹著着睪睾韁缰蒍𫇭眾众裡里踴踊缽钵針针鯰鲶麵面顎颚乗乘亜亚仏佛仮假伝传価价倹俭児儿両两氷冰剰剩剣剑剤剂労劳勲勋勧劝巻卷呉吴呪咒唖哑単单噛啮厳严圏圈囲围円圆図图団团増增圧压塁垒壊坏壌壤壱壹奨奖粧妆嬢娘実实寛宽専专対对巌岩巣巢帯带厠厕廃废広广庁厅弾弹従从徴征徳德恵惠悪恶悩恼応应懐怀戦战戯戏戸户戻戾払拂抜拔拝拜挿插掲揭掻搔揺摇捜搜択择撃击拠据拡扩摂摄撹搅収收効效勅敕晩晚曁暨暦历暁晓曽曾桝枡査查桟栈楡榆栄荣楽乐様样検检桜樱権权歓欢歩步歳岁歴历帰归殻壳毎每気气汚污渉涉涙泪浄净渇渴渓溪満满溌泼渋涩沢泽済济浜滨沪滤滝泷瀬濑焔焰焼烧営营犠牺猟猎獣兽弁辨産产畳叠疏疎痩瘦発发皐皋砕碎稲稻頴颕穂穗穏稳穣穰竃竈粋粹絶绝糸丝経经緑绿緒绪縁缘県县縦纵総总繍绣縄绳絵绘繋系継继続续繊纤欠缺缶罐連连聡聪聴听粛肃脳脑臓脏挙举舎舍茘荔荘庄煙烟薫薰蔵藏芸艺薬药処处蛍萤蝋蜡覚觉覧览観观説说謡谣証证訳译読读変变譲让豊丰予豫弐贰売卖頼赖賛赞贋赝軽轻輌辆転转逓递遙遥遅迟辺边郷乡醋酢酔醉醤酱醗酦醸酿釈释舗铺録录銭钱錬炼鉄铁鋳铸鉱鑛閲阅関关陥陷険险隠隐雑杂鶏鸡覇霸霊灵顔颜顕显騒骚駆驱験验駅驿髄髓髪发闘斗鼈鳖鴎鸥鹸碱塩盐麺面麹曲黒黑黙默斉齐斎斋歯齿齢龄竜龙亀龟㑮𫝈㑯㑔㑳㑇㑶㐹㒓𠉂㓄𪠟㓨刾㔋𪟎㖮𪠵㗲𠵾㗿𪡛㘉𠰱㘓𪢌㘔𫬐㘚㘎㛝𫝦㜄㚯㜏㛣㜐𫝧㜗𡞋㜢𡞱㜷𡝠㞞𪨊㟺𪩇㠏㟆㠣𫵷㢗𪪑㢝𢋈㥮㤘㦎𢛯㦛𢗓㦞𪫷㨻𪮃㩋𪮋㩜㨫㩳㧐㩵擜㪎𪯋㯤𣘐㰙𣗙㵗𣳆㵾𪷍㶆𫞛㷍𤆢㷿𤈷㸇𤎺㹽𫞣㺏𤠋㺜𪺻㻶𪼋㿖𪽮㿗𤻊㿧𤽯䀉𥁢䀹𥅴䁪𥇢䁻䀥䂎𥎝䃮鿎䅐𫀨䅳𫀬䆉𫁂䉑𫁲䉙𥬀䉬𫂈䉲𥮜䉶𫁷䊭𥺅䊷䌶䊺𫄚䋃𫄜䋔𫄞䋙䌺䋚䌻䋦𫄩䋹䌿䋻䌾䋼𫄮䋿𦈓䌈𦈖䌋𦈘䌖𦈜䌝𦈟䌟𦈞䌥𦈠䌰𦈙䍤𫅅䍦䍠䍽𦍠䎙𫅭䎱䎬䓣𬜯䕤𫟕䕳𦰴䖅𫟑䗅𫊪䗿𧉞䙔𫋲䙡䙌䙱𧜭䚩𫌯䛄𫍠䛳𫍫䜀䜧䜖𫟢䝭𫎧䝻𧹕䝼䞍䞈𧹑䞋𫎪䞓𫎭䟃𫎺䟆𫎳䟐𫎱䠆𫏃䠱𨅛䡐𫟤䡩𫟥䡵𫟦䢨𨑹䤤𫟺䥄𫠀䥇䦂䥑鿏䥕𬭯䥗𫔋䥩𨱖䥯𫔆䥱䥾䦘𨸄䦛䦶䦟䦷䦯𫔵䦳𨷿䧢𨸟䪊𫖅䪏𩏼䪗𩐀䪘𩏿䪴𫖫䪾𫖬䫀𫖱䫂𫖰䫟𫖲䫴𩖗䫶𫖺䫻𫗇䫾𫠈䬓𫗊䬘𩙮䬝𩙯䬞𩙧䬧𫗟䭀𩠇䭃𩠈䭑𫗱䭔𫗰䭿𩧭䮄𫠊䮝𩧰䮞𩨁䮠𩧿䮫𩨇䮰𫘮䮳𩨏䮾𩧪䯀䯅䯤𩩈䰾鲃䱀𫚐䱁𫚏䱙𩾈䱧𫚠䱬𩾊䱰𩾋䱷䲣䱸𫠑䱽䲝䲁鳚䲅𫚜䲖𩾂䲘鳤䲰𪉂䳜𫛬䳢𫛰䳤𫛮䳧𫛺䳫𫛼䴉鹮䴋𫜅䴬𪎈䴱𫜒䴴𪎋䴽𫜔䵳𪑅䵴𫜙䶕𫜨䶲𫜳丟丢並并乾干亞亚佇伫佈布佔占併并侖仑侶侣侷局俁俣係系俓𠇹俔伣俠侠俥伡俬私倀伥倆俩倈俫倉仓個个們们倖幸倫伦倲㑈偉伟偑㐽側侧偵侦傌㐷傑杰傖伧傘伞備备傢家傭佣傯偬傳传傴伛債债傷伤傾倾僂偻僅仅僉佥僑侨僕仆僞伪僤𫢸僥侥僨偾僱雇價价儀仪儁俊儂侬億亿儈侩儉俭儎傤儐傧儔俦儕侪儘尽償偿儣𠆲優优儭𠋆儲储儷俪儸㑩儺傩儻傥儼俨兇凶兌兑兒儿兗兖兩两冊册冑胄冪幂凈净凍冻凙𪞝凜凛凱凯別别刪删剄刭則则剋克剗刬剛刚剝剥剮剐剴剀創创剷铲剾𠛅劃划劇剧劉刘劊刽劌刿劍剑劏㓥劑剂劚㔉勁劲勑𠡠動动務务勛勋勝胜勞劳勢势勣𪟝勩勚勱劢勳勋勸劝匭匦匯汇匱匮協协卹恤卽即厙厍厤历厭厌厲厉厴厣叄叁叢丛吒咤吳吴吶呐呂吕咼呙員员哯𠯟唄呗唓𪠳唸念問问啓启啞哑啢唡喎㖞喚唤喪丧喬乔單单喲哟嗆呛嗇啬嗊唝嗎吗嗚呜嗩唢嗰𠮶嗶哔嗹𪡏嘆叹嘍喽嘓啯嘔呕嘖啧嘗尝嘜唛嘩哗嘪𪡃嘮唠嘯啸嘰叽嘳𪡞嘵哓嘸呒嘺𪡀嘽啴噁恶噅𠯠噚㖊噝咝噞𪡋噠哒噥哝噦哕噯嗳噲哙噴喷噸吨噹当嚀咛嚇吓嚌哜嚐尝嚕噜嚙啮嚛𪠸嚥咽嚦呖嚧𠰷嚨咙嚮向嚲亸嚳喾嚴严嚶嘤嚽𪢕囀啭囁嗫囂嚣囃𠱞囅冁囈呓囉啰囌苏囒𪢠囪囱圇囵圍围園园圓圆圖图團团圞𪢮垻坝埡垭埨𫭢埬𪣆埰采執执堅坚堊垩堖垴堚𪣒堝埚堯尧報报場场塊块塋茔塏垲塒埘塗涂塚冢塢坞塤埙塵尘塸𫭟塹堑塿𪣻墊垫墜坠墠𫮃墰坛墲𪢸墳坟墶垯墻墙墾垦壇坛壈𡒄壋垱壎埙壓压壗𡋤壘垒壙圹壚垆壜坛壞坏壟垄壠垅壢坜壣𪤚壩坝壪塆壺壶壼壸夠够夢梦夥伙夾夹奐奂奩奁奪夺奬奖奮奋奼姹妝妆姍姗姦奸娙𫰛娛娱婁娄婡𫝫婦妇婭娅媈𫝨媧娲媰㛀媼媪媽妈嫋袅嫗妪嫵妩嫺娴嫿婳嬀妫嬃媭嬇𫝬嬈娆嬋婵嬌娇嬙嫱嬡嫒嬣𪥰嬤嬷嬦𫝩嬪嫔嬰婴嬸婶嬻𪥿孃娘孄𫝮孆𫝭孇𪥫孋㛤孌娈孎𡠟孫孙孻𡥧孾𪧀孿孪宮宫寀采寠𪧘實实寧宁審审寬宽寵宠專专尋寻對对導导尷尴屍尸屓屃屜屉屢屡層层屨屦屩𪨗岡冈峴岘島岛崍崃崑昆崗岗崙仑崢峥崬岽嵐岚嵗岁嵼𡶴嵽𫶇嵾㟥嶁嵝嶄崭嶇岖嶈𡺃嶔嵚嶗崂嶘𡺄嶠峤嶢峣嶧峄嶨峃嶮崄嶸嵘嶹𫝵嶺岭嶼屿巊𪩎巋岿巒峦巔巅巖岩巗𪨷巘𪩘巰巯巹卺帥帅師师帳帐帶带幀帧幃帏幓㡎幗帼幘帻幝𪩷幟帜幣币幩𪩸幫帮幬帱幹干幾几庫库廁厕廂厢廄厩廈厦廎庼廕荫廚厨廝厮廞𫷷廟庙廠厂廡庑廢废廣广廧𪪞廩廪廬庐廳厅弒弑弔吊弳弪張张強强彃𪪼彄𫸩彆别彈弹彔录彙汇彠彟彫雕彲彨彿佛後后從从徠徕復复徵征徹彻徿𪫌恥耻悞悮悵怅悶闷悽凄惡恶惱恼惲恽惻恻愛爱愜惬愨悫愴怆愷恺愻𢙏愾忾慄栗態态慍愠慚惭慟恸慣惯慤悫慪怄慫怂慮虑慳悭慶庆慺㥪慼戚慾欲憂忧憊惫憐怜憑凭憒愦憖慭憚惮憢𢙒憤愤憫悯憮怃憲宪憶忆憸𪫺憹𢙐懀𢙓懇恳應应懌怿懍懔懎𢠁懞蒙懟怼懣懑懤㤽懨恹懲惩懶懒懷怀懸悬懺忏懼惧懾慑戇戆戔戋戧戗戩戬戰战戱戏戲戏戶户拋抛挩捝挱挲捨舍捫扪捱挨捲卷掃扫掄抡掆㧏掗挜掙挣掚𪭵掛挂採采揀拣揚扬換换揮挥揯搄損损搖摇搗捣搵揾搶抢摋𢫬摐𪭢摜掼摟搂摯挚摳抠摶抟摺折摻掺撈捞撊𪭾撏挦撐撑撓挠撝㧑撟挢撣掸撥拨撧𪮖撫抚撲扑撳揿撻挞撾挝撿捡擁拥擄掳擇择擊击擋挡擓㧟據据擟𪭧擠挤擣捣擫𢬍擬拟擯摈擰拧擱搁擲掷擴扩擷撷擺摆擻擞擼撸擽㧰擾扰攄摅攆撵攋𪮶攏拢攔拦攖撄攙搀攛撺攜携攝摄攢攒攣挛攤摊攪搅攬揽敎教敓敚敗败敵敌斂敛斃毙斅𢽾斆敩斕斓斬斩斸𣃁於于旂旗旣既昇升時时晛𬀪暈晕暉晖暐𬀩暘旸暢畅暫暂曄晔曆历曇昙曉晓曊𪰶曏向曖暧曠旷曥𣆐曨昽曬晒書书朥𦛨朧胧朮术東东枴拐柵栅柺拐桱𣐕桿杆梔栀梖𪱷梘枧梜𬂩梟枭梲棁棄弃棊棋棖枨棗枣棟栋棡㭎棧栈棲栖棶梾椏桠椲㭏楇𣒌楊杨楓枫楨桢業业極极榘矩榦干榪杩榮荣榲榅榿桤構构槍枪槓杠槤梿槧椠槨椁槫𣏢槮椮槳桨槶椢槼椝樁桩樂乐樅枞樑梁標标樠𣗊樢㭤樣样樤𣔌樧榝樫㭴樳桪樸朴樹树樺桦樿椫橈桡橋桥機机橢椭橯𣓿檁檩檉柽檔档檜桧檟槚檢检檣樯檭𣘴檮梼檯台檳槟檵𪲛檸柠檻槛櫃柜櫅𪲎櫍𬃊櫓橹櫚榈櫛栉櫝椟櫞橼櫟栎櫠𪲮櫥橱櫧槠櫨栌櫪枥櫫橥櫬榇櫱蘖櫳栊櫸榉櫻樱欄栏欅榉欇𪳍權权欍𣐤欏椤欐𪲔欑𪴙欒栾欓𣗋欖榄欘𣚚欞棂欽钦歎叹歟欤歡欢歲岁歷历歸归歿殁殞殒殢𣨼殤殇殨㱮殫殚殭僵殮殓殯殡殰㱩殲歼殺杀殼壳毀毁毊𪵑毿毵氂牦氈毡氌氇氣气氫氢氬氩氭𣱝氳氲氾泛汎泛決决沖冲況况泝溯洶汹浹浃浿𬇙涇泾涗涚涼凉淒凄淚泪淥渌淨净淩凌淪沦淵渊淶涞渙涣減减渢沨渦涡測测渾浑湊凑湋𣲗湞浈湧涌湯汤準准溝沟溡𪶄溮浉溳涢滄沧滅灭滌涤滎荥滙汇滬滤滲渗滷卤滸浒滻浐滾滚滿满漁渔漊溇漍𬇹漚沤漢汉漣涟漬渍漲涨漵溆漸渐漿浆潁颍潑泼潔洁潕𣲘潙沩潚㴋潣𫞗潤润潯浔潰溃潷滗潿涠澀涩澅𣶩澆浇澇涝澐沄澗涧澠渑澤泽澦滪澩泶澫𬇕澬𫞚澮浍澱淀澾㳠濁浊濃浓濄㳡濆𣸣濕湿濘泞濚溁濛蒙濜浕濟济濧㳔濫滥濰潍濱滨濺溅濼泺濾滤濿𪵱瀂澛瀃𣽷瀅滢瀆渎瀇㲿瀉泻瀋沈瀏浏瀕濒瀘泸瀝沥瀟潇瀠潆瀦潴瀧泷瀨濑瀰弥瀲潋瀾澜灃沣灄滠灍𫞝灑洒灒𪷽灕漓灘滩灙𣺼灝灏灡㳕灤滦灧滟灩滟災灾烏乌烴烃無无煇𪸩煉炼煒炜煢茕煥焕煩烦煬炀煱㶽熂𪸕熅煴熉𤈶熌𤇄熒荧熓𤆡熗炝熚𤇹熡𤋏熰𬉼熱热熲颎熾炽燀𬊤燁烨燉炖燒烧燖𬊈燙烫燜焖營营燦灿燬毁燭烛燴烩燶㶶燻熏燼烬燾焘爃𫞡爄𤇃爇𦶟爍烁爖𤇭爛烂爥𪹳爧𫞠爲为爺爷爾尔牆墙牘牍牽牵犖荦犛牦犞𪺭犢犊犧牺狽狈猌𪺽猙狰猶犹猻狲獁犸獃呆獄狱獅狮獊𪺷獎奖獩𤞃獪狯獫猃獮狝獰狞獱㺍獲获獵猎獷犷獸兽獺獭獼猕玀猡玁𤞤珼𫞥現现琱雕琺珐琿珲瑋玮瑒玚瑣琐瑤瑶瑩莹瑪玛瑲玱瑻𪻲瑽𪻐璉琏璊𫞩璕𬍤璗𬍡璝𪻺璡琎璣玑璦瑷璫珰璯㻅環环璵玙璸瑸璼𫞨璽玺璾𫞦璿璇瓄𪻨瓅𬍛瓊琼瓏珑瓔璎瓕𤦀瓚瓒瓛𤩽甌瓯甕瓮產产甦苏甯宁畝亩畢毕異异畵画畼𪽈疇畴疊叠痙痉痠酸痮𪽪痾疴瘂痖瘋疯瘍疡瘓痪瘞瘗瘡疮瘧疟瘮瘆瘱𪽷瘲疭瘺瘘瘻瘘療疗癆痨癇痫癉瘅癐𤶊癒愈癘疠癟瘪癢痒癤疖癥症癧疬癩癞癬癣癭瘿癮瘾癰痈癱瘫癲癫發发皚皑皟𤾀皰疱皸皲皺皱盃杯盞盏監监盤盘盧卢盨𪾔盪荡眝𪾣眞真眥眦睍𪾢睏困睜睁睞睐瞘眍瞜䁖瞞瞒瞤𥆧瞶瞆瞼睑矇蒙矉𪾸矑𪾦矓眬矚瞩矯矫硃朱硜硁硤硖硨砗硯砚碕埼碙𥐻碩硕碭砀碸砜確确碼码碽䂵磑硙磚砖磠硵磣碜磧碛磯矶磽硗磾䃅礄硚礆硷礎础礐𬒈礒𥐟礙碍礦矿礫砾礬矾礮𪿫礱砻禍祸禎祯禕祎禡祃禦御禰祢禿秃秈籼稈秆稏䅉稟禀種种穀谷穇䅟穌稣積积穎颖穠秾穡穑穢秽穩稳穫获穭穞窩窝窪洼窮穷窯窑窵窎窶窭窺窥竄窜竅窍竇窦竚𥩟竪竖竱𫁟競竞筆笔筍笋筧笕筴䇲箇个箋笺箏筝節节範范築筑篋箧篔筼篘𥬠篠筿篢𬕂篤笃篩筛篳筚篸𥮾簀箦簂𫂆簍篓簑蓑簞箪簡简簢𫂃簣篑簫箫簹筜簽签簾帘籃篮籅𥫣籋𥬞籌筹籔䉤籙箓籛篯籜箨籟籁籠笼籤签籩笾籪簖籬篱籮箩籲吁粵粤糝糁糞粪糧粮糰团糲粝糴籴糶粜糹纟糺𫄙糾纠紀纪紂纣紃𬘓約约紅红紆纡紇纥紈纨紉纫紋纹納纳紐纽紓纾純纯紕纰紖纼紗纱紘纮紙纸級级紛纷紜纭紝纴紞𬘘紟𫄛紡纺紬䌷紮扎細细紱绂紲绁紳绅紵纻紹绍紺绀紼绋紿绐絀绌絁𫄟終终絃弦組组絅䌹絆绊絍𫟃絎绗結结絕绝絙𫄠絛绦絝绔絞绞絡络絢绚絥𫄢給给絧𫄡絨绒絪𬘡絰绖統统絲丝絳绛絹绢絺𫄨綀𦈌綁绑綃绡綄𬘫綆绠綇𦈋綈绨綉绣綋𫟄綌绤綎𬘩綏绥綐䌼綑捆經经綖𫄧綜综綝𬘭綞缍綟𫄫綠绿綡𫟅綢绸綣绻綧𬘯綪𬘬綫线綬绶維维綯绹綰绾綱纲網网綳绷綴缀綵彩綸纶綹绺綺绮綻绽綽绰綾绫綿绵緄绲緇缁緊紧緋绯緍𦈏緓绬緔绱緗缃緘缄緙缂線线緝缉緞缎緟𫟆締缔緡缗緣缘緤𫄬緦缌編编緩缓緬缅緮𫄭緯纬緰𦈕緱缑緲缈練练緶缏緷𦈉緸𦈑緹缇緻致緼缊縈萦縉缙縊缢縋缒縍𫄰縎𦈔縐绉縑缣縕缊縗缞縛缚縝缜縞缟縟缛縣县縧绦縫缝縬𦈚縭缡縮缩縯𬙂縰𫄳縱纵縲缧縳䌸縴纤縵缦縶絷縷缕縸𫄲縹缥縺𦈐總总績绩繂𫄴繃绷繅缫繆缪繈𫄶繏𦈝繐𰬸繒缯繓𦈛織织繕缮繚缭繞绕繟𦈎繡绣繢缋繨𫄤繩绳繪绘繫系繬𫄱繭茧繮缰繯缳繰缲繳缴繶𫄷繷𫄣繸䍁繹绎繻𦈡繼继繽缤繾缱繿䍀纁𫄸纆𬙊纇颣纈缬纊纩續续纍累纏缠纓缨纕𬙋纖纤纗𫄹纘缵纚𫄥纜缆罃䓨罈坛罌罂罎坛罰罚罵骂罷罢羅罗羆罴羈羁羋芈羥羟羨羡義义羵𫅗羶膻習习翫玩翬翚翹翘翽翙耬耧耮耢聖圣聞闻聯联聰聪聳耸聵聩聶聂職职聹聍聻𫆏聽听聾聋肅肃脅胁脈脉脛胫脥𣍰脩修脹胀腎肾腖胨腡脶腦脑腪𣍯腫肿腸肠膃腽膕腘膚肤膞䏝膠胶膢𦝼膩腻膹𪱥膾脍膿脓臉脸臍脐臏膑臗𣎑臘腊臚胪臟脏臠脔臢臜臥卧臨临興兴舉举舘馆艙舱艣𫇛艤舣艦舰艫舻艱艰艷艳芻刍苧苎茲兹荊荆莊庄莢荚莧苋菕𰰨華华菴庵菸烟萇苌萴荝萵莴葉叶葒荭葝𫈎葤荮葦苇葯药葷荤蒐搜蒓莼蒔莳蒕蒀蒞莅蒭𫇴蒼苍蓀荪蓆席蓋盖蓧𦰏蓮莲蓯苁蓴莼蓽荜蔄𬜬蔔卜蔘参蔞蒌蔦茑蔭荫蔯𫈟蔿𫇭蕁荨蕆蒇蕎荞蕒荬蕓艺蕕莸蕘荛蕝𫈵蕢蒉蕩荡蕪芜蕭萧蕳𫈉蕷蓣蕽𫇽薀蕰薆𫉁薈荟薊蓟薌芗薑姜薔蔷薘荙薟莶薦荐薩萨薳䓕薴苎薵䓓薹苔薺荠藍蓝藎荩藝艺藥药藪薮藭䓖藴蕴藶苈藷𫉄藹蔼藺蔺蘀萚蘄蕲蘇苏蘊蕴蘋苹蘚藓蘞蔹蘟𦻕蘢茏蘭兰蘺蓠蘿萝虆蔂虉𬟁處处虜虏虧亏虯虬蛺蛱蛻蜕蜆蚬蝀𬟽蝕蚀蝟猬蝦虾蝨虱蝸蜗螄蛳螞蚂螢萤螮䗖螻蝼螿螀蟂𫋇蟄蛰蟈蝈蟎螨蟘𫋌蟜𫊸蟣虮蟬蝉蟯蛲蟳𫊻蟶蛏蟻蚁蠀𧏗蠁蚃蠅蝇蠆虿蠍蝎蠐蛴蠑蝾蠔蚝蠙𧏖蠟蜡蠣蛎蠦𫊮蠨蟏蠱蛊蠾𧑏衆众衊蔑術术衕同衚胡衛卫衝冲袞衮裊袅裏里補补製制複复褌裈褘袆褲裤褳裢褸褛褻亵襀𫌀襇裥襉裥襏袯襓𫋹襖袄襗𫋷襘𫋻襝裣襠裆襤褴襪袜襬摆襯衬襰𧝝襲袭襴襕襵𫌇見见覎觃規规覓觅視视覘觇覛𫌪覡觋覥觍覦觎親亲覬觊覯觏覲觐覷觑覹𫌭覺觉覼𫌨覽览覿觌觀观觴觞觶觯訁讠訂订訃讣計计訊讯訌讧討讨訏𬣙訐讦訑𫍙訒讱訓训訕讪訖讫託托記记訛讹訜𫍛訝讶訞𫍚訟讼訢䜣訣诀訥讷訨𫟞訩讻訪访設设許许訴诉訶诃診诊註注詀𧮪詁诂詆诋詊𫟟詎讵詐诈詑𫍡詒诒詓𫍜詔诏評评詖诐詗诇詘诎詛诅詝𬣞詞词詠咏詡诩詢询詣诣試试詩诗詪𬣳詫诧詬诟詭诡詮诠詰诘話话該该詳详詵诜詷𫍣詼诙詿诖誂𫍥誄诔誅诛誆诓誇夸誋𫍪誌志認认誑诳誒诶誕诞誘诱誚诮語语誠诚誡诫誣诬誤误誥诰誦诵誨诲說说誫𫍨誰谁課课誳𫍮誴𫟡誶谇誷𫍬誹诽誺𫍧誼谊誾訚調调諂谄諄谆談谈諉诿請请諍诤諏诹諑诼諒谅諓𬣡論论諗谂諛谀諜谍諝谞諞谝諟𬤊諡谥諢诨諣𫍩諤谔諥𫍳諦谛諧谐諫谏諭谕諮咨諯𫍱諰𫍰諱讳諲𬤇諳谙諴𫍯諶谌諷讽諸诸諺谚諼谖諾诺謀谋謁谒謂谓謄誊謅诌謆𫍸謉𫍷謊谎謎谜謏𫍲謐谧謔谑謖谡謗谤謙谦謚谥講讲謝谢謠谣謨谟謫谪謬谬謭谫謯𫍹謱𫍴謳讴謸𫍵謹谨謾谩譁哗譂𫟠譅𰶎譆𫍻證证譊𫍢譎谲譏讥譑𫍤譓𬤝譖谮識识譙谯譚谭譜谱譞𫍽譟噪譨𫍦譫谵譭毁譯译議议譴谴護护譸诪譾谫讀读讅谉變变讋詟讌䜩讎雠讒谗讓让讕谰讖谶讚赞讜谠讞谳豈岂豎竖豐丰豔艳豬猪豵𫎆豶豮貗𫎌貙䝙貝贝貞贞貟贠負负財财貢贡貧贫貨货販贩貪贪貫贯責责貯贮貰贳貲赀貳贰貴贵貶贬買买貸贷貺贶費费貼贴貽贻貿贸賀贺賁贲賂赂賃赁賄贿賅赅資资賈贾賊贼賑赈賒赊賓宾賕赇賙赒賚赉賜赐賝𫎩賞赏賟𧹖賠赔賡赓賢贤賣卖賤贱賦赋賧赕質质賫赍賬账賭赌賰䞐賴赖賵赗賺赚賻赙購购賽赛賾赜贃𧹗贄贽贅赘贇赟贈赠贉𫎫贊赞贍赡贏赢贐赆贑𫎬贓赃贔赑贖赎贗赝贚𫎦贛赣贜赃赬赪趕赶趙赵趨趋趲趱跡迹踰逾蹌跄蹔𫏐蹕跸蹟迹蹠跖蹣蹒蹤踪蹳𫏆蹺跷蹻𫏋躂跶躉趸躊踌躋跻躍跃躎䟢躑踯躒跞躓踬躕蹰躘𨀁躚跹躝𨅬躡蹑躥蹿躦躜躪躏軀躯軉𨉗車车軋轧軌轨軍军軏𫐄軑轪軒轩軔轫軕𫐅軗𨐅軛轭軜𫐇軝𬨂軟软軤轷軨𫐉軫轸軬𫐊軲轱軷𫐈軸轴軹轵軺轺軻轲軼轶軾轼軿𫐌較较輄𨐈輅辂輇辁輈辀載载輊轾輋𪨶輒辄輓挽輔辅輕轻輖𫐏輗𫐐輛辆輜辎輝辉輞辋輟辍輢𫐎輥辊輦辇輨𫐑輩辈輪轮輬辌輮𫐓輯辑輳辏輶𬨎輷𫐒輸输輻辐輼辒輾辗輿舆轀辒轂毂轄辖轅辕轆辘轇𫐖轉转轊𫐕轍辙轎轿轐𫐗轔辚轗𫐘轟轰轠𫐙轡辔轢轹轣𫐆轤轳辦办辮辫辯辩農农迴回逕迳這这週周進进遊游運运過过達达違违遜逊遞递遠远遡溯適适遱𫐷遲迟遷迁選选遺遗遼辽邁迈還还邇迩邊边邏逻邐逦郟郏郵邮鄆郓鄉乡鄒邹鄔邬鄖郧鄟𫑘鄧邓鄩𬩽鄭郑鄰邻鄲郸鄳𫑡鄴邺鄶郐鄺邝酇酂酈郦醃腌醖酝醜丑醞酝醟蒏醣糖醬酱醱酦醲𬪩醶𫑷釀酿釁衅釃酾釅酽釋释釐厘釒钅釓钆釔钇釕钌釗钊釘钉釙钋釚𫟲釟𫓥釣钓釤钐釦扣釧钏釨𫓦釩钒釲𫟳釳𨰿釴𬬩釵钗釷钍釹钕釺钎釾䥺釿𬬱鈀钯鈁钫鈃钘鈄钭鈅钥鈆𫓪鈇𫓧鈈钚鈉钠鈋𨱂鈍钝鈎钩鈐钤鈑钣鈒钑鈔钞鈕钮鈖𫟴鈗𫟵鈛𫓨鈞钧鈠𨱁鈡钟鈣钙鈥钬鈦钛鈧钪鈮铌鈯𨱄鈰铈鈲𨱃鈳钶鈴铃鈷钴鈸钹鈹铍鈺钰鈽钸鈾铀鈿钿鉀钾鉁𨱅鉅巨鉆钻鉈铊鉉铉鉊𬬿鉋铇鉍铋鉑铂鉔𫓬鉕钷鉗钳鉚铆鉛铅鉝𫟷鉞钺鉠𫓭鉢钵鉤钩鉥𬬸鉦钲鉧𬭁鉬钼鉭钽鉮𬬹鉳锫鉶铏鉷𫟹鉸铰鉺铒鉻铬鉽𫟸鉾𫓴鉿铪銀银銁𫓲銂𫟻銃铳銅铜銈𫓯銊𫓰銍铚銏𫟶銑铣銓铨銖铢銘铭銚铫銛铦銜衔銠铑銣铷銥铱銦铟銨铵銩铥銪铕銫铯銬铐銱铞銳锐銶𨱇銷销銹锈銻锑銼锉鋁铝鋂𰾄鋃锒鋅锌鋇钡鋉𨱈鋌铤鋏铗鋐𬭎鋒锋鋗𫓶鋙铻鋝锊鋟锓鋠𫓵鋣铘鋤锄鋥锃鋦锔鋨锇鋩铓鋪铺鋭锐鋮铖鋯锆鋰锂鋱铽鋶锍鋸锯鋹𬬮鋼钢錀𬬭錁锞錂𨱋錄录錆锖錇锫錈锩錏铔錐锥錒锕錕锟錘锤錙锱錚铮錛锛錜𫓻錝𫓽錞𬭚錟锬錠锭錡锜錢钱錤𫓹錥𫓾錦锦錨锚錩锠錫锡錮锢錯错錳锰錶表錸铼錼镎錽𫓸鍀锝鍁锨鍃锪鍄𨱉鍅钫鍆钔鍇锴鍈锳鍉𫔂鍊炼鍋锅鍍镀鍒𫔄鍔锷鍘铡鍚钖鍛锻鍠锽鍤锸鍥锲鍩锘鍬锹鍭𬭤鍮𨱎鍰锾鍵键鍶锶鍺锗鍼针鍾钟鎂镁鎄锿鎇镅鎈𫟿鎊镑鎌镰鎍𫔅鎓𬭩鎔镕鎖锁鎘镉鎙𫔈鎚锤鎛镈鎝𨱏鎞𫔇鎡镃鎢钨鎣蓥鎦镏鎧铠鎩铩鎪锼鎬镐鎭镇鎮镇鎯𨱍鎰镒鎲镋鎳镍鎵镓鎶鿔鎷𨰾鎸镌鎿镎鏃镞鏆𨱌鏇旋鏈链鏉𨱒鏌镆鏍镙鏏𬭬鏐镠鏑镝鏗铿鏘锵鏚𬭭鏜镗鏝镘鏞镛鏟铲鏡镜鏢镖鏤镂鏥𫔊鏦𫓩鏨錾鏰镚鏵铧鏷镤鏹镪鏺䥽鏻𬭸鏽锈鏾𫔌鐃铙鐄𨱑鐇𫔍鐈𫓱鐋铴鐍𫔎鐎𨱓鐏𨱔鐐镣鐒铹鐓镦鐔镡鐘钟鐙镫鐝镢鐠镨鐥䦅鐦锎鐧锏鐨镄鐩𬭼鐪𫓺鐫镌鐮镰鐯䦃鐲镯鐳镭鐵铁鐶镮鐸铎鐺铛鐼𫔁鐽𫟼鐿镱鑀𰾭鑄铸鑉𫠁鑊镬鑌镔鑑鉴鑒鉴鑔镲鑕锧鑞镴鑠铄鑣镳鑥镥鑪𬬻鑭镧鑰钥鑱镵鑲镶鑴𫔔鑷镊鑹镩鑼锣鑽钻鑾銮鑿凿钁镢钂镋長长門门閂闩閃闪閆闫閈闬閉闭開开閌闶閍𨸂閎闳閏闰閐𨸃閑闲閒闲間间閔闵閗𫔯閘闸閝𫠂閞𫔰閡阂閣阁閤合閥阀閨闺閩闽閫阃閬阆閭闾閱阅閵𫔴閶阊閹阉閻阎閼阏閽阍閾阈閿阌闃阒闆板闇暗闈闱闉𬮱闊阔闋阕闌阑闍阇闐阗闑𫔶闒阘闓闿闔阖闕阙闖闯關关闞阚闠阓闡阐闢辟闤阛闥闼陘陉陝陕陞升陣阵陰阴陳陈陸陆陽阳隉陧隊队階阶隑𬮿隕陨際际隤𬯎險险隮𬯀隯陦隱隐隴陇隸隶隻只雋隽雖虽雛雏雜杂雞鸡離离難难雲云電电霑沾霢霡霣𫕥霧雾霼𪵣霽霁靂雳靄霭靆叇靈灵靉叆靚靓靝靔靦腼靧𫖃靨靥鞏巩鞝绱鞦秋鞽鞒鞾𫖇韃鞑韆千韉鞯韋韦韌韧韍韨韓韩韙韪韚𫠅韛𫖔韜韬韝鞲韞韫韠𫖒韻韵響响頁页頂顶頃顷項项順顺頇顸須须頊顼頌颂頍𫠆頎颀頏颃預预頑顽頒颁頓顿頔𬱖頗颇領领頜颌頠𬱟頡颉頤颐頦颏頫𫖯頭头頮颒頰颊頲颋頵𫖳頷颔頸颈頹颓頻频頽颓顂𩓋顃𩖖顅𫖶顆颗題题額额顏颜顒颙顓颛顗𫖮願愿顙颡顛颠類类顢颟顣𫖹顥颢顧顾顫颤顬颥顯显顰颦顱颅顳颞顴颧風风颭飐颮飑颯飒颰𩙥颱台颳刮颶飓颷𩙪颸飔颺飏颻飖颼飕颾𩙫飀飗飄飘飆飙飈飚飋𫗋飛飞飠饣飢饥飣饤飥饦飦𫗞飩饨飪饪飫饫飭饬飯饭飱飧飲饮飴饴飵𫗢飶𫗣飼饲飽饱飾饰飿饳餃饺餄饸餅饼餈糍餉饷養养餌饵餎饹餏饻餑饽餒馁餓饿餔𫗦餕馂餖饾餗𫗧餚肴餛馄餜馃餞饯餡馅餦𫗠餧𫗪館馆餪𫗬餫𫗥餬糊餭𫗮餱糇餳饧餵喂餶馉餷馇餸𩠌餺馎餼饩餾馏餿馊饁馌饃馍饅馒饈馐饉馑饊馓饋馈饌馔饑饥饒饶饗飨饘𫗴饜餍饞馋饟𫗵饠𫗩饢馕馬马馭驭馮冯馯𫘛馱驮馳驰馴驯馹驲馼𫘜駁驳駃𫘝駉𬳶駊𫘟駎𩧨駐驻駑驽駒驹駓𬳵駔驵駕驾駘骀駙驸駚𩧫駛驶駝驼駞𫘞駟驷駡骂駢骈駤𫘠駧𩧲駩𩧴駪𬳽駫𫘡駭骇駰骃駱骆駶𩧺駸骎駻𫘣駼𬳿駿骏騁骋騂骍騃𫘤騄𫘧騅骓騉𫘥騊𫘦騌骔騍骒騎骑騏骐騑𬴂騔𩨀騖骛騙骗騚𩨊騜𫘩騝𩨃騞𬴃騟𩨈騠𫘨騤骙騧䯄騪𩨄騫骞騭骘騮骝騰腾騱𫘬騴𫘫騵𫘪騶驺騷骚騸骟騻𫘭騼𫠋騾骡驀蓦驁骜驂骖驃骠驄骢驅驱驊骅驋𩧯驌骕驍骁驎𬴊驏骣驓𫘯驕骄驗验驙𫘰驚惊驛驿驟骤驢驴驤骧驥骥驦骦驨𫘱驪骊驫骉骯肮髏髅髒脏髕髌髖髋髮发鬆松鬍胡鬖𩭹鬚须鬠𫘽鬢鬓鬥斗鬧闹鬨哄鬩阋鬮阄鬱郁鬹鬶魎魉魘魇魚鱼魛鱽魟𫚉魢鱾魥𩽹魦𫚌魨鲀魯鲁魴鲂魵𫚍魷鱿魺鲄魽𫠐鮀𬶍鮁鲅鮃鲆鮄𫚒鮅𫚑鮆𫚖鮈𬶋鮊鲌鮋鲉鮍鲏鮎鲇鮐鲐鮑鲍鮒鲋鮓鲊鮚鲒鮜鲘鮝鲞鮞鲕鮟𩽾鮠𬶏鮡𬶐鮣䲟鮤𫚓鮦鲖鮪鲔鮫鲛鮭鲑鮮鲜鮯𫚗鮰𫚔鮳鲓鮵𫚛鮶鲪鮸𩾃鮺鲝鮿𫚚鯀鲧鯁鲠鯄𩾁鯆𫚙鯇鲩鯉鲤鯊鲨鯒鲬鯔鲻鯕鲯鯖鲭鯗鲞鯛鲷鯝鲴鯞𫚡鯡鲱鯢鲵鯤鲲鯧鲳鯨鲸鯪鲮鯫鲰鯬𫚞鯱𩾇鯴鲺鯶𩽼鯷鳀鯻𬶟鯽鲫鯾𫚣鯿鳊鰁鳈鰂鲗鰃鳂鰆䲠鰈鲽鰉鳇鰊𬶠鰋𫚢鰌䲡鰍鳅鰏鲾鰐鳄鰑𫚊鰒鳆鰓鳃鰕𫚥鰛鳁鰜鳒鰟鳑鰠鳋鰣鲥鰤𫚕鰥鳏鰦𫚤鰧䲢鰨鳎鰩鳐鰫𫚦鰭鳍鰮鳁鰱鲢鰲鳌鰳鳓鰵鳘鰶𬶭鰷鲦鰹鲣鰺鲹鰻鳗鰼鳛鰽𫚧鰾鳔鱀𬶨鱂鳉鱄𫚋鱅鳙鱆𫠒鱇𩾌鱈鳕鱉鳖鱊𫚪鱒鳟鱔鳝鱖鳜鱗鳞鱘鲟鱚𬶮鱝鲼鱟鲎鱠鲙鱢𫚫鱣鳣鱤鳡鱧鳢鱨鲿鱭鲚鱮𫚈鱯鳠鱲𫚭鱷鳄鱸鲈鱺鲡鳥鸟鳧凫鳩鸠鳬凫鳲鸤鳳凤鳴鸣鳶鸢鳷𫛛鳼𪉃鳽𫛚鳾䴓鴀𫛜鴃𫛞鴅𫛝鴆鸩鴇鸨鴉鸦鴐𫛤鴒鸰鴔𫛡鴕鸵鴗𫁡鴛鸳鴜𪉈鴝鸲鴞鸮鴟鸱鴣鸪鴥𫛣鴦鸯鴨鸭鴮𫛦鴯鸸鴰鸹鴲𪉆鴳𫛩鴴鸻鴷䴕鴻鸿鴽𫛪鴿鸽鵁䴔鵂鸺鵃鸼鵊𫛥鵏𬷕鵐鹀鵑鹃鵒鹆鵓鹁鵚𪉍鵜鹈鵝鹅鵟𫛭鵠鹄鵡鹉鵧𫛨鵩𫛳鵪鹌鵫𫛱鵬鹏鵮鹐鵯鹎鵰雕鵲鹊鵷鹓鵾鹍鶄䴖鶇鸫鶉鹑鶊鹒鶌𫛵鶒𫛶鶓鹋鶖鹙鶗𫛸鶘鹕鶚鹗鶠𬸘鶡鹖鶥鹛鶦𫛷鶩鹜鶪䴗鶬鸧鶭𫛯鶯莺鶰𫛫鶱𬸣鶲鹟鶴鹤鶹鹠鶺鹡鶻鹘鶼鹣鶿鹚鷀鹚鷁鹢鷂鹞鷄鸡鷅𫛽鷉䴘鷊鹝鷐𫜀鷓鹧鷔𪉑鷖鹥鷗鸥鷙鸷鷚鹨鷟𬸦鷣𫜃鷤𫛴鷥鸶鷦鹪鷨𪉊鷩𫜁鷫鹔鷭𬸪鷯鹩鷲鹫鷳鹇鷴鹇鷷𫜄鷸鹬鷹鹰鷺鹭鷽鸴鷿𬸯鸂㶉鸇鹯鸊䴙鸋𫛢鸌鹱鸏鹲鸑𬸚鸕鸬鸗𫛟鸘鹴鸚鹦鸛鹳鸝鹂鸞鸾鹵卤鹹咸鹺鹾鹼碱鹽盐麗丽麨𪎊麩麸麪面麫面麬𤿲麯曲麲𪎉麳𪎌麴曲麷𫜑麼幺麽幺黌黉黲黪黴霉黶黡黷黩黽黾黿鼋鼂鼌鼉鼍鼕冬鼴鼹齊齐齋斋齎赍齏齑齒齿齔龀齕龁齗龂齘𬹼齙龅齜龇齟龃齠龆齡龄齣出齦龈齧啮齩𫜪齪龊齬龉齭𫜭齮𬺈齯𫠜齰𫜬齲龋齴𫜮齶腭齷龌齼𬺓齾𫜰龍龙龎厐龐庞龑䶮龓𫜲龔龚龕龛龜龟龭𩨎龯𨱆鿁䜤鿓鿒𠁞𠀾𠌥𠆿𠏢𠉗𠐊𫝋𠗣㓆𠞆𠛆𠠎𠚳𠬙𪠡𠽃𪠺𠿕𪜎𡂡𪢒𡃄𪡺𡃕𠴛𡃤𪢐𡄔𠴢𡄣𠵸𡅏𠲥𡅯𪢖𡑍𫭼𡑭𡋗𡓁𪤄𡓾𡋀𡔖𡍣𡞵㛟𡟫𫝪𡠹㛿𡢃㛠𡮉𡭜𡮣𡭬𡳳𡳃𡸗𪨩𡹬𪨹𡻕岁𡽗𡸃𡾱㟜𡿖𪩛𢍰𪪴𢠼𢙑𢣐𪬚𢣚𢘝𢣭𢘞𢤩𪫡𢤱𢘙𢤿𪬯𢯷𪭝𢶒𪭯𢶫𢫞𢷮𢫊𢹿𢬦𢺳𪮳𣈶暅𣋋𣈣𣍐𫧃𣙎㭣𣜬𪳗𣝕𣘷𣞻𣘓𣠩𣞎𣠲𣑶𣯩𣯣𣯴𣭤𣯶毶𣽏𪶮𣾷㳢𣿉𣶫𤁣𣺽𤄷𪶒𤅶𣷷𤑳𤎻𤑹𪹀𤒎𤊀𤒻𪹹𤓌𪹠𤓎𤎺𤓩𤊰𤘀𪺣𤛮𤙯𤛱𫞢𤜆𪺪𤠮𪺸𤢟𤝢𤢻𢢐𤩂𫞧𤪺㻘𤫩㻏𤬅𪼴𤳷𪽝𤳸𤳄𤷃𪽭𤸫𤶧𤺔𪽴𥊝𥅿𥌃𥅘𥏝𪿊𥕥𥐰𥖅𥐯𥖲𪿞𥗇𪿵𥗽𬒗𥜐𫀓𥜰𫀌𥞵𥞦𥢢䅪𥢶𫞷𥢷𫀮𥨐𥧂𥪂𥩺𥯤𫁳𥴨𫂖𥴼𫁺𥵃𥱔𥵊𥭉𥶽𫁱𥸠𥮋𥻦𫂿𥼽𥹥𥽖𥺇𥾯𫄝𥿊𦈈𦀖𫄦𦂅𦈒𦃄𦈗𦃩𫄯𦅇𫄪𦅈𫄵𦆲𫟇𦒀𫅥𦔖𫅼𦘧𡳒𦟼𫆝𦠅𫞅𦡝𫆫𦢈𣍨𦣎𦟗𦧺𫇘𦪙䑽𦪽𦨩𦱌𫇪𦾟𦶻𧎈𧌥𧒯𫊹𧔥𧒭𧕟𧉐𧜗䘞𧜵䙊𧝞䘛𧞫𫌋𧟀𧝧𧡴𫌫𧢄𫌬𧦝𫍞𧦧𫍟𧩕𫍭𧩙䜥𧩼𫍶𧫝𫍺𧬤𫍼𧭈𫍾𧭹𫍐𧳟𧳕𧵳䞌𧶔𧹓𧶧䞎𧷎𪠀𧸘𫎨𧹈𪥠𧽯𫎸𨂐𫏌𨄣𨀱𨅍𨁴𨆪𫏕𨇁𧿈𨇞𨅫𨇤𫏨𨇰𫏞𨇽𫏑𨈊𨂺𨈌𨄄𨊰䢀𨊸䢁𨊻𨐆𨋢䢂𨌈𫐍𨍰𫐔𨎌𫐋𨎮𨐉𨏠𨐇𨏥𨐊𨞺𫟫𨟊𫟬𨢿𨡙𨣈𨡺𨣞𨟳𨣧𨠨𨤻𨤰𨥛𨱀𨥟𫓫𨦫䦀𨧀𬭊𨧜䦁𨧰𫟽𨧱𨱊𨨏𬭛𨨛𫓼𨨢𫓿𨩰𫟾𨪕𫓮𨫒𨱐𨬖𫔏𨭆𬭶𨭎𬭳𨭖𫔑𨭸𫔐𨮂𨱕𨮳𫔒𨯅䥿𨯟𫔓𨰃𫔉𨰋𫓳𨰥𫔕𨰲𫔃𨲳𫔖𨳑𨸁𨳕𨸀𨴗𨸅𨴹𫔲𨵩𨸆𨵸𨸇𨶀𨸉𨶏𨸊𨶮𨸌𨶲𨸋𨷲𨸎𨼳𫔽𨽏𨸘𩀨𫕚𩅙𫕨𩎖𫖑𩎢𩏾𩏂𫖓𩏠𫖖𩏪𩏽𩏷𫃗𩑔𫖪𩒎𫖭𩓣𩖕𩓥𫖵𩔑𫖷𩔳𫖴𩖰𫠇𩗀𩙦𩗓𫗈𩗴𫗉𩘀𩙩𩘝𩙭𩘹𩙨𩘺𩙬𩙈𩙰𩚛𩟿𩚥𩠀𩚩𫗡𩚵𩠁𩛆𩠂𩛌𫗤𩛡𫗨𩛩𩠃𩜇𩠉𩜦𩠆𩜵𩠊𩝔𩠋𩝽𫗳𩞄𩠎𩞦𩠏𩞯䭪𩟐𩠅𩟗𫗚𩠴𩠠𩡣𩡖𩡺𩧦𩢡𩧬𩢴𩧵𩢸𩧳𩢾𩧮𩣏𩧶𩣑䯃𩣫𩧸𩣵𩧻𩣺𩧼𩤊𩧩𩤙𩨆𩤲𩨉𩤸𩨅𩥄𩨋𩥇𩨍𩥉𩧱𩥑𩨌𩦠𫠌𩧆𩨐𩭙𩬣𩯁𫙂𩯳𩯒𩰀𩬤𩰹𩰰𩳤𩲒𩴵𩴌𩵦𫠏𩵩𩽺𩵹𩽻𩶁𫚎𩶘䲞𩶰𩽿𩶱𩽽𩷰𩾄𩸃𩾅𩸄𫚝𩸡𫚟𩸦𩾆𩻗𫚨𩻬𫚩𩻮𫚘𩼶𫚬𩽇𩾎𩿅𫠖𩿤𫛠𩿪𪉄𪀖𫛧𪀦𪉅𪀾𪉋𪁈𪉉𪁖𪉌𪂆𪉎𪃍𪉐𪃏𪉏𪃒𫛻𪃧𫛹𪄆𪉔𪄕𪉒𪅂𫜂𪆷𫛾𪇳𪉕𪈼𱊜𪉸𫜊𪋿𫧮𪌭𫜓𪍠𫜕𪓰𫜟𪔵𪔭𪘀𪚏𪘯𪚐𪙏𫜯𪟖𠛾𪷓𣶭𫒡𫓷𫜦𫜫');
  for(let i=0;i<pairs.length;i+=2)variants.set(pairs[i],pairs[i+1]);
  const phrases={"一目瞭然":"一目了然","上鍊":"上链","不瞭解":"不了解","么麼":"幺麽","么麽":"幺麽","乾乾淨淨":"干干净净","乾乾脆脆":"干干脆脆","乾元":"乾元","乾卦":"乾卦","乾嘉":"乾嘉","乾圖":"乾图","乾坤":"乾坤","乾坤一擲":"乾坤一掷","乾坤再造":"乾坤再造","乾坤大挪移":"乾坤大挪移","乾宅":"乾宅","乾斷":"乾断","乾旦":"乾旦","乾曜":"乾曜","乾清宮":"乾清宫","乾盛世":"乾盛世","乾紅":"乾红","乾綱":"乾纲","乾縣":"乾县","乾象":"乾象","乾造":"乾造","乾道":"乾道","乾陵":"乾陵","乾隆":"乾隆","乾隆年間":"乾隆年间","乾隆皇帝":"乾隆皇帝","二噁英":"二𫫇英","以免藉口":"以免借口","以功覆過":"以功复过","侔德覆載":"侔德复载","傢俱":"家具","傷亡枕藉":"伤亡枕藉","八濛山":"八濛山","凌藉":"凌借","出醜狼藉":"出丑狼藉","函覆":"函复","千鍾粟":"千锺粟","反反覆覆":"反反复复","反覆":"反复","反覆思維":"反复思维","反覆思量":"反复思量","反覆性":"反复性","名覆金甌":"名复金瓯","哪吒":"哪吒","回覆":"回复","壺裏乾坤":"壶里乾坤","大目乾連冥間救母變文":"大目乾连冥间救母变文","宫商角徵羽":"宫商角徵羽","射覆":"射复","尼乾子":"尼乾子","尼乾陀":"尼乾陀","幺麼":"幺麽","幺麼小丑":"幺麽小丑","幺麼小醜":"幺麽小丑","康乾":"康乾","張法乾":"张法乾","彷彿":"仿佛","彷徨":"彷徨","徵弦":"徵弦","徵絃":"徵弦","徵羽摩柯":"徵羽摩柯","徵聲":"徵声","徵調":"徵调","徵音":"徵音","情有獨鍾":"情有独钟","憑藉":"凭借","憑藉着":"凭借着","手鍊":"手链","扭轉乾坤":"扭转乾坤","找藉口":"找借口","拉鍊":"拉链","拉鍊工程":"拉链工程","拜覆":"拜复","據瞭解":"据了解","文錦覆阱":"文锦复阱","於世成":"於世成","於乎":"於乎","於仲完":"於仲完","於倫":"於伦","於其一":"於其一","於則":"於则","於勇明":"於勇明","於呼哀哉":"於呼哀哉","於單":"於单","於坦":"於坦","於崇文":"於崇文","於忠祥":"於忠祥","於惟一":"於惟一","於戲":"於戏","於敖":"於敖","於梨華":"於梨华","於清言":"於清言","於潛":"於潜","於琳":"於琳","於穆":"於穆","於竹屋":"於竹屋","於菟":"於菟","於邑":"於邑","於陵子":"於陵子","旋乾轉坤":"旋乾转坤","旋轉乾坤":"旋转乾坤","旋轉乾坤之力":"旋转乾坤之力","明瞭":"明了","明覆":"明复","書中自有千鍾粟":"书中自有千锺粟","有序":"有序","朝乾夕惕":"朝乾夕惕","木吒":"木吒","李乾德":"李乾德","李澤鉅":"李泽钜","李鍊福":"李链福","李鍾郁":"李锺郁","樊於期":"樊於期","沈沒":"沉没","沈沒成本":"沉没成本","沈積":"沉积","沈船":"沉船","沈默":"沉默","流徵":"流徵","浪蕩乾坤":"浪荡乾坤","滑藉":"滑借","無序":"无序","牴牾":"抵牾","牴觸":"抵触","狐藉虎威":"狐借虎威","珍珠項鍊":"珍珠项链","甚鉅":"甚钜","申覆":"申复","畢昇":"毕昇","發覆":"发复","瞭如":"了如","瞭如指掌":"了如指掌","瞭望":"瞭望","瞭然":"了然","瞭然於心":"了然于心","瞭若指掌":"了若指掌","瞭解":"了解","瞭解到":"了解到","示覆":"示复","神祇":"神祇","稟覆":"禀复","竺乾":"竺乾","答覆":"答复","篤麼":"笃麽","簡單明瞭":"简单明了","籌畫":"筹划","素藉":"素借","老態龍鍾":"老态龙钟","肘手鍊足":"肘手链足","茵藉":"茵借","萬鍾":"万锺","蒜薹":"蒜薹","蕓薹":"芸薹","蕩覆":"荡复","蕭乾":"萧乾","藉代":"借代","藉以":"借以","藉助":"借助","藉助於":"借助于","藉卉":"借卉","藉口":"借口","藉喻":"借喻","藉寇兵":"借寇兵","藉寇兵齎盜糧":"借寇兵赍盗粮","藉手":"借手","藉據":"借据","藉故":"借故","藉故推辭":"借故推辞","藉方":"借方","藉條":"借条","藉槁":"借槁","藉機":"借机","藉此":"借此","藉此機會":"借此机会","藉甚":"借甚","藉由":"借由","藉着":"借着","藉端":"借端","藉端生事":"借端生事","藉箸代籌":"借箸代筹","藉草枕塊":"借草枕块","藉藉":"藉藉","藉藉无名":"藉藉无名","藉詞":"借词","藉讀":"借读","藉資":"借资","衹得":"只得","衹見樹木":"只见树木","衹見樹木不見森林":"只见树木不见森林","袖裏乾坤":"袖里乾坤","覆上":"复上","覆住":"复住","覆信":"复信","覆冒":"复冒","覆呈":"复呈","覆命":"复命","覆墓":"复墓","覆宗":"复宗","覆帳":"复帐","覆幬":"复帱","覆成":"复成","覆按":"复按","覆文":"复文","覆杯":"复杯","覆校":"复校","覆瓿":"复瓿","覆盂":"复盂","覆盆":"覆盆","覆盆子":"覆盆子","覆盤":"覆盘","覆育":"复育","覆蕉尋鹿":"复蕉寻鹿","覆逆":"复逆","覆醢":"复醢","覆醬瓿":"复酱瓿","覆電":"复电","覆露":"复露","覆鹿尋蕉":"复鹿寻蕉","覆鹿遺蕉":"复鹿遗蕉","覆鼎":"复鼎","見覆":"见复","角徵":"角徵","角徵羽":"角徵羽","計畫":"计划","變徵":"变徵","變徵之聲":"变徵之声","變徵之音":"变徵之音","貂覆額":"貂复额","買臣覆水":"买臣复水","踅門瞭戶":"踅门了户","躪藉":"躏借","郭子乾":"郭子乾","酒逢知己千鍾少":"酒逢知己千锺少","酒逢知己千鍾少話不投機半句多":"酒逢知己千锺少话不投机半句多","醞藉":"酝借","重覆":"重复","金吒":"金吒","金鍊":"金链","鈞覆":"钧复","鉅子":"钜子","鉅萬":"钜万","鉅防":"钜防","鉸鍊":"铰链","銀鍊":"银链","錢鍾書":"钱锺书","鍊墜":"链坠","鍊子":"链子","鍊形":"链形","鍊條":"链条","鍊錘":"链锤","鍊鎖":"链锁","鍛鍾":"锻锺","鍾繇":"钟繇","鍾萬梅":"锺万梅","鍾重發":"锺重发","鍾鍛":"锺锻","鍾馗":"锺馗","鎖鍊":"锁链","鐵鍊":"铁链","鑽石項鍊":"钻石项链","雁杳魚沈":"雁杳鱼沉","雖覆能復":"虽覆能复","電覆":"电复","露覆":"露复","項鍊":"项链","頗覆":"颇复","頸鍊":"颈链","顛乾倒坤":"颠乾倒坤","顛倒乾坤":"颠倒乾坤","顧藉":"顾借","麼些族":"麽些族","黄鍾公":"黄锺公","龍鍾":"龙钟"};
  const pattern=new RegExp(Object.keys(phrases).sort((a,b)=>b.length-a.length).join('|'),'gu');
  const fold=s=>Array.from(String(s||'').normalize('NFKC').replace(/[戀宮後嬌馬險歡樂轉戰鬥癒懸義喚裝]/g,c=>'恋宫后娇马险欢乐转战斗愈悬义唤装'['戀宮後嬌馬險歡樂轉戰鬥癒懸義喚裝'.indexOf(c)]).replace(pattern,x=>phrases[x]),c=>variants.get(c)||c).join('');
  const norm=s=>fold(s).toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
  function fields(x,key){
    return (x.infobox||[]).filter(i=>i.key===key).flatMap(i=>[i.value].flat()).map(v=>norm(v?.v||v)).filter(Boolean);
  }
  const unique=a=>[...new Set(a.filter(Boolean))];
  const spin=/外传|短篇|后传|番外|续篇|新装|漫画|文库版|单行本|前传|后日谈|特典|公式书|画集|续集|外伝|短編|スピンオフ|another|afterstory|第[一二三四五六七八九十百0-9]+[卷部季]|[0-9]/i;
  function titles(title,original){
    const result=[title,original];
    if(norm(title)==='败北女角太多了')result.push('败犬女主太多了！');
    const parts=title.normalize('NFKC').match(/^(.{2,}?)\s*\(([^()]+)\)\s*$/);
    if(parts&&!spin.test(fold(parts[2]))){
      result.push(parts[1].trim());
      if(norm(parts[2]).length>=4)result.push(parts[2].trim());
    }
    for(const part of title.split(/\s*(?:又译[：:]|又名[：:]|原名[：:]|\s[／/]\s)\s*/)){
      if(part!==title&&norm(part).length>=4)result.push(part.trim());
    }
    if(result.some(n=>norm(n)==='拼命回避团灭结局没想到却全员病娇化'))
      result.push('拼死回避全灭结局。队伍的精神出了问题。');
    return unique(result);
  }
  // Bigrams retain word order locally. Only use after independent author verification.
  function similarity(a,b){
    if(Math.min(a.length,b.length)<8||spin.test(a)||spin.test(b))return 0;
    const grams=s=>new Set(Array.from(s.slice(1),(_,i)=>s.slice(i,i+2)));
    const x=grams(a),y=grams(b);
    let n=0;
    for(const t of x)if(y.has(t))n++;
    return 2*n/(x.size+y.size);
  }
  function match(rows,names,author,near){
    const wanted=unique(names.map(norm)), writer=norm(author);
    const books=rows.filter(x=>x.type===1&&x.platform==='小说'&&
      (x.series||!/[（(]\d+[)）]|第.{1,4}卷/.test(x.name))).map(x=>({
        x,authors:fields(x,'作者'),names:unique([norm(x.name_cn),norm(x.name),...fields(x,'别名')])
      }));
    const hits=books.filter(b=>wanted.some(n=>b.names.includes(n)));
    let pool=hits,approx=false;
    if(hits.length){
      const same=writer?hits.filter(b=>b.authors.includes(writer)):[];
      if(same.length)pool=same;
      else if(unique(hits.flatMap(b=>b.authors)).length>1)return null;
      else if(writer&&hits.every(b=>b.authors.length)&&hits.every(b=>b.authors.every(a=>/^[\u3400-\u9fff]+$/.test(a+writer))))return null;
    }else{
      if(!near||!writer||writer.length<2)return null;
      const ranked=books.filter(b=>b.authors.includes(writer)).map(b=>({
        b,s:Math.max(0,...wanted.flatMap(a=>b.names.map(t=>similarity(a,t))))
      })).sort((a,b)=>b.s-a.s);
      if(!ranked.length||ranked[0].s<0.72||ranked[0].s-(ranked[1]?.s||0)<0.12)return null;
      pool=[ranked[0].b];approx=true;
    }
    const series=pool.filter(b=>b.x.series===true);
    const selected=series.length===1?series[0]:pool.length===1?pool[0]:null;
    if(!selected)return null;
    const x=selected.x,r=x.rating;
    if(!(Number.isFinite(r?.score)&&r.score>0&&r.score<=10&&Number.isInteger(r.total)&&r.total>0))return null;
    return {rating:{value:r.score,scale:10,voteCount:r.total,source:'Bangumi',
      ...(Number.isInteger(r.rank)&&r.rank>0?{rank:r.rank}:{})},approx,tags:tagsOf((Array.isArray(x.tags)?x.tags:[]).filter(t=>/^(校园|恋爱|青春|搞笑|败犬|恋爱喜剧|日常|后宫|奇幻|战斗|冒险|异世界|穿越|转生|科幻|推理|悬疑|治愈|纯爱|百合|青梅竹马|魔法|扭曲|病娇|修罗场|职场|群像|轻百合|甜文|妹系|机战|战争|幻想|黑暗|智斗|爱情|成长|催泪|女性向|乙女|反套路|慢热|美食|侦探|轮回|惊悚|恐怖|末日|复仇|喜剧|无敌流)$/.test(t?.name)))};
  }
  let pauseUntil=0;
  async function rate(item,allow,detail=false){
    const notice=reason=>detail?{...item,description:('Bangumi · '+reason+'\n\n'+(item.description||'')).slice(0,6000)}:item;
    try{
      const key='bgm42_'+item.id, title=item.title.trim(),author=item.authors?.[0];
      if(!title||title.length>180)return item;
      let entry;
      try{entry=JSON.parse(await host.storage.get(key))}catch{}
      const original=item.metadata?.originalTitle;
      let rating=entry?.title===title&&entry.original===original?entry.rating:undefined;
      if(detail&&!rating&&!entry?.detail)rating=undefined;
      if(author&&entry?.author!==author)rating=undefined;
      if(rating===undefined){
        if(!allow)return item;
        if(Date.now()<pauseUntil&&!detail)return item;
        const options=titles(title,original);
        const short=author&&title.length>=12?fold(title).split(/[，。！？、,!?（(]/)[0].slice(0,10):'';
        const queries=unique([options[options.length-1],original,options[1],title,fold(title),short.length>=6?short:'']).slice(0,detail?3:1);
        const rowsById=new Map();
        const fetchScore=async keyword=>{
          const res=await host.request({url:'https://api.bgm.tv/v0/search/subjects?limit=10',
            method:'POST',headers:{'User-Agent':'Personal/OrbisNovels/0.5.0','Content-Type':'application/json',Accept:'application/json'},
            body:JSON.stringify({keyword,filter:{type:[1]}})});
          if(res.status!==200)throw Error('ratings offline');
          const rows=JSON.parse(res.body).data;
          if(!Array.isArray(rows))throw Error('invalid response');
          for(const row of rows)rowsById.set(row.id,row);
          return match([...rowsById.values()],options,author,false);
        };
        const result=(async()=>{
          for(const query of queries){
            const exact=await fetchScore(query);
            if(exact)return exact;
          }
          return match([...rowsById.values()],options,author,detail);
        })();
        rating=typeof host.sleep==='function'?await Promise.race([result,host.sleep(detail?6500:2600).then(()=>undefined)]):await result;
        if(rating===undefined)throw Error('timeout');
        try{await host.storage.set(key,JSON.stringify({title,author,original,detail,rating}),{ttlMs:rating?21600000:900000})}catch{}
      }
      if(!rating)return notice('未匹配到评分');
      const approximate=rating.approx,bgTags=rating.tags;
      rating=rating.rating;
      const line='★ '+rating.value.toFixed(1)+'/10 · '+rating.voteCount+' 人评分 · Bangumi'+
        (approximate?'（近似匹配）':'')+(rating.voteCount<20?'（样本较少）':'');
      return {...item,...(bgTags?.length?{tags:tagsOf(item.tags,bgTags)}:{}),rating,description:(line+(item.description?'\n\n'+item.description:'')).slice(0,6000)};
    }catch{pauseUntil=Date.now()+60000;return notice('评分查询失败')}
  }
  // Fetch domestic data only on detail, not for every row in discovery.
  const origin='Wenku8',lk='https://www.lightnovel.fun',lib='https://www.linovelib.com',mobile='https://www.bilinovel.net';
  const links=[["明明就是跟我破處的", "5658"], ["让声称女性之间不可能的女孩，在百日内彻底沦陷的百合故事。", "2906"], ["长得漂亮、性格又好的你，居然喜欢上了我，真够嚣张的", "5655"], ["我家成了女生们的聚集地这档事", "5660"], ["败北女角太多了！", "3095"], ["在貞操逆轉的魂系遊戲世界中，無自覺地讓感情沉重的女主角們深陷情網的轉生者", "5608"], ["恶役大小姐沦为庶民", "4026"], ["无职转生 ～到了异世界就拿出真本事～", "2013"], ["欢迎来到实力至上主义的教室", "8"], ["将放言说不会输的高颜值女孩，全力征服的百合故事", "2775"], ["关于我转生变成史莱姆这档事", "6"], ["妹妹进入女骑士学园就读，不知为何成为救国英雄的人竟是我。", "3866"], ["在怪異管理局當文職人員活下去", "5600"], ["义妹生活", "2890"], ["女主角們都想殺掉我", "4279"], ["我买下了与她的每周密会 ～以五千圆为借口，共度两人时光～", "3805"], ["玩乐关系", "4649"], ["项圈的法则", "4678"], ["出轨之人的孩子们", "3726"], ["魔镜", "5664"], ["不搞百合就会死", "5663"], ["恶役魔法使的改过自新", "5662"], ["诗羽所在的城市", "5661"], ["待宵之月物语", "5659"], ["幽灵的信", "5657"], ["这次转生能建成一个好国家吗？", "5656"], ["只有我看得見的敗犬女主角（複數），感情實在太沉重了。", "5623"], ["在网咖偶遇了班上的优等生。为了省钱，她提议用情侣优惠。不知不觉间，我俩竟把这近乎疯狂的距离感过成了日常。", "5615"], ["為了打發時間而開設的匿名論壇，不知不覺間成了勇者、魔王與各國國王齊聚的世界最強組織", "5644"], ["喜欢工口游戏的美少女，想要把工口游戏里的事全都做一遍", "5643"], ["女主角最後會死去的戀愛喜劇", "5630"], ["总在游戏里跟我互呛的网友，竟是品行端正的美女学姐", "5647"], ["人妻教师与班上女高中生陷入爱恋", "4526"], ["主角的青梅竹马对我这个配角展开攻势", "4563"], ["安达与岛村", "2059"], ["恶魔高校DxD", "1"], ["王者的求婚", "3070"], ["不时轻声地以俄语遮羞的邻座艾莉同学", "2939"], ["我想成为影之强者", "75"], ["Re:从零开始的异世界生活", "2139"], ["在男性禁入的游戏世界里，我唯一该做的事情 我转生成了夹在百合之间的男人", "3768"], ["靠死亡游戏混饭吃。", "3683"], ["OVERLORD不死者之王", "2014"], ["文学少女", "88"], ["因懲罰遊戲向社恐的我告白的美少女，交往後變得越來越沉重", "5457"], ["借给朋友500圆，他竟然拿妹妹来抵债，我到底该如何是好", "3676"], ["关于我在无意间被隔壁的天使变成废柴这件事", "2547"], ["在地下城寻求邂逅是否搞错了什么", "3"], ["魔女之旅", "2356"], ["三坪房间的侵略者!?", "1646"], ["乱世千金倪亚・利斯顿", "3721"], ["无尽连锁", "2353"], ["精灵幻想记", "2211"], ["暴怒千金发誓复仇。 ～凭藉魔导书之力打垮祖国～", "5133"], ["千之魔剑与盾之少女", "130"], ["我被绑架到贵族女校当「庶民样本」", "129"], ["认真和我谈恋爱！！", "136"], ["剑刻的银乙女", "131"], ["银闪战乙女与封门公主", "135"], ["不起眼女主角培育法", "41"], ["和没有信徒的女神大人一起攻略异世界", "2848"], ["果然我的青春恋爱喜剧搞错了", "2"], ["美好的每一天 ～永不分离的约定", "5309"], ["与无法见到阳光的你一同浅眠", "4336"], ["妹妹人生", "1410"], ["不相容的異種族妻子們", "5340"], ["我決定靠安價來改變自己", "5517"], ["游戏人生 NO GAME NO LIFE", "9"], ["86-不存在的战区-", "2342"], ["業之塔 七王国戦記", "5651"], ["可替代人生", "5645"], ["神的使徒佐菈— 送給母親的感謝", "5626"], ["放课后的百物语", "1775"], ["神之子", "5636"], ["五专少女", "4617"], ["【小书痴同人】春之预兆 ～为了有个安全与舒适的生活，我会做任何事情！～", "4672"], ["解剖侦探", "5299"], ["在贞操逆转的世界中为所欲为", "4800"], ["药师少女的独语", "2600"], ["全知读者视角", "3410"], ["淫纹魔导王", "5386"], ["拼命回避团灭结局，没想到却全员病娇化。", "4285"], ["继母的拖油瓶是我的前女友", "2499"]];
  const canonAuthor=s=>norm(s).replace(/^雨森焚火$/,'雨森たきび');
  function namesFor(item){
    const a=titles(item.title,item.metadata?.originalTitle);
    for(const group of [['败北女角太多了','败犬女主太多了'],['拼命回避团灭结局，没想到却全员病娇化。','拼死回避全灭结局。队伍的精神出了问题。']]){
      if(group.some(t=>a.some(n=>norm(n)===norm(t))))a.push(...group);
    }
    return unique(a);
  }
  function same(item,title,author){
    const a=canonAuthor(item.authors?.[0]), b=canonAuthor(author);
    if(a&&b&&a!==b)return false;
    const variants=namesFor(item).map(norm);
    return !!title&&titles(title).some(t=>variants.includes(norm(t))&&(norm(t).length>=4||a&&a===b));
  }
  const quiet=new Map();
  async function cached(key){
    try{return JSON.parse(await host.cache.get(key))}catch{return null}
  }
  async function put(key,value,ttlMs){
    try{await host.cache.set(key,JSON.stringify(value),{ttlMs})}catch{}
  }
  async function stop(key,ms){
    quiet.set(key,Date.now()+ms);
    await put('pause40_'+key,Date.now()+ms,Math.min(ms,3600000));
  }
  async function request(key,req){
    if((quiet.get(key)||0)>Date.now()||await cached('pause40_'+key)>Date.now())return null;
    const r=await host.request(req);
    if(r.status===429||r.status===403||/search-captcha|search_challenge|<title>搜索验证|_cf_chl_opt|<title>Just a moment/i.test(r.body||'')){
      const wait=Number(r.headers?.['retry-after']);
      await stop(key,Math.max(1800000,Number.isFinite(wait)?wait*1000:0));
      return null;
    }
    return r.status===200?r:null;
  }
  async function kingdom(item){
    if(origin==='LightNovel')return item.metadata?.lkRating||null;
    const q=namesFor(item).find(n=>norm(n)==='败犬女主太多了')||item.title.replace(/[（(][^()（）]+[）)]$/,'').trim();
    const r=await request('lk',{url:lk+'/api/pc-proxy/api/bff/apk-search-result-v1',method:'POST',
      headers:{Referer:lk+'/','Content-Type':'application/json; charset=UTF-8',Accept:'application/json'},
      body:JSON.stringify({q:fold(q),page:0,pageSize:20,sort:'relevance',filters:{},scope:'',source:'',primary_tag:'',channel_code:'',work_type:'',preset:'',source_type:'',word_count_bucket:'',status_bucket:''})});
    if(!r)return null;
    const response=JSON.parse(r.body);
    if(Number(response.code)!==0||!Array.isArray(response.data?.list))return null;
    const results=response.data.list.filter(x=>x.book_id&&same(item,x.title||x.origin_title,x.author_name||x.author));
    return results.length===1?kingdomRating(results[0]):null;
  }
  function numbers(score,count){
    const value=Number(score), voteCount=Number(count);
    return Number.isFinite(value)&&value>0&&value<=10&&Number.isSafeInteger(voteCount)&&voteCount>0?{value,voteCount}:null;
  }
  function kingdomRating(x){
    const tags=tagsOf(x.visible_tags,x.tags),score=kingdomScore(x);
    return tags.length?{...score,tags}:score;
  }
  function kingdomScore(x){
    if(Number(x.rating_displayable)===1)return numbers(x.rating_score_10,x.rating_count);
    const count=Number(x.rating_count);
    if(x.rating_status==='insufficient_rating_count'&&Number.isSafeInteger(count)&&count>=0)
      return {pending:true,voteCount:count};
    return null;
  }
  async function findId(item){
    if(origin==='Linovelib')return item.id;
    const keys=namesFor(item).map(norm);
    const candidates=unique(links.filter(([name])=>keys.includes(norm(name))).map(x=>x[1]));
    if(candidates.length)return candidates.length===1?candidates[0]:null;
    const r=await request('libSearch',{url:lib+'/S6/?searchkey='+encodeURIComponent(item.title),headers:{Referer:lib+'/'}});
    if(!r)return null;
    const direct=r.url?.match(/^https:\/\/(?:www\.linovelib\.com|www\.bilinovel\.net)\/novel\/(\d+)\.html/);
    if(direct)return direct[1];
    const rows=await host.html.select(r.body,'a[href]');
    const ids=unique(rows.filter(x=>keys.includes(norm(x.text))).map(x=>x.attrs.href?.match(/\/novel\/(\d+)\.html/)?.[1]));
    return ids.length===1?ids[0]:null;
  }
  async function linovelibRating(item){
    const id=await findId(item);
    if(!/^[1-9]\d{0,9}$/.test(String(id)))return null;
    const r=await request('libBook',{url:mobile+'/novel/'+id+'.html',headers:{Referer:mobile+'/'},charset:'utf-8'});
    if(!r)return null;
    const html=r.body||'';
    const title=html.match(/property=["']og:novel:book_name["']\s+content=["']([^"']+)/i)?.[1];
    const author=html.match(/property=["']og:novel:author["']\s+content=["']([^"']+)/i)?.[1];
    if(origin!=='Linovelib'&&!same(item,title,author))return null;
    if(origin==='Linovelib'&&title&&norm(item.title)!==norm(title)&&!same(item,title,author))return null;
    const panel=html.match(/class=["']score-num["']>\s*([\d.]+)\s*<\/div>[\s\S]{0,1200}?class=["']done-count["'][^>]*>\s*(?:<em>)?\s*([\d,]+)\s*人评分/i);
    const rating=panel?numbers(panel[1],panel[2].replace(/,/g,'')):null;
    const meta=html.match(/class=["']book-meta book-layout-inline["']>([\s\S]{0,800}?)<\/p>/i)?.[1]||'';
    const pop=meta.match(/([\d,]+)\s*人收藏/)?.[1], rec=meta.match(/([\d,]+)\s*次推荐/)?.[1];
    const tags=htmlTags(html);
    return rating||pop||rec||tags.length?{...rating,tags,...(pop?{pop}:{}),...(rec?{rec}:{})}:null;
  }
  async function extra(item,kind,fn){
    try{
      if(!item.title||item.title.length>180)return null;
      if(origin==='LightNovel'&&kind==='lk')return item.metadata?.lkRating||null;
      const key='multi42_'+kind+'_'+item.id, old=await cached(key);
      if(old&&old.title===item.title&&old.author===item.authors?.[0])return old.data;
      const work=fn(item);
      const data=host.sleep?await Promise.race([work,host.sleep(4200).then(()=>null)]):await work;
      await put(key,{title:item.title,author:item.authors?.[0],data},data?3600000:120000);
      return data;
    }catch{return null}
  }
  function line(label,r){
    if(!r)return '';
    if(r.pending)return label+' · 暂未出分（'+r.voteCount+' 人评分）';
    if(!r.value)return '';
    return label+' '+r.value.toFixed(1)+'/10 · '+r.voteCount+' 人评分'+(r.voteCount<20?'（样本较少）':'');
  }
  async function combined(input){
    const item=await source.detail(input);
    const [bg,king,bi]=await Promise.all([rate(item,true,true),extra(item,'lk',kingdom),extra(item,'lib',linovelibRating)]);
    const tags=tagsOf(item.tags,king?.tags,bi?.tags,bg.tags);
    if(!king&&!bi&&!tags.length)return bg;
    const stats=[bi?.pop&&bi.pop+' 人收藏',bi?.rec&&bi.rec+' 次推荐'].filter(Boolean);
    const first=bg.rating?bg.description.split('\n')[0]:null;
    const rows=[first,line('轻之国度',king),line('哔哩轻小说',bi),stats.length?'哔哩轻小说 · '+stats.join(' · '):''].filter(Boolean);
    const fallback=king?.value?{value:king.value,voteCount:king.voteCount,source:'轻之国度'}:bi?.value?{value:bi.value,voteCount:bi.voteCount,source:'哔哩轻小说'}:null;
    if(!first&&!fallback)rows.unshift(bg.description?.split('\n')[0]||'Bangumi · 未匹配到评分');
    if(tags.length)rows.push('标签 · '+tags.join(' / '));
    return {...item,...(tags.length?{tags}:{}),...(bg.rating?{rating:bg.rating}:fallback?{rating:{...fallback,scale:10}}:{}),
      description:(rows.join('\n')+'\n\n'+(item.description||'')).slice(0,6000)};
  }
  const choices=["校园", "恋爱", "青春", "后宫", "病娇", "青梅竹马", "欢乐向", "奇幻", "冒险", "百合", "妹妹", "黑暗", "魔法", "穿越", "女性视角", "旅行", "异世界", "搞笑", "日常", "战斗", "科幻", "悬疑", "推理", "治愈", "纯爱", "修罗场", "转生"];
  const tagIds={"校园": 63, "恋爱": 64, "青春": 67, "后宫": 48, "病娇": 198, "青梅竹马": 225, "欢乐向": 222, "奇幻": 15, "冒险": 61, "百合": 27, "妹妹": 217, "黑暗": 189, "魔法": 96, "穿越": 335, "女性视角": 231, "旅行": 239};
  const opt=Object.fromEntries(choices.map(t=>[t,t]));
  async function filters(input){
    const out=await source.filters(input);
    const group=title=>({title,default:'any',max:1,options:{any:'不限',...opt}});
    return {items:{...out.items,genre:group('标签'),also:group('同时包含'),omit:group('排除')}};
  }
  function rule(input){
    const query=(input.query||'').trim().replace(/＃/g,'#');
    const inc=[],exc=[];
    const add=(t,neg)=>{if(t&&t!=='any')(neg?exc:inc).push(fold(t))};
    if(query){
      if(!/^#[^\d\s]/.test(query))return null;
      for(const token of query.split(/\s+/)){
        if(!/^(?:#|-#?)[\p{L}\d]{1,18}$/u.test(token))throw host.error('BAD_INPUT','请用空格分隔，例如 #校园 #恋爱 -后宫');
        add(token.replace(/^-?#?/,''),token.startsWith('-'));
      }
    }else for(const k of ['genre','also','omit']){
      for(const v of [input.filter?.[k]||[]].flat())add(v,k==='omit');
    }
    if(!inc.length&&!exc.length)return null;
    if(inc.some(t=>exc.includes(t)))throw host.error('BAD_INPUT','同一标签不能同时包含和排除');
    const primary=inc.find(t=>origin!=='Linovelib'||Object.hasOwn(tagIds,t));
    if(inc.length&&!primary)throw host.error('BAD_INPUT','本站暂无这个标签入口，请从发现页选择标签');
    return {inc:unique(inc),exc:unique(exc),primary};
  }
  function pageTags(html,items){
    const groups=new Map();
    const re=origin==='Wenku8'?/\/book\/(\d+)\.htm/g:/\/novel\/(\d+)\.html/g;
    const ids=new Set(items.map(v=>v.id));
    for(const m of html.matchAll(re))if(ids.has(m[1])&&!groups.has(m[1]))groups.set(m[1],m.index);
    const offsets=[...groups.values()];
    let i=0;
    for(const [id,start] of groups){
      const row=html.slice(start,offsets[++i]||html.length).split(/<\/(?:ul|table)>|class=["'](?:pages|pagination|footer)/i)[0];
      const texts=Array.from(row.matchAll(/<a\b[^>]*href=["'][^"']*(?:tags\.php\?t=|\/wenku\/\w+_\d+_)[^"']*["'][^>]*>\s*([^<>]{1,16})\s*<\/a>/gi),m=>m[1]);
      const label=row.match(/(?:作品标签|作品Tags|小说标签|标签|Tags)\s*[:：]\s*([^<>\r\n]{1,100})/i)?.[1];
      const tags=tagsOf(texts,label);
      if(tags.length)items.find(v=>v.id===id).tags=tags;
    }
  }
  async function tagged(fn,input,r){
    // Encode the resume offset when a listing lacks tags. Only fetch three details per call.
    const cursor=input.page||1;
    let page=cursor>=1000000?Math.floor(cursor/1000)-1000:cursor;
    let offset=cursor>=1000000?cursor%1000:0;
    for(let scan=0;scan<3;scan++){
      const raw=await fn({...input,page,query:'',tag:r.primary,tagId:tagIds[r.primary],tagMode:true});
      const items=[];
      let probes=0;
      for(let i=offset;i<raw.items.length;i++){
        const item=raw.items[i];
        let tags=tagsOf(item.tags);
        const extra=r.inc.length>1||r.exc.length;
        if(extra&&!tags.length&&origin!=='LightNovel' ){
          if(probes===3)return {items,nextPage:(1000+page)*1000+i};
          probes++;
          const detail=await source.detail({itemId:item.id});
          tags=tagsOf(detail.tags);
        }
        if(extra&&!tags.length)continue;
        if(r.primary&&origin!=='LightNovel')tags=unique([r.primary,...tags]);
        if(r.inc.every(t=>tags.includes(t))&&!r.exc.some(t=>tags.includes(t)))items.push({...item,tags});
      }
      if(items.length||!raw.nextPage||scan===2||probes)return {items,nextPage:raw.nextPage};
      offset=0;
      page=raw.nextPage;
    }
  }
  const list=fn=>async (input={})=>{
    const r=rule(input);
    const page=r?await tagged(fn,input,r):await fn(input);
    const items=await Promise.all(page.items.map((v,i)=>rate(v,i<3)));
    return {...page,items};
  };
  return {...source,filters,latest:list(source.latest),search:list(source.search),
    detail:combined};
}

function originalSource(host,kingdomRating,tagsOf,htmlTags,pageTags) {
  const base='https://www.wenku8.net', api=base+'/modules/article/';
  const options={allvisit:'热门',lastupdate:'最近更新',postdate:'新书上架',anime:'动画化',finished:'已完结'};
  const first=(html,q)=>host.html.first(html,q), select=(html,q)=>host.html.select(html,q);
  const clean=s=>(s||'').replace(/\s+/g,' ').trim();
  const book=id=>base+'/book/'+id+'.htm';
  function check(id){
    if(!/^[1-9]\d{0,8}$/.test(id)) throw host.error('BAD_INPUT','无效的文库8编号');
    return String(id);
  }
  function identify(url){
    return String(url).match(/(?:^|\/)book\/(\d+)\.html?\b|articleinfo\.php\?id=(\d+)/i)?.slice(1).find(Boolean);
  }
  function cover(src){
    const url=(src||'').replace(/^http:/,'https:').replace(/^\/\//,'https://').replace(/^\//,base+'/');
    if(/^https:\/\/(?:(?:pic|img)\.wenku8\.(?:com|net)|www\.wenku8\.net|dl\.wenku8\.com|pic\.777743\.xyz)\/[^\s\\]+$/i.test(url))
      return {cover:{url,headers:{Referer:base+'/'}}};
    return {};
  }
  const login=base+'/login.php';
  function loggedIn(html){
    return /<a\b[^>]*\bhref\s*=\s*["']?(?:https?:\/\/www\.wenku8\.net)?\/?logout\.php\b|>\s*(?:退出登录|安全退出|退出登陆|登出账号)\s*</i.test(html);
  }
  // Cache only parsed metadata, never chapter text, cookies or error pages.
  const pending=new Map();
  async function remember(key,value,ttlMs){
    try{await host.cache.set(key,JSON.stringify(value),{ttlMs})}catch{}
    return value;
  }
  async function memo(key,ttlMs,load){
    if(pending.has(key))return pending.get(key);
    const work=(async()=>{
      try{
        const saved=await host.cache.get(key);
        if(saved)return JSON.parse(saved);
      }catch{}
      return remember(key,await load(),ttlMs);
    })();
    pending.set(key,work);
    try{return await work}finally{pending.delete(key)}
  }
  let searchUntil=0;
  function searchError(ms){
    return host.error('HTTP_ERROR','文库8 限制了关键词搜索，约 '+Math.ceil(ms/1000)+' 秒后再搜。仍可从书架或热门打开书籍。');
  }
  async function fetchPage(url){
    const searching=url.startsWith(api+'search.php?');
    if(searching){
      try{searchUntil=Math.max(searchUntil,Number(await host.cache.get('w32_search_until'))||0)}catch{}
      if(searchUntil>Date.now())throw searchError(searchUntil-Date.now());
    }
    const r=await host.request({url,charset:'gbk',headers:{Referer:base+'/'}});
    const html=r.body||'', final=r.url||url;
    const part=html.slice(0,32000);
    if(r.status===429){
      const raw=String(r.headers?.['retry-after']??r.headers?.['Retry-After']??'').trim();
      const wait=/^\d+$/.test(raw)?Number(raw)*1000:Date.parse(raw)-Date.now();
      const ms=Number.isFinite(wait)&&wait>0?wait:undefined;
      throw host.error('RATE_LIMITED','文库8 返回 429，'+(ms?'请在 '+Math.ceil(ms/1000)+' 秒后重试':'暂未提供恢复时间'),ms?{retryAfterMs:ms}:{});
    }
    // A block page can itself embed Cloudflare's background JS.
    if(/data-translate=["']block_headline|<h1[^>]*>\s*Sorry, you have been blocked|<title>\s*Access denied\s*\|/i.test(part))
      throw host.error('ACCESS_DENIED','文库8 已拦截本次请求，没有可完成的验证。请用 Safari 检查文库8登录页。');
    const challenge=r.headers?.['cf-mitigated']==='challenge'||
      /window\._cf_chl_opt\s*=|<form\b[^>]*id=["']challenge-form["']|<title>\s*Just a moment[^<]*<\/title>/i.test(part);
    if(challenge){
      // Use a clean same-site entry for GBK-encoded search queries.
      const target=url.startsWith(api+'search.php?')||final===login?login:url;
      throw host.error('CAPTCHA_REQUIRED','请在文库8网页完成安全验证后重试',{verifyUrl:target});
    }
    if(r.status===403)
      throw host.error('ACCESS_DENIED','文库8 拒绝访问（403）。请先在来源内网页登录，若仍被拒绝请稍后再试。');
    const form=/<form[^>]+action=["'][^"']*login\.php[^>]*>[\s\S]{0,2000}name=["']password["']/i.test(part);
    const protectedPage=/请先登[录陆]|您还没有登[录陆]|您尚未登[录陆]|只有注册用户才能/.test(part);
    const content=/(?:class=["']ccss|id=["']content["']|\/book\/\d+\.htm|小说作者[：:])/.test(html);
    if(r.status===401||(!loggedIn(part)&&(/\/login\.php(?:\?|$)/.test(final)||(!content&&(form||protectedPage)))))
      throw host.error('AUTH_REQUIRED','请在文库8来源中网页登录后重试');
    if(r.status===404) throw host.error('NOT_FOUND','页面不存在');
    if(r.status<200||r.status>=300) throw host.error('HTTP_ERROR','文库8 请求失败 '+r.status);
    if(!html.trim()) throw host.error('PARSE_ERROR','文库8 返回了空页面，请检查网站能否打开');
    if(searching&&!content&&!identify(final)){
      const visible=clean(part.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' '));
      const limit=visible.match(/(?:两次搜索的?间隔|搜索间隔时间|请不要频繁搜索|搜索过于频繁|距离上次搜索).{0,70}/);
      if(limit){
        const seconds=Number(limit[0].match(/(\d+)\s*秒/)?.[1]);
        const ms=(seconds||30)*1000;
        searchUntil=Date.now()+ms;
        await remember('w32_search_until',searchUntil,Math.min(ms,3600000));
        throw searchError(ms);
      }
    }
    return {html,final};
  }
  async function info(id,html){
    const title=clean((await first(html,'[valign="middle"][align="center"] b'))?.text||
      (await first(html,'meta[property="og:novel:book_name"]'))?.attrs.content||
      (await first(html,'title'))?.text.split(/\s+[-_]| -/)[0]);
    if(!title) throw host.error('PARSE_ERROR','未识别到书名，请查看站点页面');
    const text=clean(html.replace(/<[^>]*>/g,' '));
    const author=text.match(/小说作者\s*[:：]\s*([^\s<>]+)/)?.[1];
    const intro=html.match(/内容简介[^<]{0,12}(?:<[^>]+>\s*){0,5}?<span\b[^>]*>([\s\S]*?)<\/span>/i);
    const description=intro?clean((await first('<div>'+intro[1]+'</div>','div'))?.text):'';
    const tags=htmlTags(html);
    return {id,title,...(tags.length?{tags}:{}),url:book(id),...cover((await first(html,'img[vspace]'))?.attrs.src),
      ...(author?{authors:[author]}:{}),...(description?{description:description.slice(0,6000)}:{})};
  }
  async function detail({itemId}){
    const id=check(itemId);
    return memo('w42_book_'+id,300000,async()=>info(id,(await fetchPage(book(id))).html));
  }
  async function catalogue(input){
    const page=input.page||1, key=clean(input.query), sort=input.filter?.sort?.[0];
    if(/^#([1-9]\d{0,8})$/.test(key)) return {items:[await detail({itemId:key.replace('#','')})],nextPage:null};
    const cacheKey='w50_'+(input.tag||'')+'_'+(input.tagMode?'tags':'plain')+'_'+page+'_'+(key?'q_'+encodeURIComponent(key):'s_'+(sort||'allvisit'));
    return memo(cacheKey,60000,async()=>{
      const path=input.tag?'tags.php?t='+await host.charset.encodeComponent(input.tag,'gbk'):key?'search.php?searchkey='+await host.charset.encodeComponent(key,'gbk'):
        sort==='finished'?'articlelist.php?fullflag=1':'toplist.php?sort='+(Object.hasOwn(options,sort)?sort:'allvisit');
      const {html,final}=await fetchPage(api+path+'&page='+page);
      const direct=identify(final)||html.match(/\/novel\/\d+\/(\d+)\/index\.htm/i)?.[1];
      if(direct&&(identify(final)||html.includes('小说作者'))) return {items:[await remember('w42_book_'+direct,await info(direct,html),300000)],nextPage:null};
      const results=new Map(), pictures=new Map();
      for(const a of await select(html,'a[href]')){
        const id=identify(a.attrs.href);
        if(!id) continue;
        if(/<img/i.test(a.html)) pictures.set(id,(await first(a.html,'img'))?.attrs.src);
        const title=clean(a.attrs.title||a.text);
        if(!title||/^(推荐本书|我要阅读|加入书架|点击阅读|查看详情)$/.test(title)||results.has(id)) continue;
        results.set(id,{id,title,url:book(id)});
      }
      const items=Array.from(results.values(),v=>({...v,...cover(pictures.get(v.id))}));
      if(input.tagMode)pageTags(html,items);
      if(!items.length&&!/没有找到|未找到|没有符合|没有搜索到|未搜索到|没有相关|无相关|没有查到/.test(html))
        throw host.error('PARSE_ERROR','未识别到书目，请检查文库8登录状态或网页提示');
      const next=(await select(html,'a[href]')).some(a=>Number(a.attrs.href.match(/[?&]page=(\d+)/)?.[1])===page+1);
      return {items,nextPage:next&&items.length?page+1:null};
    });
  }
  // Keep the chapter as the Referer. Only emit images from the declared origins.
  async function chapterBlocks(html,url){
    const attrs=['data-original','data-src','data-lazy-src','data-url','data-actualsrc',
      'data-echo','data-lazy','data-original-src','data-img','data-image','data-cfsrc','_src','src'];
    const opt={baseUrl:url,referer:url,imageAttrs:attrs,removeSelectors:['#contentdp','.ads','script','style']};
    const source=(await first(html,'#content'))?.html||'';
    const resources=[];
    const file=/\.(?:jpe?g|webp|png|avif|gif)(?:[?#]|$)/i;
    const gallery=/imagecontent|divimage|<img\b|<!--\s*image|\/pictures\/|pic\.777743\.xyz\//i;
    const picHost='https://pic.wenku8.com';
    // Decode URL punctuation only. Never execute page scripts or follow arbitrary hosts.
    function decode(raw){
      return String(raw||'').trim().replace(/&amp;/gi,'&')
        .replace(/&#(x[\da-f]{1,4}|\d{1,5});/gi,(s,n)=>{
          const c=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n);
          return c>=33&&c<=126?String.fromCharCode(c):s;
        }).replace(/&sol;|\\\/|\\u002f|\\x2f/gi,'/').replace(/&colon;|\\u003a|\\x3a/gi,':');
    }
    function picture(raw){
      let s=decode(raw);
      if(!s||/[\s\\<>"'{}\x00-\x1f]/.test(s)||/^(?:data|javascript|blob):/i.test(s))return;
      s=s.replace(/^(https?:\/\/[^/:]+):(?:443|80)\//i,'$1/');
      if(/^(?:(?:pic|img)\.wenku8\.(?:com|net)|pic\.777743\.xyz)\//i.test(s))s='https://'+s;
      if(/^\/?pictures\/\d+\/\d+\/\d+\//i.test(s))s=picHost+'/'+s.replace(/^\//,'');
      if(!/^(?:https?:|\/)/i.test(s)){
        if(!/^[a-z0-9_.%-][^:]*$/i.test(s)||!file.test(s))return;
        let dir=url.slice(0,url.lastIndexOf('/')+1);
        while(s.startsWith('../')){
          if(dir===base+'/')return;
          dir=dir.slice(0,dir.lastIndexOf('/',dir.length-2)+1);
          s=s.slice(3);
        }
        s=dir+s.replace(/^\.\//,'');
      }
      const v=cover(s).cover?.url;
      if(!v||/\/(?:s?loading|placeholder|blank|spacer|transparent|pixel|1x1|lazyload|nocover)\.\w+(?:[?#]|$)/i.test(v))return;
      return {type:'image',resource:{url:v,headers:{Referer:url}}};
    }
    function attr(tag,name){
      const re=new RegExp('\\s'+name+'\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27|([^\\s>]+))','i');
      const m=tag.match(re);
      return m&&(m[1]||m[2]||m[3]||'');
    }
    // A thumbnail, click handler or script can contain the original's numerical path.
    // Rebuild just that path on the picture server, never forwarding tokens or scripts.
    function originals(fragment){
      const paths=decode(fragment).match(/(?:\/pictures|\/\/pic\.777743\.xyz)\/\d+\/\d+\/\d+\/[\w.-]+\.(?:jpe?g|webp|png|avif|gif)\b/gi)||[];
      return [...new Set(paths)].map(p=>picture(p.startsWith('//')?'https:'+p:picHost+p)).filter(Boolean);
    }
    function imageTag(tag){
      for(const name of attrs){
        if(name==='src'){
          const list=attr(tag,'data-srcset')||attr(tag,'srcset')||'';
          for(const item of list.split(',').reverse()){
            const candidate=picture(item.trim().split(/\s+/)[0]);
            if(candidate)return candidate;
          }
        }
        const img=picture(attr(tag,name));
        if(img)return img;
      }
      return originals(tag)[0];
    }
    const marker=img=>img?'[W8FIG'+(resources.push(img)-1)+']':'';
    if(source&&!gallery.test(source)&&!/<a\b[^>]*\.(?:jpe?g|png|webp|gif|avif)/i.test(source)&&!/divimage|imagecontent/i.test(html)){
      const text=await host.html.blocks(html,'#content',opt);
      if(text.length)return text;
    }
    const content=source.replace(/<div\b[^>]*(?:id=["']contentdp["']|class=["']ads["'])[^>]*>[\s\S]*?<\/div\s*>/gi,'');
    const scripts=/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
    const inline=new Set(originals(content.replace(scripts,'')).map(img=>img.resource.url));
    const stripped=content.replace(scripts,(tag,type)=>{
      if(type.toLowerCase()!=='script')return '';
      return originals(tag).filter(img=>!inline.has(img.resource.url)).map(marker).join('');
    });
    const body=stripped
      .replace(/<!--\s*image\s*-->\s*([^<]+?)\s*<!--\s*\/?image\s*-->/gi,(_,s)=>marker(picture(s)||originals(s)[0]))
      .replace(/<div\b[^>]*\bdivimage\b[^>]*>\s*<\/div\s*>/gi,tag=>{
        const title=attr(tag,'title');
        return marker((file.test(title)&&picture(title))||imageTag(tag));
      })
      .replace(/<a\b[^>]*>\s*(?:<img\b[^>]*>)?\s*<\/a\s*>/gi,all=>{
        const link=all.slice(0,all.indexOf('>')+1);
        const href=attr(link,'href');
        const full=(href&&file.test(href)&&picture(href))||originals(link)[0];
        return full?marker(full):all;
      })
      .replace(/<img\b[^>]*>/gi,tag=>marker(imageTag(tag)));
    const parsed=await host.html.blocks(source?'<div id="content">'+body+'</div>':html,'#content',opt);
    const blocks=[];
    for(const block of parsed){
      if(block.type!=='paragraph'||!resources.length||!block.text.includes('[W8FIG')){
        blocks.push(block);continue;
      }
      for(const part of block.text.split(/(\[W8FIG\d+\])/)){
        const key=part.match(/^\[W8FIG(\d+)\]$/)?.[1];
        if(resources[key])blocks.push(resources[key]);
        else if(part.trim())blocks.push({type:'paragraph',text:part.trim()});
      }
    }
    if(!blocks.some(b=>b.type==='image')){
      const seen=new Set();
      function add(img){
        if(img&&!seen.has(img.resource.url)){
          seen.add(img.resource.url);blocks.push(img);
        }
      }
      // Replacement passes run by tag type, but markers in the final HTML are in page order.
      for(const key of body.match(/\[W8FIG\d+\]/g)||[])add(resources[Number(key.slice(6,-1))]);
      if(!seen.size){
        for(const n of await select(html,'.divimage img, img.imagecontent, .divimage a, .divimage[title]')){
          const a=n.attrs||{};
          const link=a.href||a.title;
          add((file.test(link)&&picture(link))||imageTag(n.outerHtml||'')||attrs.map(k=>picture(a[k])).find(Boolean));
        }
      }
      if(!seen.size&&gallery.test(content)){
        originals(content).forEach(add);
        if(!seen.size){
          const id=url.match(/\/(\d+)\/(\d+)\.htm$/);
          const path='/'+id[1]+'/'+id[2]+'/';
          originals(html).filter(img=>img.resource.url.includes(path)).forEach(add);
        }
      }
    }
    if(!blocks.length){
      if(/请先登[录陆]|您还没有登[录陆]|只有注册用户才能/.test(html))
        throw host.error('AUTH_REQUIRED','文库8要求登录，请在来源内重新登录');
      if(gallery.test(source)){
        const tags=source.match(/<img\b[^>]*>/gi)||[];
        const hostName=decode(source).match(/\/\/([a-z0-9.-]{1,64})\//i)?.[1];
        const kind=hostName||(/<script\b/i.test(source)?'脚本':'无直链');
        const ids=url.match(/\/(\d+)\/(\d+)\.htm$/);
        throw host.error('PARSE_ERROR','插图解析失败 W8-014 · '+ids[1]+'/'+ids[2]+' · '+tags.length+' 图 · '+kind);
      }
      throw host.error('PARSE_ERROR','该章节没有返回正文或可用插图，请检查原网页');
    }
    return blocks;
  }
  const folder=id=>base+'/novel/'+Math.floor(Number(id)/1000)+'/'+id+'/';
  return {
    async loginUi(){
      return {webLoginUrl:login,webLoginDesktopUrl:base+'/',captureWebCookies:true,
        cookieProbeUrls:[base+'/',login],tips:'请在文库8登录后再返回。若登录页空白，可切换到桌面版首页，从首页登录。'};
    },
    async profile(){
      try {
        const {html}=await fetchPage(base+'/');
        return {loggedIn:loggedIn(html)};
      } catch(e) {
        if(e.code==='AUTH_REQUIRED') return {loggedIn:false};
        throw e;
      }
    },
    async filters(){return {items:{sort:{title:'分类',default:'allvisit',options}}};},
    latest:catalogue,search:catalogue,detail,
    async chapters({itemId,page=1}){
      const id=check(itemId);
      const chapters=await memo('w32_toc_'+id,120000,async()=>{
        const {html}=await fetchPage(folder(id)+'index.htm');
        const all=[],seen=new Set();
        let volume='';
        for(const cell of await select(html,'td')){
          if(/\bvcss\b/i.test(cell.attrs.class||'')){volume=clean(cell.text);continue;}
          if(!/\bccss\b/i.test(cell.attrs.class||'')) continue;
          const a=await first(cell.html,'a[href]');
          const cid=a?.attrs.href.match(/(?:^|\/)(\d+)\.htm(?:[?#]|$)/i)?.[1];
          if(!cid||seen.has(cid)||!clean(a.text)) continue;
          seen.add(cid);
          all.push({id:cid,title:clean(a.text),...(volume?{group:volume}:{})});
        }
        if(!all.length) throw host.error('PARSE_ERROR','目录为空，请确认登录状态和作品可用性');
        return all;
      });
      return {items:chapters.slice((page-1)*200,page*200),nextPage:chapters.length>page*200?page+1:null};
    },
    async read({itemId,chapterId}){
      const url=folder(check(itemId))+check(chapterId)+'.htm';
      const {html}=await fetchPage(url);
      const blocks=await chapterBlocks(html,url);
      return {kind:'novel',blocks};
    }
  };
}
/* OpenCC 1.1.9 dictionary data, BYVoid and OpenCC contributors.
https://github.com/BYVoid/OpenCC/tree/ver.1.1.9/data/dictionary
Modified: TSCharacters, TSPhrases, JPShinjitaiCharacters, reversed JPVariants and TWVariants;
first alternatives selected, mappings merged and compacted for title matching.
Apache License
Version 2.0, January 2004
http://www.apache.org/licenses/

TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

1. Definitions.

"License" shall mean the terms and conditions for use, reproduction, and distribution as defined by Sections 1 through 9 of this document.

"Licensor" shall mean the copyright owner or entity authorized by the copyright owner that is granting the License.

"Legal Entity" shall mean the union of the acting entity and all other entities that control, are controlled by, or are under common control with that entity. For the purposes of this definition, "control" means (i) the power, direct or indirect, to cause the direction or management of such entity, whether by contract or otherwise, or (ii) ownership of fifty percent (50%) or more of the outstanding shares, or (iii) beneficial ownership of such entity.

"You" (or "Your") shall mean an individual or Legal Entity exercising permissions granted by this License.

"Source" form shall mean the preferred form for making modifications, including but not limited to software source code, documentation source, and configuration files.

"Object" form shall mean any form resulting from mechanical transformation or translation of a Source form, including but not limited to compiled object code, generated documentation, and conversions to other media types.

"Work" shall mean the work of authorship, whether in Source or Object form, made available under the License, as indicated by a copyright notice that is included in or attached to the work (an example is provided in the Appendix below).

"Derivative Works" shall mean any work, whether in Source or Object form, that is based on (or derived from) the Work and for which the editorial revisions, annotations, elaborations, or other modifications represent, as a whole, an original work of authorship. For the purposes of this License, Derivative Works shall not include works that remain separable from, or merely link (or bind by name) to the interfaces of, the Work and Derivative Works thereof.

"Contribution" shall mean any work of authorship, including the original version of the Work and any modifications or additions to that Work or Derivative Works thereof, that is intentionally submitted to Licensor for inclusion in the Work by the copyright owner or by an individual or Legal Entity authorized to submit on behalf of the copyright owner. For the purposes of this definition, "submitted" means any form of electronic, verbal, or written communication sent to the Licensor or its representatives, including but not limited to communication on electronic mailing lists, source code control systems, and issue tracking systems that are managed by, or on behalf of, the Licensor for the purpose of discussing and improving the Work, but excluding communication that is conspicuously marked or otherwise designated in writing by the copyright owner as "Not a Contribution."

"Contributor" shall mean Licensor and any individual or Legal Entity on behalf of whom a Contribution has been received by Licensor and subsequently incorporated within the Work.

2. Grant of Copyright License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license to reproduce, prepare Derivative Works of, publicly display, publicly perform, sublicense, and distribute the Work and such Derivative Works in Source or Object form.

3. Grant of Patent License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable (except as stated in this section) patent license to make, have made, use, offer to sell, sell, import, and otherwise transfer the Work, where such license applies only to those patent claims licensable by such Contributor that are necessarily infringed by their Contribution(s) alone or by combination of their Contribution(s) with the Work to which such Contribution(s) was submitted. If You institute patent litigation against any entity (including a cross-claim or counterclaim in a lawsuit) alleging that the Work or a Contribution incorporated within the Work constitutes direct or contributory patent infringement, then any patent licenses granted to You under this License for that Work shall terminate as of the date such litigation is filed.

4. Redistribution. You may reproduce and distribute copies of the Work or Derivative Works thereof in any medium, with or without modifications, and in Source or Object form, provided that You meet the following conditions:

   1. You must give any other recipients of the Work or Derivative Works a copy of this License; and

   2. You must cause any modified files to carry prominent notices stating that You changed the files; and

   3. You must retain, in the Source form of any Derivative Works that You distribute, all copyright, patent, trademark, and attribution notices from the Source form of the Work, excluding those notices that do not pertain to any part of the Derivative Works; and

   4. If the Work includes a "NOTICE" text file as part of its distribution, then any Derivative Works that You distribute must include a readable copy of the attribution notices contained within such NOTICE file, excluding those notices that do not pertain to any part of the Derivative Works, in at least one of the following places: within a NOTICE text file distributed as part of the Derivative Works; within the Source form or documentation, if provided along with the Derivative Works; or, within a display generated by the Derivative Works, if and wherever such third-party notices normally appear. The contents of the NOTICE file are for informational purposes only and do not modify the License. You may add Your own attribution notices within Derivative Works that You distribute, alongside or as an addendum to the NOTICE text from the Work, provided that such additional attribution notices cannot be construed as modifying the License.

You may add Your own copyright statement to Your modifications and may provide additional or different license terms and conditions for use, reproduction, or distribution of Your modifications, or for any such Derivative Works as a whole, provided Your use, reproduction, and distribution of the Work otherwise complies with the conditions stated in this License.

5. Submission of Contributions. Unless You explicitly state otherwise, any Contribution intentionally submitted for inclusion in the Work by You to the Licensor shall be under the terms and conditions of this License, without any additional terms or conditions. Notwithstanding the above, nothing herein shall supersede or modify the terms of any separate license agreement you may have executed with Licensor regarding such Contributions.

6. Trademarks. This License does not grant permission to use the trade names, trademarks, service marks, or product names of the Licensor, except as required for reasonable and customary use in describing the origin of the Work and reproducing the content of the NOTICE file.

7. Disclaimer of Warranty. Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.

8. Limitation of Liability. In no event and under no legal theory, whether in tort (including negligence), contract, or otherwise, unless required by applicable law (such as deliberate and grossly negligent acts) or agreed to in writing, shall any Contributor be liable to You for damages, including any direct, indirect, special, incidental, or consequential damages of any character arising as a result of this License or out of the use or inability to use the Work (including but not limited to damages for loss of goodwill, work stoppage, computer failure or malfunction, or any and all other commercial damages or losses), even if such Contributor has been advised of the possibility of such damages.

9. Accepting Warranty or Additional Liability. While redistributing the Work or Derivative Works thereof, You may choose to offer, and charge a fee for, acceptance of support, warranty, indemnity, or other liability obligations and/or rights consistent with this License. However, in accepting such obligations, You may act only on Your own behalf and on Your sole responsibility, not on behalf of any other Contributor, and only if You agree to indemnify, defend, and hold each Contributor harmless for any liability incurred by, or claims asserted against, such Contributor by reason of your accepting any such warranty or additional liability.

END OF TERMS AND CONDITIONS

*/
/* OpenCC 1.1.9 dictionary data, BYVoid and OpenCC contributors.
https://github.com/BYVoid/OpenCC/tree/ver.1.1.9/data/dictionary
Modified: TSCharacters, TSPhrases, JPShinjitaiCharacters, reversed JPVariants and TWVariants;
first alternatives selected, mappings merged and compacted for title matching.
Apache License
Version 2.0, January 2004
http://www.apache.org/licenses/

TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

1. Definitions.

"License" shall mean the terms and conditions for use, reproduction, and distribution as defined by Sections 1 through 9 of this document.

"Licensor" shall mean the copyright owner or entity authorized by the copyright owner that is granting the License.

"Legal Entity" shall mean the union of the acting entity and all other entities that control, are controlled by, or are under common control with that entity. For the purposes of this definition, "control" means (i) the power, direct or indirect, to cause the direction or management of such entity, whether by contract or otherwise, or (ii) ownership of fifty percent (50%) or more of the outstanding shares, or (iii) beneficial ownership of such entity.

"You" (or "Your") shall mean an individual or Legal Entity exercising permissions granted by this License.

"Source" form shall mean the preferred form for making modifications, including but not limited to software source code, documentation source, and configuration files.

"Object" form shall mean any form resulting from mechanical transformation or translation of a Source form, including but not limited to compiled object code, generated documentation, and conversions to other media types.

"Work" shall mean the work of authorship, whether in Source or Object form, made available under the License, as indicated by a copyright notice that is included in or attached to the work (an example is provided in the Appendix below).

"Derivative Works" shall mean any work, whether in Source or Object form, that is based on (or derived from) the Work and for which the editorial revisions, annotations, elaborations, or other modifications represent, as a whole, an original work of authorship. For the purposes of this License, Derivative Works shall not include works that remain separable from, or merely link (or bind by name) to the interfaces of, the Work and Derivative Works thereof.

"Contribution" shall mean any work of authorship, including the original version of the Work and any modifications or additions to that Work or Derivative Works thereof, that is intentionally submitted to Licensor for inclusion in the Work by the copyright owner or by an individual or Legal Entity authorized to submit on behalf of the copyright owner. For the purposes of this definition, "submitted" means any form of electronic, verbal, or written communication sent to the Licensor or its representatives, including but not limited to communication on electronic mailing lists, source code control systems, and issue tracking systems that are managed by, or on behalf of, the Licensor for the purpose of discussing and improving the Work, but excluding communication that is conspicuously marked or otherwise designated in writing by the copyright owner as "Not a Contribution."

"Contributor" shall mean Licensor and any individual or Legal Entity on behalf of whom a Contribution has been received by Licensor and subsequently incorporated within the Work.

2. Grant of Copyright License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license to reproduce, prepare Derivative Works of, publicly display, publicly perform, sublicense, and distribute the Work and such Derivative Works in Source or Object form.

3. Grant of Patent License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable (except as stated in this section) patent license to make, have made, use, offer to sell, sell, import, and otherwise transfer the Work, where such license applies only to those patent claims licensable by such Contributor that are necessarily infringed by their Contribution(s) alone or by combination of their Contribution(s) with the Work to which such Contribution(s) was submitted. If You institute patent litigation against any entity (including a cross-claim or counterclaim in a lawsuit) alleging that the Work or a Contribution incorporated within the Work constitutes direct or contributory patent infringement, then any patent licenses granted to You under this License for that Work shall terminate as of the date such litigation is filed.

4. Redistribution. You may reproduce and distribute copies of the Work or Derivative Works thereof in any medium, with or without modifications, and in Source or Object form, provided that You meet the following conditions:

   1. You must give any other recipients of the Work or Derivative Works a copy of this License; and

   2. You must cause any modified files to carry prominent notices stating that You changed the files; and

   3. You must retain, in the Source form of any Derivative Works that You distribute, all copyright, patent, trademark, and attribution notices from the Source form of the Work, excluding those notices that do not pertain to any part of the Derivative Works; and

   4. If the Work includes a "NOTICE" text file as part of its distribution, then any Derivative Works that You distribute must include a readable copy of the attribution notices contained within such NOTICE file, excluding those notices that do not pertain to any part of the Derivative Works, in at least one of the following places: within a NOTICE text file distributed as part of the Derivative Works; within the Source form or documentation, if provided along with the Derivative Works; or, within a display generated by the Derivative Works, if and wherever such third-party notices normally appear. The contents of the NOTICE file are for informational purposes only and do not modify the License. You may add Your own attribution notices within Derivative Works that You distribute, alongside or as an addendum to the NOTICE text from the Work, provided that such additional attribution notices cannot be construed as modifying the License.

You may add Your own copyright statement to Your modifications and may provide additional or different license terms and conditions for use, reproduction, or distribution of Your modifications, or for any such Derivative Works as a whole, provided Your use, reproduction, and distribution of the Work otherwise complies with the conditions stated in this License.

5. Submission of Contributions. Unless You explicitly state otherwise, any Contribution intentionally submitted for inclusion in the Work by You to the Licensor shall be under the terms and conditions of this License, without any additional terms or conditions. Notwithstanding the above, nothing herein shall supersede or modify the terms of any separate license agreement you may have executed with Licensor regarding such Contributions.

6. Trademarks. This License does not grant permission to use the trade names, trademarks, service marks, or product names of the Licensor, except as required for reasonable and customary use in describing the origin of the Work and reproducing the content of the NOTICE file.

7. Disclaimer of Warranty. Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.

8. Limitation of Liability. In no event and under no legal theory, whether in tort (including negligence), contract, or otherwise, unless required by applicable law (such as deliberate and grossly negligent acts) or agreed to in writing, shall any Contributor be liable to You for damages, including any direct, indirect, special, incidental, or consequential damages of any character arising as a result of this License or out of the use or inability to use the Work (including but not limited to damages for loss of goodwill, work stoppage, computer failure or malfunction, or any and all other commercial damages or losses), even if such Contributor has been advised of the possibility of such damages.

9. Accepting Warranty or Additional Liability. While redistributing the Work or Derivative Works thereof, You may choose to offer, and charge a fee for, acceptance of support, warranty, indemnity, or other liability obligations and/or rights consistent with this License. However, in accepting such obligations, You may act only on Your own behalf and on Your sole responsibility, not on behalf of any other Contributor, and only if You agree to indemnify, defend, and hold each Contributor harmless for any liability incurred by, or claims asserted against, such Contributor by reason of your accepting any such warranty or additional liability.

END OF TERMS AND CONDITIONS

*/
