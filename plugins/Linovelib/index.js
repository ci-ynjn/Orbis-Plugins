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
  // Each code point occupies two UTF-16 units, including a space for BMP entries.
  const table='㑮 𫝈㑯 㑔 㑳 㑇 㑶 㐹 㒓 𠉂㓄 𪠟㓨 刾 㔋 𪟎㖮 𪠵㗲 𠵾㗿 𪡛㘉 𠰱㘓 𪢌㘔 𫬐㘚 㘎 㛝 𫝦㜄 㚯 㜏 㛣 㜐 𫝧㜗 𡞋㜢 𡞱㜷 𡝠㞞 𪨊㟺 𪩇㠏 㟆 㠣 𫵷㢗 𪪑㢝 𢋈㥮 㤘 㦎 𢛯㦛 𢗓㦞 𪫷㨻 𪮃㩋 𪮋㩜 㨫 㩳 㧐 㩵 擜 㪎 𪯋㯤 𣘐㰙 𣗙㵗 𣳆㵾 𪷍㶆 𫞛㷍 𤆢㷿 𤈷㸇 𤎺㹽 𫞣㺏 𤠋㺜 𪺻㻶 𪼋㿖 𪽮㿗 𤻊㿧 𤽯䀉 𥁢䀹 𥅴䁪 𥇢䁻 䀥 䂎 𥎝䃮 鿎 䅐 𫀨䅳 𫀬䆉 𫁂䉑 𫁲䉙 𥬀䉬 𫂈䉲 𥮜䉶 𫁷䊭 𥺅䊷 䌶 䊺 𫄚䋃 𫄜䋔 𫄞䋙 䌺 䋚 䌻 䋦 𫄩䋹 䌿 䋻 䌾 䋼 𫄮䋿 𦈓䌈 𦈖䌋 𦈘䌖 𦈜䌝 𦈟䌟 𦈞䌥 𦈠䌰 𦈙䍤 𫅅䍦 䍠 䍽 𦍠䎙 𫅭䎱 䎬 䓣 𬜯䕤 𫟕䕳 𦰴䖅 𫟑䗅 𫊪䗿 𧉞䙔 𫋲䙡 䙌 䙱 𧜭䚩 𫌯䛄 𫍠䛳 𫍫䜀 䜧 䜖 𫟢䝭 𫎧䝻 𧹕䝼 䞍 䞈 𧹑䞋 𫎪䞓 𫎭䟃 𫎺䟆 𫎳䟐 𫎱䠆 𫏃䠱 𨅛䡐 𫟤䡩 𫟥䡵 𫟦䢨 𨑹䤤 𫟺䥄 𫠀䥇 䦂 䥑 鿏 䥕 𬭯䥗 𫔋䥩 𨱖䥯 𫔆䥱 䥾 䦘 𨸄䦛 䦶 䦟 䦷 䦯 𫔵䦳 𨷿䧢 𨸟䪊 𫖅䪏 𩏼䪗 𩐀䪘 𩏿䪴 𫖫䪾 𫖬䫀 𫖱䫂 𫖰䫟 𫖲䫴 𩖗䫶 𫖺䫻 𫗇䫾 𫠈䬓 𫗊䬘 𩙮䬝 𩙯䬞 𩙧䬧 𫗟䭀 𩠇䭃 𩠈䭑 𫗱䭔 𫗰䭿 𩧭䮄 𫠊䮝 𩧰䮞 𩨁䮠 𩧿䮫 𩨇䮰 𫘮䮳 𩨏䮾 𩧪䯀 䯅 䯤 𩩈䰾 鲃 䱀 𫚐䱁 𫚏䱙 𩾈䱧 𫚠䱬 𩾊䱰 𩾋䱷 䲣 䱸 𫠑䱽 䲝 䲁 鳚 䲅 𫚜䲖 𩾂䲘 鳤 䲰 𪉂䳜 𫛬䳢 𫛰䳤 𫛮䳧 𫛺䳫 𫛼䴉 鹮 䴋 𫜅䴬 𪎈䴱 𫜒䴴 𪎋䴽 𫜔䵳 𪑅䵴 𫜙䶕 𫜨䶲 𫜳丟 丢 両 两 並 并 么 幺 乗 乘 乾 干 亀 龟 予 豫 亜 亚 亞 亚 仏 佛 仮 假 伝 传 佇 伫 佈 布 佔 占 併 并 侖 仑 価 价 侶 侣 侷 局 俁 俣 係 系 俓 𠇹俔 伣 俠 侠 俥 伡 俬 私 倀 伥 倆 俩 倈 俫 倉 仓 個 个 們 们 倖 幸 倫 伦 倲 㑈 倹 俭 偉 伟 偑 㐽 側 侧 偵 侦 偽 伪 傌 㐷 傑 杰 傖 伧 傘 伞 備 备 傢 家 傭 佣 傯 偬 傳 传 傴 伛 債 债 傷 伤 傾 倾 僂 偻 僅 仅 僉 佥 僑 侨 僕 仆 僞 伪 僤 𫢸僥 侥 僨 偾 僱 雇 價 价 儀 仪 儁 俊 儂 侬 億 亿 儈 侩 儉 俭 儎 傤 儐 傧 儔 俦 儕 侪 儘 尽 償 偿 儣 𠆲優 优 儭 𠋆儲 储 儷 俪 儸 㑩 儺 傩 儻 傥 儼 俨 兇 凶 兌 兑 児 儿 兒 儿 兗 兖 兩 两 円 圆 冊 册 冑 胄 冪 幂 凈 净 凍 冻 凙 𪞝凜 凛 処 处 凱 凯 別 别 刪 删 剄 刭 則 则 剋 克 剗 刬 剛 刚 剝 剥 剣 剑 剤 剂 剮 剐 剰 剩 剴 剀 創 创 剷 铲 剾 𠛅劃 划 劇 剧 劉 刘 劊 刽 劌 刿 劍 剑 劏 㓥 劑 剂 劚 㔉 労 劳 効 效 勁 劲 勅 敕 勑 𠡠動 动 務 务 勛 勋 勝 胜 勞 劳 勢 势 勣 𪟝勧 劝 勩 勚 勱 劢 勲 勋 勳 勋 勸 劝 匭 匦 匯 汇 匱 匮 協 协 単 单 卹 恤 卽 即 厙 厍 厠 厕 厤 历 厭 厌 厲 厉 厳 严 厴 厣 叄 叁 収 收 叢 丛 吒 咤 吳 吴 吶 呐 呂 吕 呉 吴 呪 咒 咼 呙 員 员 哯 𠯟唄 呗 唓 𪠳唖 哑 唸 念 問 问 啓 启 啞 哑 啟 启 啢 唡 喎 㖞 喚 唤 喪 丧 喬 乔 單 单 喲 哟 営 营 嗆 呛 嗇 啬 嗊 唝 嗎 吗 嗚 呜 嗩 唢 嗰 𠮶嗶 哔 嗹 𪡏嘆 叹 嘍 喽 嘓 啯 嘔 呕 嘖 啧 嘗 尝 嘜 唛 嘩 哗 嘪 𪡃嘮 唠 嘯 啸 嘰 叽 嘳 𪡞嘵 哓 嘸 呒 嘺 𪡀嘽 啴 噁 恶 噅 𠯠噚 㖊 噛 啮 噝 咝 噞 𪡋噠 哒 噥 哝 噦 哕 噯 嗳 噲 哙 噴 喷 噸 吨 噹 当 嚀 咛 嚇 吓 嚌 哜 嚐 尝 嚕 噜 嚙 啮 嚛 𪠸嚥 咽 嚦 呖 嚧 𠰷嚨 咙 嚮 向 嚲 亸 嚳 喾 嚴 严 嚶 嘤 嚽 𪢕囀 啭 囁 嗫 囂 嚣 囃 𠱞囅 冁 囈 呓 囉 啰 囌 苏 囒 𪢠団 团 囪 囱 囲 围 図 图 圇 囵 圍 围 圏 圈 園 园 圓 圆 圖 图 團 团 圞 𪢮圧 压 垻 坝 埡 垭 埨 𫭢埬 𪣆埰 采 執 执 堅 坚 堊 垩 堖 垴 堚 𪣒堝 埚 堯 尧 報 报 場 场 塁 垒 塊 块 塋 茔 塏 垲 塒 埘 塗 涂 塚 冢 塢 坞 塤 埙 塩 盐 塵 尘 塸 𫭟塹 堑 塿 𪣻墊 垫 増 增 墜 坠 墠 𫮃墰 坛 墲 𪢸墳 坟 墶 垯 墻 墙 墾 垦 壇 坛 壈 𡒄壊 坏 壋 垱 壌 壤 壎 埙 壓 压 壗 𡋤壘 垒 壙 圹 壚 垆 壜 坛 壞 坏 壟 垄 壠 垅 壢 坜 壣 𪤚壩 坝 壪 塆 壱 壹 売 卖 壺 壶 壼 壸 変 变 夠 够 夢 梦 夥 伙 夾 夹 奐 奂 奨 奖 奩 奁 奪 夺 奬 奖 奮 奋 奼 姹 妝 妆 姍 姗 姦 奸 娙 𫰛娛 娱 婁 娄 婡 𫝫婦 妇 婭 娅 媈 𫝨媧 娲 媯 妫 媰 㛀 媼 媪 媽 妈 嫋 袅 嫗 妪 嫵 妩 嫺 娴 嫻 娴 嫿 婳 嬀 妫 嬃 媭 嬇 𫝬嬈 娆 嬋 婵 嬌 娇 嬙 嫱 嬡 嫒 嬢 娘 嬣 𪥰嬤 嬷 嬦 𫝩嬪 嫔 嬰 婴 嬸 婶 嬻 𪥿孃 娘 孄 𫝮孆 𫝭孇 𪥫孋 㛤 孌 娈 孎 𡠟孫 孙 孻 𡥧孾 𪧀孿 孪 実 实 宮 宫 寀 采 寛 宽 寠 𪧘實 实 寧 宁 審 审 寬 宽 寵 宠 対 对 専 专 專 专 尋 寻 對 对 導 导 尷 尴 屍 尸 屓 屃 屜 屉 屢 屡 層 层 屨 屦 屩 𪨗岡 冈 峴 岘 島 岛 崍 崃 崑 昆 崗 岗 崙 仑 崢 峥 崬 岽 嵐 岚 嵗 岁 嵼 𡶴嵽 𫶇嵾 㟥 嶁 嵝 嶄 崭 嶇 岖 嶈 𡺃嶔 嵚 嶗 崂 嶘 𡺄嶠 峤 嶢 峣 嶧 峄 嶨 峃 嶮 崄 嶸 嵘 嶹 𫝵嶺 岭 嶼 屿 巊 𪩎巋 岿 巌 岩 巒 峦 巔 巅 巖 岩 巗 𪨷巘 𪩘巣 巢 巰 巯 巹 卺 巻 卷 帥 帅 師 师 帯 带 帰 归 帳 帐 帶 带 幀 帧 幃 帏 幓 㡎 幗 帼 幘 帻 幝 𪩷幟 帜 幣 币 幩 𪩸幫 帮 幬 帱 幹 干 幾 几 庁 厅 広 广 庫 库 廁 厕 廂 厢 廃 废 廄 厩 廈 厦 廎 庼 廕 荫 廚 厨 廝 厮 廞 𫷷廟 庙 廠 厂 廡 庑 廢 废 廣 广 廧 𪪞廩 廪 廬 庐 廳 厅 弁 辨 弐 贰 弒 弑 弔 吊 弳 弪 張 张 強 强 弾 弹 彃 𪪼彄 𫸩彆 别 彈 弹 彔 录 彙 汇 彠 彟 彫 雕 彲 彨 彿 佛 後 后 従 从 從 从 徠 徕 復 复 徳 德 徴 征 徵 征 徹 彻 徿 𪫌応 应 恥 耻 恵 惠 悞 悮 悩 恼 悪 恶 悵 怅 悶 闷 悽 凄 惡 恶 惱 恼 惲 恽 惻 恻 愛 爱 愜 惬 愨 悫 愴 怆 愷 恺 愻 𢙏愾 忾 慄 栗 態 态 慍 愠 慚 惭 慟 恸 慣 惯 慤 悫 慪 怄 慫 怂 慮 虑 慳 悭 慶 庆 慺 㥪 慼 戚 慾 欲 憂 忧 憊 惫 憐 怜 憑 凭 憒 愦 憖 慭 憚 惮 憢 𢙒憤 愤 憫 悯 憮 怃 憲 宪 憶 忆 憸 𪫺憹 𢙐懀 𢙓懇 恳 應 应 懌 怿 懍 懔 懎 𢠁懐 怀 懞 蒙 懟 怼 懣 懑 懤 㤽 懨 恹 懲 惩 懶 懒 懷 怀 懸 悬 懺 忏 懼 惧 懾 慑 戇 戆 戔 戋 戦 战 戧 戗 戩 戬 戯 戏 戰 战 戱 戏 戲 戏 戶 户 戸 户 戻 戾 払 拂 抜 拔 択 择 抬 擡 拋 抛 拝 拜 拠 据 拡 扩 挙 举 挩 捝 挱 挲 挿 插 捜 搜 捨 舍 捫 扪 捱 挨 捲 卷 掃 扫 掄 抡 掆 㧏 掗 挜 掙 挣 掚 𪭵掛 挂 採 采 掲 揭 掻 搔 揀 拣 揚 扬 換 换 揮 挥 揯 搄 揺 摇 損 损 搖 摇 搗 捣 搵 揾 搶 抢 摂 摄 摋 𢫬摐 𪭢摜 掼 摟 搂 摯 挚 摳 抠 摶 抟 摺 折 摻 掺 撃 击 撈 捞 撊 𪭾撏 挦 撐 撑 撓 挠 撝 㧑 撟 挢 撣 掸 撥 拨 撧 𪮖撫 抚 撲 扑 撳 揿 撹 搅 撻 挞 撾 挝 撿 捡 擁 拥 擄 掳 擇 择 擊 击 擋 挡 擓 㧟 據 据 擟 𪭧擠 挤 擣 捣 擫 𢬍擬 拟 擯 摈 擰 拧 擱 搁 擲 掷 擴 扩 擷 撷 擺 摆 擻 擞 擼 撸 擽 㧰 擾 扰 攄 摅 攆 撵 攋 𪮶攏 拢 攔 拦 攖 撄 攙 搀 攛 撺 攜 携 攝 摄 攢 攒 攣 挛 攤 摊 攪 搅 攬 揽 敎 教 敓 敚 敗 败 敵 敌 斂 敛 斃 毙 斅 𢽾斆 敩 斉 齐 斎 斋 斕 斓 斬 斩 斸 𣃁於 于 旂 旗 旣 既 昇 升 時 时 晛 𬀪晩 晚 暁 晓 暈 晕 暉 晖 暐 𬀩暘 旸 暢 畅 暦 历 暫 暂 曁 暨 曄 晔 曆 历 曇 昙 曉 晓 曊 𪰶曏 向 曖 暧 曠 旷 曥 𣆐曨 昽 曬 晒 書 书 曽 曾 朥 𦛨朧 胧 朮 术 東 东 枴 拐 柵 栅 柺 拐 査 查 栄 荣 桜 樱 桝 枡 桟 栈 桱 𣐕桿 杆 梔 栀 梖 𪱷梘 枧 梜 𬂩梟 枭 梲 棁 棄 弃 棊 棋 棖 枨 棗 枣 棟 栋 棡 㭎 棧 栈 棲 栖 棶 梾 椏 桠 検 检 椲 㭏 楇 𣒌楊 杨 楓 枫 楡 榆 楨 桢 業 业 極 极 楽 乐 榘 矩 榦 干 榪 杩 榮 荣 榲 榅 榿 桤 構 构 槍 枪 槓 杠 様 样 槤 梿 槧 椠 槨 椁 槫 𣏢槮 椮 槳 桨 槶 椢 槼 椝 樁 桩 樂 乐 樅 枞 樑 梁 標 标 樠 𣗊樢 㭤 樣 样 樤 𣔌樧 榝 権 权 樫 㭴 樳 桪 樸 朴 樹 树 樺 桦 樿 椫 橈 桡 橋 桥 機 机 橢 椭 橯 𣓿檁 檩 檉 柽 檔 档 檜 桧 檟 槚 檢 检 檣 樯 檭 𣘴檮 梼 檯 台 檳 槟 檵 𪲛檸 柠 檻 槛 櫃 柜 櫅 𪲎櫍 𬃊櫓 橹 櫚 榈 櫛 栉 櫝 椟 櫞 橼 櫟 栎 櫠 𪲮櫥 橱 櫧 槠 櫨 栌 櫪 枥 櫫 橥 櫬 榇 櫱 蘖 櫳 栊 櫸 榉 櫻 樱 欄 栏 欅 榉 欇 𪳍權 权 欍 𣐤欏 椤 欐 𪲔欑 𪴙欒 栾 欓 𣗋欖 榄 欘 𣚚欞 棂 欠 缺 欽 钦 歎 叹 歓 欢 歟 欤 歡 欢 歩 步 歯 齿 歲 岁 歳 岁 歴 历 歷 历 歸 归 歿 殁 殞 殒 殢 𣨼殤 殇 殨 㱮 殫 殚 殭 僵 殮 殓 殯 殡 殰 㱩 殲 歼 殺 杀 殻 壳 殼 壳 毀 毁 毊 𪵑毎 每 毿 毵 氂 牦 氈 毡 氌 氇 気 气 氣 气 氫 氢 氬 氩 氭 𣱝氳 氲 氷 冰 氾 泛 汎 泛 汙 污 汚 污 決 决 沖 冲 沢 泽 沪 滤 況 况 泝 溯 洩 泄 洶 汹 浄 净 浜 滨 浹 浃 浿 𬇙涇 泾 涗 涚 涙 泪 涼 凉 淒 凄 淚 泪 淥 渌 淨 净 淩 凌 淪 沦 淵 渊 淶 涞 渇 渴 済 济 渉 涉 渋 涩 渓 溪 渙 涣 減 减 渢 沨 渦 涡 測 测 渾 浑 湊 凑 湋 𣲗湞 浈 湧 涌 湯 汤 満 满 溈 沩 溌 泼 準 准 溝 沟 溡 𪶄溮 浉 溳 涢 滄 沧 滅 灭 滌 涤 滎 荥 滙 汇 滝 泷 滬 滤 滲 渗 滷 卤 滸 浒 滻 浐 滾 滚 滿 满 漁 渔 漊 溇 漍 𬇹漚 沤 漢 汉 漣 涟 漬 渍 漲 涨 漵 溆 漸 渐 漿 浆 潀 潨 潁 颍 潑 泼 潔 洁 潕 𣲘潙 沩 潚 㴋 潣 𫞗潤 润 潯 浔 潰 溃 潷 滗 潿 涠 澀 涩 澅 𣶩澆 浇 澇 涝 澐 沄 澗 涧 澠 渑 澤 泽 澦 滪 澩 泶 澫 𬇕澬 𫞚澮 浍 澱 淀 澾 㳠 濁 浊 濃 浓 濄 㳡 濆 𣸣濕 湿 濘 泞 濚 溁 濛 蒙 濜 浕 濟 济 濧 㳔 濫 滥 濰 潍 濱 滨 濺 溅 濼 泺 濾 滤 濿 𪵱瀂 澛 瀃 𣽷瀅 滢 瀆 渎 瀇 㲿 瀉 泻 瀋 沈 瀏 浏 瀕 濒 瀘 泸 瀝 沥 瀟 潇 瀠 潆 瀦 潴 瀧 泷 瀨 濑 瀬 濑 瀰 弥 瀲 潋 瀾 澜 灃 沣 灄 滠 灍 𫞝灑 洒 灒 𪷽灕 漓 灘 滩 灙 𣺼灝 灏 灡 㳕 灤 滦 灧 滟 灩 滟 災 灾 為 为 烏 乌 烴 烃 焔 焰 無 无 焼 烧 煇 𪸩煉 炼 煒 炜 煙 烟 煢 茕 煥 焕 煩 烦 煬 炀 煱 㶽 熂 𪸕熅 煴 熉 𤈶熌 𤇄熒 荧 熓 𤆡熗 炝 熚 𤇹熡 𤋏熰 𬉼熱 热 熲 颎 熾 炽 燀 𬊤燁 烨 燉 炖 燒 烧 燖 𬊈燙 烫 燜 焖 營 营 燦 灿 燬 毁 燭 烛 燴 烩 燶 㶶 燻 熏 燼 烬 燾 焘 爃 𫞡爄 𤇃爇 𦶟爍 烁 爖 𤇭爛 烂 爥 𪹳爧 𫞠爲 为 爺 爷 爾 尔 牆 墙 牘 牍 牽 牵 犖 荦 犛 牦 犞 𪺭犠 牺 犢 犊 犧 牺 狽 狈 猌 𪺽猙 狰 猟 猎 猶 犹 猻 狲 獁 犸 獃 呆 獄 狱 獅 狮 獊 𪺷獎 奖 獣 兽 獩 𤞃獪 狯 獫 猃 獮 狝 獰 狞 獱 㺍 獲 获 獵 猎 獷 犷 獸 兽 獺 獭 獼 猕 玀 猡 玁 𤞤珼 𫞥現 现 琱 雕 琺 珐 琿 珲 瑋 玮 瑒 玚 瑣 琐 瑤 瑶 瑩 莹 瑪 玛 瑲 玱 瑻 𪻲瑽 𪻐璉 琏 璊 𫞩璕 𬍤璗 𬍡璝 𪻺璡 琎 璣 玑 璦 瑷 璫 珰 璯 㻅 環 环 璵 玙 璸 瑸 璼 𫞨璽 玺 璾 𫞦璿 璇 瓄 𪻨瓅 𬍛瓊 琼 瓏 珑 瓔 璎 瓕 𤦀瓚 瓒 瓛 𤩽甌 瓯 甕 瓮 產 产 産 产 甦 苏 甯 宁 畝 亩 畢 毕 異 异 畳 叠 畵 画 畼 𪽈疇 畴 疊 叠 疏 疎 痙 痉 痠 酸 痩 瘦 痮 𪽪痺 痹 痾 疴 瘂 痖 瘋 疯 瘍 疡 瘓 痪 瘞 瘗 瘡 疮 瘧 疟 瘮 瘆 瘱 𪽷瘲 疭 瘺 瘘 瘻 瘘 療 疗 癆 痨 癇 痫 癉 瘅 癐 𤶊癒 愈 癘 疠 癟 瘪 癢 痒 癤 疖 癥 症 癧 疬 癩 癞 癬 癣 癭 瘿 癮 瘾 癰 痈 癱 瘫 癲 癫 発 发 發 发 皐 皋 皚 皑 皟 𤾀皰 疱 皸 皲 皺 皱 盃 杯 盞 盏 監 监 盤 盘 盧 卢 盨 𪾔盪 荡 県 县 眝 𪾣眞 真 眥 眦 眾 众 睍 𪾢睏 困 睜 睁 睞 睐 睪 睾 瞘 眍 瞜 䁖 瞞 瞒 瞤 𥆧瞶 瞆 瞼 睑 矇 蒙 矉 𪾸矑 𪾦矓 眬 矚 瞩 矯 矫 砕 碎 硃 朱 硜 硁 硤 硖 硨 砗 硯 砚 碕 埼 碙 𥐻碩 硕 碭 砀 碸 砜 確 确 碼 码 碽 䂵 磑 硙 磚 砖 磠 硵 磣 碜 磧 碛 磯 矶 磽 硗 磾 䃅 礄 硚 礆 硷 礎 础 礐 𬒈礒 𥐟礙 碍 礦 矿 礫 砾 礬 矾 礮 𪿫礱 砻 禍 祸 禎 祯 禕 祎 禡 祃 禦 御 禰 祢 禿 秃 秈 籼 稈 秆 稏 䅉 稜 棱 稟 禀 種 种 稲 稻 穀 谷 穂 穗 穇 䅟 穌 稣 積 积 穎 颖 穏 稳 穠 秾 穡 穑 穢 秽 穣 穰 穩 稳 穫 获 穭 穞 窩 窝 窪 洼 窮 穷 窯 窑 窵 窎 窶 窭 窺 窥 竃 竈 竄 窜 竅 窍 竇 窦 竚 𥩟竜 龙 竪 竖 竱 𫁟競 竞 筆 笔 筍 笋 筧 笕 筴 䇲 箇 个 箋 笺 箏 筝 節 节 範 范 築 筑 篋 箧 篔 筼 篘 𥬠篠 筿 篢 𬕂篤 笃 篩 筛 篳 筚 篸 𥮾簀 箦 簂 𫂆簍 篓 簑 蓑 簞 箪 簡 简 簢 𫂃簣 篑 簫 箫 簷 檐 簹 筜 簽 签 簾 帘 籃 篮 籅 𥫣籋 𥬞籌 筹 籔 䉤 籙 箓 籛 篯 籜 箨 籟 籁 籠 笼 籤 签 籩 笾 籪 簖 籬 篱 籮 箩 籲 吁 粋 粹 粛 肃 粧 妆 粵 粤 糝 糁 糞 粪 糧 粮 糰 团 糲 粝 糴 籴 糶 粜 糸 丝 糹 纟 糺 𫄙糾 纠 紀 纪 紂 纣 紃 𬘓約 约 紅 红 紆 纡 紇 纥 紈 纨 紉 纫 紋 纹 納 纳 紐 纽 紓 纾 純 纯 紕 纰 紖 纼 紗 纱 紘 纮 紙 纸 級 级 紛 纷 紜 纭 紝 纴 紞 𬘘紟 𫄛紡 纺 紬 䌷 紮 扎 細 细 紱 绂 紲 绁 紳 绅 紵 纻 紹 绍 紺 绀 紼 绋 紿 绐 絀 绌 絁 𫄟終 终 絃 弦 組 组 絅 䌹 絆 绊 経 经 絍 𫟃絎 绗 結 结 絕 绝 絙 𫄠絛 绦 絝 绔 絞 绞 絡 络 絢 绚 絥 𫄢給 给 絧 𫄡絨 绒 絪 𬘡絰 绖 統 统 絲 丝 絳 绛 絵 绘 絶 绝 絹 绢 絺 𫄨綀 𦈌綁 绑 綃 绡 綄 𬘫綆 绠 綇 𦈋綈 绨 綉 绣 綋 𫟄綌 绤 綎 𬘩綏 绥 綐 䌼 綑 捆 經 经 綖 𫄧継 继 続 续 綜 综 綝 𬘭綞 缍 綟 𫄫綠 绿 綡 𫟅綢 绸 綣 绻 綧 𬘯綪 𬘬綫 线 綬 绶 維 维 綯 绹 綰 绾 綱 纲 網 网 綳 绷 綴 缀 綵 彩 綸 纶 綹 绺 綺 绮 綻 绽 綽 绰 綾 绫 綿 绵 緄 绲 緇 缁 緊 紧 緋 绯 緍 𦈏総 总 緑 绿 緒 绪 緓 绬 緔 绱 緗 缃 緘 缄 緙 缂 線 线 緝 缉 緞 缎 緟 𫟆締 缔 緡 缗 緣 缘 緤 𫄬緦 缌 編 编 緩 缓 緬 缅 緮 𫄭緯 纬 緰 𦈕緱 缑 緲 缈 練 练 緶 缏 緷 𦈉緸 𦈑緹 缇 緻 致 緼 缊 縁 缘 縄 绳 縈 萦 縉 缙 縊 缢 縋 缒 縍 𫄰縎 𦈔縐 绉 縑 缣 縕 缊 縗 缞 縛 缚 縝 缜 縞 缟 縟 缛 縣 县 縦 纵 縧 绦 縫 缝 縬 𦈚縭 缡 縮 缩 縯 𬙂縰 𫄳縱 纵 縲 缧 縳 䌸 縴 纤 縵 缦 縶 絷 縷 缕 縸 𫄲縹 缥 縺 𦈐總 总 績 绩 繂 𫄴繃 绷 繅 缫 繆 缪 繈 𫄶繊 纤 繋 系 繍 绣 繏 𦈝繐 𰬸繒 缯 繓 𦈛織 织 繕 缮 繚 缭 繞 绕 繟 𦈎繡 绣 繢 缋 繨 𫄤繩 绳 繪 绘 繫 系 繬 𫄱繭 茧 繮 缰 繯 缳 繰 缲 繳 缴 繶 𫄷繷 𫄣繸 䍁 繹 绎 繻 𦈡繼 继 繽 缤 繾 缱 繿 䍀 纁 𫄸纆 𬙊纇 颣 纈 缬 纊 纩 續 续 纍 累 纏 缠 纓 缨 纕 𬙋纖 纤 纗 𫄹纘 缵 纚 𫄥纜 缆 缶 罐 缽 钵 罃 䓨 罈 坛 罌 罂 罎 坛 罰 罚 罵 骂 罷 罢 羅 罗 羆 罴 羈 羁 羋 芈 羥 羟 羨 羡 義 义 羵 𫅗羶 膻 習 习 翫 玩 翬 翚 翹 翘 翽 翙 耬 耧 耮 耢 聖 圣 聞 闻 聡 聪 聯 联 聰 聪 聳 耸 聴 听 聵 聩 聶 聂 職 职 聹 聍 聻 𫆏聽 听 聾 聋 肅 肃 脅 胁 脈 脉 脛 胫 脥 𣍰脩 修 脳 脑 脹 胀 腎 肾 腖 胨 腡 脶 腦 脑 腪 𣍯腫 肿 腸 肠 膃 腽 膕 腘 膚 肤 膞 䏝 膠 胶 膢 𦝼膩 腻 膹 𪱥膾 脍 膿 脓 臉 脸 臍 脐 臏 膑 臓 脏 臗 𣎑臘 腊 臚 胪 臟 脏 臠 脔 臢 臜 臥 卧 臨 临 興 兴 舉 举 舎 舍 舗 铺 舘 馆 艙 舱 艣 𫇛艤 舣 艦 舰 艫 舻 艱 艰 艷 艳 芸 艺 芻 刍 苧 苎 茘 荔 茲 兹 荊 荆 荘 庄 莊 庄 莢 荚 莧 苋 菕 𰰨華 华 菴 庵 菸 烟 萇 苌 萴 荝 萵 莴 葉 叶 葒 荭 著 着 葝 𫈎葤 荮 葦 苇 葯 药 葷 荤 蒍 𫇭蒐 搜 蒓 莼 蒔 莳 蒕 蒀 蒞 莅 蒭 𫇴蒼 苍 蓀 荪 蓆 席 蓋 盖 蓧 𦰏蓮 莲 蓯 苁 蓴 莼 蓽 荜 蔄 𬜬蔔 卜 蔘 参 蔞 蒌 蔦 茑 蔭 荫 蔯 𫈟蔵 藏 蔿 𫇭蕁 荨 蕆 蒇 蕎 荞 蕒 荬 蕓 艺 蕕 莸 蕘 荛 蕝 𫈵蕢 蒉 蕩 荡 蕪 芜 蕭 萧 蕳 𫈉蕷 蓣 蕽 𫇽薀 蕰 薆 𫉁薈 荟 薊 蓟 薌 芗 薑 姜 薔 蔷 薘 荙 薟 莶 薦 荐 薩 萨 薫 薰 薬 药 薳 䓕 薴 苎 薵 䓓 薹 苔 薺 荠 藍 蓝 藎 荩 藝 艺 藥 药 藪 薮 藭 䓖 藴 蕴 藶 苈 藷 𫉄藹 蔼 藺 蔺 蘀 萚 蘄 蕲 蘇 苏 蘊 蕴 蘋 苹 蘚 藓 蘞 蔹 蘟 𦻕蘢 茏 蘭 兰 蘺 蓠 蘿 萝 虆 蔂 虉 𬟁處 处 虜 虏 虧 亏 虯 虬 蛍 萤 蛺 蛱 蛻 蜕 蜆 蚬 蝀 𬟽蝋 蜡 蝕 蚀 蝟 猬 蝦 虾 蝨 虱 蝸 蜗 螄 蛳 螞 蚂 螢 萤 螮 䗖 螻 蝼 螿 螀 蟂 𫋇蟄 蛰 蟈 蝈 蟎 螨 蟘 𫋌蟜 𫊸蟣 虮 蟬 蝉 蟯 蛲 蟳 𫊻蟶 蛏 蟻 蚁 蠀 𧏗蠁 蚃 蠅 蝇 蠆 虿 蠍 蝎 蠐 蛴 蠑 蝾 蠔 蚝 蠙 𧏖蠟 蜡 蠣 蛎 蠦 𫊮蠨 蟏 蠱 蛊 蠾 𧑏衆 众 衊 蔑 術 术 衕 同 衚 胡 衛 卫 衝 冲 袞 衮 裊 袅 裏 里 補 补 裡 里 製 制 複 复 褌 裈 褘 袆 褲 裤 褳 裢 褸 褛 褻 亵 襀 𫌀襇 裥 襉 裥 襏 袯 襓 𫋹襖 袄 襗 𫋷襘 𫋻襝 裣 襠 裆 襤 褴 襪 袜 襬 摆 襯 衬 襰 𧝝襲 袭 襴 襕 襵 𫌇覇 霸 見 见 覎 觃 規 规 覓 觅 視 视 覘 觇 覚 觉 覛 𫌪覡 觋 覥 觍 覦 觎 覧 览 親 亲 覬 觊 覯 觏 覲 觐 観 观 覷 觑 覹 𫌭覺 觉 覼 𫌨覽 览 覿 觌 觀 观 觴 觞 觶 觯 訁 讠 訂 订 訃 讣 計 计 訊 讯 訌 讧 討 讨 訏 𬣙訐 讦 訑 𫍙訒 讱 訓 训 訕 讪 訖 讫 託 托 記 记 訛 讹 訜 𫍛訝 讶 訞 𫍚訟 讼 訢 䜣 訣 诀 訥 讷 訨 𫟞訩 讻 訪 访 設 设 許 许 訳 译 訴 诉 訶 诃 診 诊 註 注 証 证 詀 𧮪詁 诂 詆 诋 詊 𫟟詎 讵 詐 诈 詑 𫍡詒 诒 詓 𫍜詔 诏 評 评 詖 诐 詗 诇 詘 诎 詛 诅 詝 𬣞詞 词 詠 咏 詡 诩 詢 询 詣 诣 試 试 詩 诗 詪 𬣳詫 诧 詬 诟 詭 诡 詮 诠 詰 诘 話 话 該 该 詳 详 詵 诜 詷 𫍣詼 诙 詿 诖 誂 𫍥誄 诔 誅 诛 誆 诓 誇 夸 誋 𫍪誌 志 認 认 誑 诳 誒 诶 誕 诞 誘 诱 誚 诮 語 语 誠 诚 誡 诫 誣 诬 誤 误 誥 诰 誦 诵 誨 诲 說 说 誫 𫍨説 说 読 读 誰 谁 課 课 誳 𫍮誴 𫟡誶 谇 誷 𫍬誹 诽 誺 𫍧誼 谊 誾 訚 調 调 諂 谄 諄 谆 談 谈 諉 诿 請 请 諍 诤 諏 诹 諑 诼 諒 谅 諓 𬣡論 论 諗 谂 諛 谀 諜 谍 諝 谞 諞 谝 諟 𬤊諡 谥 諢 诨 諣 𫍩諤 谔 諥 𫍳諦 谛 諧 谐 諫 谏 諭 谕 諮 咨 諯 𫍱諰 𫍰諱 讳 諲 𬤇諳 谙 諴 𫍯諶 谌 諷 讽 諸 诸 諺 谚 諼 谖 諾 诺 謀 谋 謁 谒 謂 谓 謄 誊 謅 诌 謆 𫍸謉 𫍷謊 谎 謎 谜 謏 𫍲謐 谧 謔 谑 謖 谡 謗 谤 謙 谦 謚 谥 講 讲 謝 谢 謠 谣 謡 谣 謨 谟 謫 谪 謬 谬 謭 谫 謯 𫍹謱 𫍴謳 讴 謸 𫍵謹 谨 謾 谩 譁 哗 譂 𫟠譅 𰶎譆 𫍻證 证 譊 𫍢譎 谲 譏 讥 譑 𫍤譓 𬤝譖 谮 識 识 譙 谯 譚 谭 譜 谱 譞 𫍽譟 噪 譨 𫍦譫 谵 譭 毁 譯 译 議 议 譲 让 譴 谴 護 护 譸 诪 譾 谫 讀 读 讅 谉 變 变 讋 詟 讌 䜩 讎 雠 讒 谗 讓 让 讕 谰 讖 谶 讚 赞 讜 谠 讞 谳 豈 岂 豊 丰 豎 竖 豐 丰 豔 艳 豬 猪 豵 𫎆豶 豮 貗 𫎌貙 䝙 貝 贝 貞 贞 貟 贠 負 负 財 财 貢 贡 貧 贫 貨 货 販 贩 貪 贪 貫 贯 責 责 貯 贮 貰 贳 貲 赀 貳 贰 貴 贵 貶 贬 買 买 貸 贷 貺 贶 費 费 貼 贴 貽 贻 貿 贸 賀 贺 賁 贲 賂 赂 賃 赁 賄 贿 賅 赅 資 资 賈 贾 賊 贼 賑 赈 賒 赊 賓 宾 賕 赇 賙 赒 賚 赉 賛 赞 賜 赐 賝 𫎩賞 赏 賟 𧹖賠 赔 賡 赓 賢 贤 賣 卖 賤 贱 賦 赋 賧 赕 質 质 賫 赍 賬 账 賭 赌 賰 䞐 賴 赖 賵 赗 賺 赚 賻 赙 購 购 賽 赛 賾 赜 贃 𧹗贄 贽 贅 赘 贇 赟 贈 赠 贉 𫎫贊 赞 贋 赝 贍 赡 贏 赢 贐 赆 贑 𫎬贓 赃 贔 赑 贖 赎 贗 赝 贚 𫎦贛 赣 贜 赃 赬 赪 趕 赶 趙 赵 趨 趋 趲 趱 跡 迹 踰 逾 踴 踊 蹌 跄 蹔 𫏐蹕 跸 蹟 迹 蹠 跖 蹣 蹒 蹤 踪 蹳 𫏆蹺 跷 蹻 𫏋躂 跶 躉 趸 躊 踌 躋 跻 躍 跃 躎 䟢 躑 踯 躒 跞 躓 踬 躕 蹰 躘 𨀁躚 跹 躝 𨅬躡 蹑 躥 蹿 躦 躜 躪 躏 軀 躯 軉 𨉗車 车 軋 轧 軌 轨 軍 军 軏 𫐄軑 轪 軒 轩 軔 轫 軕 𫐅軗 𨐅軛 轭 軜 𫐇軝 𬨂軟 软 転 转 軤 轷 軨 𫐉軫 轸 軬 𫐊軲 轱 軷 𫐈軸 轴 軹 轵 軺 轺 軻 轲 軼 轶 軽 轻 軾 轼 軿 𫐌較 较 輄 𨐈輅 辂 輇 辁 輈 辀 載 载 輊 轾 輋 𪨶輌 辆 輒 辄 輓 挽 輔 辅 輕 轻 輖 𫐏輗 𫐐輛 辆 輜 辎 輝 辉 輞 辋 輟 辍 輢 𫐎輥 辊 輦 辇 輨 𫐑輩 辈 輪 轮 輬 辌 輮 𫐓輯 辑 輳 辏 輶 𬨎輷 𫐒輸 输 輻 辐 輼 辒 輾 辗 輿 舆 轀 辒 轂 毂 轄 辖 轅 辕 轆 辘 轇 𫐖轉 转 轊 𫐕轍 辙 轎 轿 轐 𫐗轔 辚 轗 𫐘轟 轰 轠 𫐙轡 辔 轢 轹 轣 𫐆轤 轳 辦 办 辮 辫 辯 辩 農 农 辺 边 迴 回 逓 递 逕 迳 這 这 連 连 週 周 進 进 遅 迟 遊 游 運 运 過 过 達 达 違 违 遙 遥 遜 逊 遞 递 遠 远 遡 溯 適 适 遱 𫐷遲 迟 遷 迁 選 选 遺 遗 遼 辽 邁 迈 還 还 邇 迩 邊 边 邏 逻 邐 逦 郟 郏 郵 邮 郷 乡 鄆 郓 鄉 乡 鄒 邹 鄔 邬 鄖 郧 鄟 𫑘鄧 邓 鄩 𬩽鄭 郑 鄰 邻 鄲 郸 鄳 𫑡鄴 邺 鄶 郐 鄺 邝 酇 酂 酈 郦 酔 醉 醃 腌 醋 酢 醖 酝 醗 酦 醜 丑 醞 酝 醟 蒏 醣 糖 醤 酱 醬 酱 醱 酦 醲 𬪩醶 𫑷醸 酿 釀 酿 釁 衅 釃 酾 釅 酽 釈 释 釋 释 釐 厘 釒 钅 釓 钆 釔 钇 釕 钌 釗 钊 釘 钉 釙 钋 釚 𫟲針 针 釟 𫓥釣 钓 釤 钐 釦 扣 釧 钏 釨 𫓦釩 钒 釲 𫟳釳 𨰿釴 𬬩釵 钗 釷 钍 釹 钕 釺 钎 釾 䥺 釿 𬬱鈀 钯 鈁 钫 鈃 钘 鈄 钭 鈅 钥 鈆 𫓪鈇 𫓧鈈 钚 鈉 钠 鈋 𨱂鈍 钝 鈎 钩 鈐 钤 鈑 钣 鈒 钑 鈔 钞 鈕 钮 鈖 𫟴鈗 𫟵鈛 𫓨鈞 钧 鈠 𨱁鈡 钟 鈣 钙 鈥 钬 鈦 钛 鈧 钪 鈮 铌 鈯 𨱄鈰 铈 鈲 𨱃鈳 钶 鈴 铃 鈷 钴 鈸 钹 鈹 铍 鈺 钰 鈽 钸 鈾 铀 鈿 钿 鉀 钾 鉁 𨱅鉄 铁 鉅 巨 鉆 钻 鉈 铊 鉉 铉 鉊 𬬿鉋 铇 鉍 铋 鉑 铂 鉔 𫓬鉕 钷 鉗 钳 鉚 铆 鉛 铅 鉝 𫟷鉞 钺 鉠 𫓭鉢 钵 鉤 钩 鉥 𬬸鉦 钲 鉧 𬭁鉬 钼 鉭 钽 鉮 𬬹鉱 鑛 鉳 锫 鉶 铏 鉷 𫟹鉸 铰 鉺 铒 鉻 铬 鉽 𫟸鉾 𫓴鉿 铪 銀 银 銁 𫓲銂 𫟻銃 铳 銅 铜 銈 𫓯銊 𫓰銍 铚 銏 𫟶銑 铣 銓 铨 銖 铢 銘 铭 銚 铫 銛 铦 銜 衔 銠 铑 銣 铷 銥 铱 銦 铟 銨 铵 銩 铥 銪 铕 銫 铯 銬 铐 銭 钱 銱 铞 銳 锐 銶 𨱇銷 销 銹 锈 銻 锑 銼 锉 鋁 铝 鋂 𰾄鋃 锒 鋅 锌 鋇 钡 鋉 𨱈鋌 铤 鋏 铗 鋐 𬭎鋒 锋 鋗 𫓶鋙 铻 鋝 锊 鋟 锓 鋠 𫓵鋣 铘 鋤 锄 鋥 锃 鋦 锔 鋨 锇 鋩 铓 鋪 铺 鋭 锐 鋮 铖 鋯 锆 鋰 锂 鋱 铽 鋳 铸 鋶 锍 鋸 锯 鋹 𬬮鋼 钢 錀 𬬭錁 锞 錂 𨱋錄 录 錆 锖 錇 锫 錈 锩 錏 铔 錐 锥 錒 锕 錕 锟 錘 锤 錙 锱 錚 铮 錛 锛 錜 𫓻錝 𫓽錞 𬭚錟 锬 錠 锭 錡 锜 錢 钱 錤 𫓹錥 𫓾錦 锦 錨 锚 錩 锠 錫 锡 錬 炼 錮 锢 錯 错 録 录 錳 锰 錶 表 錸 铼 錼 镎 錽 𫓸鍀 锝 鍁 锨 鍃 锪 鍄 𨱉鍅 钫 鍆 钔 鍇 锴 鍈 锳 鍉 𫔂鍊 炼 鍋 锅 鍍 镀 鍒 𫔄鍔 锷 鍘 铡 鍚 钖 鍛 锻 鍠 锽 鍤 锸 鍥 锲 鍩 锘 鍬 锹 鍭 𬭤鍮 𨱎鍰 锾 鍵 键 鍶 锶 鍺 锗 鍼 针 鍾 钟 鎂 镁 鎄 锿 鎇 镅 鎈 𫟿鎊 镑 鎌 镰 鎍 𫔅鎓 𬭩鎔 镕 鎖 锁 鎘 镉 鎙 𫔈鎚 锤 鎛 镈 鎝 𨱏鎞 𫔇鎡 镃 鎢 钨 鎣 蓥 鎦 镏 鎧 铠 鎩 铩 鎪 锼 鎬 镐 鎭 镇 鎮 镇 鎯 𨱍鎰 镒 鎲 镋 鎳 镍 鎵 镓 鎶 鿔 鎷 𨰾鎸 镌 鎿 镎 鏃 镞 鏆 𨱌鏇 旋 鏈 链 鏉 𨱒鏌 镆 鏍 镙 鏏 𬭬鏐 镠 鏑 镝 鏗 铿 鏘 锵 鏚 𬭭鏜 镗 鏝 镘 鏞 镛 鏟 铲 鏡 镜 鏢 镖 鏤 镂 鏥 𫔊鏦 𫓩鏨 錾 鏰 镚 鏵 铧 鏷 镤 鏹 镪 鏺 䥽 鏻 𬭸鏽 锈 鏾 𫔌鐃 铙 鐄 𨱑鐇 𫔍鐈 𫓱鐋 铴 鐍 𫔎鐎 𨱓鐏 𨱔鐐 镣 鐒 铹 鐓 镦 鐔 镡 鐘 钟 鐙 镫 鐝 镢 鐠 镨 鐥 䦅 鐦 锎 鐧 锏 鐨 镄 鐩 𬭼鐪 𫓺鐫 镌 鐮 镰 鐯 䦃 鐲 镯 鐳 镭 鐵 铁 鐶 镮 鐸 铎 鐺 铛 鐼 𫔁鐽 𫟼鐿 镱 鑀 𰾭鑄 铸 鑉 𫠁鑊 镬 鑌 镔 鑑 鉴 鑒 鉴 鑔 镲 鑕 锧 鑞 镴 鑠 铄 鑣 镳 鑥 镥 鑪 𬬻鑭 镧 鑰 钥 鑱 镵 鑲 镶 鑴 𫔔鑷 镊 鑹 镩 鑼 锣 鑽 钻 鑾 銮 鑿 凿 钁 镢 钂 镋 長 长 門 门 閂 闩 閃 闪 閆 闫 閈 闬 閉 闭 開 开 閌 闶 閍 𨸂閎 闳 閏 闰 閐 𨸃閑 闲 閒 闲 間 间 閔 闵 閗 𫔯閘 闸 閝 𫠂閞 𫔰閡 阂 関 关 閣 阁 閤 合 閥 阀 閨 闺 閩 闽 閫 阃 閬 阆 閭 闾 閱 阅 閲 阅 閵 𫔴閶 阊 閹 阉 閻 阎 閼 阏 閽 阍 閾 阈 閿 阌 闃 阒 闆 板 闇 暗 闈 闱 闉 𬮱闊 阔 闋 阕 闌 阑 闍 阇 闐 阗 闑 𫔶闒 阘 闓 闿 闔 阖 闕 阙 闖 闯 闘 斗 關 关 闞 阚 闠 阓 闡 阐 闢 辟 闤 阛 闥 闼 陘 陉 陝 陕 陞 升 陣 阵 陥 陷 陰 阴 陳 陈 陸 陆 険 险 陽 阳 隉 陧 隊 队 階 阶 隑 𬮿隕 陨 際 际 隠 隐 隤 𬯎險 险 隮 𬯀隯 陦 隱 隐 隴 陇 隸 隶 隻 只 雋 隽 雑 杂 雖 虽 雛 雏 雜 杂 雞 鸡 離 离 難 难 雲 云 電 电 霊 灵 霑 沾 霢 霡 霣 𫕥霧 雾 霼 𪵣霽 霁 靂 雳 靄 霭 靆 叇 靈 灵 靉 叆 靚 靓 靝 靔 靦 腼 靧 𫖃靨 靥 鞏 巩 鞝 绱 鞦 秋 鞽 鞒 鞾 𫖇韁 缰 韃 鞑 韆 千 韉 鞯 韋 韦 韌 韧 韍 韨 韓 韩 韙 韪 韚 𫠅韛 𫖔韜 韬 韝 鞲 韞 韫 韠 𫖒韻 韵 響 响 頁 页 頂 顶 頃 顷 項 项 順 顺 頇 顸 須 须 頊 顼 頌 颂 頍 𫠆頎 颀 頏 颃 預 预 頑 顽 頒 颁 頓 顿 頔 𬱖頗 颇 領 领 頜 颌 頠 𬱟頡 颉 頤 颐 頦 颏 頫 𫖯頭 头 頮 颒 頰 颊 頲 颋 頴 颕 頵 𫖳頷 颔 頸 颈 頹 颓 頻 频 頼 赖 頽 颓 顂 𩓋顃 𩖖顅 𫖶顆 颗 題 题 額 额 顎 颚 顏 颜 顒 颙 顓 颛 顔 颜 顕 显 顗 𫖮願 愿 顙 颡 顛 颠 類 类 顢 颟 顣 𫖹顥 颢 顧 顾 顫 颤 顬 颥 顯 显 顰 颦 顱 颅 顳 颞 顴 颧 風 风 颭 飐 颮 飑 颯 飒 颰 𩙥颱 台 颳 刮 颶 飓 颷 𩙪颸 飔 颺 飏 颻 飖 颼 飕 颾 𩙫飀 飗 飄 飘 飆 飙 飈 飚 飋 𫗋飛 飞 飠 饣 飢 饥 飣 饤 飥 饦 飦 𫗞飩 饨 飪 饪 飫 饫 飭 饬 飯 饭 飱 飧 飲 饮 飴 饴 飵 𫗢飶 𫗣飼 饲 飽 饱 飾 饰 飿 饳 餃 饺 餄 饸 餅 饼 餈 糍 餉 饷 養 养 餌 饵 餎 饹 餏 饻 餑 饽 餒 馁 餓 饿 餔 𫗦餕 馂 餖 饾 餗 𫗧餚 肴 餛 馄 餜 馃 餞 饯 餡 馅 餦 𫗠餧 𫗪館 馆 餪 𫗬餫 𫗥餬 糊 餭 𫗮餱 糇 餳 饧 餵 喂 餶 馉 餷 馇 餸 𩠌餺 馎 餼 饩 餾 馏 餿 馊 饁 馌 饃 馍 饅 馒 饈 馐 饉 馑 饊 馓 饋 馈 饌 馔 饑 饥 饒 饶 饗 飨 饘 𫗴饜 餍 饞 馋 饟 𫗵饠 𫗩饢 馕 馬 马 馭 驭 馮 冯 馯 𫘛馱 驮 馳 驰 馴 驯 馹 驲 馼 𫘜駁 驳 駃 𫘝駅 驿 駆 驱 駉 𬳶駊 𫘟駎 𩧨駐 驻 駑 驽 駒 驹 駓 𬳵駔 驵 駕 驾 駘 骀 駙 驸 駚 𩧫駛 驶 駝 驼 駞 𫘞駟 驷 駡 骂 駢 骈 駤 𫘠駧 𩧲駩 𩧴駪 𬳽駫 𫘡駭 骇 駰 骃 駱 骆 駶 𩧺駸 骎 駻 𫘣駼 𬳿駿 骏 騁 骋 騂 骍 騃 𫘤騄 𫘧騅 骓 騉 𫘥騊 𫘦騌 骔 騍 骒 騎 骑 騏 骐 騑 𬴂騒 骚 験 验 騔 𩨀騖 骛 騙 骗 騚 𩨊騜 𫘩騝 𩨃騞 𬴃騟 𩨈騠 𫘨騤 骙 騧 䯄 騪 𩨄騫 骞 騭 骘 騮 骝 騰 腾 騱 𫘬騴 𫘫騵 𫘪騶 驺 騷 骚 騸 骟 騻 𫘭騼 𫠋騾 骡 驀 蓦 驁 骜 驂 骖 驃 骠 驄 骢 驅 驱 驊 骅 驋 𩧯驌 骕 驍 骁 驎 𬴊驏 骣 驓 𫘯驕 骄 驗 验 驙 𫘰驚 惊 驛 驿 驟 骤 驢 驴 驤 骧 驥 骥 驦 骦 驨 𫘱驪 骊 驫 骉 骯 肮 髄 髓 髏 髅 髒 脏 髕 髌 髖 髋 髪 发 髮 发 鬆 松 鬍 胡 鬖 𩭹鬚 须 鬠 𫘽鬢 鬓 鬥 斗 鬧 闹 鬨 哄 鬩 阋 鬮 阄 鬱 郁 鬹 鬶 魎 魉 魘 魇 魚 鱼 魛 鱽 魟 𫚉魢 鱾 魥 𩽹魦 𫚌魨 鲀 魯 鲁 魴 鲂 魵 𫚍魷 鱿 魺 鲄 魽 𫠐鮀 𬶍鮁 鲅 鮃 鲆 鮄 𫚒鮅 𫚑鮆 𫚖鮈 𬶋鮊 鲌 鮋 鲉 鮍 鲏 鮎 鲇 鮐 鲐 鮑 鲍 鮒 鲋 鮓 鲊 鮚 鲒 鮜 鲘 鮝 鲞 鮞 鲕 鮟 𩽾鮠 𬶏鮡 𬶐鮣 䲟 鮤 𫚓鮦 鲖 鮪 鲔 鮫 鲛 鮭 鲑 鮮 鲜 鮯 𫚗鮰 𫚔鮳 鲓 鮵 𫚛鮶 鲪 鮸 𩾃鮺 鲝 鮿 𫚚鯀 鲧 鯁 鲠 鯄 𩾁鯆 𫚙鯇 鲩 鯉 鲤 鯊 鲨 鯒 鲬 鯔 鲻 鯕 鲯 鯖 鲭 鯗 鲞 鯛 鲷 鯝 鲴 鯞 𫚡鯡 鲱 鯢 鲵 鯤 鲲 鯧 鲳 鯨 鲸 鯪 鲮 鯫 鲰 鯬 𫚞鯰 鲶 鯱 𩾇鯴 鲺 鯶 𩽼鯷 鳀 鯻 𬶟鯽 鲫 鯾 𫚣鯿 鳊 鰁 鳈 鰂 鲗 鰃 鳂 鰆 䲠 鰈 鲽 鰉 鳇 鰊 𬶠鰋 𫚢鰌 䲡 鰍 鳅 鰏 鲾 鰐 鳄 鰑 𫚊鰒 鳆 鰓 鳃 鰕 𫚥鰛 鳁 鰜 鳒 鰟 鳑 鰠 鳋 鰣 鲥 鰤 𫚕鰥 鳏 鰦 𫚤鰧 䲢 鰨 鳎 鰩 鳐 鰫 𫚦鰭 鳍 鰮 鳁 鰱 鲢 鰲 鳌 鰳 鳓 鰵 鳘 鰶 𬶭鰷 鲦 鰹 鲣 鰺 鲹 鰻 鳗 鰼 鳛 鰽 𫚧鰾 鳔 鱀 𬶨鱂 鳉 鱄 𫚋鱅 鳙 鱆 𫠒鱇 𩾌鱈 鳕 鱉 鳖 鱊 𫚪鱒 鳟 鱔 鳝 鱖 鳜 鱗 鳞 鱘 鲟 鱚 𬶮鱝 鲼 鱟 鲎 鱠 鲙 鱢 𫚫鱣 鳣 鱤 鳡 鱧 鳢 鱨 鲿 鱭 鲚 鱮 𫚈鱯 鳠 鱲 𫚭鱷 鳄 鱸 鲈 鱺 鲡 鳥 鸟 鳧 凫 鳩 鸠 鳬 凫 鳲 鸤 鳳 凤 鳴 鸣 鳶 鸢 鳷 𫛛鳼 𪉃鳽 𫛚鳾 䴓 鴀 𫛜鴃 𫛞鴅 𫛝鴆 鸩 鴇 鸨 鴉 鸦 鴎 鸥 鴐 𫛤鴒 鸰 鴔 𫛡鴕 鸵 鴗 𫁡鴛 鸳 鴜 𪉈鴝 鸲 鴞 鸮 鴟 鸱 鴣 鸪 鴥 𫛣鴦 鸯 鴨 鸭 鴮 𫛦鴯 鸸 鴰 鸹 鴲 𪉆鴳 𫛩鴴 鸻 鴷 䴕 鴻 鸿 鴽 𫛪鴿 鸽 鵁 䴔 鵂 鸺 鵃 鸼 鵊 𫛥鵏 𬷕鵐 鹀 鵑 鹃 鵒 鹆 鵓 鹁 鵚 𪉍鵜 鹈 鵝 鹅 鵟 𫛭鵠 鹄 鵡 鹉 鵧 𫛨鵩 𫛳鵪 鹌 鵫 𫛱鵬 鹏 鵮 鹐 鵯 鹎 鵰 雕 鵲 鹊 鵷 鹓 鵾 鹍 鶄 䴖 鶇 鸫 鶉 鹑 鶊 鹒 鶌 𫛵鶏 鸡 鶒 𫛶鶓 鹋 鶖 鹙 鶗 𫛸鶘 鹕 鶚 鹗 鶠 𬸘鶡 鹖 鶥 鹛 鶦 𫛷鶩 鹜 鶪 䴗 鶬 鸧 鶭 𫛯鶯 莺 鶰 𫛫鶱 𬸣鶲 鹟 鶴 鹤 鶹 鹠 鶺 鹡 鶻 鹘 鶼 鹣 鶿 鹚 鷀 鹚 鷁 鹢 鷂 鹞 鷄 鸡 鷅 𫛽鷉 䴘 鷊 鹝 鷐 𫜀鷓 鹧 鷔 𪉑鷖 鹥 鷗 鸥 鷙 鸷 鷚 鹨 鷟 𬸦鷣 𫜃鷤 𫛴鷥 鸶 鷦 鹪 鷨 𪉊鷩 𫜁鷫 鹔 鷭 𬸪鷯 鹩 鷲 鹫 鷳 鹇 鷴 鹇 鷷 𫜄鷸 鹬 鷹 鹰 鷺 鹭 鷽 鸴 鷿 𬸯鸂 㶉 鸇 鹯 鸊 䴙 鸋 𫛢鸌 鹱 鸏 鹲 鸑 𬸚鸕 鸬 鸗 𫛟鸘 鹴 鸚 鹦 鸛 鹳 鸝 鹂 鸞 鸾 鹵 卤 鹸 碱 鹹 咸 鹺 鹾 鹼 碱 鹽 盐 麗 丽 麨 𪎊麩 麸 麪 面 麫 面 麬 𤿲麯 曲 麲 𪎉麳 𪎌麴 曲 麵 面 麷 𫜑麹 曲 麺 面 麼 幺 麽 幺 黌 黉 黒 黑 黙 默 黲 黪 黴 霉 黶 黡 黷 黩 黽 黾 黿 鼋 鼂 鼌 鼈 鳖 鼉 鼍 鼕 冬 鼴 鼹 齊 齐 齋 斋 齎 赍 齏 齑 齒 齿 齔 龀 齕 龁 齗 龂 齘 𬹼齙 龅 齜 龇 齟 龃 齠 龆 齡 龄 齢 龄 齣 出 齦 龈 齧 啮 齩 𫜪齪 龊 齬 龉 齭 𫜭齮 𬺈齯 𫠜齰 𫜬齲 龋 齴 𫜮齶 腭 齷 龌 齼 𬺓齾 𫜰龍 龙 龎 厐 龐 庞 龑 䶮 龓 𫜲龔 龚 龕 龛 龜 龟 龭 𩨎龯 𨱆鿁 䜤 鿓 鿒 𠁞𠀾𠌥𠆿𠏢𠉗𠐊𫝋𠗣㓆 𠞆𠛆𠠎𠚳𠬙𪠡𠽃𪠺𠿕𪜎𡂡𪢒𡃄𪡺𡃕𠴛𡃤𪢐𡄔𠴢𡄣𠵸𡅏𠲥𡅯𪢖𡑍𫭼𡑭𡋗𡓁𪤄𡓾𡋀𡔖𡍣𡞵㛟 𡟫𫝪𡠹㛿 𡢃㛠 𡮉𡭜𡮣𡭬𡳳𡳃𡸗𪨩𡹬𪨹𡻕岁 𡽗𡸃𡾱㟜 𡿖𪩛𢍰𪪴𢠼𢙑𢣐𪬚𢣚𢘝𢣭𢘞𢤩𪫡𢤱𢘙𢤿𪬯𢯷𪭝𢶒𪭯𢶫𢫞𢷮𢫊𢹿𢬦𢺳𪮳𣈶暅 𣋋𣈣𣍐𫧃𣙎㭣 𣜬𪳗𣝕𣘷𣞻𣘓𣠩𣞎𣠲𣑶𣯩𣯣𣯴𣭤𣯶毶 𣽏𪶮𣾷㳢 𣿉𣶫𤁣𣺽𤄷𪶒𤅶𣷷𤑳𤎻𤑹𪹀𤒎𤊀𤒻𪹹𤓌𪹠𤓎𤎺𤓩𤊰𤘀𪺣𤛮𤙯𤛱𫞢𤜆𪺪𤠮𪺸𤢟𤝢𤢻𢢐𤩂𫞧𤪺㻘 𤫩㻏 𤬅𪼴𤳷𪽝𤳸𤳄𤷃𪽭𤸫𤶧𤺔𪽴𥊝𥅿𥌃𥅘𥏝𪿊𥕥𥐰𥖅𥐯𥖲𪿞𥗇𪿵𥗽𬒗𥜐𫀓𥜰𫀌𥞵𥞦𥢢䅪 𥢶𫞷𥢷𫀮𥨐𥧂𥪂𥩺𥯤𫁳𥴨𫂖𥴼𫁺𥵃𥱔𥵊𥭉𥶽𫁱𥸠𥮋𥻦𫂿𥼽𥹥𥽖𥺇𥾯𫄝𥿊𦈈𦀖𫄦𦂅𦈒𦃄𦈗𦃩𫄯𦅇𫄪𦅈𫄵𦆲𫟇𦒀𫅥𦔖𫅼𦘧𡳒𦟼𫆝𦠅𫞅𦡝𫆫𦢈𣍨𦣎𦟗𦧺𫇘𦪙䑽 𦪽𦨩𦱌𫇪𦾟𦶻𧎈𧌥𧒯𫊹𧔥𧒭𧕟𧉐𧜗䘞 𧜵䙊 𧝞䘛 𧞫𫌋𧟀𧝧𧡴𫌫𧢄𫌬𧦝𫍞𧦧𫍟𧩕𫍭𧩙䜥 𧩼𫍶𧫝𫍺𧬤𫍼𧭈𫍾𧭹𫍐𧳟𧳕𧵳䞌 𧶔𧹓𧶧䞎 𧷎𪠀𧸘𫎨𧹈𪥠𧽯𫎸𨂐𫏌𨄣𨀱𨅍𨁴𨆪𫏕𨇁𧿈𨇞𨅫𨇤𫏨𨇰𫏞𨇽𫏑𨈊𨂺𨈌𨄄𨊰䢀 𨊸䢁 𨊻𨐆𨋢䢂 𨌈𫐍𨍰𫐔𨎌𫐋𨎮𨐉𨏠𨐇𨏥𨐊𨞺𫟫𨟊𫟬𨢿𨡙𨣈𨡺𨣞𨟳𨣧𨠨𨤻𨤰𨥛𨱀𨥟𫓫𨦫䦀 𨧀𬭊𨧜䦁 𨧰𫟽𨧱𨱊𨨏𬭛𨨛𫓼𨨢𫓿𨩰𫟾𨪕𫓮𨫒𨱐𨬖𫔏𨭆𬭶𨭎𬭳𨭖𫔑𨭸𫔐𨮂𨱕𨮳𫔒𨯅䥿 𨯟𫔓𨰃𫔉𨰋𫓳𨰥𫔕𨰲𫔃𨲳𫔖𨳑𨸁𨳕𨸀𨴗𨸅𨴹𫔲𨵩𨸆𨵸𨸇𨶀𨸉𨶏𨸊𨶮𨸌𨶲𨸋𨷲𨸎𨼳𫔽𨽏𨸘𩀨𫕚𩅙𫕨𩎖𫖑𩎢𩏾𩏂𫖓𩏠𫖖𩏪𩏽𩏷𫃗𩑔𫖪𩒎𫖭𩓣𩖕𩓥𫖵𩔑𫖷𩔳𫖴𩖰𫠇𩗀𩙦𩗓𫗈𩗴𫗉𩘀𩙩𩘝𩙭𩘹𩙨𩘺𩙬𩙈𩙰𩚛𩟿𩚥𩠀𩚩𫗡𩚵𩠁𩛆𩠂𩛌𫗤𩛡𫗨𩛩𩠃𩜇𩠉𩜦𩠆𩜵𩠊𩝔𩠋𩝽𫗳𩞄𩠎𩞦𩠏𩞯䭪 𩟐𩠅𩟗𫗚𩠴𩠠𩡣𩡖𩡺𩧦𩢡𩧬𩢴𩧵𩢸𩧳𩢾𩧮𩣏𩧶𩣑䯃 𩣫𩧸𩣵𩧻𩣺𩧼𩤊𩧩𩤙𩨆𩤲𩨉𩤸𩨅𩥄𩨋𩥇𩨍𩥉𩧱𩥑𩨌𩦠𫠌𩧆𩨐𩭙𩬣𩯁𫙂𩯳𩯒𩰀𩬤𩰹𩰰𩳤𩲒𩴵𩴌𩵦𫠏𩵩𩽺𩵹𩽻𩶁𫚎𩶘䲞 𩶰𩽿𩶱𩽽𩷰𩾄𩸃𩾅𩸄𫚝𩸡𫚟𩸦𩾆𩻗𫚨𩻬𫚩𩻮𫚘𩼶𫚬𩽇𩾎𩿅𫠖𩿤𫛠𩿪𪉄𪀖𫛧𪀦𪉅𪀾𪉋𪁈𪉉𪁖𪉌𪂆𪉎𪃍𪉐𪃏𪉏𪃒𫛻𪃧𫛹𪄆𪉔𪄕𪉒𪅂𫜂𪆷𫛾𪇳𪉕𪈼𱊜𪉸𫜊𪋿𫧮𪌭𫜓𪍠𫜕𪓰𫜟𪔵𪔭𪘀𪚏𪘯𪚐𪙏𫜯𪟖𠛾𪷓𣶭𫒡𫓷𫜦𫜫';
  function variant(c){
    const target=c.codePointAt(0);
    let lo=0,hi=table.length/4;
    while(lo<hi){
      const mid=(lo+hi)>>>1,k=table.codePointAt(mid*4);
      if(k===target)return String.fromCodePoint(table.codePointAt(mid*4+2));
      if(k<target)lo=mid+1;else hi=mid;
    }
    return c;
  }
  let convert;
  function fold(value){
    if(!convert){
      const phrases={"一目瞭然":"一目了然","上鍊":"上链","不瞭解":"不了解","么麼":"幺麽","么麽":"幺麽","乾乾淨淨":"干干净净","乾乾脆脆":"干干脆脆","乾元":"乾元","乾卦":"乾卦","乾嘉":"乾嘉","乾圖":"乾图","乾坤":"乾坤","乾坤一擲":"乾坤一掷","乾坤再造":"乾坤再造","乾坤大挪移":"乾坤大挪移","乾宅":"乾宅","乾斷":"乾断","乾旦":"乾旦","乾曜":"乾曜","乾清宮":"乾清宫","乾盛世":"乾盛世","乾紅":"乾红","乾綱":"乾纲","乾縣":"乾县","乾象":"乾象","乾造":"乾造","乾道":"乾道","乾陵":"乾陵","乾隆":"乾隆","乾隆年間":"乾隆年间","乾隆皇帝":"乾隆皇帝","二噁英":"二𫫇英","以免藉口":"以免借口","以功覆過":"以功复过","侔德覆載":"侔德复载","傢俱":"家具","傷亡枕藉":"伤亡枕藉","八濛山":"八濛山","凌藉":"凌借","出醜狼藉":"出丑狼藉","函覆":"函复","千鍾粟":"千锺粟","反反覆覆":"反反复复","反覆":"反复","反覆思維":"反复思维","反覆思量":"反复思量","反覆性":"反复性","名覆金甌":"名复金瓯","哪吒":"哪吒","回覆":"回复","壺裏乾坤":"壶里乾坤","大目乾連冥間救母變文":"大目乾连冥间救母变文","宫商角徵羽":"宫商角徵羽","射覆":"射复","尼乾子":"尼乾子","尼乾陀":"尼乾陀","幺麼":"幺麽","幺麼小丑":"幺麽小丑","幺麼小醜":"幺麽小丑","康乾":"康乾","張法乾":"张法乾","彷彿":"仿佛","彷徨":"彷徨","徵弦":"徵弦","徵絃":"徵弦","徵羽摩柯":"徵羽摩柯","徵聲":"徵声","徵調":"徵调","徵音":"徵音","情有獨鍾":"情有独钟","憑藉":"凭借","憑藉着":"凭借着","手鍊":"手链","扭轉乾坤":"扭转乾坤","找藉口":"找借口","拉鍊":"拉链","拉鍊工程":"拉链工程","拜覆":"拜复","據瞭解":"据了解","文錦覆阱":"文锦复阱","於世成":"於世成","於乎":"於乎","於仲完":"於仲完","於倫":"於伦","於其一":"於其一","於則":"於则","於勇明":"於勇明","於呼哀哉":"於呼哀哉","於單":"於单","於坦":"於坦","於崇文":"於崇文","於忠祥":"於忠祥","於惟一":"於惟一","於戲":"於戏","於敖":"於敖","於梨華":"於梨华","於清言":"於清言","於潛":"於潜","於琳":"於琳","於穆":"於穆","於竹屋":"於竹屋","於菟":"於菟","於邑":"於邑","於陵子":"於陵子","旋乾轉坤":"旋乾转坤","旋轉乾坤":"旋转乾坤","旋轉乾坤之力":"旋转乾坤之力","明瞭":"明了","明覆":"明复","書中自有千鍾粟":"书中自有千锺粟","有序":"有序","朝乾夕惕":"朝乾夕惕","木吒":"木吒","李乾德":"李乾德","李澤鉅":"李泽钜","李鍊福":"李链福","李鍾郁":"李锺郁","樊於期":"樊於期","沈沒":"沉没","沈沒成本":"沉没成本","沈積":"沉积","沈船":"沉船","沈默":"沉默","流徵":"流徵","浪蕩乾坤":"浪荡乾坤","滑藉":"滑借","無序":"无序","牴牾":"抵牾","牴觸":"抵触","狐藉虎威":"狐借虎威","珍珠項鍊":"珍珠项链","甚鉅":"甚钜","申覆":"申复","畢昇":"毕昇","發覆":"发复","瞭如":"了如","瞭如指掌":"了如指掌","瞭望":"瞭望","瞭然":"了然","瞭然於心":"了然于心","瞭若指掌":"了若指掌","瞭解":"了解","瞭解到":"了解到","示覆":"示复","神祇":"神祇","稟覆":"禀复","竺乾":"竺乾","答覆":"答复","篤麼":"笃麽","簡單明瞭":"简单明了","籌畫":"筹划","素藉":"素借","老態龍鍾":"老态龙钟","肘手鍊足":"肘手链足","茵藉":"茵借","萬鍾":"万锺","蒜薹":"蒜薹","蕓薹":"芸薹","蕩覆":"荡复","蕭乾":"萧乾","藉代":"借代","藉以":"借以","藉助":"借助","藉助於":"借助于","藉卉":"借卉","藉口":"借口","藉喻":"借喻","藉寇兵":"借寇兵","藉寇兵齎盜糧":"借寇兵赍盗粮","藉手":"借手","藉據":"借据","藉故":"借故","藉故推辭":"借故推辞","藉方":"借方","藉條":"借条","藉槁":"借槁","藉機":"借机","藉此":"借此","藉此機會":"借此机会","藉甚":"借甚","藉由":"借由","藉着":"借着","藉端":"借端","藉端生事":"借端生事","藉箸代籌":"借箸代筹","藉草枕塊":"借草枕块","藉藉":"藉藉","藉藉无名":"藉藉无名","藉詞":"借词","藉讀":"借读","藉資":"借资","衹得":"只得","衹見樹木":"只见树木","衹見樹木不見森林":"只见树木不见森林","袖裏乾坤":"袖里乾坤","覆上":"复上","覆住":"复住","覆信":"复信","覆冒":"复冒","覆呈":"复呈","覆命":"复命","覆墓":"复墓","覆宗":"复宗","覆帳":"复帐","覆幬":"复帱","覆成":"复成","覆按":"复按","覆文":"复文","覆杯":"复杯","覆校":"复校","覆瓿":"复瓿","覆盂":"复盂","覆盆":"覆盆","覆盆子":"覆盆子","覆盤":"覆盘","覆育":"复育","覆蕉尋鹿":"复蕉寻鹿","覆逆":"复逆","覆醢":"复醢","覆醬瓿":"复酱瓿","覆電":"复电","覆露":"复露","覆鹿尋蕉":"复鹿寻蕉","覆鹿遺蕉":"复鹿遗蕉","覆鼎":"复鼎","見覆":"见复","角徵":"角徵","角徵羽":"角徵羽","計畫":"计划","變徵":"变徵","變徵之聲":"变徵之声","變徵之音":"变徵之音","貂覆額":"貂复额","買臣覆水":"买臣复水","踅門瞭戶":"踅门了户","躪藉":"躏借","郭子乾":"郭子乾","酒逢知己千鍾少":"酒逢知己千锺少","酒逢知己千鍾少話不投機半句多":"酒逢知己千锺少话不投机半句多","醞藉":"酝借","重覆":"重复","金吒":"金吒","金鍊":"金链","鈞覆":"钧复","鉅子":"钜子","鉅萬":"钜万","鉅防":"钜防","鉸鍊":"铰链","銀鍊":"银链","錢鍾書":"钱锺书","鍊墜":"链坠","鍊子":"链子","鍊形":"链形","鍊條":"链条","鍊錘":"链锤","鍊鎖":"链锁","鍛鍾":"锻锺","鍾繇":"钟繇","鍾萬梅":"锺万梅","鍾重發":"锺重发","鍾鍛":"锺锻","鍾馗":"锺馗","鎖鍊":"锁链","鐵鍊":"铁链","鑽石項鍊":"钻石项链","雁杳魚沈":"雁杳鱼沉","雖覆能復":"虽覆能复","電覆":"电复","露覆":"露复","項鍊":"项链","頗覆":"颇复","頸鍊":"颈链","顛乾倒坤":"颠乾倒坤","顛倒乾坤":"颠倒乾坤","顧藉":"顾借","麼些族":"麽些族","黄鍾公":"黄锺公","龍鍾":"龙钟"};
      const pattern=new RegExp(Object.keys(phrases).sort((a,b)=>b.length-a.length).join('|'),'gu');
      convert=s=>Array.from(String(s||'').normalize('NFKC').replace(/[戀宮後嬌馬險歡樂轉戰鬥癒懸義喚裝]/g,c=>'恋宫后娇马险欢乐转战斗愈悬义唤装'['戀宮後嬌馬險歡樂轉戰鬥癒懸義喚裝'.indexOf(c)]).replace(pattern,x=>phrases[x]),variant).join('');
    }
    return convert(value);
  }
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
            method:'POST',headers:{'User-Agent':'Personal/OrbisNovels/0.5.6','Content-Type':'application/json',Accept:'application/json'},
            body:JSON.stringify({keyword,filter:{type:[1]}})});
          if(res.status!==200)throw Error('ratings offline');
          if(res.body.length>350000)throw Error('rating size');
          const rows=JSON.parse(res.body).data;
          if(!Array.isArray(rows))throw Error('invalid response');
          for(const row of rows){
            const {id,name,name_cn,infobox,rating,tags,type,platform,series}=row;
            rowsById.set(id,{id,name,name_cn,rating,tags,type,platform,series,infobox:infobox?.filter(i=>i.key==='作者'||i.key==='别名')});
          }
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
  const origin='Linovelib',lk='https://www.lightnovel.fun',lib='https://www.linovelib.com',mobile='https://www.bilinovel.net';
  const links=[];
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
  const inFlight=new Map();
  async function combined(input){
    const id=String(input.itemId);
    if(!/^[0-9]{1,18}$/.test(id))return enrich(input);
    const key='detail57_'+origin+'_'+id;
    if(inFlight.has(key))return inFlight.get(key);
    const work=(async()=>{
      const old=await cached(key);
      if(old?.title&&String(old.id)===id)return old;
      const result=await enrich(input);
      if(result.title&&String(result.id)===id)await put(key,result,300000);
      return result;
    })();
    inFlight.set(key,work);
    try{return await work}finally{inFlight.delete(key)}
  }
  async function enrich(input){
    const item=await source.detail(input);
    let bg=item,king=null,bi=null;
    if(typeof host.sleep==='function'){
      let done=false;
      const tasks=Promise.all([
        rate(item,true,true).then(v=>{if(!done)bg=v}),
        extra(item,'lk',kingdom).then(v=>{if(!done)king=v}),
        extra(item,'lib',linovelibRating).then(v=>{if(!done)bi=v})
      ]);
      try{await Promise.race([tasks,host.sleep(1200)])}catch{}finally{done=true}
    }else{
      [bg,king,bi]=await Promise.all([rate(item,true,true),extra(item,'lk',kingdom),extra(item,'lib',linovelibRating)]);
    }
    const tags=tagsOf(item.tags,king?.tags,bi?.tags,bg.tags);
    if(!king&&!bi&&!tags.length)return bg;
    const stats=[bi?.pop&&bi.pop+' 人收藏',bi?.rec&&bi.rec+' 次推荐'].filter(Boolean);
    const first=bg.rating?bg.description.split('\n')[0]:null;
    const rows=[first,line('轻之国度',king),line('哔哩轻小说',bi),stats.length?'哔哩轻小说 · '+stats.join(' · '):''].filter(Boolean);
    const fallback=king?.value?{value:king.value,voteCount:king.voteCount,source:'轻之国度'}:bi?.value?{value:bi.value,voteCount:bi.voteCount,source:'哔哩轻小说'}:null;
    if(bg!==item&&!first&&!fallback)rows.unshift(bg.description?.split('\n')[0]||'Bangumi · 未匹配到评分');
    if(tags.length)rows.push('标签 · '+tags.join(' / '));
    return {...item,...(tags.length?{tags}:{}),...(bg.rating?{rating:bg.rating}:fallback?{rating:{...fallback,scale:10}}:{}),
      description:(rows.join('\n')+'\n\n'+(item.description||'')).slice(0,6000)};
  }
  const choices=["校园", "恋爱", "青春", "后宫", "病娇", "青梅竹马", "欢乐向", "奇幻", "冒险", "百合", "妹妹", "黑暗", "魔法", "穿越", "女性视角", "旅行"];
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
    const items=[];
    for(const v of page.items)items.push(await rate(v,items.length<3));
    return {...page,items};
  };
  return {...source,filters,latest:list(source.latest),search:list(source.search),
    detail:combined};
}

function originalSource(host,kingdomRating,tagsOf,htmlTags,pageTags){
  const root='https://www.linovelib.com', home=root+'/';
  const sorts={monthvisit:'热门',lastupdate:'最近更新',postdate:'新书入库'};
  const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
  const fail=(code,msg)=>{throw host.error(code,msg)};
  function valid(id){
    if(!/^[1-9]\d{0,9}$/.test(String(id)))fail('BAD_INPUT','无效的书籍或章节编号');
    return String(id);
  }
  const book=id=>root+'/novel/'+valid(id)+'.html';
  const imageOK=url=>/^https:\/\/(?:(?:www|w)\.linovelib\.com|www\.bilinovel\.net|img3\.readpai\.com)\/[^\s\\]+$/i.test(url);
  function cover(url){
    url=clean(url).replace(/^\/(?!\/)/,root+'/').replace(/^\/\//,'https://');
    return imageOK(url)&&!url.includes('book-cover-no')?{cover:{url,headers:{Referer:home}}}:{};
  }
  async function get(path,referer=home,site=root){
    const url=site+path,cache=host.cache;
    const chapter=/^\/novel\/\d+\/\d+(?:_\d+)?\.html$/.test(path);
    const key=chapter&&cache?.size&&cache?.readSlice&&cache?.remove?'lin54_'+Math.random().toString(36).slice(2):null;
    const r=await host.request({url,headers:{Referer:referer},charset:'utf-8',
      ...(key?{responseCacheKey:key,responseCacheTtlMs:60000}:{})});
    let html=r.body||'';
    if(key&&r.status===200&&!html){
      try{
        const n=await cache.size(key);
        if(n>524288)fail('PARSE_ERROR','章节页面超过 512 KB，请在原站查看 '+url);
        if(n)html=await cache.readSlice(key,0,n,'utf8')||'';
      }finally{await cache.remove(key)}
    }
    if(chapter&&html.length>524288)fail('PARSE_ERROR','章节页面过大，请在原站查看 '+url);
    if(r.status===429)fail('RATE_LIMITED','请稍后再试');
    if(/id=["']search-captcha|name=["']search_challenge|<title>搜索验证/.test(html))
      throw host.error('CAPTCHA_REQUIRED','请打开哔哩轻小说的网页登录，输入图片验证码，看到搜索结果后同步并重试。也可直接搜 #书号。',{verifyUrl:url});
    if(/<title>\s*Just a moment|window\._cf_chl_opt\s*=/.test(html))
      throw host.error('CAPTCHA_REQUIRED','请在原站完成网页验证',{verifyUrl:url});
    if(chapter&&r.status===403&&pageKind(html,url)==='需网页验证')
      throw host.error('CAPTCHA_REQUIRED','请在网页验证中完成章节验证，看到正文后再重试',{verifyUrl:url});
    if(r.status===403)fail('ACCESS_DENIED','哔哩轻小说拒绝访问，请检查原站');
    if(r.status===404)fail('NOT_FOUND','未找到该页面');
    if(r.status!==200)fail('HTTP_ERROR','哔哩轻小说请求失败 '+r.status);
    return {html,url:r.url||url};
  }
  async function info(id,html){
    const m={};
    for(const a of await host.html.select(html,'meta[property]'))m[a.attrs.property]=clean(a.attrs.content);
    const title=m['og:novel:book_name']||m['og:title']||clean((await host.html.first(html,'h1'))?.text);
    if(!title)fail('PARSE_ERROR','未识别到书名');
    const author=m['og:novel:author'];
    const tags=htmlTags(html);
    return {id,title,...(tags.length?{tags}:{}),url:book(id),...cover(m['og:image']),...(author?{authors:[author]}:{}),
      description:(m['og:description']||'').slice(0,4500),metadata:{latestChapter:m['og:novel:latest_chapter_name']||'',lastUpdate:m['og:novel:update_time']||'',isComplete:/完结/.test(m['og:novel:status']||'')}};
  }
  async function detail({itemId}){
    const id=valid(itemId);
    return info(id,(await get('/novel/'+id+'.html')).html);
  }
  async function catalogue({query,filter,page=1,tagId,tagMode}={}){
    const q=clean(query),order=filter?.sort?.[0];
    const direct=q.match(/^(?:#|https?:\/\/(?:www|w|m)\.(?:linovelib\.com|bilinovel\.(?:com|net))\/novel\/)([1-9]\d{0,9})(?:\.html|\/catalog|\/\d+(?:_\d+)?\.html)?(?:[?#].*)?$/i);
    if(direct)return {items:[await detail({itemId:direct[1]})],nextPage:null};
    const sort=Object.keys(sorts).includes(order)?order:'monthvisit';
    const tagPath=n=>'/wenku/'+sort+'_'+tagId+'_0_0_0_0_0_0_'+n+'_0.html';
    const path=tagId?tagPath(page):q?'/S6/?searchkey='+encodeURIComponent(q)+(page>1?'&page='+page:''):'/top/'+sort+'/'+page+'.html';
    const {html,url}=await get(path);
    const single=url.match(/\/novel\/(\d+)\.html/);
    if(single)return {items:[await info(single[1],html)],nextPage:null};
    const found=new Map(),photos=new Map();
    let next=false;
    for(const a of await host.html.select(html,'a[href]')){
      const href=a.attrs.href||'';
      if(tagId?href.endsWith(tagPath(page+1)):q?new RegExp('[?&]page='+(page+1)+'(&|$)').test(href):href.endsWith('/top/'+sort+'/'+(page+1)+'.html'))next=true;
      const id=href.match(/\/novel\/([1-9]\d*)\.html(?:[?#]|$)/)?.[1];
      if(!id)continue;
      const img=/<img\b/i.test(a.html)?(await host.html.first(a.html,'img'))?.attrs:null;
      if(img)photos.set(id,cover(img['data-original']||img['data-src']||img.src));
      const title=clean(a.text||img?.alt||a.attrs.title);
      if(title&&!found.has(id))found.set(id,{id,title,url:book(id)});
    }
    const items=Array.from(found.values(),entry=>({...entry,...photos.get(entry.id)}));
    if(tagMode)pageTags(html,items);
    if(!items.length&&!/没有找到|无搜索结果|没有符合|未找到|没有搜索到/.test(html))fail('PARSE_ERROR','未识别书目，可尝试搜索 #书号');
    return {items,nextPage:items.length&&next?page+1:null};
  }
  async function chapters({itemId,page=1}){
    const key=valid(itemId),{html}=await get('/novel/'+key+'/catalog',book(key));
    const items=[],seen=new Set();
    let group='';
    for(const a of await host.html.select(html,'#volume-list a[href], #volumes a[href], .chapter-li a[href]')){
      const m=a.attrs.href.match(/\/novel\/(\d+)\/(vol_)?(\d+)\.html/);
      if(!m||m[1]!==key)continue;
      const title=clean(a.text);
      if(m[2]){if(title)group=title;continue}
      if(!title||seen.has(m[3]))continue;
      seen.add(m[3]);items.push({id:m[3],title,...(group?{group}:{})});
    }
    if(!items.length)fail('PARSE_ERROR','未找到分卷目录，请检查原站');
    return {items:items.slice((page-1)*500,page*500),nextPage:items.length>page*500?page+1:null};
  }
  // Only scan a known reading container, never the whole page as chapter text.
  function inner(s,start){
    const pos=start.index+start[0].length;
    const tags=new RegExp('</?'+start[1]+'\\b[^>]*>','gi');
    tags.lastIndex=pos;
    let depth=1,m;
    while((m=tags.exec(s))){
      depth+=m[0][1]==='/'?-1:1;
      if(!depth)return s.slice(pos,m.index);
    }
    return '';
  }
  function chapterFragment(html){
    const safe=html.replace(/<!--[\s\S]*?-->|<(script|style|iframe|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'');
    const start=/<(div|article|section)\b[^>]*?\sid\s*=\s*["']?(?:TextContent|acontent)(?=["'\s>])[^>]*>/i.exec(safe);
    if(start){
      const content=inner(safe,start);
      if(content.trim())return content;
    }
    // Match exact class tokens when a reader has changed or omitted its id.
    const containers=/<(div|article|section)\b[^>]*>/gi;
    let tag,wrapper='';
    while((tag=containers.exec(safe))){
      const classes=tag[0].match(/\sclass\s*=\s*["']([^"']*)["']/i)?.[1]||'';
      if(/(?:^|\s)(?:TextContent|contente|chapter-content|read-content)(?:\s|$)/i.test(classes)){
        const body=inner(safe,tag);
        if(/<(?:p|img|br)\b/i.test(body))return body;
      }
      if(/\sid=["'](?:mlfy_main_text|apage)["']/i.test(tag[0]))wrapper=inner(safe,tag);
    }
    // Only accept a paragraph/image run following the reader's own heading.
    const after=wrapper.split(/<\/h1\s*>/i)[1];
    if(!after)return '';
    const body=after.split(/<(?:footer|nav|form)\b|<[^>]+(?:pinglun|footlink|mlfy_page|operatetip|toptext|bottomtext|comment|center-note)/i)[0];
    if(/<a\b|<button\b|<input\b/i.test(body))return '';
    const rows=body.match(/<p\b[^>]*>[\s\S]*?<\/p\s*>|<img\b[^>]*>/gi)||[];
    return rows.length>=2?rows.join('\n'):'';
  }
  function pageKind(html,url){
    const title=html.match(/<title[^>]*>([^<]{1,250})/i)?.[1]||'';
    if(!html.trim())return '空响应';
    if(/<(?:input|img|form)\b[^>]*\b(?:name|id|src|action)\s*=\s*["'][^"']*(?:captcha|verifycode|verify_code|checkcode|vcode)/i.test(html)&&
       /(?:图形|图片|圖形|圖片|请输入|請輸入|安全|人机|人機).{0,14}(?:验证|驗證)/i.test(html))return '需网页验证';
    if(/安全验证|安全驗證|人机验证|人機驗證|访问验证|驗證碼|验证码|正在验证|checking your browser|just a moment|attention required/i.test(title)||
       /<[^>]+(?:id=["']challenge-form|class=["']cf-turnstile|name=["']cf-turnstile-response)/i.test(html))return '需网页验证';
    if(/访问过于频繁|访问频率过高|請求過於頻繁|too many requests/i.test(title))return '限流';
    if(/登录|登入|sign in/i.test(title)||/\/login(?:[./?]|$)/i.test(url))return '需登录';
    if(/\/catalog(?:[/?#]|$)/.test(url)||/id=["'](?:volume-list|volumes)["']/i.test(html))return '目录页';
    if(/id=["'](?:readbg|aread|apage|mlfy_main_text)["']|var\s+ReadParams\s*=/.test(html))return '阅读页缺正文';
    if(!/<[a-z]+\b/i.test(html))return '非网页响应';
    return /<script\b/i.test(html)&&!/<p\b/i.test(html)?'脚本页无段落':'未知页面';
  }
  function plainChapter(body){
    const out=[];
    const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};
    const visible=body.split(/<[^>]+\bid=["']show-more-images/i)[0]
      .replace(/<(script|style|iframe|ins|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'')
      .replace(/<\/?(?:br|p|div|section)\b[^>]*>/gi,'\n').replace(/<[^>]+>/g,'')
      .replace(/&(amp|lt|gt|quot|apos|nbsp|#\d{1,7}|#x[\da-fA-F]{1,6});/g,(raw,k)=>{
        if(k[0]!=='#')return entities[k];
        const n=k[1]==='x'?parseInt(k.slice(2),16):Number(k.slice(1));
        return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):raw;
      });
    for(const line of visible.split(/[\r\n]+/)){
      const text=line.trim();
      if(out.length>=3000)fail('PARSE_ERROR','章节段落过多，请在原站查看');
      if(text)out.push({type:'paragraph',text});
    }
    return out;
  }
  function reasonIsUnknown(kind,raw){
    return !raw&&(kind==='未知页面'||kind==='脚本页无段落');
  }
  async function read({itemId,chapterId}){
    const key=valid(itemId),cid=valid(chapterId),base='/novel/'+key+'/'+cid;
    const original=root+base+'.html',blocks=[];
    const mobile='https://www.bilinovel.net';
    const cut=/[.…。]*[（(]內容(?:加載|載入)失敗|[.…。]*[（(]内容(?:加载|载入)失败/;
    const diagnostics=[];
    let incomplete=false,site=root,illustrations=false;
    for(let p=1;p<=4;p++){
      const path=base+(p>1?'_'+p:'')+'.html';
      let next='',unknownDesktop=false;
      for(;;){
        const {html,url}=await get(path,site+'/novel/'+key+'/catalog',site);
        if(url===mobile+path)site=mobile;
        if(/<title>[^<]*插[图圖]/i.test(html))illustrations=true;
        const kind=pageKind(html,url);
        if(kind==='需网页验证')throw host.error('CAPTCHA_REQUIRED','请在原站完成章节验证后重试',{verifyUrl:site+path});
        if(kind==='需登录')throw host.error('ACCESS_DENIED','请在原站登录后重试',{verifyUrl:site+path});
        if(kind==='限流')fail('RATE_LIMITED','原站已限流，请稍后再试');
        const fragment=kind==='目录页'?'':chapterFragment(html);
        let raw=fragment;
        if(!raw&&kind!=='目录页'){
          const part=await host.html.first(html,'#TextContent')||await host.html.first(html,'#acontent');
          raw=part?.html||'';
        }
        if(!raw&&/登录后阅读|登入後閱讀|请先登录|付费章节|需要订阅/.test(html))
          fail('ACCESS_DENIED','此章需要原站阅读权限 '+original);
        const body=raw.split(cut)[0];
        let validBlocks=[];
        if(body){
          if(body.length>160000)fail('PARSE_ERROR','单页正文过长，请在原站查看 '+original);
          if(!/<img\b/i.test(body)&&!/<(?:ruby|rt|ins)\b/i.test(body))validBlocks=plainChapter(body);
          if(!validBlocks.length)try{
            const batch=await host.html.blocks('<div id="story">'+body+'</div>','#story',{
              baseUrl:site+path,referer:site+path,removeSelectors:['script','style','iframe','ins','#show-more-images']
            });
            validBlocks=batch.filter(b=>b.type==='paragraph'?b.text?.trim():b.type==='image'&&imageOK(b.resource?.url));
          }catch(e){
            if(e.code!=='PARSE_ERROR')throw e;
          }
          if(!validBlocks.length){
            validBlocks=plainChapter(body);
            if(/<img\b/i.test(body))incomplete=true;
          }
        }
        if(!validBlocks.length){
          const reason=!raw?kind:/<img\b/i.test(raw)?'无可用图片':'正文为空';
          diagnostics.push((site===root?'桌面':'移动')+reason+'('+html.length+')');
        }
        if(!validBlocks.length&&site===root){
          unknownDesktop=reasonIsUnknown(kind,raw);
          site=mobile;
          continue;
        }
        if(!validBlocks.length){
          // Both hosts returned unidentified pages. Offer a manual check, never auto-retry.
          if(unknownDesktop&&reasonIsUnknown(kind,raw))
            throw host.error('ACCESS_DENIED','两版均未识别到正文，可能需要验证。点「网页验证」，看到本章正文后再重试。',{verifyUrl:root+path});
          if(!blocks.length)fail('PARSE_ERROR','章节 '+key+'/'+cid+' 未读出内容，'+diagnostics.join('、'));
          incomplete=true;
          break;
        }
        if(blocks.length+validBlocks.length>3000)fail('PARSE_ERROR','章节段落过多，请在原站查看 '+original);
        for(const b of validBlocks)blocks.push(b);
        if(cut.test(raw)||raw.includes('show-more-images'))incomplete=true;
        next=html.match(/(?:var\s+nextpage\s*=|url_next\s*:)\s*["']([^"']+)/)?.[1]||'';
        break;
      }
      const expected=base+'_'+(p+1)+'.html';
      if(incomplete||!(next===expected||next===site+expected))break;
      if(p===4)incomplete=true;
    }
    const noImages=illustrations&&!blocks.some(b=>b.type==='image');
    if(incomplete||noImages){
      blocks.unshift({type:'paragraph',text:noImages?'【部分预览】原站未提供可直接读取的插图，以下仅显示可用文字。':'【部分预览】网站未返回完整章节，原文地址见末尾。'});
      blocks.push({type:'paragraph',text:'请复制到浏览器查看原文：'+original});
    }
    return {kind:'novel',blocks};
  }
  const challengeKey='lin_search_query_51';
  let pendingQuery='';
  async function verificationQuery(){
    let q=pendingQuery;
    try{q=await host.cache.get(challengeKey)||q}catch{}
    return typeof q==='string'&&q.length>0&&q.length<=120?q:'魔法';
  }
  async function loginUi(){
    const url=root+'/S6/?searchkey='+encodeURIComponent(await verificationQuery());
    return {webLoginUrl:url,webLoginDesktopUrl:url,captureWebCookies:true,
      cookieProbeUrls:[root+'/S6/',home],
      tips:'搜索验证无需输入账号密码。请填写原站图片验证码并提交，看到搜索结果后再同步会话。若已显示结果，直接同步即可。'};
  }
  // This profile represents search access, not membership of the site.
  async function profile(){
    try{
      await catalogue({query:await verificationQuery()});
      return {loggedIn:true,nickname:'搜索已验证'};
    }catch(e){
      if(e.code==='CAPTCHA_REQUIRED')return {loggedIn:false};
      throw e;
    }
  }
  async function search(input){
    const q=clean(input.query);
    if(!q||q.startsWith('#')||q.startsWith('https://'))return catalogue(input);
    const key='lin51_'+(input.page||1)+'_'+encodeURIComponent(q);
    if(key.length<=120){
      try{
        const hit=JSON.parse(await host.cache.get(key));
        if(hit?.items?.length)return hit;
      }catch{}
    }
    try{
      const result=await catalogue(input);
      if(result.items.length&&key.length<=120){
        try{await host.cache.set(key,JSON.stringify(result),{ttlMs:300000})}catch{}
      }
      return result;
    }catch(e){
      if(e.code==='CAPTCHA_REQUIRED'&&q.length<=120){
        pendingQuery=q;
        try{await host.cache.set(challengeKey,q,{ttlMs:600000})}catch{}
      }
      throw e;
    }
  }
  return {loginUi,profile,latest:catalogue,search,detail,chapters,read,async filters(){return {items:{sort:{title:'榜单',default:'monthvisit',options:sorts}}}}};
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
