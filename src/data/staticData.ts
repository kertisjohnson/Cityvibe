import { Badge, Post } from '../types';

export const STATES_AND_CITIES = {
  "Alabama": [
    { id: "al-bhm", name: "Birmingham" },
    { id: "al-mtg", name: "Montgomery" },
    { id: "al-mbl", name: "Mobile" },
    { id: "al-hsv", name: "Huntsville" },
    { id: "al-tus", name: "Tuscaloosa" },
    { id: "al-aub", name: "Auburn" },
    { id: "al-dth", name: "Dothan" },
    { id: "al-dec", name: "Decatur" }
  ],
  "Alaska": [
    { id: "ak-anc", name: "Anchorage" },
    { id: "ak-fai", name: "Fairbanks" },
    { id: "ak-jun", name: "Juneau" },
    { id: "ak-was", name: "Wasilla" },
    { id: "ak-sit", name: "Sitka" },
    { id: "ak-ktc", name: "Ketchikan" },
    { id: "ak-knd", name: "Kenai" }
  ],
  "Arizona": [
    { id: "az-phx", name: "Phoenix" },
    { id: "az-mes", name: "Mesa" },
    { id: "az-cha", name: "Chandler" },
    { id: "az-sco", name: "Scottsdale" },
    { id: "az-gle", name: "Glendale" },
    { id: "az-tuc", name: "Tucson" },
    { id: "az-tem", name: "Tempe" },
    { id: "az-flg", name: "Flagstaff" },
    { id: "az-ym", name: "Yuma" },
    { id: "az-gby", name: "Gilbert" }
  ],
  "Arkansas": [
    { id: "ar-lit", name: "Little Rock" },
    { id: "ar-fay", name: "Fayetteville" },
    { id: "ar-fsm", name: "Fort Smith" },
    { id: "ar-spr", name: "Springdale" },
    { id: "ar-jnb", name: "Jonesboro" },
    { id: "ar-rog", name: "Rogers" },
    { id: "ar-pbl", name: "Pine Bluff" },
    { id: "ar-hsp", name: "Hot Springs" }
  ],
  "California": [
    { id: "ca-la", name: "Los Angeles" },
    { id: "ca-sf", name: "San Francisco" },
    { id: "ca-sd", name: "San Diego" },
    { id: "ca-sj", name: "San Jose" },
    { id: "ca-sac", name: "Sacramento" },
    { id: "ca-oak", name: "Oakland" },
    { id: "ca-fre", name: "Fresno" },
    { id: "ca-ana", name: "Anaheim" },
    { id: "ca-lb", name: "Long Beach" },
    { id: "ca-bak", name: "Bakersfield" }
  ],
  "Colorado": [
    { id: "co-den", name: "Denver" },
    { id: "co-col", name: "Colorado Springs" },
    { id: "co-aur", name: "Aurora" },
    { id: "co-fcl", name: "Fort Collins" },
    { id: "co-bld", name: "Boulder" },
    { id: "co-pbl", name: "Pueblo" },
    { id: "co-gjt", name: "Grand Junction" },
    { id: "co-gla", name: "Greeley" }
  ],
  "Connecticut": [
    { id: "ct-bpt", name: "Bridgeport" },
    { id: "ct-nhv", name: "New Haven" },
    { id: "ct-hfd", name: "Hartford" },
    { id: "ct-stm", name: "Stamford" },
    { id: "ct-wtb", name: "Waterbury" },
    { id: "ct-nwr", name: "Norwalk" },
    { id: "ct-dan", name: "Danbury" }
  ],
  "Delaware": [
    { id: "de-wil", name: "Wilmington" },
    { id: "de-dov", name: "Dover" },
    { id: "de-new", name: "Newark" },
    { id: "de-mld", name: "Milford" },
    { id: "de-smr", name: "Smyrna" },
    { id: "de-reh", name: "Rehoboth Beach" }
  ],
  "Florida": [
    { id: "fl-mia", name: "Miami" },
    { id: "fl-orl", name: "Orlando" },
    { id: "fl-tam", name: "Tampa" },
    { id: "fl-jax", name: "Jacksonville" },
    { id: "fl-tlh", name: "Tallahassee" },
    { id: "fl-fld", name: "Fort Lauderdale" },
    { id: "fl-stp", name: "St. Petersburg" },
    { id: "fl-pco", name: "Pensacola" },
    { id: "fl-key", name: "Key West" },
    { id: "fl-gvl", name: "Gainesville" }
  ],
  "Georgia": [
    { id: "ga-atl", name: "Atlanta" },
    { id: "ga-sav", name: "Savannah" },
    { id: "ga-col", name: "Columbus" },
    { id: "ga-aug", name: "Augusta" },
    { id: "ga-mac", name: "Macon" },
    { id: "ga-ath", name: "Athens" },
    { id: "ga-ros", name: "Roswell" }
  ],
  "Hawaii": [
    { id: "hi-hnl", name: "Honolulu" },
    { id: "hi-hil", name: "Hilo" },
    { id: "hi-kai", name: "Kailua" },
    { id: "hi-lhn", name: "Lahaina" },
    { id: "hi-kah", name: "Kahului" },
    { id: "hi-liw", name: "Lihue" }
  ],
  "Idaho": [
    { id: "id-boi", name: "Boise" },
    { id: "id-mer", name: "Meridian" },
    { id: "id-npa", name: "Nampa" },
    { id: "id-idp", name: "Idaho Falls" },
    { id: "id-poc", name: "Pocatello" },
    { id: "id-cda", name: "Coeur d'Alene" },
    { id: "id-twn", name: "Twin Falls" }
  ],
  "Illinois": [
    { id: "il-chi", name: "Chicago" },
    { id: "il-aur", name: "Aurora" },
    { id: "il-rfd", name: "Rockford" },
    { id: "il-jol", name: "Joliet" },
    { id: "il-nap", name: "Naperville" },
    { id: "il-spr", name: "Springfield" },
    { id: "il-pdr", name: "Peoria" },
    { id: "il-chm", name: "Champaign" }
  ],
  "Indiana": [
    { id: "in-ind", name: "Indianapolis" },
    { id: "in-fwy", name: "Fort Wayne" },
    { id: "in-evn", name: "Evansville" },
    { id: "in-sbn", name: "South Bend" },
    { id: "in-blo", name: "Bloomington" },
    { id: "in-crl", name: "Carmel" },
    { id: "in-ham", name: "Hammond" }
  ],
  "Iowa": [
    { id: "ia-dsm", name: "Des Moines" },
    { id: "ia-crp", name: "Cedar Rapids" },
    { id: "ia-dvn", name: "Davenport" },
    { id: "ia-sxc", name: "Sioux City" },
    { id: "ia-ic", name: "Iowa City" },
    { id: "ia-wat", name: "Waterloo" },
    { id: "ia-dbq", name: "Dubuque" }
  ],
  "Kansas": [
    { id: "ks-wic", name: "Wichita" },
    { id: "ks-ovp", name: "Overland Park" },
    { id: "ks-kck", name: "Kansas City" },
    { id: "ks-top", name: "Topeka" },
    { id: "ks-law", name: "Lawrence" },
    { id: "ks-onl", name: "Olathe" },
    { id: "ks-man", name: "Manhattan" }
  ],
  "Kentucky": [
    { id: "ky-lou", name: "Louisville" },
    { id: "ky-lex", name: "Lexington" },
    { id: "ky-bgl", name: "Bowling Green" },
    { id: "ky-owb", name: "Owensboro" },
    { id: "ky-cov", name: "Covington" },
    { id: "ky-frk", name: "Frankfort" },
    { id: "ky-pad", name: "Paducah" }
  ],
  "Louisiana": [
    { id: "la-nor", name: "New Orleans" },
    { id: "la-btr", name: "Baton Rouge" },
    { id: "la-shv", name: "Shreveport" },
    { id: "la-laf", name: "Lafayette" },
    { id: "la-lch", name: "Lake Charles" },
    { id: "la-mon", name: "Monroe" },
    { id: "la-alx", name: "Alexandria" }
  ],
  "Maine": [
    { id: "me-por", name: "Portland" },
    { id: "me-lew", name: "Lewiston" },
    { id: "me-bgr", name: "Bangor" },
    { id: "me-aug", name: "Augusta" },
    { id: "me-bid", name: "Biddeford" },
    { id: "me-san", name: "Sanford" }
  ],
  "Maryland": [
    { id: "md-bal", name: "Baltimore" },
    { id: "md-col", name: "Columbia" },
    { id: "md-gth", name: "Gaithersburg" },
    { id: "md-ann", name: "Annapolis" },
    { id: "md-fdr", name: "Frederick" },
    { id: "md-slv", name: "Silver Spring" },
    { id: "md-roc", name: "Rockville" }
  ],
  "Massachusetts": [
    { id: "ma-bos", name: "Boston" },
    { id: "ma-wor", name: "Worcester" },
    { id: "ma-spr", name: "Springfield" },
    { id: "ma-cam", name: "Cambridge" },
    { id: "ma-low", name: "Lowell" },
    { id: "ma-nbf", name: "New Bedford" },
    { id: "ma-pms", name: "Plymouth" }
  ],
  "Michigan": [
    { id: "mi-det", name: "Detroit" },
    { id: "mi-grr", name: "Grand Rapids" },
    { id: "mi-war", name: "Warren" },
    { id: "mi-lan", name: "Lansing" },
    { id: "mi-aar", name: "Ann Arbor" },
    { id: "mi-flt", name: "Flint" },
    { id: "mi-kal", name: "Kalamazoo" },
    { id: "mi-tc", name: "Traverse City" }
  ],
  "Minnesota": [
    { id: "mn-msp", name: "Minneapolis" },
    { id: "mn-stp", name: "Saint Paul" },
    { id: "mn-dul", name: "Duluth" },
    { id: "mn-roc", name: "Rochester" },
    { id: "mn-blm", name: "Bloomington" },
    { id: "mn-scl", name: "Saint Cloud" },
    { id: "mn-bmd", name: "Bemidji" }
  ],
  "Mississippi": [
    { id: "ms-jan", name: "Jackson" },
    { id: "ms-gpt", name: "Gulfport" },
    { id: "ms-biq", name: "Biloxi" },
    { id: "ms-hat", name: "Hattiesburg" },
    { id: "ms-mer", name: "Meridian" },
    { id: "ms-tup", name: "Tupelo" }
  ],
  "Missouri": [
    { id: "mo-kcm", name: "Kansas City" },
    { id: "mo-stl", name: "Saint Louis" },
    { id: "mo-spr", name: "Springfield" },
    { id: "mo-col", name: "Columbia" },
    { id: "mo-stj", name: "Saint Joseph" },
    { id: "mo-jfc", name: "Jefferson City" },
    { id: "mo-jpl", name: "Joplin" }
  ],
  "Montana": [
    { id: "mt-bil", name: "Billings" },
    { id: "mt-mso", name: "Missoula" },
    { id: "mt-gft", name: "Great Falls" },
    { id: "mt-bzm", name: "Bozeman" },
    { id: "mt-hln", name: "Helena" },
    { id: "mt-bte", name: "Butte" }
  ],
  "Nebraska": [
    { id: "ne-oma", name: "Omaha" },
    { id: "ne-lnk", name: "Lincoln" },
    { id: "ne-bll", name: "Bellevue" },
    { id: "ne-gri", name: "Grand Island" },
    { id: "ne-kny", name: "Kearney" },
    { id: "ne-flb", name: "Fremont" }
  ],
  "Nevada": [
    { id: "nv-lvs", name: "Las Vegas" },
    { id: "nv-rno", name: "Reno" },
    { id: "nv-hed", name: "Henderson" },
    { id: "nv-car", name: "Carson City" },
    { id: "nv-elk", name: "Elko" },
    { id: "nv-sks", name: "Sparks" }
  ],
  "New Hampshire": [
    { id: "nh-man", name: "Manchester" },
    { id: "nh-nas", name: "Nashua" },
    { id: "nh-con", name: "Concord" },
    { id: "nh-pms", name: "Portsmouth" },
    { id: "nh-der", name: "Derry" },
    { id: "nh-rtr", name: "Rochester" }
  ],
  "New Jersey": [
    { id: "nj-new", name: "Newark" },
    { id: "nj-jcy", name: "Jersey City" },
    { id: "nj-pat", name: "Paterson" },
    { id: "nj-pnb", name: "Princeton" },
    { id: "nj-trn", name: "Trenton" },
    { id: "nj-acy", name: "Atlantic City" },
    { id: "nj-hob", name: "Hoboken" }
  ],
  "New Mexico": [
    { id: "nm-abq", name: "Albuquerque" },
    { id: "nm-las", name: "Las Cruces" },
    { id: "nm-sfe", name: "Santa Fe" },
    { id: "nm-ros", name: "Roswell" },
    { id: "nm-frm", name: "Farmington" },
    { id: "nm-pob", name: "Rio Rancho" }
  ],
  "New York": [
    { id: "ny-nyc", name: "New York City" },
    { id: "ny-buf", name: "Buffalo" },
    { id: "ny-roc", name: "Rochester" },
    { id: "ny-syr", name: "Syracuse" },
    { id: "ny-alb", name: "Albany" },
    { id: "ny-yon", name: "Yonkers" },
    { id: "ny-utq", name: "Utica" }
  ],
  "North Carolina": [
    { id: "nc-clt", name: "Charlotte" },
    { id: "nc-ral", name: "Raleigh" },
    { id: "nc-gso", name: "Greensboro" },
    { id: "nc-dur", name: "Durham" },
    { id: "nc-wsn", name: "Winston-Salem" },
    { id: "nc-avl", name: "Asheville" },
    { id: "nc-wil", name: "Wilmington" }
  ],
  "North Dakota": [
    { id: "nd-far", name: "Fargo" },
    { id: "nd-bis", name: "Bismarck" },
    { id: "nd-gfk", name: "Grand Forks" },
    { id: "nd-mot", name: "Minot" },
    { id: "nd-wls", name: "Williston" },
    { id: "nd-dck", name: "Dickinson" }
  ],
  "Ohio": [
    { id: "oh-col", name: "Columbus" },
    { id: "oh-cle", name: "Cleveland" },
    { id: "oh-cin", name: "Cincinnati" },
    { id: "oh-tol", name: "Toledo" },
    { id: "oh-akr", name: "Akron" },
    { id: "oh-day", name: "Dayton" },
    { id: "oh-can", name: "Canton" }
  ],
  "Oklahoma": [
    { id: "ok-okc", name: "Oklahoma City" },
    { id: "ok-tul", name: "Tulsa" },
    { id: "ok-nor", name: "Norman" },
    { id: "ok-edm", name: "Edmond" },
    { id: "ok-bar", name: "Broken Arrow" },
    { id: "ok-law", name: "Lawton" },
    { id: "ok-mor", name: "Moore" },
    { id: "ok-mwc", name: "Midwest City" },
    { id: "ok-end", name: "Enid" },
    { id: "ok-stw", name: "Stillwater" },
    { id: "ok-mkg", name: "Muskogee" },
    { id: "ok-btv", name: "Bartlesville" },
    { id: "ok-ows", name: "Owasso" },
    { id: "ok-shn", name: "Shawnee" },
    { id: "ok-pnc", name: "Ponca City" },
    { id: "ok-ard", name: "Ardmore" },
    { id: "ok-ykn", name: "Yukon" },
    { id: "ok-dnc", name: "Duncan" },
    { id: "ok-bxb", name: "Bixby" },
    { id: "ok-jnk", name: "Jenks" },
    { id: "ok-clr", name: "Claremore" },
    { id: "ok-ssp", name: "Sand Springs" },
    { id: "ok-spl", name: "Sapulpa" },
    { id: "ok-elr", name: "El Reno" },
    { id: "ok-mst", name: "Mustang" },
    { id: "ok-dur", name: "Durant" },
    { id: "ok-mca", name: "McAlester" },
    { id: "ok-ada", name: "Ada" },
    { id: "ok-alt", name: "Altus" },
    { id: "ok-tah", name: "Tahlequah" },
    { id: "ok-chk", name: "Chickasha" },
    { id: "ok-gln", name: "Glenpool" },
    { id: "ok-wdw", name: "Woodward" }
  ],
  "Oregon": [
    { id: "or-pdx", name: "Portland" },
    { id: "or-slm", name: "Salem" },
    { id: "or-eug", name: "Eugene" },
    { id: "or-bnd", name: "Bend" },
    { id: "or-hrb", name: "Hillsboro" },
    { id: "or-med", name: "Medford" },
    { id: "or-ast", name: "Astoria" }
  ],
  "Pennsylvania": [
    { id: "pa-phl", name: "Philadelphia" },
    { id: "pa-pit", name: "Pittsburgh" },
    { id: "pa-all", name: "Allentown" },
    { id: "pa-eri", name: "Erie" },
    { id: "pa-rdg", name: "Reading" },
    { id: "pa-scr", name: "Scranton" },
    { id: "pa-har", name: "Harrisburg" }
  ],
  "Rhode Island": [
    { id: "ri-pvd", name: "Providence" },
    { id: "ri-war", name: "Warwick" },
    { id: "ri-crn", name: "Cranston" },
    { id: "ri-pwt", name: "Pawtucket" },
    { id: "ri-npt", name: "Newport" },
    { id: "ri-wst", name: "Westerly" }
  ],
  "South Carolina": [
    { id: "sc-cha", name: "Charleston" },
    { id: "sc-col", name: "Columbia" },
    { id: "sc-grn", name: "Greenville" },
    { id: "sc-myb", name: "Myrtle Beach" },
    { id: "sc-rkh", name: "Rock Hill" },
    { id: "sc-spb", name: "Spartanburg" }
  ],
  "South Dakota": [
    { id: "sd-sxf", name: "Sioux Falls" },
    { id: "sd-rap", name: "Rapid City" },
    { id: "sd-abr", name: "Aberdeen" },
    { id: "sd-ptr", name: "Pierre" },
    { id: "sd-brk", name: "Brookings" },
    { id: "sd-wat", name: "Watertown" }
  ],
  "Tennessee": [
    { id: "tn-nsh", name: "Nashville" },
    { id: "tn-mem", name: "Memphis" },
    { id: "tn-knx", name: "Knoxville" },
    { id: "tn-cha", name: "Chattanooga" },
    { id: "tn-clv", name: "Clarksville" },
    { id: "tn-mur", name: "Murfreesboro" },
    { id: "tn-jnc", name: "Johnson City" }
  ],
  "Texas": [
    { id: "tx-aus", name: "Austin" },
    { id: "tx-hou", name: "Houston" },
    { id: "tx-dal", name: "Dallas" },
    { id: "tx-san", name: "San Antonio" },
    { id: "tx-ftw", name: "Fort Worth" },
    { id: "tx-elp", name: "El Paso" },
    { id: "tx-crp", name: "Corpus Christi" },
    { id: "tx-pln", name: "Plano" },
    { id: "tx-lub", name: "Lubbock" }
  ],
  "Utah": [
    { id: "ut-slc", name: "Salt Lake City" },
    { id: "ut-wvc", name: "West Valley City" },
    { id: "ut-prv", name: "Provo" },
    { id: "ut-stg", name: "St. George" },
    { id: "ut-ogd", name: "Ogden" },
    { id: "ut-rem", name: "Orem" },
    { id: "ut-pcy", name: "Park City" }
  ],
  "Vermont": [
    { id: "vt-brl", name: "Burlington" },
    { id: "vt-rtn", name: "Rutland" },
    { id: "vt-sbg", name: "South Burlington" },
    { id: "vt-mpl", name: "Montpelier" },
    { id: "vt-col", name: "Colchester" },
    { id: "vt-bnn", name: "Bennington" }
  ],
  "Virginia": [
    { id: "va-vab", name: "Virginia Beach" },
    { id: "va-nfk", name: "Norfolk" },
    { id: "va-ric", name: "Richmond" },
    { id: "va-chk", name: "Chesapeake" },
    { id: "va-arl", name: "Arlington" },
    { id: "va-npt", name: "Newport News" },
    { id: "va-axn", name: "Alexandria" }
  ],
  "Washington": [
    { id: "wa-sea", name: "Seattle" },
    { id: "wa-tac", name: "Tacoma" },
    { id: "wa-bel", name: "Bellevue" },
    { id: "wa-spk", name: "Spokane" },
    { id: "wa-van", name: "Vancouver" },
    { id: "wa-oly", name: "Olympia" },
    { id: "wa-bhm", name: "Bellingham" }
  ],
  "West Virginia": [
    { id: "wv-crw", name: "Charleston" },
    { id: "wv-hts", name: "Huntington" },
    { id: "wv-mgw", name: "Morgantown" },
    { id: "wv-pks", name: "Parkersburg" },
    { id: "wv-whl", name: "Wheeling" },
    { id: "wv-mtb", name: "Martinsburg" }
  ],
  "Wisconsin": [
    { id: "wi-mke", name: "Milwaukee" },
    { id: "wi-msn", name: "Madison" },
    { id: "wi-grb", name: "Green Bay" },
    { id: "wi-ken", name: "Kenosha" },
    { id: "wi-rac", name: "Racine" },
    { id: "wi-apl", name: "Appleton" },
    { id: "wi-osh", name: "Oshkosh" }
  ],
  "Wyoming": [
    { id: "wy-chy", name: "Cheyenne" },
    { id: "wy-cpr", name: "Casper" },
    { id: "wy-lar", name: "Laramie" },
    { id: "wy-jks", name: "Jackson" },
    { id: "wy-rks", name: "Rock Springs" },
    { id: "wy-shd", name: "Sheridan" }
  ]
};

export const BADGES: Badge[] = [
  {
    id: "b-bronze",
    badge_name: "Bronze Status 🟫",
    description: "Basic entry-level citizen rank.",
    icon: "Star",
    color: "#B45309", // Bronze
    point_threshold: 0
  },
  {
    id: "b-silver",
    badge_name: "Silver Status 🥈",
    description: "Active local contributor milestone.",
    icon: "Shield",
    color: "#9CA3AF", // Silver
    point_threshold: 500
  },
  {
    id: "b-topaz",
    badge_name: "Topaz Status 💛",
    description: "Prominent community guide with premium city navigation access.",
    icon: "Zap",
    color: "#F59E0B", // Yellow
    point_threshold: 2500
  },
  {
    id: "b-sapphire",
    badge_name: "Sapphire Status 💙",
    description: "Distinguished neighborhood legend with prestige rating.",
    icon: "Award",
    color: "#2563EB", // Blue
    point_threshold: 10000
  },
  {
    id: "b-emerald",
    badge_name: "Emerald Status 💚",
    description: "Elite command status with high-level server authorization.",
    icon: "Trophy",
    color: "#10B981", // Emerald Green
    point_threshold: 25000
  },
  {
    id: "b-diamond",
    badge_name: "Diamond Status 💎",
    description: "The ultimate city VIP resident master tier.",
    icon: "Sparkles",
    color: "#B9E8EA", // Diamond Blue
    point_threshold: 100000
  }
];

export const INITIAL_POSTS: Post[] = [
  // Los Angeles
  {
    id: "post-la-1",
    content: "Sunset over Santa Monica pier is absolutely stunning tonight! 🌅 Anyone else catching this breeze?",
    image_url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    city_id: "ca-la",
    city_name: "Los Angeles",
    owner_id: "user-la-1",
    username: "John Beach",
    avatar_color: "#FF2D78",
    avatar_url: null,
    like_count: 14,
    comment_count: 3,
    is_reported: false,
    created_at: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: "post-la-2",
    content: "Avoid the 405 northbound near Sunset. Absolute parking lot right now! 🚗🚗🚗",
    image_url: null,
    city_id: "ca-la",
    city_name: "Los Angeles",
    owner_id: "user-la-2",
    username: "Alex Driver",
    avatar_color: "#00D9FF",
    avatar_url: null,
    like_count: 22,
    comment_count: 8,
    is_reported: false,
    created_at: new Date(Date.now() - 7200000).toISOString()
  },

  // San Francisco
  {
    id: "post-sf-1",
    content: "The fog over Golden Gate Bridge is super thick today. It's Karl the Fog's absolute peak season! 🌫️🌉",
    image_url: "https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&w=800&q=80",
    city_id: "ca-sf",
    city_name: "San Francisco",
    owner_id: "user-sf-1",
    username: "Sarah Higgins",
    avatar_color: "#A855F7",
    avatar_url: null,
    like_count: 31,
    comment_count: 5,
    is_reported: false,
    created_at: new Date(Date.now() - 1800000).toISOString()
  },
  {
    id: "post-sf-2",
    content: "Best sourdough in Mission district? Drop your recommendations below! 🥖👇",
    image_url: null,
    city_id: "ca-sf",
    city_name: "San Francisco",
    owner_id: "user-sf-2",
    username: "Thomas Baker",
    avatar_color: "#FFD700",
    avatar_url: null,
    like_count: 9,
    comment_count: 15,
    is_reported: false,
    created_at: new Date(Date.now() - 5400000).toISOString()
  },

  // New York City
  {
    id: "post-nyc-1",
    content: "Central Park walks in the summer are unmatched. Spotted a jazz quartet playing near the Bethesda Fountain! 🎷🌳",
    image_url: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=800&q=80",
    city_id: "ny-nyc",
    city_name: "New York City",
    owner_id: "user-nyc-1",
    username: "Kertis Johnson",
    avatar_color: "#00FF88",
    avatar_url: null,
    like_count: 45,
    comment_count: 11,
    is_reported: false,
    created_at: new Date(Date.now() - 1200000).toISOString()
  },
  {
    id: "post-nyc-2",
    content: "Does anyone know if the L train is running on schedule this weekend? Need to get to Williamsburg soon.",
    image_url: null,
    city_id: "ny-nyc",
    city_name: "New York City",
    owner_id: "user-nyc-2",
    username: "Lisa Vance",
    avatar_color: "#FF2D78",
    avatar_url: null,
    like_count: 5,
    comment_count: 14,
    is_reported: false,
    created_at: new Date(Date.now() - 10800000).toISOString()
  },

  // Seattle
  {
    id: "post-sea-1",
    content: "Pike Place market was buzzing today! Grabbed some fresh flowers and the best clam chowder. 💐🍲",
    image_url: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=800&q=80",
    city_id: "wa-sea",
    city_name: "Seattle",
    owner_id: "user-sea-1",
    username: "Rebecca Reynolds",
    avatar_color: "#00D9FF",
    avatar_url: null,
    like_count: 18,
    comment_count: 2,
    is_reported: false,
    created_at: new Date(Date.now() - 4000000).toISOString()
  },

  // Austin
  {
    id: "post-aus-1",
    content: "Great live music at South Congress tonight! Truly keeping Austin weird. 🎸🌮",
    image_url: "https://images.unsplash.com/photo-1531058020387-3be344559be6?auto=format&fit=crop&w=800&q=80",
    city_id: "tx-aus",
    city_name: "Austin",
    owner_id: "user-aus-1",
    username: "Elena Taylor",
    avatar_color: "#FFD700",
    avatar_url: null,
    like_count: 29,
    comment_count: 6,
    is_reported: false,
    created_at: new Date(Date.now() - 2500000).toISOString()
  },

  // Miami
  {
    id: "post-mia-1",
    content: "South Beach is absolutely sparkling today! The water is warm and crystal clear. 🏖️🌊🏊‍♂️",
    image_url: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=800&q=80",
    city_id: "fl-mia",
    city_name: "Miami",
    owner_id: "user-mia-1",
    username: "Carlos Soler",
    avatar_color: "#FF2D78",
    avatar_url: null,
    like_count: 37,
    comment_count: 4,
    is_reported: false,
    created_at: new Date(Date.now() - 1500000).toISOString()
  }
];
