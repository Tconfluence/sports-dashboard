    // NBA 2026-27 赛季球员薪资公开数据快照（527 人，含双向合同），key 为球员名 slug。
    // 来源：nbasalaries.com 公开薪资页（核实于 2026-12-06）；用于补全 ESPN 合同接口缺失的工资并核算球队工资总额。
    // 更新方法：重新抓取该站各分页，按 "slug 工资" 逐行更新本表即可。
    const NBA_SALARY_SNAPSHOT = {
      verifiedAt: "2026-12-06",
      source: "nbasalaries.com",
      data: {
      "aaron-gordon":31978037,"aaron-nesmith":11000000,"aaron-wiggins":8831776,"ace-bailey":9523080,
      "aday-mara":5791680,"adem-bona":2296271,"adou-thiero":2150917,"aj-dybantsa":14748000,
      "aj-green":10044644,"aj-johnson":3237120,"ajay-mitchell":2850000,"al-horford":6822000,
      "alex-caruso":19550160,"alex-karaban":2948280,"alex-morales":678882,"alex-sarr":12370680,
      "alijah-martin":2185116,"allen-graves":4065720,"alperen-sengun":35642202,"alpha-diallo":1357763,
      "amari-williams":679042,"amen-thompson":12258609,"andre-drummond":3876529,"andrew-nembhard":19550160,
      "andrew-wiggins":30169644,"anfernee-simons":6000000,"anthony-black":10106316,"anthony-davis":58456566,
      "anthony-edwards":48924624,"anthony-gill":3066143,"ariel-hukporti":3400000,"arthur-kaluma":678882,
      "asa-newell":3399480,"ausar-thompson":11117925,"austin-reaves":41240250,"ayo-dosunmu":19310345,
      "baba-miller":1705630,"bam-adebayo":49488300,"baylor-scheierman":2744040,"ben-saraf":3028560,
      "ben-sheppard":5031669,"ben-simmons":3524115,"bennedict-mathurin":7804878,"bennett-stirtz":4717320,
      "bilal-coulibaly":9240012,"bobby-portis-jr":14521414,"bogdan-bogdanovic":3524115,"bogoljub-markovic":1357763,
      "bones-hyland":2845883,"braden-smith":678882,"bradley-beal":6424800,"branden-carlson":2449421,
      "brandin-podziemski":5679459,"brandon-ingram":40000000,"brandon-miller":15104626,"brandon-williams":2625627,
      "brayden-burries":6417360,"brice-sensabaugh":4862237,"bronny-james":2296271,"brook-lopez":9187500,
      "brooks-barnhizer":678882,"bruce-thornton":1357763,"bryce-hopkins":678882,"bryce-mcgowens":2584539,
      "bub-carrington":4900560,"buddy-hield":9658536,"cade-cunningham":50105628,"caleb-love":678882,
      "caleb-martin":8963901,"caleb-wilson":10683720,"cam-christie":678882,"cam-spencer":2411090,
      "cam-thomas":2175301,"cam-whitmore":678882,"cameron-boozer":11849760,"cameron-carr":3315360,
      "cameron-johnson":22500000,"caris-levert":14809200,"carson-cooper":596948,"carter-bryant":5145360,
      "cason-wallace":7420806,"cedric-coward":6001080,"chaney-johnson":679042,"charles-bassey":2845883,
      "chaz-lanier":2150917,"chet-holmgren":41240250,"chris-cenac-jr":2988120,"chris-manon":678882,
      "chris-youngblood":678882,"christian-anderson":4257480,"christian-braun":21551726,"cj-mccollum":21000000,
      "clint-capela":7035000,"coby-white":26811593,"cody-williams":6015600,"colin-castleton":678882,
      "collin-gillespie":10714286,"collin-murray-boyles":6649560,"collin-sexton":9366000,"cooper-flagg":14517480,
      "corey-kispert":13975000,"cormac-ryan":678882,"craig-porter-jr":2406205,"daeqwon-plowden":2449421,
      "dailyn-swain":4965480,"dalton-knecht":667177,"damian-lillard":13398000,"daniel-gafford":17263584,
      "daniss-jenkins":4000000,"danny-wolf":2941440,"darius-acuff-jr":8021640,"darius-garland":42166510,
      "daron-holmes-ii":3372120,"darryn-peterson":13195320,"david-jones-garcia":678882,"davion-mitchell":12400000,
      "dayron-sharpe":10000000,"deaaron-fox":49488300,"dean-wade":9000000,"deandre-ayton":8104000,
      "deandre-hunter":24910714,"deandre-jordan":3876529,"deanthony-melton":6064000,"dejounte-murray":28767536,
      "demar-derozan":3876529,"deni-avdija":13125000,"dennis-schroder":14809200,"dereck-lively-ii":7239131,
      "derik-queen":5416080,"derrick-jones-jr":10476190,"derrick-white":28458000,"desmond-bane":39446090,
      "devin-booker":57078728,"devin-carter":678882,"devin-vassell":27000000,"dillon-brooks":19992727,
      "dillon-mitchell":678882,"domantas-sabonis":45472000,"dominick-barlow":3415000,"donovan-clingan":7519920,
      "donovan-mitchell":50105628,"donte-divincenzo":12535000,"dorian-finney-smith":13335000,"drake-powell":3540600,
      "draymond-green":27678571,"drew-timme":678882,"dru-smith":2584539,"duncan-robinson":15992957,
      "duop-reath":678882,"dylan-cardwell":2150917,"dylan-harper":12989040,"dyson-daniels":25000000,
      "ebuka-okorie":4481280,"egor-demin":7233720,"elijah-harkless":678882,"emanuel-sharp":1357763,
      "ernest-udeh-jr":678882,"ernest-udeh-jr-2":678882,"evan-mobley":50105628,"felix-okpara":678882,
      "franz-wagner":41754690,"fred-vanvleet":25000000,"gabe-vincent":2644229,"gary-payton-ii":3876529,
      "gary-trent-jr":15200000,"georges-niang":3876529,"gg-jackson":2406205,"giannis-antetokounmpo":58456566,
      "goga-bitadze":7608696,"gradey-dick":7131511,"graham-ike":678882,"grant-nelson":678882,
      "grant-williams":14265750,"grayson-allen":18125000,"gui-santos":4629630,"hannes-steinbach":5227200,
      "harrison-barnes":8000000,"harrison-ingram":678882,"henri-veesaar":1357763,"herbert-jones":14898786,
      "hugo-gonzalez":2923560,"immanuel-quickley":32500000,"isaac-jones":678882,"isaac-okoro":11814814,
      "isaiah-collier":2763960,"isaiah-crawford":2449421,"isaiah-evans":1357763,"isaiah-hartenstein":23148148,
      "isaiah-jackson":7000000,"isaiah-joe":11323006,"isaiah-stewart":15000000,"ivica-zubac":19550160,
      "izaiyah-nelson":678882,"ja-morant":42166510,"jabari-smith-jr":23643411,"jabari-walker":2584539,
      "jaden-akins":678882,"jaden-bradley":1357763,"jaden-hardy":6000000,"jaden-mcdaniels":26200000,
      "jaesean-tate":3066143,"jahmai-mashack":678882,"jaime-jaquez-jr":5939141,"jake-laravia":6000000,
      "jakob-poeltl":19500000,"jakobe-walter":3811800,"jakobi-gillespie":678882,"jalen-brunson":37739521,
      "jalen-duren":40160643,"jalen-green":36000000,"jalen-johnson":30000000,"jalen-pickett":678882,
      "jalen-slawson":678882,"jalen-smith":9428571,"jalen-suggs":32400000,"jalen-williams":41240250,
      "jalen-wilson":678882,"jamal-cain":2584539,"jamal-murray":50105628,"jamal-shead":2296271,
      "jamaree-bouyea":2584539,"james-harden":30647619,"james-wiseman":3066143,"jamir-watkins":678882,
      "jamison-battle":2296271,"jarace-walker":8478542,"jared-mccain":4422600,"jaren-jackson-jr":49000000,
      "jaron-pierre-jr":678882,"jarred-vanderbilt":12428571,"jarrett-allen":28000000,"jase-richardson":3132360,
      "javon-small":678882,"javonte-green":3943679,"jaxson-hayes":6000000,"jay-huff":2667944,
      "jayden-quaintance":3902760,"jaylen-brown":57078728,"jaylen-clark":3086420,"jaylen-wells":2296271,
      "jaylin-sellers":678882,"jaylin-williams":7774648,"jaylon-tyson":3658560,"jayson-kent":678882,
      "jayson-tatum":58456566,"jerami-grant":34206898,"jeremiah-fears":7896240,"jericho-sims":2801346,
      "jett-howard":678882,"jevon-carter":3506659,"jimmy-butler":56832773,"joan-beringer":4411200,
      "jock-landale":14100000,"joel-embiid":57985752,"john-collins":17000000,"john-tonje":678882,
      "johni-broome":589145,"johnny-furphy":2296271,"jonas-aidoo":569637,"jonathan-isaac":3524115,
      "jonathan-kuminga":6064000,"jonathan-mogbo":678882,"jordan-clarkson":3876529,"jordan-goodwin":5864198,
      "jordan-hawkins":678882,"jordan-mclaughlin":3286399,"jordan-miller":5300000,"jordan-poole":34044642,
      "jordan-walsh":2406205,"jose-alvarado":4439656,"josh-dix":678882,"josh-giddey":25000000,
      "josh-green":14679012,"josh-hart":20923760,"josh-minott":4500000,"josh-okogie":6000000,
      "joshua-jefferson":2969520,"jrue-holiday":34800000,"julian-champagnie":15350000,"julian-phillips":678882,
      "julian-reese":678882,"julian-strawther":4826931,"julius-randle":33333334,"justin-champagnie":2667944,
      "justin-edwards":2411090,"jusuf-nurkic":11458333,"kam-jones":678882,"karim-lopez":3746760,
      "karl-anthony-towns":57078728,"karlo-matkovic":2296271,"kasparas-jakucionis":3841680,"kawhi-leonard":50300000,
      "keaton-wagler":9674760,"keegan-murray":24137936,"keldon-johnson":17500000,"kelel-ware":4654920,
      "kelly-oubre-jr":8050000,"kenrich-williams":5000000,"kentavious-caldwell-pope":3876529,"keon-ellis":9000000,
      "keshad-johnson":678882,"kevin-durant":43902439,"kevin-huerter":9507042,"kevin-mccullar-jr":616456,
      "kevin-porter-jr":2431769,"kevon-looney":3876529,"keyonte-george":6563925,"khalifa-diop":1357763,
      "khaman-maluach":6316680,"khris-middleton":5591122,"kingston-flemings":7348680,"klay-thompson":5600000,
      "koa-peat":2926800,"kobe-brown":678882,"kobe-bufkin":663276,"kobe-sanders":2622139,
      "kon-knueppel":10516560,"kris-dunn":5684800,"kris-murray":5315004,"kristaps-porzingis":20000000,
      "kylan-boswell":678882,"kyle-anderson":3876529,"kyle-filipowski":3000000,"kyle-kuzma":19431819,
      "kyrie-irving":39491282,"kyshawn-george":3108000,"labaron-philon":3597120,"lamelo-ball":40770520,
      "landry-shamet":5490967,"larry-nance-jr":3876529,"lauri-markkanen":46113154,"leaky-black":678882,
      "lebron-james":3876529,"leonard-miller":2406205,"liam-mcneeley":2902080,"lj-cryer":678882,
      "luguentz-dort":17722222,"luka-doncic":49488300,"luka-garza":2801346,"luke-kennard":6064000,
      "luke-kornet":10450000,"malachi-smith":678882,"malevy-leons":678882,"malik-dia":678882,
      "malik-monk":20190035,"maliq-brown":678882,"marcus-sasser":5198983,"marcus-smart":6064000,
      "mario-hezonja":2845883,"mark-williams":11728395,"marvin-bagley-iii":3506659,"mason-plumlee":3386393,
      "matas-buzelis":5715360,"matisse-thybulle":3286399,"max-christie":8285714,"max-strus":16660836,
      "maxime-raynaud":2150918,"meleek-thomas":1357763,"micah-peavy":663276,"micah-potter":2801346,
      "michael-ajayi":678882,"michael-porter-jr":40806150,"mikal-bridges":33482145,"mike-conley":3876529,
      "mikel-brown-jr":8787000,"miles-bridges":22826087,"miles-mcbride":3956523,"mitchell-robinson":15044000,
      "mo-bamba":3506659,"mohamed-diawara":2622139,"morez-johnson":6754800,"moritz-wagner":9000000,
      "moses-moody":12500000,"mouhamed-gueye":2406205,"moussa-cisse":2185116,"moussa-diabate":2461462,
      "myles-turner":26584164,"myron-gardner":2584539,"naeqwan-tomlin":2411090,"naji-marshall":9428571,
      "nate-ament":5502000,"nate-bittle":678882,"naz-reid":23275862,"neemias-queta":2667944,
      "nic-claxton":23147727,"nick-martinelli":678882,"nick-richards":3066143,"nickeil-alexander-walker":14403710,
      "nikola-jokic":59033114,"nikola-jovic":16200000,"nikola-topic":5429760,"nikola-vucevic":3876529,
      "nique-clifford":3263400,"noa-essengue":5701200,"noah-clowney":5414034,"noah-penda":2150917,
      "nolan-traore":4002000,"norchad-omier":612554,"norman-powell":21500000,"obi-toppin":15000000,
      "og-anunoby":42500000,"olivier-maxence-prosper":2497812,"onyeka-okongwu":16100000,"oscar-tshiebwe":678882,
      "oso-ighodaro":2296271,"ousmane-dieng":5750000,"pacome-dadiet":2983680,"paolo-banchero":41240250,
      "pascal-siakam":48924624,"pat-spencer":678882,"patrick-williams":18000000,"paul-george":54126380,
      "paul-reed":5602689,"payton-pritchard":7767857,"pelle-larsson":2296271,"pete-nance":678882,
      "peyton-watson":20465116,"pj-hall":678882,"pj-washington":19813044,"precious-achiuwa":5477000,
      "quadir-copeland":678882,"quentin-grimes":13953489,"quenton-jackson":2584539,"quinten-post":9000000,
      "rafael-castro":573538,"rasheer-fleming":2150917,"rayan-rupert":678882,"rayj-dennis":678882,
      "reece-beekman":678882,"reed-sheppard":11108880,"richie-saunders":608653,"rj-barrett":29616071,
      "robert-williams-iii":14000000,"rocco-zikarsky":678882,"ron-harper-jr":3150752,"ronald-holland-ii":9069600,
      "royce-oneale":10875000,"rudy-gobert":36500000,"rui-hachimura":14000000,"ryan-conwell":1357763,
      "ryan-dunn":2784240,"ryan-kalkbrenner":2411090,"ryan-nembhard":678882,"ryan-rollins":4000000,
      "saddiq-bey":6440678,"sam-hauser":10848215,"sam-merrill":9160715,"sandro-mamukelashvili":13000000,
      "santi-aldama":17007043,"scoot-henderson":13585523,"scottie-barnes":41754690,"scotty-pippen-jr":2461462,
      "sean-pedulla":667177,"sergio-de-larrea":3182280,"shaedon-sharpe":20089287,"shai-gilgeous-alexander":40806150,
      "sidy-cissoko":2497812,"simone-fontecchio":2625627,"sion-james":2411090,"spencer-jones":6000000,
      "stephen-curry":62587158,"stephon-castle":10015920,"steven-adams":13000000,"svi-mykhailiuk":3850000,
      "tacko-fall":678882,"tari-eason":14053356,"tarik-biberovic":3000000,"tarris-reed-jr":3076920,
      "taurean-prince":3815861,"taylor-hendricks":7805900,"terance-mann":15500000,"terrence-shannon-jr":2801640,
      "thomas-bryant":3524115,"thomas-sorber":4887720,"tidjane-salaun":8237880,"tim-hardaway-jr":6065000,
      "tj-mcconnell":11000000,"tobe-awaka":678882,"tobi-lawal":678882,"tobias-harris":15044000,
      "tolu-smith":2411090,"toumani-camara":18080358,"trae-young":49488300,"trayce-jackson-davis":2406205,
      "tre-donaldson":678882,"tre-johnson":8649600,"tre-jones":8000000,"tre-mann":8000000,
      "trendon-watford":2845883,"trevon-brazile":1357763,"trey-lyles":3876529,"trey-murphy-iii":27000000,
      "tristan-da-silva":3991200,"tristan-vukcevic":3000000,"ty-jerome":9220050,"tyler-bilodeau":678882,
      "tyler-herro":33000000,"tyler-kolek":2296271,"tyler-nickel":678882,"tyrese-haliburton":48924624,
      "tyrese-maxey":40770520,"tyrese-proctor":2150917,"tyus-jones":3876529,"ugonna-onyenso":678882,
      "victor-wembanyama":16868246,"vit-krejci":2667944,"vj-edgecombe":11663880,"vladislav-goldin":678882,
      "walker-kessler":30108821,"walter-clayton-jr":674980,"wendell-carter-jr":18102000,"will-richard":2150917,
      "will-riley":3688320,"yang-hansen":4643520,"yanic-konan-niederhauser":2880960,"yaxel-lendeborg":6096240,
      "yves-missi":3512760,"zaccharie-risacher":13826040,"zach-collins":8500000,"zach-edey":6332760,
      "zach-lavine":48967380,"zack-austin":565735,"zeke-nnaji":7466667,"ziaire-williams":2845883,
      "zion-williamson":42166510,"zuby-ejiofor":3453360,"zyon-pullin":678882
      }
    };
    const NBA_TEAM_INDEX = {};
    const logo = (url, name, className = "") => url ? `<img class="${className}" src="${esc(url)}" alt="${esc(name)}" loading="lazy" onerror="this.style.visibility='hidden'">` : "";
    const localized = (items) => (items || []).find((x) => /^en/i.test(x.Locale || ""))?.Description || items?.[0]?.Description || "";
    const stat = (entry, name, fallback = "—") => {
      const item = (entry?.stats || []).find((x) => x.name === name);
      return item ? (item.displayValue ?? item.value ?? fallback) : fallback;
    };
    const numericStat = (entry, name) => Number((entry?.stats || []).find((x) => x.name === name)?.value || 0);
    const beijingYearMonth = () => { const key = dateKey(); return { year:Number(key.slice(0,4)), month:Number(key.slice(4,6)) }; };
    const footballSeason = () => { const {year,month} = beijingYearMonth(); return month >= 6 ? year : year - 1; };
    const nbaSeason = () => { const {year,month} = beijingYearMonth(); return month >= 9 ? year + 1 : year; };
    const dateKey = (date = new Date()) => {
      const parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year:"numeric", month:"2-digit", day:"2-digit" }).formatToParts(date);
      const get = (type) => parts.find((x) => x.type === type)?.value;
      return `${get("year")}${get("month")}${get("day")}`;
    };
    const shiftDateKey = (key, days) => {
      const date = new Date(`${key.slice(0,4)}-${key.slice(4,6)}-${key.slice(6,8)}T00:00:00Z`);
      date.setUTCDate(date.getUTCDate() + days);
      return date.toISOString().slice(0,10).replaceAll("-", "");
    };
    const prettyDateKey = (key) => `${key.slice(0,4)} 年 ${Number(key.slice(4,6))} 月 ${Number(key.slice(6,8))} 日`;
    const dateKeyISO = (key) => `${key.slice(0,4)}-${key.slice(4,6)}-${key.slice(6,8)}`;
    const snapshotAgeDays = (isoDate) => {
      if (!isoDate) return null;
      const today = dateKey();
      const todayUTC = Date.UTC(Number(today.slice(0,4)), Number(today.slice(4,6)) - 1, Number(today.slice(6,8)));
      const snapshotUTC = Date.parse(`${isoDate}T00:00:00Z`);
      return Number.isFinite(snapshotUTC) ? Math.max(0, Math.floor((todayUTC - snapshotUTC) / 86400000)) : null;
    };
    const snapshotAgeLabel = (isoDate) => {
      const age = snapshotAgeDays(isoDate);
      return age == null ? "核实日期未知" : `${isoDate} 核实 · ${age} 天前`;
    };
    const formatTime = (iso, withYear = false) => {
      if (!iso) return "—";
      return new Intl.DateTimeFormat("zh-CN", { timeZone: TZ, year: withYear ? "numeric" : undefined, month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", hour12:false }).format(new Date(iso)).replaceAll("/", ".");
    };
    const formatShortDay = (iso) => new Intl.DateTimeFormat("zh-CN", { timeZone: TZ, month:"2-digit", day:"2-digit", weekday:"short" }).format(new Date(iso));
