    "use strict";

    // ESPN 数据源主机：site.api.espn.com 自 2026-12-03 起在部分网络被 Akamai 边缘节点 403 拦截；
    // site.web.api.espn.com 与 espn.com 网页端同源、API 路径完全一致，改为主用主机，请求失败时自动切换到另一台重试一次。
    const ESPN_HOSTS = ["https://site.web.api.espn.com/apis", "https://site.api.espn.com/apis"];
    const ESPN = ESPN_HOSTS[0];
    const FIFA = "https://api.fifa.com/api/v3";
    const TZ = "Asia/Shanghai";
    const $ = (id) => document.getElementById(id);
    const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
    const FAVORITES_KEY = "matchday-favorite-teams-v1";
    const favoriteTeamIds = new Set((() => { try { const value = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]"); return Array.isArray(value) ? value.map(String) : []; } catch { return []; } })());
    let favoritesOnly = false;
    const isFavoriteTeam = (teamId) => favoriteTeamIds.has(String(teamId || ""));
    const favoriteToggleHTML = (teamId, teamName) => {
      const id = String(teamId || "");
      if (!id) return "";
      const on = isFavoriteTeam(id);
      return `<button class="favorite-star" type="button" data-favorite-team="${esc(id)}" data-favorite-name="${esc(teamName || "球队")}" aria-pressed="${on}" aria-label="${on ? "取消关注" : "关注"}${esc(teamName || "球队")}" title="${on ? "取消关注" : "关注"}">${on ? "★" : "☆"}</button>`;
    };
    function syncFavoriteButtons() {
      document.querySelectorAll("[data-favorite-team]").forEach((button) => {
        const on = isFavoriteTeam(button.dataset.favoriteTeam), name = button.dataset.favoriteName || "球队";
        button.setAttribute("aria-pressed",String(on));
        button.setAttribute("aria-label",`${on ? "取消关注" : "关注"}${name}`);
        button.title = on ? "取消关注" : "关注";
        button.textContent = on ? "★" : "☆";
      });
    }
    function applyFavoritesFilter() {
      document.querySelectorAll("tr[data-team]").forEach((row) => { row.hidden = favoritesOnly && !isFavoriteTeam(row.dataset.team); });
      document.querySelectorAll("[data-match-teams]").forEach((row) => {
        const teams = String(row.dataset.matchTeams || "").split(",").filter(Boolean);
        row.hidden = favoritesOnly && !teams.some(isFavoriteTeam);
      });
      const button = $("favorites-filter");
      if (button) { button.setAttribute("aria-pressed", String(favoritesOnly)); button.textContent = favoritesOnly ? "★ 显示全部球队" : "☆ 仅看关注"; }
      syncFavoriteButtons();
    }
    const TEAM_NAMES = {
      "Arsenal":"阿森纳","Brighton & Hove Albion":"布莱顿","Manchester City":"曼城","Liverpool":"利物浦","AFC Bournemouth":"伯恩茅斯","Brentford":"布伦特福德","Manchester United":"曼联","Tottenham Hotspur":"托特纳姆热刺","Chelsea":"切尔西","Newcastle United":"纽卡斯尔联","Aston Villa":"阿斯顿维拉","Crystal Palace":"水晶宫","Everton":"埃弗顿","Fulham":"富勒姆","West Ham United":"西汉姆联","Nottingham Forest":"诺丁汉森林","Leeds United":"利兹联","Sunderland":"桑德兰","Burnley":"伯恩利","Wolverhampton Wanderers":"狼队","Coventry City":"考文垂","Hull City":"赫尔城","Ipswich Town":"伊普斯维奇","Leicester City":"莱斯特城","Southampton":"南安普顿","Sheffield United":"谢菲尔德联","Norwich City":"诺维奇","Watford":"沃特福德","Middlesbrough":"米德尔斯堡","Wrexham":"雷克瑟姆",
      "Lazio":"拉齐奥","AS Roma":"罗马","Internazionale":"国际米兰","AC Milan":"AC 米兰","Como":"科莫","Juventus":"尤文图斯","Napoli":"那不勒斯","Atalanta":"亚特兰大","Bologna":"博洛尼亚","Sassuolo":"萨索洛","Udinese":"乌迪内斯","Torino":"都灵","Genoa":"热那亚","Cagliari":"卡利亚里","Parma":"帕尔马","Lecce":"莱切","Hellas Verona":"维罗纳","Fiorentina":"佛罗伦萨","Pisa":"比萨","Cremonese":"克雷莫内塞","Frosinone":"弗罗西诺内","Venezia":"威尼斯","Empoli":"恩波利","Monza":"蒙扎","Salernitana":"萨勒尼塔纳","Spezia":"斯佩齐亚",
      "Atlanta Hawks":"亚特兰大老鹰","Boston Celtics":"波士顿凯尔特人","Brooklyn Nets":"布鲁克林篮网","Charlotte Hornets":"夏洛特黄蜂","Chicago Bulls":"芝加哥公牛","Cleveland Cavaliers":"克利夫兰骑士","Detroit Pistons":"底特律活塞","Indiana Pacers":"印第安纳步行者","Miami Heat":"迈阿密热火","Milwaukee Bucks":"密尔沃基雄鹿","New York Knicks":"纽约尼克斯","Orlando Magic":"奥兰多魔术","Philadelphia 76ers":"费城 76 人","Toronto Raptors":"多伦多猛龙","Washington Wizards":"华盛顿奇才","Dallas Mavericks":"达拉斯独行侠","Denver Nuggets":"丹佛掘金","Golden State Warriors":"金州勇士","Houston Rockets":"休斯敦火箭","LA Clippers":"洛杉矶快船","Los Angeles Lakers":"洛杉矶湖人","Memphis Grizzlies":"孟菲斯灰熊","Minnesota Timberwolves":"明尼苏达森林狼","New Orleans Pelicans":"新奥尔良鹈鹕","Oklahoma City Thunder":"俄克拉荷马城雷霆","Phoenix Suns":"菲尼克斯太阳","Portland Trail Blazers":"波特兰开拓者","Sacramento Kings":"萨克拉门托国王","San Antonio Spurs":"圣安东尼奥马刺","Utah Jazz":"犹他爵士",
      "Norway":"挪威","Sweden":"瑞典","Netherlands":"荷兰","Portugal":"葡萄牙","Spain":"西班牙","Morocco":"摩洛哥","China PR":"中国","Fiji":"斐济","Qatar":"卡塔尔","Egypt":"埃及","Panama":"巴拿马","Greece":"希腊","Korea Republic":"韩国","Ecuador":"厄瓜多尔","New Caledonia":"新喀里多尼亚","Uganda":"乌干达","Argentina":"阿根廷","Australia":"澳大利亚","Denmark":"丹麦","Mozambique":"莫桑比克","France":"法国","Saudi Arabia":"沙特阿拉伯","Haiti":"海地","Uruguay":"乌拉圭","Italy":"意大利","Uzbekistan":"乌兹别克斯坦","Côte d’Ivoire":"科特迪瓦","Cote d'Ivoire":"科特迪瓦","Jamaica":"牙买加","Senegal":"塞内加尔","Croatia":"克罗地亚","Tajikistan":"塔吉克斯坦","Cuba":"古巴","Mali":"马里","Belgium":"比利时","New Zealand":"新西兰","Vietnam":"越南","Brazil":"巴西","Republic of Ireland":"爱尔兰","Ireland":"爱尔兰","Costa Rica":"哥斯达黎加","Tanzania":"坦桑尼亚","United States":"美国","USA":"美国","Chile":"智利","Montenegro":"黑山","Algeria":"阿尔及利亚","Mexico":"墨西哥","Venezuela":"委内瑞拉","Cameroon":"喀麦隆","Romania":"罗马尼亚","Japan":"日本","Colombia":"哥伦比亚","Honduras":"洪都拉斯","Serbia":"塞尔维亚","Dominican Republic":"多米尼加共和国","Türkiye":"土耳其","Turkey":"土耳其","Luxembourg":"卢森堡","Switzerland":"瑞士","Austria":"奥地利","Poland":"波兰","Czechia":"捷克","Hungary":"匈牙利","Slovakia":"斯洛伐克","Slovenia":"斯洛文尼亚","Bosnia and Herzegovina":"波黑","North Macedonia":"北马其顿","Bulgaria":"保加利亚","Georgia":"格鲁吉亚","Armenia":"亚美尼亚","Azerbaijan":"阿塞拜疆","Kazakhstan":"哈萨克斯坦","Israel":"以色列","Wales":"威尔士","Scotland":"苏格兰","Northern Ireland":"北爱尔兰","England":"英格兰","Faroe Islands":"法罗群岛","Kosovo":"科索沃","Ghana":"加纳","Nigeria":"尼日利亚","South Africa":"南非","DR Congo":"刚果民主共和国","Zambia":"赞比亚","Angola":"安哥拉","Benin":"贝宁","Burkina Faso":"布基纳法索","Guinea":"几内亚","Gabon":"加蓬","Botswana":"博茨瓦纳","Niger":"尼日尔","Libya":"利比亚","Tunisia":"突尼斯","Jordan":"约旦","Iraq":"伊拉克","UAE":"阿联酋","United Arab Emirates":"阿联酋","Oman":"阿曼","Bahrain":"巴林","Kuwait":"科威特","Lebanon":"黎巴嫩","Syria":"叙利亚","India":"印度","Indonesia":"印度尼西亚","Malaysia":"马来西亚","Thailand":"泰国","Myanmar":"缅甸","Turkmenistan":"土库曼斯坦","Kyrgyzstan":"吉尔吉斯斯坦","Chinese Taipei":"中国台北","Hong Kong, China":"中国香港","Paraguay":"巴拉圭","Peru":"秘鲁","Bolivia":"玻利维亚","Suriname":"苏里南","El Salvador":"萨尔瓦多","Guatemala":"危地马拉","Canada":"加拿大","Panama City":"巴拿马城",
      "Barcelona":"巴塞罗那","Real Madrid":"皇家马德里","Atlético Madrid":"马德里竞技","Real Betis":"皇家贝蒂斯","Real Sociedad":"皇家社会","Sevilla":"塞维利亚","Racing Santander":"桑坦德竞技","Athletic Club":"毕尔巴鄂竞技","Alavés":"阿拉维斯","Villarreal":"比利亚雷亚尔","Espanyol":"西班牙人","Deportivo":"拉科鲁尼亚","Osasuna":"奥萨苏纳","Celta Vigo":"塞尔塔","Levante":"莱万特","Rayo Vallecano":"巴列卡诺","Valencia":"瓦伦西亚","Getafe":"赫塔菲","Elche":"埃尔切","Málaga":"马拉加","Girona":"赫罗纳",
      "Paris Saint-Germain":"巴黎圣日耳曼","Marseille":"马赛","Olympique Marseille":"马赛","Monaco":"摩纳哥","AS Monaco":"摩纳哥","Lille":"里尔","Lyon":"里昂","Olympique Lyonnais":"里昂","Nice":"尼斯","Lens":"朗斯","Rennes":"雷恩","Toulouse":"图卢兹","Nantes":"南特","Strasbourg":"斯特拉斯堡","Brest":"布雷斯特","Le Havre":"勒阿弗尔","Auxerre":"欧塞尔","Angers":"昂热","Lorient":"洛里昂","Metz":"梅斯","Paris FC":"巴黎FC",
      "Bayern München":"拜仁慕尼黑","Bayern Munich":"拜仁慕尼黑","Borussia Dortmund":"多特蒙德","Bayer Leverkusen":"勒沃库森","Eintracht Frankfurt":"法兰克福","RB Leipzig":"RB 莱比锡","VfB Stuttgart":"斯图加特","Stuttgart":"斯图加特","SC Freiburg":"弗赖堡","Freiburg":"弗赖堡","Werder Bremen":"云达不来梅","1. FSV Mainz 05":"美因茨","Mainz 05":"美因茨","FSV Mainz":"美因茨","Mainz":"美因茨","Borussia Mönchengladbach":"门兴格拉德巴赫","Borussia M'gladbach":"门兴格拉德巴赫","VfL Wolfsburg":"沃尔夫斯堡","Wolfsburg":"沃尔夫斯堡","1. FC Union Berlin":"柏林联合","Union Berlin":"柏林联合","FC Augsburg":"奥格斯堡","Augsburg":"奥格斯堡","1899 Hoffenheim":"霍芬海姆","TSG Hoffenheim":"霍芬海姆","Hoffenheim":"霍芬海姆","Hamburger SV":"汉堡","Hamburg":"汉堡","1. FC Köln":"科隆","FC Köln":"科隆","FC St. Pauli":"圣保利","St. Pauli":"圣保利","1. FC Heidenheim":"海登海姆","Heidenheim":"海登海姆",
      "Ajax":"阿贾克斯","PSV Eindhoven":"PSV 埃因霍温","PSV":"PSV 埃因霍温","Feyenoord":"费耶诺德","AZ Alkmaar":"阿尔克马尔","AZ":"阿尔克马尔","FC Twente":"特温特","Twente":"特温特","Utrecht":"乌得勒支","FC Utrecht":"乌得勒支","Go Ahead Eagles":"前进之鹰","NEC Nijmegen":"奈梅亨","NEC":"奈梅亨","Sparta Rotterdam":"鹿特丹斯巴达","Telstar":"泰尔斯达","Zwolle":"兹沃勒","PEC Zwolle":"兹沃勒","Groningen":"格罗宁根","FC Groningen":"格罗宁根","Heracles":"赫拉克勒斯","NAC Breda":"布雷达","Fortuna Sittard":"福图纳锡塔德","Volendam":"沃伦丹","Excelsior":"精英队","Heerenveen":"海伦芬","SC Heerenveen":"海伦芬",
      "Benfica":"本菲卡","FC Porto":"波尔图","Porto":"波尔图","Sporting CP":"葡萄牙体育","Sporting Lisbon":"葡萄牙体育","Braga":"布拉加","SC Braga":"布拉加","Vitória SC":"吉马良斯","Vitoria Guimaraes":"吉马良斯","Moreirense":"莫雷伦斯","Santa Clara":"圣克拉拉","Estoril":"埃什托里尔","Aves":"阿维斯","Tondela":"通德拉","Farense":"法伦斯","Rio Ave":"里奥阿维","Nacional":"国民队","Famalicão":"法马利康","Gil Vicente":"吉尔维森特","Casa Pia":"卡萨皮亚","AVS":"AVS",
      "Club Brugge":"布鲁日","Club Bruges":"布鲁日","Union Saint-Gilloise":"圣吉罗斯联合","Genk":"亨克","Royal Antwerp":"皇家安特卫普","Antwerp":"安特卫普","Anderlecht":"安德莱赫特","Gent":"根特","Standard Liège":"标准列日","Cercle Brugge":"色格拉布鲁日","Mechelen":"梅赫伦","OH Leuven":"鲁汶","Dender":"登德尔","La Louvière":"拉卢维耶尔","Westerlo":"韦斯特洛",
      "Galatasaray":"加拉塔萨雷","Fenerbahçe":"费内巴切","Fenerbahce":"费内巴切","Beşiktaş":"贝西克塔斯","Besiktas":"贝西克塔斯","Trabzonspor":"特拉布宗体育","Göztepe":"居兹特佩","Samsunspor":"萨姆松体育","Kasımpaşa":"卡森柏沙","Rizespor":"里泽体育","Kayserispor":"开塞利体育","Alanyaspor":"阿拉尼亚体育","Antalyaspor":"安塔利亚体育","Konyaspor":"科尼亚体育","Eyüpspor":"埃尤普体育","Başakşehir":"伊斯坦布尔",
      "Olympiacos":"奥林匹亚科斯","Olympiacos FC":"奥林匹亚科斯","Olympiacos Piraeus":"奥林匹亚科斯","PAOK":"塞萨洛尼基PAOK","AEK Athens":"雅典AEK","Panathinaikos":"帕纳辛奈科斯","Aris":"阿里斯","OFI":"OFI克里特","Levadiakos":"莱瓦迪亚科斯","Volos":"沃洛斯","Atromitos":"阿特罗米托斯","Panserraikos":"潘塞拉科斯","Kifisia":"基菲西亚",
      "Copenhagen":"哥本哈根","FC Copenhagen":"哥本哈根","FC København":"哥本哈根","Midtjylland":"中日德兰","Brøndby":"布隆德比","Brondby":"布隆德比","Silkeborg":"锡尔克堡","AGF":"奥胡斯","Randers":"兰讷斯","Fredericia":"腓特烈西亚","Viborg":"维堡","Sønderjyske":"森德里斯克","Vejle":"瓦埃勒","Odense":"欧登塞","Lyngby":"灵比",
      "Slavia Praha":"布拉格斯拉维亚","Slavia Prague":"布拉格斯拉维亚","Viktoria Plzeň":"比尔森胜利","Viktoria Plzen":"比尔森胜利","Sparta Praha":"布拉格斯巴达","Sparta Prague":"布拉格斯巴达","Baník Ostrava":"俄斯特拉发","Sigma Olomouc":"奥洛穆茨","Jablonec":"亚布洛内茨","Mladá Boleslav":"姆拉达博莱斯拉夫","Teplice":"特普利采","Hradec Králové":"赫拉德茨",
      "Rangers":"流浪者","Celtic":"凯尔特人","Aberdeen":"阿伯丁","Heart of Midlothian":"哈茨","Hearts":"哈茨","Hibernian":"希伯尼安","Dundee United":"邓迪联","Motherwell":"马瑟韦尔","Kilmarnock":"基尔马诺克","St Mirren":"圣米伦","Livingston":"利文斯顿","Falkirk":"福尔柯克",
      "Bodo/Glimt":"博多格林特","Bodø/Glimt":"博多格林特","Molde":"莫尔德","Viking":"维京","Brann":"布兰","Rosenborg":"罗森博格","Tromsø":"特罗姆瑟","Sarpsborg 08":"萨尔普斯堡","KFUM Oslo":"奥斯陆KFUM","Fredrikstad":"腓特烈斯塔","HamKam":"哈姆卡姆","Kristiansund":"克里斯蒂安松","Strømsgodset":"斯特罗姆斯哥德塞",
      "Maccabi Tel Aviv":"特拉维夫马卡比","Maccabi Haifa":"海法马卡比","Beitar Jerusalem":"贝塔尔耶路撒冷","Hapoel Tel Aviv":"特拉维夫夏普尔","Hapoel Be'er Sheva":"贝尔谢巴夏普尔","Ashdod":"阿什杜德","Maccabi Netanya":"内坦亚马卡比",
      "Pafos":"帕福斯","AEK Larnaca":"拉纳卡AEK","Apollon Limassol":"阿波罗利马索尔","Omonia Nicosia":"奥莫尼亚","AEL Limassol":"利马索尔AEL","Anorthosis":"阿诺托西斯","Aris Limassol":"阿里斯利马索尔",
      "Qarabağ":"卡拉巴赫","Qarabag":"卡拉巴赫","Qarabağ FK":"卡拉巴赫","Zira":"济拉","Sabah":"萨巴赫","Neftçi":"纳夫奇","Sumqayıt":"苏姆盖特","Turan Tovuz":"图兰托乌兹",
      "Kairat":"凯拉特","Kairat Almaty":"阿拉木图凯拉特","Tobol":"托博尔","Astana":"阿斯塔纳","Yelimay":"叶利迈","Öskemen":"厄斯克门",
      "Crvena zvezda":"贝尔格莱德红星","Red Star Belgrade":"贝尔格莱德红星","Partizan":"贝尔格莱德游击","Vojvodina":"伏伊伏丁那","Čukarički":"丘卡里奇基","TSC":"TSC巴奇卡托波拉","Radnički 1923":"拉德尼基1923","Napredak":"纳普里达克","Spartak Subotica":"苏博蒂察斯巴达克","Novi Pazar":"新帕扎尔","Mladost Lučani":"卢查尼青年","IMT":"IMT贝尔格莱德","Železničar":"铁路工人","OFK Beograd":"OFK贝尔格莱德",
      "Dinamo Zagreb":"萨格勒布迪纳摩","Hajduk Split":"斯普利特战士","Rijeka":"里耶卡","Osijek":"奥西耶克","Varaždin":"瓦拉日丁","Lokomotiva":"火车头","Istra 1961":"伊斯特拉1961","Slaven Belupo":"斯拉文贝卢波","Vukovar":"武科瓦尔","Croatia Zmijavci":"兹米亚夫奇",
      "Shakhtar Donetsk":"顿涅茨克矿工","Dynamo Kyiv":"基辅迪纳摩","LNZ Cherkasy":"切尔卡瑟LNZ","Kolos Kovalivka":"科洛斯","Veres Rivne":"韦雷斯","Karpaty Lviv":"喀尔巴阡","Polessya":"波列西耶","Kryvbas":"克里夫巴斯","Obolon":"奥博隆","Cherkasy":"切尔卡瑟",
      "Legia Warszawa":"华沙莱吉亚","Raków Częstochowa":"拉库夫","Motor Lublin":"卢布林发动机","Cracovia":"克拉科维亚","Lech Poznań":"波兹南莱赫","Lechia Gdańsk":"格但斯克莱吉亚","Górnik Zabrze":"扎布热矿工","Jagiellonia":"亚盖隆尼亚","Pogoń Szczecin":"什切青波贡","Widzew Łódź":"维德zew罗兹","Warta Poznań":"波兹南瓦尔塔","Piast Gliwice":"格利维采皮亚斯特","Zagłębie Lubin":"卢宾扎格莱比","Arka Gdynia":"格丁尼亚阿尔卡",
      "FCSB":"布加勒斯特星","Steaua București":"布加勒斯特星","Rapid București":"布加勒斯特快速","Universitatea Craiova":"克拉约瓦大学","CFR Cluj":"克卢日","Botoşani":"博托沙尼","Farul":"法鲁尔","Sepsi":"瑟普西","Oțelul":"加拉茨钢铁","Petrolul":"普洛耶什蒂石油","Hermannstadt":"赫尔曼施塔特","Dinamo București":"布加勒斯特迪纳摩",
      "Ferencvaros":"费伦茨瓦罗斯","Ferencváros":"费伦茨瓦罗斯","Újpest":"新佩斯","Kisvárda":"基什瓦尔达","Paks":"包克什","Diósgyőr":"迪欧斯哲尔","Zalaegerszeg":"佐洛埃格塞格","Győri ETO":"杰尔ETO","MTK Budapest":"布达佩斯MTK","Debrecen":"德布勒森","Fehérvár":"费赫尔瓦尔",
      "Malmö":"马尔默","Malmö FF":"马尔默","Hammarby":"哈马比","Djurgården":"尤尔加登","AIK":"索尔纳AIK","IFK Göteborg":"哥德堡","Elfsborg":"埃尔夫斯堡","Mjällby":"谢莱夫特奥","Norrköping":"诺尔雪平","Halmstad":"哈尔姆斯塔德","Värnamo":"瓦尔纳莫","Degerfors":"德格福斯","Sirius":"天狼星","Hacken":"赫根","BK Häcken":"赫根",
      "Young Boys":"伯尔尼年轻人","Basel":"巴塞尔","Servette":"塞尔维特","Lugano":"卢加诺","St. Gallen":"圣加仑","Zürich":"苏黎世","FC Zürich":"苏黎世","Luzern":"卢塞恩","Sion":"锡永","Winterthur":"温特图尔","Lausanne":"洛桑","Lausanne-Sport":"洛桑体育","Thun":"图恩",
      "Slovan Bratislava":"布拉迪斯拉发斯洛万","Spartak Trnava":"特尔纳瓦斯巴达","Žilina":"日利纳","AS Trenčín":"特伦钦","Dunajská Streda":"多瑙斯特雷达","Ružomberok":"鲁容贝罗克","Košice":"科希策","Podbrezová":"波德布雷佐瓦","Michalovce":"米哈洛夫采","Zlaté Moravce":"兹拉特莫拉夫采",
      "SK Rapid Wien":"维也纳快速","Rapid Wien":"维也纳快速","Austria Wien":"奥地利维也纳","Sturm Graz":"格拉茨风暴","Salzburg":"萨尔茨堡红牛","RB Salzburg":"萨尔茨堡红牛","WSG Tirol":"蒂罗尔","Wolfsberger AC":"沃尔夫斯贝格","Hartberg":"哈特贝格","Altach":"阿尔塔赫","Austria Lustenau":"卢斯特瑙","Blau-Weiß Linz":"林茨蓝白","Ried":"里德",
      "Zrinjski":"兹林斯基","Zrinjski Mostar":"兹林斯基","Sarajevo":"萨拉热窝","Željezničar":"泽列兹尼察","Borac Banja Luka":"巴尼亚卢卡战士","Velež":"韦莱兹","Sloboda Tuzla":"图兹拉斯洛博达","Igman Konjic":"伊格曼","Široki Brijeg":"希罗基布里耶格","Posušje":"波苏什耶",
      "Shkendija":"斯肯迪亚","Shkëndija":"斯肯迪亚","Vardar":"瓦尔达尔","Sileks":"西莱克斯","Akademija Pandev":"潘德夫学院","Rabotnički":"工人队","Struga":"斯特鲁加","Tikvesh":"蒂克韦什","Gostivar":"戈斯蒂瓦尔","Skopje":"斯科普里",
      "Drita":"德里塔","Ballkani":"巴尔卡尼","Prishtina":"普里什蒂纳","Llapi":"拉皮","Dukagjini":"杜卡吉尼","Feronikeli":"费罗尼科利","Malisheva":"马利舍瓦","Trepça":"特雷普察",
      "Dinamo Minsk":"明斯克迪纳摩","BATE":"巴特","Torpedo-BelAZ":"明斯克拖拉机","Shakhtyor Soligorsk":"索利戈尔斯克矿工","Energetik-BGU":"能源大学","Isloch":"伊斯洛奇","Neman Grodno":"格罗德诺涅曼","Vitebsk":"维捷布斯克",
      "Lincoln Red Imps":"林肯红魔","Europa Point":"欧罗巴角","St Joseph's":"圣约瑟夫","Mons Calpe":"蒙斯卡尔普","Bruno's Magpies":"布鲁诺喜鹊","College 1975":"1975学院",
      "Tre Fiori":"三菲奥里","Tre Penne":"三佩纳","La Fiorita":"拉菲奥里塔","Folgore":"福尔戈雷","Cosmos":"科斯莫斯","Pennarossa":"佩纳罗萨","Domagnano":"多马尼亚诺","Faetano":"法埃塔诺",
      "Santa Coloma":"圣科洛马","Inter Club d'Escaldes":"埃斯卡尔德斯","Atlètic d'Escaldes":"埃斯卡尔德斯竞技","Pas de la Casa":"卡斯之家","Ordino":"奥尔迪诺","Extremenya":"极限人","Carroi":"卡罗伊","Atletic Club d'Escaldes":"埃斯卡尔德斯竞技",
      "Differdange":"迪费丹热","Fola Esch":"埃施福拉","Racing FC Union Luxembourg":"卢森堡联合竞技","Progrès Niederkorn":"下科尔恩前进","Swift Hesperange":"埃斯佩朗日快车","Pétange":"佩唐热","UNA Strassen":"斯特拉森UNA","Wiltz 71":"维尔茨71","Marisca Mersch":"梅尔施","Mondercange":"蒙代康日","Esch Belval":"贝尔瓦尔","Bettembourg":"贝滕堡",
      "Levadia":"利瓦迪亚","Flora Tallinn":"塔林弗洛拉","Paide":"派德","Nõmme Kalju":"卡尤","Tallinna Kalev":"塔林卡列夫","Tulevik":"图莱维克","Vaprus":"瓦普鲁斯","Harju":"哈尔尤","Tartu Tammeka":"塔尔图塔梅卡","Trans Narva":"纳尔瓦",
      "Riga FC":"里加FC","Riga United":"里加联","RFS":"里加足球学校","Valmiera":"瓦尔米耶拉","Daugavpils":"陶格夫匹尔斯","Jelgava":"叶尔加瓦","BFC Daugavpils":"陶格夫匹尔斯BFC","Tukums":"图库姆斯","Liepāja":"利耶帕亚","Auda":"奥达",
      "Panevėžys":"帕内韦日斯","Žalgiris":"萨格勒布","Kauno Žalgiris":"考纳斯萨吉里斯","Sūduva":"苏杜瓦","Džiugas":"久加斯","Bangā":"邦加","Hegelmann":"黑格尔曼","FA Šiauliai":"希奥利艾FA","Riteriai":"骑士队","Jonava":"约纳瓦",
      "Ararat-Armenia":"亚拉拉特亚美尼亚","Pyunik":"皮尤尼克","Noah":"诺亚FC","Alashkert":"阿拉什克特","Urartu":"乌拉尔图","Van":"凡城","West Armenia":"西亚美尼亚","Ararat":"亚拉拉特",
      "Dila Gori":"哥里迪拉","Dinamo Tbilisi":"第比利斯迪纳摩","Dinamo Batumi":"巴统迪纳摩","Saburtalo":"萨布塔洛","Torpedo Kutaisi":"库塔伊西鱼雷","Samgurali":"萨姆古拉利","Gagra":"加格拉","Kolkheti":"科尔基提","Sioni":"锡奥尼","Telavi":"泰拉维","Iberia 1999":"伊比利亚1999",
      "Inter Club":"国际俱乐部","The New Saints":"新圣徒","TNS":"新圣徒","Connah's Quay":"康纳斯码头","Bala Town":"巴拉镇","Caernarfon":"卡那封","Haverfordwest":"哈弗福德韦斯特","Barry Town United":"巴里镇联","Cardiff Metropolitan":"卡迪夫都会","Pontypridd":"庞蒂普里德","Briton Ferry":"布里顿费里","Newtown":"纽敦",
      "Milsami":"米尔萨米","Sfîntul Gheorghe":"圣乔治","Petrocub":"彼得罗库布","Zimbru":"基希讷乌城","Speranța":"斯佩兰察",      "Dacia Buiucani":"布尤卡尼达契亚","Bălți":"贝尔齐","Flores":"弗洛雷什蒂",
      "Germany":"德国","Czechia":"捷克","Ivory Coast":"科特迪瓦","Algeria":"阿尔及利亚","Mali":"马里",
      // ESPN 榜单 / 对阵中出现的变体拼写与未收录球队（2026-12-11 核对五大联赛 + 欧冠/欧联全量榜）
      "SV Elversberg":"埃弗斯贝格","Hamburg SV":"汉堡","FC Cologne":"科隆","SC Paderborn 07":"帕德博恩","Schalke 04":"沙尔克 04",
      "Stade Rennais":"雷恩","Le Mans":"勒芒","AJ Auxerre":"欧塞尔","Troyes":"特鲁瓦","Le Havre AC":"勒阿弗尔",
      "LASK Linz":"林茨LASK","Viking FK":"维京","Feyenoord Rotterdam":"费耶诺德","Sabah FK":"萨巴赫",
      "Union St.-Gilloise":"圣吉罗斯联合","Levski Sofia":"索菲亚列夫斯基","Torreense":"托里伦斯","NK Celje":"NK 采列","OFI Crete":"OFI克里特",
      "Jagiellonia Bialystok":"亚盖隆尼亚","Lech Poznan":"波兹南莱赫","SK Sturm Graz":"格拉茨风暴","Lillestrom":"利勒斯特罗姆","Hapoel Be'er":"贝尔谢巴夏普尔"
    };
    const zh = (name) => TEAM_NAMES[name] || name || "—";
    // NBA 固定观赛入口：固定放在「今日对阵」面板下方，不再按场次条件显示。
    // 正式链接确定后在此数组填入 { label:"平台名", url:"https://…" } 即可，可填多个；为空时显示虚线占位。
    const NBA_WATCH_LINKS = [{ label: "CCTV5 直播", url: "https://tv.cctv.com/live/cctv5/" }];
    function renderNBAWatch() {
      const box = $("nba-watch");
      const links = NBA_WATCH_LINKS.map((item) => `<a class="watch-link" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="打开${esc(item.label)}观赛平台（新窗口）">${esc(item.label)}</a>`).join("");
      if (links) { box.classList.remove("pending"); box.innerHTML = `<span class="watch-label">观赛入口</span>${links}`; }
      else { box.classList.add("pending"); box.innerHTML = `<span class="watch-label">观赛入口</span><span class="watch-link pending">链接待提供</span>`; }
      box.hidden = false;
    }
    renderNBAWatch();
    const ESPN_SITE = "https://site.web.api.espn.com/apis/site/v2/sports/basketball/nba";
    // NBA 官方 2026-07-01 公布的 2026-27 赛季薪资标准（美元）
    const NBA_CAPS = { cap:164961000, tax:200428000, apron1:209015000, apron2:221686000, min:148465000, note:"NBA 官方公布（2026-07-01）" };
