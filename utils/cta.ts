import { Product } from '../types';

export interface ProductCtaInput {
  name?: string;
  provider?: string;
  domain?: string;
  originalUrl?: string;
  type?: Product['type'];
  source?: Product['source'];
  categoryIds?: number[];
  categoryNames?: string[];
  couponCode?: string;
  tag?: string;
}

export interface ProductCtaOptions {
  /** Use shorter labels for narrow horizontal sliders and strips */
  compact?: boolean;
}

interface CtaPair {
  full: string;
  compact: string;
}

// ─── Finance & Banking Detectors ──────────────────────────────────────────────
const FINANCE_PROVIDER_RE =
  /\b(bank|sbicard|sbi\s*card|bobcard|bob\s*card|scapia|kiwi|gokiwi|pop\s*club|getpopcard|novio|credilio|mymoneymantra|paisabazaar|bankbazaar|hdfc|axis|icici|idfc|indusind|kotak|au\s*bank|federal|yes\s*bank|sbi|pnb|canara|union\s*bank|citi|hsbc|rbl|amex|standard\s*chartered|bajaj\s*finserv|zagg|fatakpay|instamoney|kreditpe|kreditbee|loanhub|zurich|acko|policybazaar|godigit|star\s*health|starhealth|nexo|robinhood|groww|zerodha|upstox|angel\s*one|dhan|niyo|fi\.money|jupiter|moneygram|borrowell|kovocredit|finbro|lenme|ebc|rockwallet|cimb|ktc|uob|ringgit|moneyview|payme|tax1099|cleartax|jar\b|paytm)\b/i;

const MERCHANT_PAYMENT_PROMO_RE =
  /\b(bank\s*(?:discounts?|cashback|offers?|instant|savings?)|(?:credit|debit)\s*cards?|card\s*emi|easy\s*emi|no[\s-]*cost\s*emi|easy\s*credit|bank\s*card|upi\s*(?:offers?|discounts?|now)|prepaid\s*order|payday\s*(?:sale|savings?|deals?|offers?))\b/i;

const CREDIT_CARD_RE =
  /\b(credit\s*cards?|creditcard|cc\s+cpl|cc(?=\s*[-–])|bob\s*card|bobcard|sbicard|sbi\s*card|rupay\s*card|secured\s*card|pop\s*club|getpopcard|scapia|gokiwi|kiwi\s*credit|zagg\s*credit|novio|tata\s*neu\s*hdfc|swiggy\s*credit)\b/i;

const DEBIT_FOREX_CARD_RE =
  /\b(debit\s*cards?|forex\s*card|global\s*card|prepaid\s*card|travel\s*card|niyo)\b/i;

const BANK_ACCOUNT_RE =
  /\b(kotak\s*811|kotak811|savings?\s*account|current\s*account|salary\s*account|bank\s*account|zero\s*balance|digital\s*bank(?:ing)?|open\s*account|au\s*0101|fi\s*money|jupiter\s*money|indus\s*indie|airtel\s*payments?\s*bank|nre\s*account|nro\s*account)\b/i;

const INSURANCE_RE =
  /\b(insurance|insure|mediclaim|term\s*life|term\s*plan|health\s*cover|motor\s*cover|car\s*cover|bike\s*cover|policybazaar|zurich\s*kotak|zurichkotak|acko|godigit|care\s*health|star\s*health|starhealth|niva\s*bupa|hdfc\s*ergo|icici\s*lombard|bajaj\s*allianz|tata\s*aig)\b/i;

const LOAN_AGGREGATOR_RE =
  /\b(loan\s*hub|loanhub|loanhubindia|paisabazaar|bankbazaar|mymoneymantra)\b/i;

const LOAN_RE =
  /\b(loans?|emi\s*app|credit\s*line|pay\s*later|paylater|payday\s*loan|fatakpay|instamoney|kreditbee|cashe|moneyview|fibe|zype|mpokket|stashfin|finbro|lenme|payme|bajaj\s*finserv|piramal\s*finance|tata\s*capital|lendingkart|indifi|muthoot|prefr|smartcoin|olyv|kissht|truebalance|earlysalary|navi\s*loan|instant\s*cash)\b/i;

const CREDIT_SCORE_RE =
  /\b(credit\s*score|cibil|borrowell|onescore|experian|credit\s*karma)\b/i;

const CREDIT_BUILDER_RE = /\b(kovocredit|kovo\s*credit|credit\s*builder)\b/i;

const DEMAT_RE =
  /\b(demat|broking|stock\s*broker|zerodha|upstox|angel\s*one|angelone|dhan\.co|mstock|m\.stock|5paisa|fyers|motilal\s*oswal|icici\s*direct|hdfc\s*sky|kotak\s*neo|alice\s*blue|sharekhan|sbi\s*securities|samco|paytm\s*money|nuvama|iifl\s*securities)\b/i;

const TRADING_RE =
  /\b(stock\s*trading|share\s*market|equity\s*trading|forex\s*trading|crypto\s*trading|robinhood|ebc\.com|\bebc\b|exness|octafx|webull|etoro|interactive\s*brokers)\b/i;

const INVESTMENT_RE =
  /\b(mutual\s*funds?|\bsip\b(?!per)|fixed\s*deposit|digital\s*gold|sovereign\s*gold|gold\s*etf|gold\s*bond|gold\s*saving|safegold|safe\s*gold|mmtc[\s-]?pamp|gullak|jar\s*(?:app|cpft)|\bnps\b|\bppf\b|invest(?:ing|ment|or)?s?|wealth|groww|kuvera|smallcase|scripbox|et\s*money|indmoney|stable\s*money|wint\s*wealth|nexo|coindcx|coinswitch|mudrex|wazirx|binance|bybit|coinbase|rockwallet)\b/i;

const REMITTANCE_RE =
  /\b(money\s*transfer|remit(?:tance)?|moneygram|remitly|western\s*union|xoom|skrill|payoneer|instarem|bookmyforex|worldremit|revolut)\b/i;

const TAX_RE =
  /\b(cleartax|taxbuddy|tax2win|tax1099|itr\s*filing|income\s*tax\s*filing|file\s*itr|turbotax)\b/i;

const UPI_APP_RE = /\b(paytm\s*secure\s*upi|phonepe|gpay|google\s*pay|mobikwik|freecharge|bharatpe)\b/i;
const FINTECH_APP_RE = /\b(kreditpe|kredit\.pe|cred\.club|paytm)\b/i;

// ─── Explicit Product-Noun Detectors (checked on title/name before broad brands) ───
const CAKE_RE = /\b(bento\s*cakes?|birthday\s*cakes?|cakes?|cupcakes?|pastries?)\b/i;
const FLOWER_NOUN_RE = /\b(flowers?|bouquets?|roses?\s*bouquet)\b/i;
const FLOWER_BRAND_RE = /\b(floweraura|flower\s*aura)\b/i;
const WATCH_RE =
  /\b(smartwatch(?:es)?|apple\s*watch|wrist\s*watch(?:es)?|chronographs?|watches|watch\s*(?:series|\d|for|from|at|sale|collection)|timex|marathonwatch|kospet|titan(?:'s)?\s*(?:stellar|edge|raga|watch)|gonoise)\b/i;
const LAPTOP_RE = /\b(laptops?|macbooks?|chromebooks?|ultrabooks?|thinkpad|aspire\s*\d|ideapad)\b/i;
const MOBILE_PHONE_RE =
  /\b(smartphones?|mobile\s*phones?|iphones?|pixel\s*\d+|galaxy\s*[sazmf]\d*|oneplus\s*\d*\w*|redmi|poco|vivo\s*[vxty]|oppo\s*(?:reno|find|f\d|a\d|k\d)|reno\d+|find\s*x|realme\s*(?:gt|narzo|\d+)|razer\s*phone|motorola|nothing\s*phone|iqoo|5g\s*phone|\b5g\b)\b/i;
const AUDIO_RE =
  /\b(earbuds?|headphones?|headsets?|earphones?|airpods?|neckband|speakers?|soundbars?|earplugs?|loop\s*earplugs|boat[\s-]lifestyle|\bboat\b|goboult|hammeronline|\bhammer\b|hammerhead|shokz|pebblecart|wiimhome|realme\s*buds)\b/i;
const TYRE_RE = /\b(tyres?|tires?|tyresnmore|mrf\s*tyre|ceat\s*tyre|goodyear\s*tyre|pirelli)\b/i;
const RIDING_GEAR_RE =
  /\b(helmets?|riding\s*gear|riding\s*jacket|trekking\s*gear|camping\s*gear|outdoor\s*gear|hiking\s*gear|reisemoto|adventuras|kingcampoutdoors|flextail|motorcycle\s*gear)\b/i;
const SHOE_RE =
  /\b(shoes?|sneakers?|sandals?|crocs|heels?|loafers?|boots?|flip[\s-]*flops?|slippers?|footwear|kicks|aldo|aldoshoes|campus\s*shoes|lotto\s*sport|ten\s*x\s*you|kicks\s*crew|skechers)\b/i;
const EYEWEAR_RE = /\b(eyewear|sunglasses?|spectacles?|eyeglasses?|lenskart|voyage\s*eyewear|eyejack)\b/i;
const PERFUME_RE =
  /\b(perfumes?|fragrances?|scents?|eau\s*de\s*parfum|\bedp\b|\bedt\b|cologne|deodorants?|body\s*mist|titan\s*skinn|skinn\s*by\s*titan|skinn\.in|ajmal\s*perfumes|eze\s*perfume|kenaz\s*perfumes|neeshperfumes|\bdenver\b|denverformen)\b/i;
const JEWELLERY_RE =
  /\b(jewel(?:lery|ry)|diamonds?|bangles?|necklaces?|earrings?|bracelets?|pendants?|mangalsutra|anklets?|diamond\s*ring|gold\s*ring|silver\s*ring|eternz|irasva|gemsmantra)\b/i;
const BAGS_LUGGAGE_RE =
  /\b(luggage|suitcases?|trolleys?|backpacks?|rucksacks?|duffels?|handbags?|clutches?|tote\s*bags?|sling\s*bags?|wallets?|skybags|nasher\s*miles|nashermiles|lavieworld|the\s*wallet\s*store|american\s*tourister|samsonite|charles\s*&\s*keith|charleskeith|boggbag|\btumi\b)\b/i;
const BABY_KIDS_RE =
  /\b(baby\s*(?:bedding|sipper|gear|care|cloth|wipes|lotion)|sippers?|breast\s*pumps?|strollers?|prams?|diapers?|cradles?|cribs?|kids['’]?\s*(?:apparel|clothing|wear)|r\s*for\s*rabbit|firstcry|luvlap|momcozy|moms\s*home|pandas\s*box|wishluck)\b/i;
const MATTRESS_RE = /\b(mattress(?:es)?|sleepwell|sleepycat|kurlon|wakefit)\b/i;
const RENTAL_RE = /\b(furlenco|rentomojo|cityfurnish|livpure\s*smart|livpuresmart)\b/i;
const GARMENT_RE =
  /\b(t-?shirts?|shirts?|polos?|pants?|jeans|kurtas?|kurtis?|sarees?|dresses?|skirts?|co-?ord\s*sets?|jackets?|fleece|hoodies?|sweatshirts?|sweaters?|cardigans?|blazers?|coats?|jerseys?|joggers?|leggings?|chinos?|cargos?|blouses?|tunics?|palazzos?|dupattas?|denims?|jumpsuits?|scarves?|scarf|lingerie|nightwear|innerwear|swimwear|boxers?|activewear|sportswear|gym\s*wear|fitness\s*wear|apparel|clothing|lehenga|trousers?|shorts?|ethnic\s*wear|(?:women|men|kids)['’]?s?\s+tops?|\btops\b)\b/i;
const KITCHENWARE_RE =
  /\b(stainless\s*steel\s*(?:bottle|tumbler|flask|shaker)|water\s*bottles?|tumblers?|shakers?|flasks?|bakeware|cookware|kitchenware|kadhai|cast\s*iron|skillet|air\s*fryer|dining\s*(?:room|table|chair|set)|furniture|sofas?|loungers?|recliners?|chairs?|beds?|study\s*tables?|bedsheets?|blankets?|quilts?|comforters?|duvets?|pillows?|curtains?|lamps?|candles?|bedding)\b/i;

// ─── Travel Detectors ─────────────────────────────────────────────────────────
const CAFE_RE =
  /\b(cafe|coffee\s*shop|bakery|restaurant|bistro|starbucks|barista|food\s*order|dining\s*(?:offer|deal|discount|out|bill))\b/i;
const FLIGHT_RE =
  /\b(flights?|airlines?|air\s*india|airindia|indigo|akasa|vistara|air\s*asia|spicejet|qatar\s*airways|qatarairways|emirates|etihad|oman\s*air|omanair|vietnam\s*airlines|vietnamairlines|malaysia\s*airlines|malaysiaairlines|frenchbee|tap\s*air\s*portugal|kiwi\.com|kiwi\s*us|airpaz|fly\s+to|air\s*tickets?)\b/i;
const HOTEL_RE =
  /\b(hotels?|resorts?|hostels?|homestays?|vacation\s*stay|gostops|goibibo|itc\s*hotels|itchotels|millennium\s*hotels|millenniumhotels|trivago|zen\s*hotels|zenhotels|vilagale|senatorhr|oyo\b|airbnb|fabhotels|treebo)\b/i;
const TRAIN_RE =
  /\b(trains?|rail(?:way|ways)?|irctc|railyatri|rail\s*yatri|mytrainpal|raileurope|italiarail)\b/i;
const BUS_RE = /\b(bus\s*ticket|bus\s*booking|redbus|abhibus|flixbus|zingbus|intracity)\b/i;
const CAR_RENTAL_RE =
  /\b(car\s*rental|rent\s*a\s*car|rentcars|europcar|hertz|locauto|avis\.co|avis\b|discovercars|zoomcar|revv|savaari|airport\s*cab|cab\s*booking)\b/i;
const ESIM_RE = /(?:esim|e-sim|etravelsim|\broamify\b|\bsaily\b|\bsimbye\b|\bairalo\b|\bholafly\b|\bsakuramobile\b)/i;
const TRAVEL_WIFI_RE = /\b(ninjawifi|pocket\s*wifi|travel\s*wifi)\b/i;
const TRAVEL_GENERIC_RE =
  /\b(klook|pelago|trafalgar|viator|getyourguide|holiday\s*package|tour\s*package|makemytrip|cleartrip|easemytrip|traveloka|agoda|booking\.com|expedia|yatra|ixigo|travelstart|trip\.com|mister\s*aladin|\btiket\b)\b/i;

// ─── Electronics, Retail, Beauty, Wellness, Food ──────────────────────────────
const ELECTRONICS_RE =
  /\b(computers?|monitors?|desktops?|tablets?|ipads?|smart\s*tv|led\s*tv|oled\s*tv|qled\s*tv|xiaomi\s*tv|\btvs\b|televisions?|cameras?|chargers?|power\s*banks?|keyboards?|mouse|routers?|wi-?fi|heaters?|geysers?|irons?\s*and\s*garment\s*steamers?|garment\s*steamers?|mixers?|grinders?|coffee\s*machines?|vacuums?|air\s*purifiers?|air\s*conditioners?|split\s*ac|window\s*ac|refrigerators?|washing\s*machines?|appliances?|3d\s*printers?|webcams?|dyson|acer|lenovo|hp\.com|dell\.com|asus|samsung|ambrane|havells|philips|preethi|shark\s*ninja|sharkninja|agaro|vijay\s*sales|croma|reliance\s*digital|controlz|bytepe|plaud|emeet|gl-inet|bee-link|uperfect|lemorele|longer3d|atovio|oppo\s*india|oppo\.com|\brealme\b|cashify|zapvi|razer)\b/i;

const WELLNESS_RE =
  /\b(supplements?|whey|proteins?(?!\s*bar)|creatine|mass\s*gainer|pre[\s-]?workout|endurance\s*boost|multivitamins?|vitamins?|gummies|collagen|omega[\s-]*3|ashwagandha|biotin|probiotics?|capsules?|ayurved(?:a|ic)|shilajit|pharma|medicines?|diagnostics?|lab\s*tests?|healthkart|muscleblaze|muscletech|fuelone|big\s*muscles|gritzo|hkvitals|hyugalife|wellbeing\s*nutrition|zandu|kapiva|fitspire|fytika|dr\.\s*morepen|lightlife360|fittr|jeena\s*sikho|ageasy|trunativ|nutriburst|medibuddy|1mg|pharmeasy|netmeds|hemp\s*bombs|mymuse|bio\s*organic|hackdaily)\b/i;

const BEAUTY_RE =
  /\b(skincare|skin\s*care|skin\s*game|natural\s*beauty|hair\s*care|hair\s*wax|pomade|oral\s*care|lipsticks?|serums?|shampoos?|soaps?|cosmetics?|makeup|sunscreens?|moisturizers?|face\s*wash|cleansing\s*milk|body\s*milk|milk\s*(?:sunscreen|toner|lotion)|roll-?on|period\s*stain|sanitary|toothpaste|toothbrush|flosser|sugar\s*cosmetics|dot\s*&\s*key|dotandkey|nykaa|mamaearth|minimalist|plum\s*goodness|forest\s*essentials|bombay\s*shaving|the\s*man\s*company|swiss\s*beauty|quench\s*botanics|quenchbotanics|\bquench\b|innisfree|bare\s*anatomy|olive\s*young|numbuz|gharsoaps|mycosiq|asaya|amiro|brillare|bubble\s*me|buyindusvalley|bynakedfact|fluxtheory|full\s*shine|indulgeo|jeannot|sirona|perfora|nuawomen|kindlife|nadula)\b/i;

const FOOD_GROCERY_RE =
  /\b(pizzas?|burgers?|biryani|swiggy|zomato|dominos|kfc|mcdonald|blinkit|zepto|instamart|bigbasket|licious|country\s*delight|doodhvale|grocer(?:y|ies)|snacks?|chocolates?|ice\s*creams?|minus30|organic\s*mandya|organicmandya|milld|sweets(?!\s*dreams)|protein\s*bars?|muesli|oats|honey|ghee|dairy|\bmilk\b|\btea\b|coffee\s*beans?|instant\s*coffee|superyou|eatclub|freshmenu|behrouz|faasos|horlicks|purenutrition|organic\s*essentials|dry\s*fruits?|gobble)\b/i;

const GIFTS_RE =
  /\b(indian\s*gifts|igp\.com|ferns\s*n\s*petals|\bfnp\b|winni|archies|gift\s*hampers?|secret\s*santa|gifting|photobook|funkoeurope|curiositybox|puzzle\s*master|(?<!free\s)\bgifts?\b)\b/i;

const FASHION_BRAND_RE =
  /\b(fashion|ajio|myntra|biba|bewakoof|beyoung|blackberrys|decathlon|boldfit|enamor|dressfolk|jaypore|tigc|my\s*designation|columbia\s*sportswear|coofandy|avidlove|debenhams|cahoot|fyva|g4free|lilysilk|one8|padel\s*market|cvlife|uniqlo|puma|nike|adidas|reebok|zara|strch|oyela|selenichast|vollyc)\b/i;

const HOME_BRAND_RE =
  /\b(tupperware|shoptupperware|milton|pepperfry|godrej\s*interio|interio\.com|vaaree|my\s*trident|mytrident|living\s*shapes|livingshapes|lets\s*beco|letsbeco|chumbak|seva\s*homes|sevahome|\bsolara\b|stoa\s*paris|stoaparis|hozodesign|myabi|themyabi|crystal\s*heal|stick\s*it\s*up|stampezee|homestyler|jartoo|autofull)\b/i;

const GENERAL_STORE_RE =
  /\b(aliexpress|banggood|dhgate|alibaba|geekbuying|shopclues|tata\s*cliq|tatacliq|digihaat|hamara\s*mall|hamaramall|one\s*india\s*mall|oneindiamall|moglix|toolstoday|amazon|flipkart|meesho|snapdeal|jiomart)\b/i;

// ─── Books, Magazines, Education ──────────────────────────────────────────────
const MAGAZINE_RE = /\b(magzter|magazines?|mint\s*mumbai)\b/i;
const BOOKS_RE = /\b(books?|abebooks|bookchor|thriftbooks|iberlibro|kindle|audible|ebooks?|novels?)\b/i;
const EDUCATION_RE =
  /\b(courses?|bootcamps?|certifications?|live\s*classes?|tutors?|tutoring|online\s*school|academy|coding\s*class|coursera|udemy|udacity|guvi|edx\.org|\bedx\b|upgrad|scaler|simplilearn|preply|ixl\.com|\bixl\b|rosetta\s*stone|rosettastone|mindvalley|novakid|nova\s*kid|codeyoung|education\.com|skillshare|byju|unacademy|physics\s*wallah|duolingo|learnworlds|competitive\s*exam)\b/i;

// ─── AI, VPN, Hosting, Domains, Software & SaaS ───────────────────────────────
const AI_TOOL_RE =
  /\b(\bai\b|artificial\s*intelligence|chatgpt|midjourney|krisp|hailuo|hailuoai|tripo|tripo3d|emergent\.sh|\bemergent\b|bitscale|snowfire|beautiful\s*ai|essaydone|adcreative|browse\s*ai|meshy|reclaim\.ai|sintra\.ai|vozo|onspace|gamma\.app|veed|picwish|castmagic|aisdr|airia|plansom|z\.ai|hyper3d|hi3d|invideo|rankprompt)\b/i;

const VPN_RE = /vpn/i;

const SECURITY_SOFTWARE_RE =
  /\b(antivirus|cybersecurity|360totalsecurity|trend\s*micro|ccleaner|norton|mcafee|kaspersky|bitdefender|clevguard|malwarebytes|optery|sentrypc|tenable|veeam|internxt|iproyal|pyproxy|soax|thordata|brightdata|proxies?)\b/i;

const DOMAIN_RE =
  /\b(domain\.com|domain\s*(?:name|registration|privacy|search)|buy\s*domain|switch\s*your\s*domain|\.online\s*reg|\bhover\b|hover\.com|network\s*solutions|networksolutions)\b/i;

const HOSTING_RE =
  /(?:(?<!g)(?<!local)host(?!el|age|ess)|\bnamecheap\b|\bgodaddy\b|\bbigrock\b|\bsiteground\b|\bwpengine\b|\bcloudways\b|\bdigitalocean\b|\bchemicloud\b|\bverpex\b|\bplesk\b|\brunpod\b|\bvps\b)/i;

const BUILDER_SAAS_RE =
  /\b(netlify|vercel|elementor|shopify|wix\.com|squarespace|webflow|unbounce|debutify|glideapps|coohom|cohoom|leadpages|site123|hasthemes|gravityforms)\b/i;

const FINANCE_SOFTWARE_RE =
  /\b(monarch\s*money|monarchmoney|sage\.com|\bsage\b|quickbooks|xero|freshbooks|zoho\s*books|bill\.com|deel\.com|\bdeel\b|khatabook|vyapar|tally|rise\s*works|riseworks)\b/i;

const SOFTWARE_SAAS_RE =
  /\b(software|saas|annual\s*plan|basic\s*plan|pro\s*plan|business\s*plan|corel|adobe|canva|envato|placeit|capcut|skylum|imyfone|winzip|mindmanager|switcher\s*studio|truecaller|manychat|kartra|brevo|omnisend|campaign\s*monitor|campaigner|databox|aircall|callhippo|callrail|apollo\.io|leadfeeder|junglescout|brand24|quicksigner|sanebox|lightpdf|easeus|gitmind|getscreen|pacdora|tellent|shiftie|macrosoft|fax\.plus|alohi|zenpire|close\.com|notify\s*me|mulerun|doba|zendrop|blinq|diginius|getresponse|moosend|jibble|parallels|printify|webcatalog|surveysparrow|surveymonkey|tradifyhq|trainual|renderforest|reply\.io|sendcloud|similarweb|softorino|superfiliate|wati|whatconverts|livestorm|zenzap|techsmith|camtasia|snagit|antigravity\.tech|aisle\.studio)\b/i;

// ─── Gaming, Entertainment, Services ──────────────────────────────────────────
const GAME_PLAY_RE = /\b(world\s*of\s*(?:warships|tanks)|play\s*free)\b/i;
const GAME_TOPUP_RE =
  /\b(codashop|seagm|unipin|top-?up|bgmi\s*uc|uc\s+with|diamonds?\s*top-?up)\b/i;
const GAMING_RE =
  /\b(video\s*games?|pc\s*games?|game\s*keys?|game\s*deals?|gaming|steam|playstation|xbox|nintendo|valorant|pubg|bgmi|gameseal|gamivo|kinguin|humble\s*bundle|gearup|esports|sorare)\b/i;

const TICKETS_RE =
  /\b(tickets?|theatre|theater|concerts?|bookmyshow|moretickets|londontheatre|attractiontickets|gigsberg|todaytix|pvr|inox|live\s*events?)\b/i;

const STOCK_MEDIA_RE =
  /\b(pond5|shutterstock|getty\s*images|istock|stock\s*video|stock\s*footage|digital\s*art|printable)\b/i;

const OTT_RE =
  /\b(ott\b|movies?\s*&\s*tv|crunchyroll|trybinge|binge\s*movies|netflix|hotstar|prime\s*video|sonyliv|zee5|jiocinema|spotify|vzy\s*ott)\b/i;

const WORKSPACE_RE = /\b(regus|coworking|office\s*space|wework|coworkshop)\b/i;
const VET_CARE_RE = /\b(dutch\.com|\bdutch\b)\b/i;
const HOME_SERVICE_RE =
  /\b(broomees|urban\s*company|home\s*cleaning|maid\s*service|house\s*help|salon\s*at\s*home|spa\s*booking)\b/i;
const RESUME_RE = /\b(sheetsresume|resume\s*builder)\b/i;
const JOBS_RE = /\b(flexjobs|remote\s*jobs|job\s*board|naukri|indeed)\b/i;

function pick(pair: CtaPair, compact: boolean): string {
  return compact ? pair.compact : pair.full;
}

function isMerchantPaymentPromo(
  input: ProductCtaInput,
  nameLower: string,
  providerDomainLower: string
): boolean {
  if (input.source !== 'cuelinks_offer') return false;
  if (FINANCE_PROVIDER_RE.test(providerDomainLower)) return false;
  return MERCHANT_PAYMENT_PROMO_RE.test(nameLower);
}

/**
 * Returns true if the product itself (ignoring cross-tagged broad categories and
 * bank/card payment discount promos on retail stores) is a genuine financial product.
 */
export function isGenuineFinanceProduct(input: ProductCtaInput): boolean {
  const nameLower = (input.name || '').toLowerCase();
  const providerDomainLower = `${input.provider || ''} ${input.domain || ''}`.toLowerCase();
  const productText = `${nameLower} ${providerDomainLower}`;
  const paymentPromo = isMerchantPaymentPromo(input, nameLower, providerDomainLower);

  if (INSURANCE_RE.test(productText)) return true;

  if (!paymentPromo) {
    if (
      CREDIT_CARD_RE.test(productText) ||
      DEBIT_FOREX_CARD_RE.test(productText) ||
      BANK_ACCOUNT_RE.test(productText) ||
      LOAN_AGGREGATOR_RE.test(productText) ||
      LOAN_RE.test(productText) ||
      CREDIT_SCORE_RE.test(productText) ||
      CREDIT_BUILDER_RE.test(productText) ||
      DEMAT_RE.test(productText) ||
      TRADING_RE.test(productText) ||
      INVESTMENT_RE.test(productText) ||
      REMITTANCE_RE.test(productText) ||
      TAX_RE.test(productText) ||
      UPI_APP_RE.test(productText) ||
      FINTECH_APP_RE.test(productText) ||
      (/\bbank\b/i.test(productText) && !/\bpower\s*bank\b/i.test(productText))
    ) {
      return true;
    }
  }

  // Non-finance items cross-tagged into Finance (e.g. Chumbak bakeware, Dutch vet care, BILL SaaS)
  if (
    paymentPromo ||
    VET_CARE_RE.test(productText) ||
    FINANCE_SOFTWARE_RE.test(productText) ||
    SOFTWARE_SAAS_RE.test(productText) ||
    /^\s*bill\s*$/i.test(input.provider || '') ||
    ELECTRONICS_RE.test(productText) ||
    MOBILE_PHONE_RE.test(productText) ||
    LAPTOP_RE.test(productText) ||
    WATCH_RE.test(productText) ||
    AUDIO_RE.test(productText) ||
    KITCHENWARE_RE.test(productText) ||
    HOME_BRAND_RE.test(productText) ||
    FASHION_BRAND_RE.test(productText) ||
    GARMENT_RE.test(productText) ||
    SHOE_RE.test(productText) ||
    BEAUTY_RE.test(productText) ||
    WELLNESS_RE.test(productText) ||
    FOOD_GROCERY_RE.test(productText) ||
    GENERAL_STORE_RE.test(productText) ||
    FLIGHT_RE.test(productText) ||
    HOTEL_RE.test(productText) ||
    TRAVEL_GENERIC_RE.test(productText) ||
    EDUCATION_RE.test(productText) ||
    AI_TOOL_RE.test(productText) ||
    VPN_RE.test(productText) ||
    HOSTING_RE.test(productText)
  ) {
    return false;
  }

  return (
    ['credit_card', 'loan', 'banking', 'insurance', 'investment', 'demat'].includes(
      input.type || ''
    ) ||
    (input.categoryIds || []).some((id) => id === 5 || id === 20)
  );
}

/**
 * Infers a sharp Product['type'] checking product-level signals before broad categories
 * so cross-tagged listings get accurate badges, descriptions, risk notices, and CTAs.
 */
export function inferSmartProductType(
  categoryNames: string[],
  name: string,
  provider = '',
  domain = '',
  source?: Product['source']
): Product['type'] {
  const nameLower = (name || '').toLowerCase();
  const providerDomainLower = `${provider} ${domain}`.toLowerCase();
  const productText = `${nameLower} ${providerDomainLower}`;
  const paymentPromo = isMerchantPaymentPromo({ source }, nameLower, providerDomainLower);

  // 1. Product-specific finance & banking
  if (INSURANCE_RE.test(productText)) return 'insurance';
  if (!paymentPromo) {
    if (CREDIT_CARD_RE.test(productText)) return 'credit_card';
    if (LOAN_AGGREGATOR_RE.test(productText) || LOAN_RE.test(productText)) return 'loan';
    if (DEMAT_RE.test(productText) || TRADING_RE.test(productText)) return 'demat';
    if (INVESTMENT_RE.test(productText)) return 'investment';
    if (
      BANK_ACCOUNT_RE.test(productText) ||
      DEBIT_FOREX_CARD_RE.test(productText) ||
      REMITTANCE_RE.test(productText) ||
      CREDIT_SCORE_RE.test(productText) ||
      CREDIT_BUILDER_RE.test(productText) ||
      TAX_RE.test(productText) ||
      UPI_APP_RE.test(productText) ||
      FINTECH_APP_RE.test(productText) ||
      (/\bbank\b/i.test(productText) && !/\bpower\s*bank\b/i.test(productText))
    ) {
      return 'banking';
    }
  }

  // 2. Explicit product nouns in title first (prevents e.g. Adventuras Fleece -> travel, SuperYou Bottle -> food)
  if (CAKE_RE.test(nameLower)) return 'food';
  if (TYRE_RE.test(nameLower) || RIDING_GEAR_RE.test(nameLower)) return 'shopping';
  if (LAPTOP_RE.test(nameLower) || MOBILE_PHONE_RE.test(nameLower) || AUDIO_RE.test(nameLower) || WATCH_RE.test(nameLower)) {
    return 'electronics';
  }
  if (SHOE_RE.test(nameLower) || EYEWEAR_RE.test(nameLower) || JEWELLERY_RE.test(nameLower) || GARMENT_RE.test(nameLower)) {
    return 'fashion';
  }
  if (BAGS_LUGGAGE_RE.test(nameLower) || BABY_KIDS_RE.test(nameLower) || MATTRESS_RE.test(nameLower) || KITCHENWARE_RE.test(nameLower)) {
    return 'shopping';
  }
  if (PERFUME_RE.test(nameLower) || BEAUTY_RE.test(nameLower) || WELLNESS_RE.test(nameLower)) {
    return 'health';
  }

  // 3. Brand/provider-level signals
  if (VET_CARE_RE.test(productText)) return 'services';
  if (CAFE_RE.test(productText) && !/\bcoffee\s*machines?\b/i.test(productText)) return 'food';
  if (RENTAL_RE.test(productText)) return 'shopping';
  if (
    BAGS_LUGGAGE_RE.test(productText) ||
    TYRE_RE.test(productText) ||
    RIDING_GEAR_RE.test(productText)
  ) {
    return 'shopping';
  }
  if (
    FLIGHT_RE.test(productText) ||
    HOTEL_RE.test(productText) ||
    TRAIN_RE.test(productText) ||
    BUS_RE.test(productText) ||
    CAR_RENTAL_RE.test(productText) ||
    ESIM_RE.test(productText) ||
    TRAVEL_WIFI_RE.test(productText) ||
    TRAVEL_GENERIC_RE.test(productText)
  ) {
    return 'travel';
  }
  if (
    ELECTRONICS_RE.test(productText) ||
    LAPTOP_RE.test(productText) ||
    MOBILE_PHONE_RE.test(productText) ||
    AUDIO_RE.test(productText) ||
    WATCH_RE.test(productText)
  ) {
    return 'electronics';
  }
  if (BEAUTY_RE.test(productText) || WELLNESS_RE.test(productText) || PERFUME_RE.test(productText)) {
    return 'health';
  }
  if (FOOD_GROCERY_RE.test(productText)) return 'food';
  if (
    FASHION_BRAND_RE.test(productText) ||
    SHOE_RE.test(productText) ||
    EYEWEAR_RE.test(productText) ||
    JEWELLERY_RE.test(productText)
  ) {
    return 'fashion';
  }
  if (
    HOME_BRAND_RE.test(productText) ||
    MATTRESS_RE.test(productText) ||
    BABY_KIDS_RE.test(productText) ||
    FLOWER_NOUN_RE.test(productText) ||
    FLOWER_BRAND_RE.test(productText) ||
    GIFTS_RE.test(productText) ||
    MAGAZINE_RE.test(productText) ||
    BOOKS_RE.test(productText)
  ) {
    return 'shopping';
  }
  if (EDUCATION_RE.test(productText)) return 'services';
  if (
    AI_TOOL_RE.test(productText) ||
    VPN_RE.test(productText) ||
    SECURITY_SOFTWARE_RE.test(productText) ||
    DOMAIN_RE.test(productText) ||
    HOSTING_RE.test(productText) ||
    BUILDER_SAAS_RE.test(productText) ||
    FINANCE_SOFTWARE_RE.test(productText) ||
    SOFTWARE_SAAS_RE.test(productText) ||
    /^\s*bill\s*$/i.test(provider)
  ) {
    return 'software';
  }
  if (GAME_PLAY_RE.test(productText) || GAME_TOPUP_RE.test(productText) || GAMING_RE.test(productText)) {
    return 'other';
  }
  if (TICKETS_RE.test(productText) || OTT_RE.test(productText) || STOCK_MEDIA_RE.test(productText)) {
    return 'other';
  }
  if (WORKSPACE_RE.test(productText) || HOME_SERVICE_RE.test(productText) || RESUME_RE.test(productText) || JOBS_RE.test(productText)) {
    return 'services';
  }
  if (GENERAL_STORE_RE.test(productText)) return 'shopping';

  // 4. Broad category-level fallback
  const catText = categoryNames.join(' ').toLowerCase();
  if (catText.includes('credit card') || catText.includes('credit_card')) return 'credit_card';
  if (catText.includes('loan')) return 'loan';
  if (catText.includes('insurance')) return 'insurance';
  if (catText.includes('demat') || catText.includes('trading') || catText.includes('broker')) return 'demat';
  if (catText.includes('mutual fund') || catText.includes('invest')) return 'investment';
  if (catText.includes('finance') || catText.includes('bank')) return 'banking';
  if (catText.includes('travel') || catText.includes('flight') || catText.includes('hotel')) return 'travel';
  if (catText.includes('electronic') || catText.includes('mobile') || catText.includes('laptop')) return 'electronics';
  if (catText.includes('fashion') || catText.includes('apparel') || catText.includes('clothing')) return 'fashion';
  if (catText.includes('food') || catText.includes('grocery')) return 'food';
  if (catText.includes('health') || catText.includes('beauty') || catText.includes('pharma')) return 'health';
  if (catText.includes('software') || catText.includes('artificial intelligence') || catText.includes('vpn')) return 'software';
  if (catText.includes('service') || catText.includes('education')) return 'services';
  if (catText.includes('gaming') || catText.includes('entertainment') || catText.includes('other')) return 'other';
  return 'shopping';
}

/**
 * Returns a crisp, accurate, product-wise and category-wise CTA label for any brand or live offer.
 * Always computed dynamically so cached or state-passed items never display stale or wrong labels.
 */
export function getProductCtaLabel(
  product: ProductCtaInput,
  options: ProductCtaOptions = {}
): string {
  const compact = Boolean(options.compact);
  const nameLower = (product.name || '').trim().toLowerCase();
  const providerRaw = (product.provider || '').trim();
  const providerDomainLower = `${providerRaw} ${product.domain || ''}`.trim().toLowerCase();
  const productText = `${nameLower} ${providerDomainLower}`;
  const categoryIds = Array.isArray(product.categoryIds) ? product.categoryIds : [];
  const categoryText = (product.categoryNames || []).join(' ').toLowerCase();
  const isOffer = product.source === 'cuelinks_offer';
  const hasCoupon = Boolean(product.couponCode && product.couponCode.trim().length > 0);
  const paymentPromo = isMerchantPaymentPromo(product, nameLower, providerDomainLower);

  const shop = (full: string, compactLbl = 'Shop Now') =>
    pick({ full: hasCoupon ? 'Shop with Code' : full, compact: compactLbl }, compact);
  const buy = (full: string, compactLbl = 'Buy Now') =>
    pick({ full: hasCoupon ? 'Buy with Code' : full, compact: compactLbl }, compact);
  const book = (full: string, compactLbl = 'Book Now') =>
    pick({ full: hasCoupon ? 'Book with Code' : full, compact: compactLbl }, compact);
  const order = (full: string, compactLbl = 'Order Now') =>
    pick({ full: hasCoupon ? 'Order with Code' : full, compact: compactLbl }, compact);
  const get = (full: string, compactLbl = 'Get Now') =>
    pick({ full: hasCoupon ? 'Get with Code' : full, compact: compactLbl }, compact);

  // ─── 1. Genuine Finance & Banking (checked first; skips retail bank-discount promos) ───
  if (INSURANCE_RE.test(productText)) {
    return pick({ full: 'Get Quote', compact: 'Get Quote' }, compact);
  }
  if (!paymentPromo) {
    if (CREDIT_CARD_RE.test(productText)) {
      return pick({ full: 'Apply for Card', compact: 'Apply Now' }, compact);
    }
    if (DEBIT_FOREX_CARD_RE.test(productText)) {
      return pick({ full: 'Get Card', compact: 'Get Card' }, compact);
    }
    if (BANK_ACCOUNT_RE.test(productText)) {
      return pick({ full: 'Open Account', compact: 'Open A/c' }, compact);
    }
    if (LOAN_AGGREGATOR_RE.test(productText)) {
      return pick({ full: 'Check Eligibility', compact: 'Apply Now' }, compact);
    }
    if (LOAN_RE.test(productText)) {
      return pick({ full: 'Apply for Loan', compact: 'Apply Now' }, compact);
    }
    if (CREDIT_SCORE_RE.test(productText)) {
      return pick({ full: 'Check Score', compact: 'Check Now' }, compact);
    }
    if (UPI_APP_RE.test(productText)) {
      return pick({ full: 'Get App', compact: 'Get App' }, compact);
    }
    if (CREDIT_BUILDER_RE.test(productText) || FINTECH_APP_RE.test(productText)) {
      return pick({ full: 'Apply Now', compact: 'Apply Now' }, compact);
    }
    if (DEMAT_RE.test(productText)) {
      return pick({ full: 'Open Demat', compact: 'Open Demat' }, compact);
    }
    if (TRADING_RE.test(productText)) {
      return pick({ full: 'Start Trading', compact: 'Trade Now' }, compact);
    }
    if (INVESTMENT_RE.test(productText)) {
      return pick({ full: 'Start Investing', compact: 'Invest Now' }, compact);
    }
    if (REMITTANCE_RE.test(productText)) {
      return pick({ full: 'Send Money', compact: 'Send Now' }, compact);
    }
    if (TAX_RE.test(productText)) {
      return pick({ full: 'File Taxes', compact: 'File Now' }, compact);
    }
    if (/\bbank\b/i.test(productText) && !/\bpower\s*bank\b/i.test(productText)) {
      const wantsAccount = /\b(account|savings?|current|salary|deposit|banking|811)\b/i.test(productText);
      return wantsAccount
        ? pick({ full: 'Open Account', compact: 'Open A/c' }, compact)
        : pick({ full: 'Apply Now', compact: 'Apply Now' }, compact);
    }
  }

  // ─── 2. Explicit Product-Noun Matches on Title (overrides broad brand & cross-tagged categories) ───
  if (RENTAL_RE.test(productText)) {
    return pick(
      { full: hasCoupon ? 'Rent with Code' : 'Rent Now', compact: 'Rent Now' },
      compact
    );
  }
  if (GAME_TOPUP_RE.test(productText)) {
    return pick(
      { full: hasCoupon ? 'Top Up & Save' : 'Top Up Now', compact: 'Top Up' },
      compact
    );
  }
  if (CAKE_RE.test(nameLower)) return order('Order Cake');
  if (TYRE_RE.test(nameLower)) return buy('Buy Tyres');
  if (RIDING_GEAR_RE.test(nameLower)) return shop('Shop Gear');
  if (LAPTOP_RE.test(nameLower)) return buy('Buy Laptop');
  if (MOBILE_PHONE_RE.test(nameLower)) return buy('Buy Phone');
  const isFreeAudioPromo = /\bfree\b[^,.]{0,18}\b(speaker|earbud|headphone)/i.test(nameLower);
  const isFreeBagPromo = /\bfree\b[^,.]{0,18}\b(clutch|pouch|bag)/i.test(nameLower);
  if (AUDIO_RE.test(nameLower) && !isFreeAudioPromo) {
    return shop('Shop Audio');
  }
  if (WATCH_RE.test(nameLower)) return shop('Shop Watches');
  if (SHOE_RE.test(nameLower)) return shop('Shop Shoes');
  if (EYEWEAR_RE.test(nameLower)) return shop('Shop Eyewear');
  if (PERFUME_RE.test(nameLower)) return shop('Shop Perfumes');
  if (JEWELLERY_RE.test(nameLower)) return shop('Shop Jewellery');
  if (BAGS_LUGGAGE_RE.test(nameLower) && !isFreeBagPromo) {
    return shop('Shop Bags');
  }
  if (MATTRESS_RE.test(nameLower)) return shop('Shop Mattress');
  if (BABY_KIDS_RE.test(nameLower)) return shop('Shop Baby Gear');
  if (GARMENT_RE.test(nameLower)) return shop('Shop Fashion');
  if (KITCHENWARE_RE.test(nameLower)) return shop('Shop Home');
  if (BEAUTY_RE.test(nameLower)) return shop('Shop Beauty');
  if (WELLNESS_RE.test(nameLower)) return shop('Shop Wellness');
  if (MAGAZINE_RE.test(nameLower)) {
    return pick({ full: hasCoupon ? 'Read with Code' : 'Read Now', compact: 'Read Now' }, compact);
  }
  if (/\btiktok\s*app\b/i.test(productText)) {
    return pick({ full: 'Get App', compact: 'Get App' }, compact);
  }
  if (/\btiktok\s*business\b/i.test(productText)) {
    return pick({ full: 'Get Started', compact: 'Get Started' }, compact);
  }
  if (/\breferral\s*program\b/i.test(productText)) {
    return pick({ full: 'Join Now', compact: 'Join Now' }, compact);
  }

  // ─── 3. Travel, Connectivity & Brand-Level Product Matches ───
  if (VET_CARE_RE.test(productText)) {
    return pick({ full: hasCoupon ? 'Get with Code' : 'Book Vet Care', compact: 'Book Now' }, compact);
  }
  if (CAFE_RE.test(productText) && !/\bcoffee\s*machines?\b/i.test(productText)) {
    return order('Order Now');
  }
  if (BAGS_LUGGAGE_RE.test(providerDomainLower) || (BAGS_LUGGAGE_RE.test(nameLower) && !isFreeBagPromo)) {
    return shop('Shop Bags');
  }
  if (TYRE_RE.test(productText)) return buy('Buy Tyres');
  if (RIDING_GEAR_RE.test(productText)) return shop('Shop Gear');
  if (ESIM_RE.test(productText)) return get('Get eSIM', 'Get eSIM');
  if (TRAVEL_WIFI_RE.test(productText)) return book('Rent WiFi');
  if (FLIGHT_RE.test(productText)) return book('Book Flight');
  if (HOTEL_RE.test(productText)) return book('Book Hotel');
  if (TRAIN_RE.test(productText)) return book('Book Train');
  if (BUS_RE.test(productText)) return book('Book Bus');
  if (CAR_RENTAL_RE.test(productText)) return book('Book Ride');
  if (TRAVEL_GENERIC_RE.test(productText)) return book('Book Now');

  // ─── 4. Brand-Level Software, AI, VPN, Domains & Hosting ───
  if (isOffer && /\bfree\s*trial\b/i.test(nameLower)) {
    return pick({ full: 'Start Free Trial', compact: 'Free Trial' }, compact);
  }
  if (EDUCATION_RE.test(productText)) {
    return pick({ full: hasCoupon ? 'Enroll & Save' : 'Enroll Now', compact: 'Enroll' }, compact);
  }
  if (VPN_RE.test(productText)) return get('Get VPN', 'Get VPN');
  if (DOMAIN_RE.test(productText)) return get('Get Domain');
  if (HOSTING_RE.test(productText)) return get('Get Hosting');
  if (SECURITY_SOFTWARE_RE.test(productText)) return get('Get Software');
  if (AI_TOOL_RE.test(productText)) {
    return pick({ full: hasCoupon ? 'Try with Code' : 'Try AI Tool', compact: 'Try Now' }, compact);
  }
  if (BUILDER_SAAS_RE.test(productText) || FINANCE_SOFTWARE_RE.test(productText) || /^\s*bill\s*$/i.test(providerRaw)) {
    return pick({ full: hasCoupon ? 'Get with Code' : 'Get Started', compact: 'Try Now' }, compact);
  }
  if (SOFTWARE_SAAS_RE.test(productText)) {
    return pick({ full: hasCoupon ? 'Get with Code' : 'Try Software', compact: 'Try Now' }, compact);
  }

  // ─── 5. Brand-Level Retail, Tech, Beauty, Wellness, Food & Media ───
  if (LAPTOP_RE.test(productText)) return buy('Buy Laptop');
  if (MOBILE_PHONE_RE.test(productText)) return buy('Buy Phone');
  if (WATCH_RE.test(productText)) return shop('Shop Watches');
  if (AUDIO_RE.test(providerDomainLower) || (AUDIO_RE.test(nameLower) && !isFreeAudioPromo)) {
    return shop('Shop Audio');
  }
  if (/\b(oppo|realme)\b/i.test(providerDomainLower)) return buy('Buy Phone');
  if (ELECTRONICS_RE.test(productText)) {
    return isOffer ? buy('Buy Now') : shop('Shop Tech', 'Shop Now');
  }
  if (BEAUTY_RE.test(productText)) return shop('Shop Beauty');
  if (WELLNESS_RE.test(productText)) return shop('Shop Wellness');
  if (PERFUME_RE.test(productText)) return shop('Shop Perfumes');
  if (FOOD_GROCERY_RE.test(productText)) return order('Order Now');
  if (FLOWER_NOUN_RE.test(nameLower)) {
    return pick({ full: hasCoupon ? 'Shop with Code' : 'Send Flowers', compact: 'Send Now' }, compact);
  }
  if (GIFTS_RE.test(nameLower)) return shop('Shop Gifts');
  if (FLOWER_BRAND_RE.test(productText)) {
    return pick({ full: hasCoupon ? 'Shop with Code' : 'Send Flowers', compact: 'Send Now' }, compact);
  }
  if (GIFTS_RE.test(productText)) return shop('Shop Gifts');
  if (/\bpublic\s*bikes\b/i.test(productText)) return shop('Shop Sports');
  if (/\bgraniteprinting\b/i.test(productText)) return shop('Shop Now');
  if (SHOE_RE.test(productText)) return shop('Shop Shoes');
  if (EYEWEAR_RE.test(productText)) return shop('Shop Eyewear');
  if (JEWELLERY_RE.test(productText)) return shop('Shop Jewellery');
  if (BABY_KIDS_RE.test(productText)) return shop('Shop Baby Gear');
  if (MATTRESS_RE.test(productText)) return shop('Shop Mattress');
  if (HOME_BRAND_RE.test(productText)) return shop('Shop Home');
  if (FASHION_BRAND_RE.test(productText)) return shop('Shop Fashion');
  if (MAGAZINE_RE.test(productText)) {
    return pick({ full: hasCoupon ? 'Read with Code' : 'Read Now', compact: 'Read Now' }, compact);
  }
  if (BOOKS_RE.test(productText)) return buy('Buy Books');
  if (GAME_PLAY_RE.test(productText)) {
    return pick({ full: 'Play Now', compact: 'Play Now' }, compact);
  }
  if (GAMING_RE.test(productText)) return buy('Get Games', 'Get Now');
  if (TICKETS_RE.test(productText)) return book('Book Tickets');
  if (OTT_RE.test(productText)) return get('Watch Now', 'Watch Now');
  if (STOCK_MEDIA_RE.test(productText)) return get('Browse Media', 'Explore');
  if (WORKSPACE_RE.test(productText)) return book('Book Workspace');
  if (HOME_SERVICE_RE.test(productText)) return book('Book Service');
  if (RESUME_RE.test(productText)) {
    return pick({ full: 'Build Resume', compact: 'Get Started' }, compact);
  }
  if (JOBS_RE.test(productText)) {
    return pick({ full: 'Explore Jobs', compact: 'Explore' }, compact);
  }
  if (GENERAL_STORE_RE.test(productText)) return shop('Shop Now');

  // ─── 6. Category-Level Fallback (all 20 active categories + future additions) ───
  const hasCat = (id: number, keyword: string) =>
    categoryIds.includes(id) || categoryText.includes(keyword);

  if (hasCat(20, 'credit card') || product.type === 'credit_card') {
    return pick({ full: 'Apply for Card', compact: 'Apply Now' }, compact);
  }
  if (product.type === 'loan' || categoryText.includes('loan')) {
    return pick({ full: 'Apply for Loan', compact: 'Apply Now' }, compact);
  }
  if (product.type === 'insurance' || categoryText.includes('insurance')) {
    return pick({ full: 'Get Quote', compact: 'Get Quote' }, compact);
  }
  if (product.type === 'demat' || categoryText.includes('demat') || categoryText.includes('trading')) {
    return pick({ full: 'Open Demat', compact: 'Open Demat' }, compact);
  }
  if (product.type === 'investment' || categoryText.includes('mutual fund') || categoryText.includes('invest')) {
    return pick({ full: 'Start Investing', compact: 'Invest Now' }, compact);
  }
  if (hasCat(5, 'finance') || product.type === 'banking') {
    return pick({ full: 'Apply Now', compact: 'Apply Now' }, compact);
  }
  if (hasCat(22, 'artificial intelligence')) {
    return pick({ full: hasCoupon ? 'Try with Code' : 'Try AI Tool', compact: 'Try Now' }, compact);
  }
  if (hasCat(21, 'software') || product.type === 'software') {
    return pick({ full: hasCoupon ? 'Get with Code' : 'Try Software', compact: 'Try Now' }, compact);
  }
  if (hasCat(16, 'education')) {
    return pick({ full: hasCoupon ? 'Enroll & Save' : 'Enroll Now', compact: 'Enroll' }, compact);
  }
  if (hasCat(11, 'travel') || product.type === 'travel') return book('Book Now');
  if (hasCat(7, 'food') || hasCat(23, 'grocery') || product.type === 'food') return order('Order Now');
  if (hasCat(25, 'mobile')) return buy('Buy Phone');
  if (hasCat(4, 'electronic') || product.type === 'electronics') {
    return isOffer ? buy('Buy Now') : shop('Shop Tech', 'Shop Now');
  }
  if (hasCat(6, 'flower') || categoryText.includes('gift')) return shop('Shop Gifts');
  if (hasCat(3, 'book')) return buy('Buy Books');
  if (hasCat(1, 'fashion') || product.type === 'fashion') return shop('Shop Fashion');
  if (hasCat(8, 'health') || hasCat(8, 'beauty') || product.type === 'health') return shop('Shop Beauty');
  if (hasCat(9, 'home & kitchen')) return shop('Shop Home');
  if (hasCat(17, 'sport')) return shop('Shop Sports');
  if (hasCat(2, 'baby')) return shop('Shop Baby Gear');
  if (product.type === 'shopping') return shop('Shop Now');
  if (hasCat(13, 'gaming')) return buy('Get Games', 'Get Now');
  if (hasCat(18, 'entertainment')) return get('Watch Now', 'Watch Now');
  if (hasCat(14, 'service') || product.type === 'services') return get('Get Started', 'Explore');

  // ─── 7. General fallback ───
  if (hasCoupon) return pick({ full: 'Shop with Code', compact: 'Use Code' }, compact);
  if (isOffer) return pick({ full: 'Get Deal', compact: 'Get Deal' }, compact);
  return pick({ full: 'Visit Store', compact: 'Visit' }, compact);
}
