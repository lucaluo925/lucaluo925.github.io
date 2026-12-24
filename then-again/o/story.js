// One engine for all nine object pages. Each page sets <body data-id="...">.
import * as THREE from '../lib/three/three.module.min.js';
import { buildModel, envFor, rbox, hole, ramp, ease } from './models.js';
import { bar, foot, music, embed, embedInit, reveal, compare, dragScroll } from './chrome.js?v=48';

const C='https://commons.wikimedia.org/wiki/File:';
const ORDER=['console','camera','tomorrow','television','flying-car','record','instant','flip-phone','walkman'];
// darkroom presets each object hands over, with the preset's own note from the darkroom
const LOOK={
 '1985':['1985','VHS tape','A VHS tape kept about 250 lines of detail across the picture and far less for colour, so colours smear sideways.'],
 '1998':['1998','Disposable camera','Kodak Gold 200 printed on Ektacolor Edge paper, with the dark corners of a 30mm plastic lens and an orange date.'],
 '1955':['1955','Newspaper','A press could only print dots of one ink: 65 dots to the inch, set at 45 degrees.'],
 '1968':['1974','Slide night','Kodachrome 64 slide film in a cardboard mount, the kind families projected on the living room wall.'],
 '1972':['1972','Black and white','Kodak Tri-X 400, the film of news photographers, printed on Ilford Multigrade paper.'],
 '1977':['1977','Instant print','A white frame with a wide bottom edge, and colours from a table measured for Polaroid 669 film.'],
 '2004':['2004','Camera phone','A 2004 camera phone saved a picture 640 dots wide as a tightly squeezed JPEG.']
};
const S={
 'console':{t:'The box under the TV',y1:'1985',y2:'2016',lk:'1985',hero:'tilt',
  n:['30','games built in, 2016'],
  k:'The 1985 console came back in 2016 at palm size, with thirty games inside and nowhere to put a cartridge.',
  th:'One cartridge at a time',tp:'Nintendo’s Entertainment System reached North American living rooms in 1985. It sat under the TV, and every game was a separate cartridge you bought and pushed into the front.',
  nh:'Thirty games, no slot',np:'In November 2016 the same grey box returned small enough to hold in one hand. The NES Classic Edition cost $59.99, came with 30 games built in and connected over HDMI. It sold out almost as soon as it reached shops.',
  g:[['Games','One cartridge at a time','30 built in'],['Size','Sits under the TV','Fits in one hand'],['Sold','From 1985','November 2016, $59.99'],['How many','61.91 million by 1995','About 2.3 million in five months']],
  m:[['1985','Reaches North America','Japan had known the console as the Famicom since 1983. It went on test sale in New York in October 1985 and across the U.S. the next year.',[2]],['1995','Nintendo stops selling it','By then 61.91 million had been sold around the world.',[2]],['April 2017','The small one is withdrawn','Nintendo ended the NES Classic after five months and about 2.3 million sold.',[3]],['June 2018','Back once more','Nintendo put it in shops again in June 2018 and stopped that December.',[1]]],
  src2:[['Wikipedia, Nintendo Entertainment System','https://en.wikipedia.org/wiki/Nintendo_Entertainment_System'],['Time, the NES Classic sold 2.3 million, 2017','https://time.com/4759594/nes-classic-millions-sales/']],
  extra:[['x-console-cartridge','One game, one cartridge','Evan-Amos','Public domain',C+'NES-Cartridge.jpg','Each game came on its own cartridge. This one has no label.',[],'fit'],['x-console-famicom','Japan had it first','Evan-Amos','Public domain',C+'Nintendo-Famicom-Console-Set-FL.jpg','It went on sale in Japan in 1983 as the Family Computer, in red and white.',[2],'fit']],
  src:[['Wikipedia, NES Classic Edition','https://en.wikipedia.org/wiki/NES_Classic_Edition']],
  ph:{then:['NES-Console-Set','Evan-Amos','Public domain',C+'NES-Console-Set.png'],now:['NES Classic Edition','DemonDays64','CC BY 4.0',C+'NES_Classic_Edition_front_right_corner_view.jpg']}},
 'camera':{t:'The date in the corner',y1:'1990s',y2:'2018',lk:'1998',hero:'stamp',
  n:["'98",'the date the app stamps unless you change it'],
  k:'An orange date once told you when a photo was taken. Now an app adds it so a photo looks like 1998.',
  th:'A date you could trust',tp:'Compact film cameras could print the date in orange in the corner of each picture. It was a record of the day. Grain and light leaks were mistakes people tried to avoid.',
  nh:'Mistakes on purpose',np:'By 2018 phone apps such as Huji Cam were adding grain, light leaks and an orange date on purpose. The app’s stamp reads 1998 unless you change it.',
  g:[['The date','A record of when','A decoration'],['Grain and light leaks','Faults to avoid','Added on purpose'],['The wait','Until the film came back','None'],['Who made it','Fujifilm, then Kodak','A phone app']],
  m:[['1986','Film with a lens on it','Fujifilm sold the first modern single-use camera in Japan in July 1986. Its Japanese name means “it takes pictures.”',[2,3]],['1987','Kodak answers','Kodak’s Fling cost $6.95 and used small 110 film. A 35mm version followed in 1988.',[4]],['2000','The date, built in','A Fujifilm single-use model from April 2000 printed the date on each photo by itself.',[2]],['2018','The date, as a filter','A phone app copies the whole look, orange stamp included.',[1]]],
  src2:[['Fujifilm, QuickSnap history','https://quicksnap.fujifilm.com/en/history/'],['Wikipedia, Disposable camera','https://en.wikipedia.org/wiki/Disposable_camera'],['Disposable America, Kodak and Fuji square off','https://disposableamerica.org/course-projects/della-keyser/kodak-and-fuji-square-off/']],
  extra:[['x-camera-quicksnap','The real thing','Jud McCranie','CC BY-SA 4.0',C+'Fujifilm_QuickSnap_Flash.jpg','A Fujifilm single-use camera from 2003. It holds 27 pictures on 35 mm film.',[]]],
  src:[['Time, What is the Huji camera app','https://time.com/5361833/what-is-huji-camera-photo-app']],
  ph:{then:['Kodak disposable camera, front view','Rept0n1x','CC BY-SA 3.0',C+'Kodak_disposable_camera,_front_view_-_IMG_0992.JPG']},
  draw:'phoneapp',drawNote:'Drawing made for this site: a phone photo with grain, a light leak and an orange 1998 date.'},
 'tomorrow':{t:'Tomorrow, rebuilt',y1:'1955',y2:'1998',lk:'1955',hero:'rise',
  n:['1986','the year the 1955 land was built to show'],
  k:'Disneyland built the year 1986 in 1955. When the real future caught up, it rebuilt the old one.',
  th:'The year 1986, built in 1955',tp:'Tomorrowland opened with Disneyland in July 1955. Its rockets and machines showed visitors how they might live in 1986.',
  nh:'A future borrowed from old books',np:'The real future kept overtaking it, so the land was rebuilt again and again. The 1998 version stopped guessing and dressed itself in bronze and gold, after the novels of Jules Verne.',
  g:[['Date','Opened July 1955','Rebuilt 1998'],['It shows','The year 1986','A future from old novels'],['The look','Rockets and new machines','Bronze and gold'],['The rocket','Removed in 1966','Rebuilt as a copy']],
  m:[['July 1955','A rocket at the gate','The Rocket to the Moon ride opened on July 22, 1955, under a tall rocket painted in airline colours.',[2]],['1966','The rocket comes down','The land closed to be rebuilt, and the rocket was removed.',[2,3]],['1967','New Tomorrowland','The first full rebuild opened in the summer of 1967.',[3,4]],['1998','Rebuilt as a past future','The second rebuild looked back on purpose. A copy of the 1955 rocket returned.',[3]]],
  src2:[['D23, Rocket to the Moon','https://d23.com/a-to-z/rocket-to-the-moon/'],['Yesterland, Moonliner','https://www.yesterland.com/moonlinerhomage.html'],['Disneyland press fact sheet, Tomorrowland','https://disneyexperiences.com/disneyland-press/fact/tomorrowland-at-disneyland-park-fact-sheet/']],
  extra:[['x-tomorrow-moonliner','The copy that stands today','Scottb211','CC BY 2.0',C+'Moonliner_III.jpg','The rocket that came back with the 1998 rebuild, photographed in 2018.',[3]]],
  src:[['TouringPlans, Tomorrowland at Disneyland','https://touringplans.com/disneyland/lands/tomorrowland']],
  ph:{then:['Moonliner, the 1955 rocket rebuilt','HarshLight','CC BY 2.0',C+'Moonliner_(7492778336).jpg'],now:['Astro Orbiter','SolarSurfer','Public domain',C+'Astro_Orbiter.JPG']}},
 'television':{t:'Already looking back',y1:'1950s',y2:'1974',lk:'1968',hero:'glow',
  n:['10','years on air, 1974 to 1984'],
  k:'In 1974 television sold viewers the 1950s, long before retro was a product.',
  th:'A coin and a song',tp:'In the 1950s a jukebox in a diner was an everyday thing. You dropped in a coin and picked a record.',
  nh:'The fifties, back on TV',np:'Happy Days began on ABC in January 1974 and ran until 1984. It was set in 1950s Milwaukee and gave viewers in the Watergate years a calmer decade to visit each week.',
  g:[['When','The 1950s','1974 to 1984'],['What it was','Daily life','A TV show about that life'],['Who it reached','Teenagers in a diner','Viewers at home, twenty years on'],['How long it lasted','A decade of daily life','255 episodes over 11 seasons']],
  m:[['1973','A film goes first','American Graffiti, a film about teenagers in the early 1960s, filled cinemas. ABC picked up the Milwaukee series soon after.',[3]],['Jan. 1974','First episode','Happy Days started on ABC on January 15, 1974.',[2]],['1976–77','Number one','In its fourth season it was the most watched programme on American television.',[2]],['July 1984','Last episode','255 half-hour episodes over 11 seasons.',[2]]],
  src2:[['Wikipedia, Happy Days','https://en.wikipedia.org/wiki/Happy_Days'],['Wisconsin 101, Happy Days','https://wi101.wisc.edu/happy-days']],
  extra:[['x-television-seeburg','A hundred to choose from','Joe Mabel','CC BY-SA 3.0',C+'Seeburg_Select-o-matic_jukebox_detail_01A.jpg','A Seeburg jukebox photographed in Seattle in 2008. The records stand in a row behind the glass.',[]],['x-television-price','Ten cents a song','Ethan Long','CC BY-SA 2.0',C+'Seeburg_AY160_Jukebox_(53997812791).jpg','The price plate and buttons of a Seeburg jukebox in a Connecticut radio museum.',[]]],
  src:[['Television Academy, Happy Days','https://interviews.televisionacademy.com/shows/happy-days']],
  ph:{then:['A Wurlitzer jukebox in a Fukuoka doughnut shop','Hirho','CC BY 4.0',C+'Mister_Donut_%C5%8Chori_shop_The_Wurlitzer_jukebox_%C5%8Chorik%C5%8Den_Ch%C5%AB%C5%8D-ku_Fukuoka_20260629_170529.jpg'],},
  draw:'tv70',drawNote:'Drawing made for this site: a 1970s wooden television with the diner jukebox on its screen.'},
 'flying-car':{t:'The car that never came',y1:'1950s',y2:'Today',lk:'1955',hero:'drift',
  n:['Never','returned as a car'],
  k:'Magazines promised every family a flying car. The car never came, so the picture became the product.',
  th:'A plan for every driveway',tp:'Mid-century magazines kept drawing flying cars for ordinary families. The pictures looked like a plan for a life without traffic.',
  nh:'Sold as a picture',np:'The traffic stayed. Today the flying car is sold as a poster or a tin toy, and people buy it because it looks like the future their grandparents were promised.',
  g:[['What it was','A plan','A picture'],['Where you find it','Magazines about the future','Posters and toy shelves'],['What it tells you','What will happen','What people once hoped'],['The real one','Six built, approved to fly in 1956','One in a Seattle museum']],
  m:[['Dec. 1949','First public flight','Molt Taylor flew his Aerocar in Longview, Washington, in front of the local people who had paid for it.',[1]],['Dec. 1956','Approved to fly','The U.S. aviation authority certified the design after years of tests.',[2]],['500','Orders it needed','A manufacturer agreed to build it if Taylor found 500 buyers. He found about half.',[3]],['6','Ever built','One is in the Museum of Flight in Seattle.',[2]]],
  src2:[['HistoryLink, the Aerocar’s first public flight','https://www.historylink.org/File/20930'],['The Museum of Flight, Taylor Aerocar III','https://www.museumofflight.org/Exhibits-and-Events/Aircraft/taylor-aerocar-iii'],['Wikipedia, Aerocar','https://en.wikipedia.org/wiki/Aerocar']],
  extra:[['x-flying-car-aerocar','One of the six','Michael Pereckas','CC BY 2.0',C+'Aerocar_-_AirVenture_2008_01.jpg','An Aerocar on display, photographed in 2008.',[2]]],
  src:[],
  ph:{then:['Aerocar, a 1950s roadable aircraft','Cullen328','CC BY-SA 4.0',C+'Aerocar_2024.jpg'],now:['Tin toy flying jet car','Thomas Quine','CC BY 2.0',C+'Tin_toy_flying_jet_car_(24826488783).jpg']}},
 'record':{t:'The record that came back',y1:'1970s',y2:'2022',lk:'1972',hero:'3d',
  n:['41M','vinyl albums sold in the U.S. in 2022'],
  k:'The format the CD replaced outsold the CD again in 2022, with this year’s music pressed into it.',
  steps:['Drop the record','Swing the arm','Let it spin','Press play'],act:'Play the record',
  th:'Turn it over halfway',tp:'For decades a vinyl record was simply how you owned music. You played it at home and flipped it at the end of side one. After 1987 the compact disc sold more.',
  nh:'Back ahead of the CD',np:'In 2022 Americans bought 41 million vinyl albums and 33 million CDs, the first year records led since 1987. The best sellers were new albums by Taylor Swift and Harry Styles.',
  g:[['Its role','The normal way to own music','One choice among many'],['U.S. sales','Ahead of CDs until 1987','41 million albums in 2022'],['What is pressed on it','That year’s music','Still that year’s music'],['The lead','Lost to the CD in 1988','Taken back in 2022']],
  m:[['June 1948','The long-playing record','Columbia Records showed the LP at a press conference in New York on June 21, 1948.',[2]],['1988','The CD passes it','By 1988 compact discs were outselling LPs.',[2]],['1.3 million','Vinyl records sold in 2007','The U.S. total for the year, by the record industry’s own count.',[3]],['2008','Record Store Day','Independent shops held the first one to bring people back through the door.',[4]]],
  src2:[['Wikipedia, LP record','https://en.wikipedia.org/wiki/LP_record'],['Statista, vinyl sales surpass CDs for the first time since 1987','https://statista.com/chart/amp/29781/cd-and-vinyl-album-sales-in-the-united-states'],['Fortune, vinyl record sales are at a 28-year high, 2016','https://fortune.com/2016/04/16/vinyl-sales-record-store-day/']],
  extra:[['x-record-lp','Twelve inches across','Evan-Amos','Public domain',C+'12in-Vinyl-LP-Record-Angle.jpg','Columbia’s long-playing record of 1948 held about 23 minutes a side.',[2],'fit']],
  src:[['CBS News, vinyl record sales top CDs for the first time since 1987','https://www.cbsnews.com/news/vinyl-record-sales-top-cds-first-time-since-1987']],
  ph:{then:['Technics SL-1200MK2','32bitmaschine','CC BY-SA 2.5',C+'Technics_SL-1200MK2-2.jpg'],now:['Turntable playing coloured vinyl','M. Johnson','CC BY 2.0',C+'Audio-Technica_turntable_playing_coloured_vinyl.jpg']}},
 'instant':{t:'One button, one photo',y1:'1977',y2:'2017',lk:'1977',hero:'3d',
  n:['2008','the year Polaroid stopped making the film'],
  k:'Press one button and watch the photo appear. The 1977 idea came back in 2017, and the wait became the point.',
  steps:['Press the button','The print slides out','Watch it appear'],act:'Take another',
  th:'One button, one photo',tp:'The Polaroid OneStep came out in 1977. You pressed a single button, the print slid out of the front, and the picture appeared in your hand.',
  nh:'Saved from the last factory',np:'Polaroid stopped making instant film in 2008. A small group called the Impossible Project took over the last factory and kept the film going. In 2017 it became Polaroid Originals and launched the OneStep 2, shaped like the 1977 camera.',
  g:[['Came out','1977','2017'],['Maker','Polaroid','Polaroid Originals, once the Impossible Project'],['The photo','Slides out and develops in your hand','The same'],['The film','Made by Polaroid until 2008','Made on Polaroid’s old machines']],
  m:[['1972','The film arrives first','Polaroid began selling the folding SX-70. The 1977 OneStep used the same film in a cheaper body.',[2]],['Late 1977','Best seller that Christmas','The OneStep was the best-selling camera of the 1977 Christmas season.',[2]],['Feb. 2008','Polaroid stops','The company said it would stop making film for its cameras.',[3]],['$3.1 million','Paid for the machines','In October 2008 the Impossible Project bought the film machines and leased part of the Dutch factory. Its first film went on sale in 2010.',[3,4]]],
  src2:[['Wikipedia, Polaroid SX-70','https://en.wikipedia.org/wiki/Polaroid_SX-70'],['The Irish Times, the return of instant photography','https://www.irishtimes.com/culture/art-and-design/visual-art/shake-it-like-a-polaroid-picture-the-return-of-instant-photography-1.3729075'],['Wikipedia, Polaroid B.V.','https://en.wikipedia.org/wiki/Polaroid_B.V.']],
  extra:[['x-instant-sx70','The folding one came first','Cburnett','CC BY-SA 3.0',C+'Polaroid_SX-70.jpg','The SX-70 of 1972 folded flat. The OneStep took the same film in a rigid box.',[2]]],
  src:[['Dezeen, Polaroid Originals','https://www.dezeen.com/2017/09/19/polaroid-originals-pays-homage-iconic-cameras-ever-created-photography-visual-identity/amp/']],
  ph:{then:['Polaroid Land Camera Supercolor 1000','Jacek Halicki','CC BY-SA 4.0',C+'2023_Aparat_Polaroid_Land_Camera_Supercolor_1000_(3).jpg'],now:['Polaroid Now Gen 3','TaurusEmerald','CC BY-SA 4.0',C+'Polaroid_Now_Gen_3_Black_Camera.jpg']}},
 'flip-phone':{t:'The phone that snapped shut',y1:'2004',y2:'2019',lk:'2004',hero:'3d',
  n:['6.2"','one screen that folds, 2019'],
  k:'The 2004 phone that snapped shut came back in 2019 with one folding screen inside.',
  steps:['Snapped shut','Flip it open','The screen lights up'],act:'Snap it shut',
  th:'Snap it shut',tp:'Motorola launched the Razr V3 in 2004. It was very thin, and you ended a call by snapping it closed. For a few years everyone wanted one.',
  nh:'One screen that bends',np:'In November 2019 Motorola showed a new Razr that folds the same way. Inside is a single 6.2-inch screen that bends, with a hidden mode that draws the 2004 keypad. It cost $1,499.',
  g:[['Launched','2004','November 2019'],['Inside','A keypad and a small screen','One 6.2-inch folding screen'],['Hidden extra','None','A mode that imitates the 2004 keypad'],['Sold','130 million in four years','At $1,499']],
  m:[['July 2004','Shown in Chicago','Motorola unveiled the Razr V3 on July 27, 2004. It reached U.S. shops that November.',[2]],['13.9 mm','Thick','The thinnest flip phone of its time. Popular phones that year were about 19 mm.',[3]],['50 million','Sold by 2006','Within two years of launch.',[3]],['130 million','Sold by 2008','The total when Motorola stopped making it, four years after launch.',[2,3]]],
  src2:[['Wikipedia, Motorola Razr V3','https://en.wikipedia.org/wiki/Motorola_Razr_V3'],['GSMArena, Flashback: Motorola RAZR V3','https://www.gsmarena.com/flashback_motorola_razr_v3-news-40230.php']],
  extra:[['x-flip-v3i','Open','OptoScalpel','Public domain',C+'Motorola_RAZR_V3i_01.JPG','This one is a V3i, a later version of the same phone.',[]]],
  src:[['IT Pro, the 2019 Motorola Razr','https://www.itpro.com/mobile-phones/34820/motorola-gives-the-iconic-razr-a-stunning-2019-redesign']],
  ph:{then:['Motorola RAZR V3','Raimond Spekking','CC BY-SA 4.0',C+'Motorola_RAZR_V3-4900.jpg'],now:['Moto Razr 2020','Booredatwork.com','CC BY 3.0',C+'Moto_Razr_2020.png']}},
 'walkman':{t:'Music you carry',y1:'1979',y2:'2019',lk:'1977',hero:'3d',
  n:['¥33,000','the price in Tokyo, July 1979'],
  k:'A tape player small enough for a pocket, 1979. Forty years later the cassette came back as a picture on a screen.',
  steps:['Open the lid','Put in the tape','Close it','Press play'],act:'Play the tape',
  th:'Music you can walk with',tp:'Sony sold the first personal cassette player in Tokyo on July 1, 1979, for 33,000 yen. It had two headphone jacks, so two people could share one tape, and an orange button for talking over the music. You watched the tape turn through a small window.',
  nh:'A cassette you can only look at',np:'For the fortieth birthday in 2019, Sony sold the NW-A100TPS in a soft case shaped like the 1979 player. While music plays, its screen shows a cassette turning. It plays no tapes. It streams over Wi-Fi and runs Android.',
  g:[['Came out','July 1979','2019'],['Plays','One cassette tape','Files and streams over Wi-Fi'],['The cassette','Inside, turning','On the screen, drawn'],['Cassette players','Made until 2010','None']],
  extra:[['x-walkman-cassette','The tape','Thegreenj','CC BY-SA 3.0',C+'Compactcassette.jpg','A compact cassette. This one runs ninety minutes, forty-five a side.',[],'fit'],['walkman/ad-1980','Newspaper ad, January 1980','The Chronicle, Duke University','Public domain',C+'Duke_Chronicle_1980-01-17_page_14.jpg'],['walkman/inside-3','Inside the 1979 player','Dave Jones','CC BY 2.0',C+'Original_1979_Sony_TPS-L2_Walkman_Teardown_(18639086286).jpg']],
  tv:[['walkman/demo-tape','Summer 1979','The demonstration tape shops played so customers could hear the player.','Mike','CC BY-SA 2.0',C+'Sony_Demonstration_Cassette_for_TPS-L2_Stowaway_(9664778168).jpg'],['walkman/tpsl2-museum','Today','The first player in a museum case, next to the tapes people carried with it.','Kanesue','CC BY 4.0',C+'Sony_Walkman_TPS-L2_(1979)_%E2%80%93_The_Birth_of_Personal_Music_(55665847272).jpg']],
  m:[['3,000','Sold in the first month','July 1979 in Japan was slow. Then sales took off.',[5]],['1.5 million','Of the first model','Sold around the world once it caught on.',[5]],['1984','The CD version','Sony added the D-50, the first Walkman for compact discs.',[2]],['2010','The last cassette model','Sony stopped making cassette Walkmans after about 220 million.',[6]]],
  src2:[['South China Morning Post, the Walkman at 40','https://scmp.com/lifestyle/entertainment/article/3022404/sony-walkman-40-fans-nostalgic-first-portable-music-player'],['Wikipedia, Walkman','https://en.wikipedia.org/wiki/Walkman']],
  src:[['Time, “The Walkman,” 1 July 2009','https://time.com/archive/6914756/the-walkman/'],['Network World, “Happy birthday, the Walkman turns 30,” 2009','https://www.networkworld.com/article/784038/wireless-happy-birthday-the-walkman-turns-30.html'],['Sony Hong Kong press release on the NW-A100TPS, 26 November 2019','https://www.sony.com.hk/press/pdf/20191126_2_e.pdf'],['Designboom, the 40th anniversary Walkman, 2019','https://www.designboom.com/technology/sony-walkman-40th-anniversary-retro-casette-09-06-2019/']],
  ph:{then:['Walkman TPS-L2','Anna Gerdén','CC BY-SA 3.0',C+'Walkman_TPS-L2.jpg']},
  draw:'a100',drawNote:'Drawing made for this site. No free photo of this model exists.'}
};
const DRAW={};
DRAW.phoneapp=`<svg viewBox="0 0 200 160" aria-hidden="true"><defs><linearGradient id="dSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7fa6"/><stop offset=".55" stop-color="#f2b38a"/><stop offset="1" stop-color="#e8785a"/></linearGradient><linearGradient id="dLeak" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7a1a" stop-opacity=".85"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></linearGradient><pattern id="dGrain" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".5" fill="#fff" fill-opacity=".35"/><circle cx="3" cy="3" r=".4" fill="#000" fill-opacity=".25"/></pattern></defs><rect x="62" y="8" width="76" height="144" rx="12" fill="#14171c"/><rect x="67" y="14" width="66" height="118" rx="7" fill="url(#dSky)"/><circle cx="112" cy="52" r="12" fill="#ffe2a8"/><path d="M67 98c12-10 22-4 30 0s16-8 36-2v29a7 7 0 0 1-7 7H74a7 7 0 0 1-7-7z" fill="#1f4f58"/><rect x="67" y="14" width="30" height="118" rx="7" fill="url(#dLeak)"/><rect x="67" y="14" width="66" height="118" rx="7" fill="url(#dGrain)"/><text x="127" y="126" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="8.5" font-weight="600" fill="#ff8a1e">'98 11 12</text><circle cx="100" cy="142" r="5" fill="none" stroke="#4a4f60" stroke-width="2"/></svg>`;
const A100=`<svg viewBox="0 0 200 160" aria-hidden="true"><rect x="66" y="14" width="68" height="132" rx="10" fill="#1d2230"/><rect x="72" y="22" width="56" height="88" rx="4" fill="#0e1018"/><rect x="77" y="44" width="46" height="30" rx="3" fill="#e9dfc4"/><rect x="77" y="44" width="46" height="7" fill="#ff5b14"/><circle cx="89" cy="62" r="6" fill="#14171c"/><circle cx="111" cy="62" r="6" fill="#14171c"/><circle cx="89" cy="62" r="2" fill="#e9dfc4"/><circle cx="111" cy="62" r="2" fill="#e9dfc4"/><rect x="82" y="84" width="36" height="3" rx="1.5" fill="#b8ff5a"/><circle cx="100" cy="128" r="8" fill="none" stroke="#4a4f60" stroke-width="2"/></svg>`;

DRAW.a100=A100;
DRAW.tv70=`<svg viewBox="0 0 200 160" aria-hidden="true"><ellipse cx="100" cy="150" rx="70" ry="5" fill="#c5cbd4"/><path d="M100 36L76 8M100 36L126 8" stroke="#14171c" stroke-width="2"/><path d="M48 130l-8 18M152 130l8 18" stroke="#14171c" stroke-width="4"/><rect x="28" y="36" width="144" height="96" rx="7" fill="#8a5a33"/><rect x="28" y="36" width="144" height="10" rx="5" fill="#a87545"/><rect x="38" y="46" width="96" height="76" rx="12" fill="#1b2b3d"/><path d="M74 112V84a12 12 0 0 1 24 0v28Z" fill="#ffb84a"/><circle cx="86" cy="86" r="6" fill="#1b2b3d"/><rect x="79" y="97" width="14" height="11" fill="#d8322b"/><path d="M40 62H132M40 78H132M40 94H132M40 110H132" stroke="#fff" stroke-opacity=".12" stroke-width="2"/><circle cx="153" cy="64" r="9" fill="#e2d2ae"/><circle cx="153" cy="90" r="9" fill="#e2d2ae"/><path d="M153 57v7M153 83v7" stroke="#14171c" stroke-width="2"/><path d="M144 108h18M144 113h18M144 118h18" stroke="#5b3a1f" stroke-width="2"/></svg>`;
const id=document.body.dataset.id, D=S[id], I=ORDER.indexOf(id);
const still=/[?&]still\b/.test(location.search);   // test hook: no easing
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||still;
const small=matchMedia('(max-width:820px)').matches;
const $=x=>document.getElementById(x);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const img=n=>`../../img/${n}.webp`;
const has3d=D.hero==='3d';
const L=LOOK[D.lk];
const nb=k=>{ const c=ORDER[(I+k+ORDER.length)%ORDER.length]; return {c,d:S[c]}; };
const credit=p=>`${esc(p[0])}. ${esc(p[1])}, <a href="${esc(p[3])}">${esc(p[2])}</a>`;

function burst(n,r1,long,short){ let d='';
  for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, Lr=r1+(i%2?short:long), w=.035, p=(r,t)=>`${(Math.cos(t)*r).toFixed(1)} ${(Math.sin(t)*r).toFixed(1)}`;
    d+=`M${p(r1-5,a)}L${p(r1+4,a-w)}L${p(Lr,a)}L${p(r1+4,a+w)}Z`; }
  return `<circle class="ringd" r="${r1-9}"/><g class="rays"><path d="${d}" fill="currentColor"/></g>`; }

/* ---------- page ---------- */
const prev=nb(-1), next=nb(1);
const DR=DRAW[D.draw]||'';
const MOTION={walkman:'hero-walkman-5',instant:'hero-instant-5',record:'motion-record-1','flip-phone':'motion-flip-1'};
const nowFace=D.ph.now?`<img src="${img('cut-'+id+'-now')}" alt="">`:DR;
document.title=`${D.t} · Then, Again`;
const yr=y=>{ const m=/^(\d{4})(s?)$/.exec(y); return m?{v:+m[1]+(m[2]?5:0),about:!!m[2]}:null; };
const ya=yr(D.y1), yb=yr(D.y2), gap=ya&&yb?{v:yb.v-ya.v,about:ya.about||yb.about}:null;
const fn=D.src.map((_,k)=>`<sup><a href="#n${k+1}" aria-label="Note ${k+1}">${k+1}</a></sup>`).join('');
const nums=[[D.y1,'In its time'],[D.y2,id==='flying-car'?'Sold as a picture':'Sold again']];
if(gap) nums.push([gap.about?'≈'+Math.round(gap.v/5)*5:gap.v,gap.about?'years in between, roughly':'years in between']);   // rounded as on the timeline
if(D.n) nums.push([D.n[0]+(D.src.length?'<sup><a href="#n1" aria-label="Note 1">1</a></sup>':''),D.n[1]]);
const DKI=`../../darkroom/img/${D.lk}`;
document.body.insertAdjacentHTML('afterbegin',`
<canvas id="bg" aria-hidden="true"></canvas>
${has3d?'<canvas id="stage" aria-hidden="true"></canvas>':''}
${bar('../../',{cta:`../../#machine/${D.lk}/${id}`,here:'objects',crumb:esc(D.t)})}
<main>
<nav class="lnav" aria-label="On this page"><b>${esc(D.t)}</b><a href="#hStory">Pictures</a>${D.m?'<a href="#years">In between</a>':''}<a href="#hSpec">Then and now</a><a href="#dk">Darkroom</a><a class="lbuy" href="../../#machine/${D.lk}/${id}">Try the look</a></nav>
<section id="hero" class="${has3d?'':'nosteps'}" aria-label="${esc(D.t)}">
  <div class="pin">
    <div class="hero-t">
      <div class="years"><span class="t">${D.y1}</span><span class="ar">&rarr;</span><span class="n" id="yN">${D.y2}</span></div>
      <h1>${esc(D.t)}</h1>
      <ol class="steps" id="steps">${(D.steps||[D.y1,'Scroll to turn it over',D.y2]).map((s,i)=>`<li><b>${i+1}</b>${esc(s)}</li>`).join('')}</ol>
      ${D.act?`<button class="act" id="act" type="button" aria-pressed="false"><span class="dot"><svg viewBox="0 0 10 10"><path d="M1 0l9 5-9 5z"/></svg></span><span id="actLab">${esc(D.act)}</span></button>`:''}
    </div>
    ${has3d?'':`<div class="obj" id="obj"><svg class="halo" viewBox="-100 -100 200 200">${burst(34,66,30,16)}</svg>${D.hero==='glow'?'<div class="glow" id="glow"></div>':''}<div class="card" id="card"><div class="face f-then"><img src="${img('cut-'+id)}" alt="${esc(D.ph.then[0])}"></div><div class="face f-now">${nowFace}</div>${D.hero==='stamp'?`<div class="stamp" id="stamp">'98 11 12</div>`:''}</div></div>`}
    <div class="hero-buy"><span>${esc(L[1])}, ${esc(L[0])}</span><a class="btn lime" href="../../#machine/${D.lk}/${id}">Try the look</a></div>
    <div class="cue" id="cue"><i></i>Scroll</div>
  </div>
</section>

<section class="story" aria-labelledby="hStory">
  <div class="sh"><h2 id="hStory">${D.y1} and ${String(D.y2).toLowerCase()}.</h2></div>
  <div class="srow" id="srow">
    <figure class="sc"><div class="ph"><img src="${img('raw-'+id+'-then')}" alt="${esc(D.ph.then[0])}" loading="lazy" decoding="async"></div><figcaption><h3>${esc(D.th)}.</h3><p>${esc(D.tp)}</p><small>${credit(D.ph.then)}</small></figcaption></figure>
    <figure class="sc ${D.ph.now?'':'drawn'}"><div class="ph">${D.ph.now?`<img src="${img('raw-'+id+'-now')}" alt="${esc(D.ph.now[0])}" loading="lazy" decoding="async">`:DR}</div><figcaption><h3>${esc(D.nh)}.</h3><p>${esc(D.np)}${fn}</p><small>${D.ph.now?credit(D.ph.now):esc(D.drawNote)}</small></figcaption></figure>
    ${MOTION[id]?`<figure class="sc mot${id==='flip-phone'?' fit':''}" data-dur="${{walkman:9600,instant:5400}[id]||6400}"><div class="ph"><video muted playsinline loop preload="none" poster="../../img/${MOTION[id]}.jpg"><source src="../../img/${MOTION[id]}.webm" type="video/webm"><source src="../../img/${MOTION[id]}.mp4" type="video/mp4"></video></div><figcaption><h3>In motion.</h3><small>Drawn and lit in code for this site. It is not a model of any real product and carries no brand.</small></figcaption></figure>`:''}
    ${(D.extra||[]).map(e=>`<figure class="sc${e[7]?' pfit':''}"><div class="ph"><img src="${img(e[0])}" alt="${esc(e[1])}" loading="lazy" decoding="async"></div><figcaption><h3>${esc(e[1])}.</h3>${e[5]?`<p>${esc(e[5])}${(e[6]||[]).map(n=>`<sup><a href="#n${n}" aria-label="Note ${n}">${n}</a></sup>`).join('')}</p>`:''}<small>${esc(e[2])}, <a href="${esc(e[4])}">${esc(e[3])}</a></small></figcaption></figure>`).join('')}
  </div>
  <div class="gnav" id="gnav"><div class="gdots" id="gdots" role="tablist" aria-label="Pictures"></div><button type="button" class="gpp" id="gpp" aria-pressed="false" aria-label="Pause the pictures"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="pa" d="M7 5v10M13 5v10"/><path class="pl" d="M7 5l8 5-8 5z"/></svg></button></div>
</section>

${D.n?`<section class="stat" aria-label="One figure"><p><b>${esc(D.n[0])}</b><span>${esc(D.n[1])}${D.src.length?'<sup><a href="#n1" aria-label="Note 1">1</a></sup>':''}</span></p></section>`:''}

${D.m?`<section class="btw" id="years" aria-labelledby="hYears">
  <div class="sh"><h2 id="hYears">The years in between.</h2></div>
  <ol>${D.m.map(r=>`<li><b>${esc(r[0])}</b><h3>${esc(r[1])}</h3><p>${esc(r[2])}${r[3].map(n=>`<sup><a href="#n${n}" aria-label="Note ${n}">${n}</a></sup>`).join('')}</p></li>`).join('')}</ol>
</section>`:''}

<section class="spec" aria-labelledby="hSpec">
  <div class="sh"><h2 id="hSpec">Then and now</h2></div>
  <table><thead><tr><th scope="col"><span class="vh">Detail</span></th><th scope="col"><span class="tg t">${D.y1}</span></th><th scope="col"><span class="tg n">${D.y2}</span></th></tr></thead>
  <tbody>${D.g.map(r=>`<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>
</section>

<section id="dk" aria-labelledby="hDk">
  <div><h2 id="hDk">Put your own photo through ${esc(L[0])}</h2><p>${esc(L[2])}</p><p class="free">Free, in your browser. Your photo never leaves your device.</p>
    <div class="row"><a class="btn lime" href="../../#machine/${D.lk}/${id}">Open ${esc(L[1])}</a><a class="btn ghost" href="../../darkroom/#looks">See all seven looks</a></div></div>
  <div class="ba" id="ba" style="--x:50%"><img src="${DKI}-after.webp" alt="The Moonliner rocket with the ${esc(L[0])} look" loading="lazy" decoding="async"><img class="b" src="${DKI}-before.webp" alt="The same photo before" loading="lazy" decoding="async">
    <span class="tg t">Before</span><span class="tg n">${esc(L[0])}</span><div class="bar"><b>&harr;</b></div><input type="range" min="0" max="100" value="50" aria-label="Compare the photo before and after the ${esc(L[0])} look"></div>
</section>

<nav id="next" aria-label="More objects">
  <a href="../${prev.c}/"><img src="${img('cut-'+prev.c)}" alt=""><span><small>Previous</small><b>${esc(prev.d.t)}</b></span></a>
  <a href="../${next.c}/"><span><small>Next</small><b>${esc(next.d.t)}</b></span><img src="${img('cut-'+next.c)}" alt=""></a>
</nav>

<details id="src"><summary>Sources and picture credits</summary>
  ${D.src.concat(D.src2||[]).length?`<h3>Notes</h3><ol>${D.src.concat(D.src2||[]).map((s,k)=>`<li id="n${k+1}"><a href="${esc(s[1])}">${esc(s[0])}</a></li>`).join('')}</ol>`:''}
  <h3>Pictures</h3><ul>${['then','now'].filter(k=>D.ph[k]).map(k=>`<li>${k==='then'?D.y1:D.y2}: ${credit(D.ph[k])}</li>`).join('')}${(D.extra||[]).concat((D.tv||[]).map(t=>[t[0],t[1]+', '+t[2],t[3],t[4],t[5]])).map(e=>`<li>${esc(e[1])}. ${esc(e[2])}, <a href="${esc(e[4])}">${esc(e[3])}</a></li>`).join('')}<li>Darkroom example: Moonliner. HarshLight, <a href="${C}Moonliner_(7492778336).jpg">CC BY 2.0</a>, put through the ${esc(L[0])} look on this site.</li></ul>
  <p>Some photos were cut out of their backgrounds for this site. Where a photo carries a share-alike licence, the changed version is offered under the same licence. ${has3d?'The 3D object is drawn in code; it is not a model of any real product and carries no brand.':''} Music: Sergei Rachmaninoff, Piano Concerto No. 2, second movement, a public domain recording from Musopen via <a href="https://commons.wikimedia.org/wiki/File:Sergei_Rachmaninoff_-_piano_concerto_no._2_in_c_minor,_op._18_-_ii._adagio_sostenuto.ogg">Wikimedia Commons</a>.</p>
  <p>Product and company names belong to their owners and are used only to describe the objects. This site is not affiliated with or endorsed by any company named.</p>
</details>
</main>
${foot('../../')}
<button id="tvdock" type="button" aria-label="Turn on the old TV in the corner"><canvas id="tvsmall" width="264" height="224"></canvas><span class="tag">Turn me on</span></button>
<div id="tvroom" role="dialog" aria-modal="true" aria-label="Old TV" hidden><div class="tvcap" id="tvcap"></div><canvas id="tvbig"></canvas>
  <div class="tvbar"><button type="button" id="tvPrev" aria-label="Previous channel">&#9664;&#9664;</button><button type="button" id="tvPause" aria-label="Pause">&#10074;&#10074;</button><button type="button" id="tvNext" aria-label="Next channel">&#9654;&#9654;</button><button type="button" id="tvOff" aria-label="Turn the TV off">&#10005;</button></div></div>
<audio id="track" src="../../rach2-adagio.mp3" loop preload="none"></audio>`);

/* ---------- marbled ground, the same recipe as the shelf ---------- */
function drawBg(){
  const c=$('bg'), W=c.width=innerWidth+48, H=c.height=innerHeight+48, x=c.getContext('2d');
  const w=220,h=Math.max(60,Math.round(w*H/W)), o=document.createElement('canvas'); o.width=w;o.height=h;
  const ox=o.getContext('2d'), im=ox.createImageData(w,h);
  let s=7+I; const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const G=Array.from({length:4096},rnd), g=(i,j)=>G[((i*73)^(j*151))&4095], sm=t=>t*t*(3-2*t);
  const n2=(u,v)=>{const i=Math.floor(u),j=Math.floor(v),fu=sm(u-i),fv=sm(v-j); return (g(i,j)*(1-fu)+g(i+1,j)*fu)*(1-fv)+(g(i,j+1)*(1-fu)+g(i+1,j+1)*fu)*fv;};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){ const u=i/26,v=j/26, q=n2(u,v)*2.2;
    let f=.5*n2(u+q,v+q)+.27*n2(u*2.3+q,v*2.3)+.15*n2(u*5,v*5)+.08*n2(u*11,v*11);
    let val=206+(f-.5)*90; const vein=Math.abs(f-.5); if(vein<.022) val-=70*(1-vein/.022); if(f<.36) val-=(0.36-f)*520;
    val=Math.max(70,Math.min(248,val)); const k=(j*w+i)*4; im.data[k]=val;im.data[k+1]=val+1;im.data[k+2]=val+4;im.data[k+3]=255; }
  ox.putImageData(im,0,0); x.imageSmoothingQuality='high'; x.drawImage(o,0,0,W,H);
  x.fillStyle='rgba(236,238,242,.68)'; x.fillRect(0,0,W,H);
}
drawBg(); addEventListener('resize',drawBg);
addEventListener('pointermove',e=>{ mx=e.clientX/innerWidth-.5; my=e.clientY/innerHeight-.5; },{passive:true});
let mx=0,my=0;

/* ---------- music: shared with every page, plus this page's own sound ---------- */
const track=$('track'); let actx=null, wob=null, crackle=null;
let cardAng=0, frameN=0, hot=150, bgo='', progS='';
function extra(on){ const a=$('act');
  if(a&&(id==='walkman'||id==='record')){ a.setAttribute('aria-pressed',on); $('actLab').textContent=on?'Stop':D.act; }
  if(on&&(id==='walkman'||id==='record')){ track.preservesPitch=false; if(!actx){ try{ actx=new AudioContext(); const s=actx.createMediaElementSource(track), lp=actx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=id==='record'?9000:7000; s.connect(lp).connect(actx.destination); }catch(e){} }
    actx&&actx.resume(); clearInterval(wob); if(id==='walkman') wob=setInterval(()=>{ track.playbackRate=1+Math.sin(performance.now()/380)*.004+Math.sin(performance.now()/47)*.0015; },60);
    if(id==='record'&&actx&&!crackle) crackle=startCrackle(); }
  else if(!on){ clearInterval(wob); track.playbackRate=1; if(crackle){ crackle.stop(); crackle=null; } } }
function startCrackle(){ const n=actx.createBufferSource(), b=actx.createBuffer(1,actx.sampleRate*2,actx.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i]=Math.random()<.0009?(Math.random()*2-1)*.5:(Math.random()*2-1)*.008; n.buffer=b; n.loop=true; const gn=actx.createGain(); gn.gain.value=.5; n.connect(gn).connect(actx.destination); n.start(); return n; }
let M;
if(embed){ let on=false; const E=embedInit('../../',document.title,v=>{ on=v; const a=$('act'); if(a&&(id==='walkman'||id==='record')){ a.setAttribute('aria-pressed',v); $('actLab').textContent=v?'Stop':D.act; } hot=frameN+200; });
  M={ get on(){ return on; }, set(v){ E.music(v); } }; }
else M=music(track,extra);

/* ---------- hero: a drawn object for four of them, a turning card for the rest ---------- */
const hero=$('hero'), steps=[...$('steps').children];
let heroTop=0, heroH=1; const measure=()=>{ heroTop=hero.offsetTop; heroH=hero.offsetHeight; }; measure(); addEventListener('resize',measure);
const heroP=()=>Math.min(1,Math.max(0,(scrollY-heroTop)/Math.max(1,heroH-innerHeight)));
let pS=-1, lastKey='';
let model=null, renderer=null, scene=null, cam=null, root=null, shadow=null;
if(has3d){
  const cv=$('stage'); renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.25:1.6)); renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping;
  scene=new THREE.Scene(); scene.environment=envFor(renderer);
  scene.add(new THREE.HemisphereLight(0xffffff,0x8090a0,.6)); const k=new THREE.DirectionalLight(0xffffff,1.6); k.position.set(-6,8,10); scene.add(k);
  const r=new THREE.DirectionalLight(0xe6ffd0,.45); r.position.set(8,-3,-6); scene.add(r);
  cam=new THREE.PerspectiveCamera(28,1,.1,200); cam.position.set(0,0,22);
  model=buildModel(id,{photo:img('raw-tomorrow-then')}); root=new THREE.Group(); root.add(model.group); scene.add(root);
  shadow=new THREE.Mesh(new THREE.CircleGeometry(3.2,48),new THREE.MeshBasicMaterial({color:0x0d1020,transparent:true,opacity:.13})); shadow.rotation.x=-Math.PI/2; scene.add(shadow);
  const size=()=>{ renderer.setSize(innerWidth,innerHeight,false); cam.aspect=innerWidth/innerHeight; cam.updateProjectionMatrix(); }; size(); addEventListener('resize',size);
}
const act=$('act');
if(act) act.onclick=()=>{ hot=frameN+480; if(id==='walkman'||id==='record') M.set(!M.on); else if(id==='instant') model.again(); else if(id==='flip-phone'){ model.toggle(); const on=act.getAttribute('aria-pressed')!=='true'; act.setAttribute('aria-pressed',on); $('actLab').textContent=on?'Flip it open':D.act; } };


function heroFrame(){
  const pT=heroP(); pS=pS<0||reduce?pT:pS+(pT-pS)*.16; if(Math.abs(pT-pS)<.0004) pS=pT; const p=pS;
  if(scrollY>heroTop+heroH+40){ if(model) $('stage').style.visibility='hidden'; return; } if(model) $('stage').style.visibility='';
  const th=model?model.steps:[0,.4,.62];
  steps.forEach((li,i)=>li.classList.toggle('on',p>=th[i]&&!(p>=th[i+1])));
  $('cue').style.opacity=p>.04?0:1; if(act) act.classList.toggle('ready',p>(model?th[th.length-1]:.6));
  $('yN').classList.toggle('on',p>(model?th[th.length-1]-.1:.55));
  if(model){
    const hh=Math.tan(THREE.MathUtils.degToRad(cam.fov/2))*cam.position.z, hw=hh*cam.aspect, s=small?(model.view.small||model.view.scale*.7):model.view.scale;
    const out=ramp(scrollY,heroTop+heroH-innerHeight,heroTop+heroH-innerHeight*.55);
    root.position.set(0,(small?hh*.2:hh*.2)+out*hh*1.4,0); root.scale.setScalar(s);
    model.pose(p); model.group.rotation.x+=my*.08; model.group.rotation.y+=mx*.18; model.tick(1/60,M.on,reduce);
    shadow.position.set(root.position.x,root.position.y-3.2*s,0); shadow.scale.setScalar(s);
    const key=p.toFixed(4)+'|'+out.toFixed(3)+'|'+mx.toFixed(3)+'|'+my.toFixed(3)+'|'+innerWidth+'x'+innerHeight; if(key!==lastKey){ lastKey=key; hot=frameN+(id==='instant'?420:150); }   // the models ease on their own, so keep drawing a while after the last change
    if(frameN<hot||M.on){ $('stage').style.opacity=(1-out).toFixed(3); if(out<1) renderer.render(scene,cam); }
  } else {
    const flipT=ease(ramp(p,.4,.62)); const tgt=flipT*180; cardAng+=(tgt-cardAng)*(reduce?1:.14);
    const card=$('card'), obj=$('obj'); obj.classList.toggle('now',cardAng>90);
    let tx=0,ty=0,rz=0;
    if(D.hero==='rise'){ ty=-ease(ramp(p,0,.38))*12; }
    if(D.hero==='drift'){ tx=Math.sin(p*Math.PI)*-10; ty=-Math.sin(p*Math.PI*2)*3; rz=-6+p*8; }
    if(D.hero==='stamp'){ $('stamp').style.opacity=(ramp(p,.1,.3)*(cardAng<90?1:0)).toFixed(2); }
    if(D.hero==='glow'){ $('glow').style.opacity=(ramp(p,.05,.35)*(1-ramp(p,.4,.62))).toFixed(2); }
    card.style.transform=`translate(${tx}%,${ty}%) rotateZ(${rz}deg) rotateX(${(-my*10).toFixed(2)}deg) rotateY(${(cardAng+mx*16).toFixed(2)}deg)`;
  }
}

/* ---------- picture row ---------- */
document.querySelectorAll('.sc .ph img').forEach(im=>{ const f=()=>{ if(im.naturalWidth/im.naturalHeight<.95) im.closest('.sc').classList.add('tall'); }; if(im.complete&&im.naturalWidth) f(); else im.addEventListener('load',f); });   /* upright photos are shown whole, not cropped */
{ /* the pictures move on by themselves every five seconds, as an Apple "highlights" row does: dots show where you are, one button stops it */
  const sr=$('srow'), cards=[...sr.querySelectorAll('.sc')], dots=$('gdots'), pp=$('gpp'), DUR=5000; dragScroll(sr);
  const still=reduce||/[?&]still\b/.test(location.search); let cur=0, paused=still, seen=false, timer=0, hold=false;
  cards.forEach((c,i)=>{ const d=document.createElement('button'); d.type='button'; d.setAttribute('role','tab'); d.setAttribute('aria-label','Picture '+(i+1)+' of '+cards.length); d.innerHTML='<i></i>'; d.onclick=()=>go(i,true); dots.appendChild(d); });
  const left=i=>cards[i].offsetLeft-cards[0].offsetLeft;
  const mark=()=>{ [...dots.children].forEach((d,i)=>{ d.classList.toggle('on',i===cur); d.setAttribute('aria-selected',i===cur); d.classList.remove('run'); }); cards.forEach((c,i)=>c.classList.toggle('on',i===cur)); arm(); };
  const arm=()=>{ clearTimeout(timer); const d=dots.children[cur]; if(!d) return; d.classList.remove('run'); if(paused||!seen||hold||cards.length<2) return; const mv2=cards[cur].querySelector('video'), dur=mv2&&mv2.duration>0?Math.max(DUR,Math.round(mv2.duration*1000)+400):(mv2?(+cards[cur].dataset.dur||7000):DUR); d.style.setProperty('--dur',dur+'ms'); void d.offsetWidth; d.classList.add('run'); timer=setTimeout(()=>go((cur+1)%cards.length,false),dur); };
  function go(i,user){ cur=i; sr.scrollTo({left:left(i),behavior:reduce?'auto':'smooth'}); mark(); if(user) pp.focus({preventScroll:true}); }
  let rs=0; sr.addEventListener('scroll',()=>{ clearTimeout(rs); rs=setTimeout(()=>{ let best=0,bd=1e9; cards.forEach((c,i)=>{ const d=Math.abs(left(i)-sr.scrollLeft); if(d<bd){ bd=d; best=i; } }); if(best!==cur){ cur=best; mark(); } },140); },{passive:true});
  const setP=v=>{ paused=v; pp.setAttribute('aria-pressed',v); pp.setAttribute('aria-label',v?'Play the pictures':'Pause the pictures'); arm(); };
  pp.onclick=()=>setP(!paused); setP(paused);
  sr.addEventListener('pointerdown',()=>{ hold=true; arm(); }); addEventListener('pointerup',()=>{ if(hold){ hold=false; arm(); } });
  if('IntersectionObserver' in window) new IntersectionObserver(es=>{ seen=es[0].isIntersecting; arm(); },{threshold:.4}).observe(sr); else seen=true;
  if(cards.length<2) $('gnav').hidden=true; mark();
  const mv=sr.querySelector('.mot video'); if(mv&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches) new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ const p=mv.play(); if(p) p.catch(()=>{}); } else mv.pause(); }),{root:sr,threshold:.6}).observe(mv);
  const gn=$('gnav'); if('IntersectionObserver' in window) new IntersectionObserver(es=>es.forEach(e=>gn.classList.toggle('on',e.isIntersecting)),{rootMargin:'-35% 0px -25% 0px'}).observe(sr); else gn.classList.add('on'); }
/* ---------- compare slider ---------- */
{ const sl=$('ba'); if(sl) compare(sl); }

/* ---------- loop ---------- */
let docH=1; const mdoc=()=>{ docH=document.documentElement.scrollHeight-innerHeight; }; mdoc(); addEventListener('resize',mdoc); addEventListener('load',mdoc); setTimeout(mdoc,1500);
const bgEl=$('bg'), progEl=$('prog');
function loop(){ frameN++; heroFrame();
  const w=(scrollY/Math.max(1,docH)).toFixed(4); if(w!==progS){ progS=w; progEl.style.transform='scaleX('+w+')'; }
  requestAnimationFrame(loop); }
requestAnimationFrame(loop);

/* ---------- the TV in the corner ---------- */
const CH=[{k:'raw-'+id+'-then',h:`${D.y1}`,t:D.tp,c:D.ph.then}];
if(id==='walkman') CH.unshift({k:'walkman/ad-1980',h:'January 1980',t:'A newspaper ad: a private stereo system you can carry in your pocket, $249 complete.',c:D.extra[0].slice(1)});
(D.tv||[]).forEach(t=>CH.push({k:t[0],h:t[1],t:t[2],c:[t[2],t[3],t[4],t[5]]}));
if(D.ph.now) CH.push({k:'raw-'+id+'-now',h:`${D.y2}`,t:D.np,c:D.ph.now}); else if(id==='walkman') CH.push({draw:true,h:D.y2,t:'The cassette comes back as a picture that turns on a touch screen.'}); else CH.push({svg:DR,h:D.y2,t:D.np});
function makeTV(){
  const g=new THREE.Group(), wood=new THREE.MeshStandardMaterial({color:0x6b3f22,roughness:.55}), face=new THREE.MeshStandardMaterial({color:0x3a3632,roughness:.5,metalness:.4});
  g.add(new THREE.Mesh(rbox(6.4,4.6,3.4,.3,.12),wood)); const fr=new THREE.Mesh(rbox(6.0,4.2,.2,.18,.05),face); fr.position.z=1.62; g.add(fr);
  const u={tMap:{value:null},uTime:{value:0},uNoise:{value:0},uOn:{value:1}};
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(4.1,3.3),new THREE.ShaderMaterial({uniforms:u,vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D tMap;uniform float uTime,uNoise,uOn;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uTime*43.)*43758.5453);}
   void main(){vec2 c=vUv-.5;float r=dot(c,c);vec2 uv=.5+c*(1.+.22*r);vec2 q=abs(c)-vec2(.4);if(length(max(q,0.))>.1||uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
   float o=.0028+.002*uNoise;vec3 col=vec3(texture2D(tMap,uv+vec2(o,0.)).r,texture2D(tMap,uv).g,texture2D(tMap,uv-vec2(o,0.)).b);
   col*=.86+.14*sin(uv.y*900.);col+=(h(uv*vec2(320.,240.))-.5)*(.07+uNoise*.9);col*=1.-r*1.25;col*=.96+.04*sin(uTime*60.);gl_FragColor=vec4(mix(vec3(0.),col,uOn),1.);}`}));
  scr.position.set(-.75,0,1.74); g.add(scr);
  const bz=new THREE.Mesh(rbox(4.6,3.8,.22,.5,.06,hole(4.06,3.26,.42)),new THREE.MeshStandardMaterial({color:0x2a2724,roughness:.4,metalness:.5})); bz.position.set(-.75,0,1.8); g.add(bz);
  [.9,-.1].forEach(y=>{ const k=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.24,24),new THREE.MeshStandardMaterial({color:0xd7d2c6,metalness:.6,roughness:.3})); k.rotation.x=Math.PI/2; k.position.set(2.15,y,1.8); g.add(k); });
  for(let i=0;i<6;i++){ const s=new THREE.Mesh(new THREE.BoxGeometry(.9,.05,.05),new THREE.MeshStandardMaterial({color:0x1b1916})); s.position.set(2.15,-1-.16*i,1.75); g.add(s); }
  [0,1].forEach(i=>{ const a=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.8,6),new THREE.MeshStandardMaterial({color:0xcfd3da,metalness:.9,roughness:.2})); a.position.set(i?.8:-.05,2.95,0); a.rotation.z=i?-.5:.5; g.add(a); });
  [-2.6,2.6].forEach(x=>{ const l=new THREE.Mesh(new THREE.CylinderGeometry(.09,.06,1.3,8),wood); l.position.set(x,-2.8,.8); l.rotation.z=x<0?.25:-.25; g.add(l); });
  return {g,u};
}
const tvC=document.createElement('canvas'); tvC.width=640; tvC.height=480; const tvX=tvC.getContext('2d'); const tvTex=new THREE.CanvasTexture(tvC); tvTex.colorSpace=THREE.SRGBColorSpace;
const imgs={}; const getImg=k=>imgs[k]||(imgs[k]=Object.assign(new Image(),{src:img(k)}));
function drawChan(c,t){ const x=tvX; x.fillStyle='#14110e'; x.fillRect(0,0,640,480);
  if(c.draw){ x.fillStyle='#e9dfc4'; x.fillRect(150,150,340,190); x.fillStyle='#ff5b14'; x.fillRect(150,150,340,40);
    [230,410].forEach((cx,j)=>{ x.save(); x.translate(cx,265); x.rotate(t*1.6*(j?1:1.2)); x.fillStyle='#14171c'; x.beginPath(); x.arc(0,0,44,0,7); x.fill(); x.fillStyle='#e9dfc4'; for(let s=0;s<6;s++){ x.rotate(Math.PI/3); x.fillRect(-4,-24,8,14); } x.restore(); }); }
  else { const im=c.svg?(c.im||(c.im=Object.assign(new Image(),{src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(c.svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="800" height="640" '))}))):getImg(c.k); if(im.complete&&im.naturalWidth){ const s=Math.min(640/im.naturalWidth,480/im.naturalHeight)*(1+.04*Math.sin(t*.4)); const w=im.naturalWidth*s,h=im.naturalHeight*s; x.drawImage(im,(640-w)/2,(480-h)/2,w,h); } }
  tvTex.needsUpdate=true; }
function tvR(cv,w,h){ const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true}); r.setPixelRatio(Math.min(devicePixelRatio,1.5)); r.setSize(w,h,false); r.outputColorSpace=THREE.SRGBColorSpace;
  const sc=new THREE.Scene(); sc.environment=envFor(r); sc.add(new THREE.HemisphereLight(0xfff2e0,0x302018,.9)); const d=new THREE.DirectionalLight(0xffffff,1.4); d.position.set(-4,6,8); sc.add(d);
  const tv=makeTV(); tv.u.tMap.value=tvTex; sc.add(tv.g); const c=new THREE.PerspectiveCamera(30,w/h,.1,100); c.position.set(0,.4,19); return {r,sc,tv,c}; }
const TVDOCK=false;   /* the corner TV is switched off; its code stays so it can come back */
const tvS=tvR($('tvsmall'),264,224); tvS.tv.u.uNoise.value=.5;
let tvB=null, tvOn=false, ch=0, chT=0, paused=false, noise=0, lastS=0;
function setChan(i){ ch=(i+CH.length)%CH.length; chT=performance.now(); noise=1; const c=CH[ch];
  $('tvcap').innerHTML=`<b>${esc(D.t)} &middot; ${esc(c.h)}</b><span>${esc(c.t)}</span><small>${c.c?`${esc(c.c[1])}, ${esc(c.c[2])}`:'Drawn for this site'}</small>`; }
function tvLoop(now){ const t=now/1000;
  if(!tvOn){ const dk=$('tvdock'); if(TVDOCK&&!dk.classList.contains('off')&&!dk.classList.contains('away')&&now-lastS>66){ lastS=now; drawChan(CH[CH.length-1],t); tvS.tv.u.uTime.value=t; tvS.tv.g.rotation.y=.35+Math.sin(t*.7)*.06; tvS.r.render(tvS.sc,tvS.c); } }
  else { if(!paused&&now-chT>7000) setChan(ch+1); drawChan(CH[ch],t); noise*=.9; const u=tvB.tv.u; u.uTime.value=t; u.uNoise.value=noise; u.uOn.value=Math.min(1,u.uOn.value+.05); tvB.r.render(tvB.sc,tvB.c); }
  requestAnimationFrame(tvLoop); }
function tvOpen(){ const room=$('tvroom'); room.hidden=false; requestAnimationFrame(()=>room.classList.add('on')); tvOn=true;
  if(!tvB){ const r=$('tvbig').getBoundingClientRect(); tvB=tvR($('tvbig'),Math.max(320,r.width),Math.max(240,r.height)); tvB.c.position.set(-.5,1,15.5); tvB.c.lookAt(-.5,.3,0); }
  tvB.tv.u.uOn.value=0; setChan(0); $('tvOff').focus(); }
function tvClose(){ $('tvroom').classList.remove('on'); tvOn=false; setTimeout(()=>{$('tvroom').hidden=true;},450); $('tvdock').focus(); }
$('tvdock').onclick=tvOpen; $('tvOff').onclick=tvClose; $('tvNext').onclick=()=>setChan(ch+1); $('tvPrev').onclick=()=>setChan(ch-1);
$('tvPause').onclick=()=>{ paused=!paused; $('tvPause').innerHTML=paused?'&#9654;':'&#10074;&#10074;'; $('tvPause').setAttribute('aria-label',paused?'Play':'Pause'); };
addEventListener('keydown',e=>{ if(!tvOn) return; if(e.key==='Escape') tvClose(); if(e.key==='ArrowRight') setChan(ch+1); if(e.key==='ArrowLeft') setChan(ch-1);
  if(e.key==='Tab'){ const f=[...$('tvroom').querySelectorAll('button')]; const i=f.indexOf(document.activeElement); if(e.shiftKey&&i<=0){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey&&i===f.length-1){ e.preventDefault(); f[0].focus(); } } });
addEventListener('resize',()=>{ if(tvB){ const r=$('tvbig').getBoundingClientRect(); tvB.r.setSize(r.width,r.height,false); tvB.c.aspect=r.width/r.height; tvB.c.updateProjectionMatrix(); } });
requestAnimationFrame(tvLoop);
// the corner TV steps aside at the notes and footer, so it never covers them
if('IntersectionObserver' in window){ const seen=new Set(); const io=new IntersectionObserver(es=>{ es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target)); $('tvdock').classList.toggle('away',seen.size>0); }); ['site'].forEach(k=>$(k)&&io.observe($(k))); }
// and it only sits in the hero, where nothing else needs that corner
if('IntersectionObserver' in window){ new IntersectionObserver(es=>$('tvdock').classList.toggle('off',!es[0].isIntersecting)).observe(hero); }
// a tall photo gets a tall frame instead of a hard crop
document.querySelectorAll('.wide:not(.sm):not(.drawn) img').forEach(im=>{ const f=()=>{ const r=im.naturalWidth/im.naturalHeight, w=im.closest('.wide'); if(r<.95) w.classList.add('tall'); else w.querySelector('.ph').style.aspectRatio=Math.min(1.78,Math.max(1.2,r)).toFixed(3); }; if(im.complete&&im.naturalWidth) f(); else im.addEventListener('load',f,{once:true}); });
document.querySelectorAll('.wide').forEach(w=>w.classList.add('zoom')); reveal([['.hero-t>*:not(.act):not(.steps)',70],['.story .sh'],['.sc',120],['.spec .sh'],['.spec table'],['#dk>*',120],['#next a',100]]);
