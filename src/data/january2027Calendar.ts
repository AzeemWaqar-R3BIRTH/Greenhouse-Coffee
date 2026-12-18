export type CalendarItemFormat = 'reel' | 'static' | 'story';

export type CalendarBranchFocus =
  | 'Both Branches (Maskan & Jauhar)'
  | 'Maskan, Gulshan e Iqbal'
  | 'DSH 24/7, Gulistan e Jauhar';

export interface ProductionScriptBeat {
  time: string;
  visualAndShoot: string;
  audioAndVo: string;
  onScreenText: string;
}

export interface OnScreenTextOption {
  label: string;
  opening: string;
  closing: string;
}

export interface ProductionTip {
  title: string;
  detail: string;
}

export interface ReelProductionScript {
  heading: string;
  beats: readonly ProductionScriptBeat[];
  textOptionsHeading: string;
  textOptions: readonly OnScreenTextOption[];
  voAlternativesHeading: string;
  voAlternatives: readonly string[];
  proTipsHeading: string;
  proTips: readonly ProductionTip[];
}

export interface CalendarDayEntry {
  dayNumber: number;
  isoDate: string;
  displayDate: string;
  weekdayName: string;
  shortWeekday: string;
  format: CalendarItemFormat;
  formatCode: string;
  formatLabel: string;
  pillar: string;
  branchFocus: CalendarBranchFocus;
  audienceSegment: string;
  title: string;
  hook: string;
  reelDescription: string;
  shotList: readonly [string, string, string];
  captionAngle: string;
  audioCue: string;
  postTime: string;
  productionScript?: ReelProductionScript;
}

export const JAN_2027_CALENDAR_DAYS: readonly CalendarDayEntry[] = [
  {
    dayNumber: 1,
    isoDate: '2027-01-01',
    displayDate: 'Jan 01, 2027',
    weekdayName: 'Friday',
    shortWeekday: 'Fri',
    format: 'reel',
    formatCode: 'REEL 01',
    formatLabel: 'Feed Reel 01 of 12 · 28s Script',
    pillar: 'Cafe Experience',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Students & Remote Workers (Ages 18 to 25)',
    title: 'Desi Chaos to Greenhouse Match Cut (28s Launch Reel)',
    hook: 'Me trying to "lock in" for 2027 at home: (Abba TV volume 1000%, Amma on phone, kids running → THAP laptop slam → instant silence → Greenhouse Coffee match cut)',
    reelDescription:
      'Ye original idea pichle wale se kaafi zyada relatable aur authentic hai, kyunki har 18 to 25 saal ke larke/larki ne ghar ke lounge mein kaam karte hue exactly ye desi chaos jhela hota hai. Isme alag se scroll stop hook ki zaroorat nahi: pehle hi frame ka shor + funny relatability khud hi thumb rok degi, aur achanak slam to silence to calm Greenhouse match cut viewer ko aakhir tak baandh kar rakhega.',
    shotList: [
      '0:00 to 0:08: Home lounge desi chaos (Abba raising TV volume, kids fighting/running, Amma loudly chatting with Khala) ending in deadpan close up and crisp THAP laptop slam.',
      '0:08 to 0:16: 1 to 1.5s blackout hard cut into calm VO ("Your 2027 workspace partner · The Greenhouse"), exact 3x3 grid match cut opening laptop inside The Greenhouse Coffee, and ASMR charger plug in.',
      '0:16 to 0:28: Fresh coffee pour, headphones noise cancelling whoosh, indoor calm + outdoor seating + dessert sweep, closing hero shot: "Leave the noise behind. Lock in from Jan 1st at The Greenhouse Coffee."',
    ],
    captionAngle:
      'POV: Trying to "lock in" for 2027 at home. Leave the noise behind. Same goals, better environment from Jan 1, 2027 at The Greenhouse Coffee (Maskan & Gulistan e Jauhar).',
    audioCue:
      'Raw dry home chaos SFX (0:00 to 0:06) → laptop slam hard cut to dead silence (0:06 to 0:08) → calm deep VO J cut into warm lo fi acoustic beat + espresso, charger & headphone ASMR',
    postTime: '1:30 PM',
    productionScript: {
      heading: 'Mukammal 28 Second Script (Desi Chaos to Greenhouse Match Cut)',
      beats: [
        {
          time: '0:00 to 0:02',
          visualAndShoot:
            'Home Lounge (chaotic warm dull light): 20s ka larka laptop khole focus karne ki koshish kar raha hai. Frame ke side pe Abba remote dabaa ke TV ki awaaz tezi se upar kar dete hain.',
          audioAndVo:
            'Layered loud SFX: TV news/match ka tez shor + tezi se barhti volume.',
          onScreenText: 'Me trying to "lock in" for 2027 at home:',
        },
        {
          time: '0:02 to 0:04',
          visualAndShoot:
            '2 tez cuts (ya same wide frame mein background action): Chhote behen bhai peeche bhaagte/larte guzarte hain. Dusre cut mein Amma zor se phone pe Khala se hans hans ke baat kar rahi hain.',
          audioAndVo:
            'Bacchon ki chekh pukar + Amma ki awaaz: "Haan baji! Phir maine bhi keh diya..."',
          onScreenText: '(Text wahi rahe ya side pe chhota add ho: Volume: 1000%)',
        },
        {
          time: '0:04 to 0:06',
          visualAndShoot:
            'Larke ka deadpan / thaka hua close up: aankhein band karke gehri saans leta hai, dono haath laptop ke lid pe rakhta hai.',
          audioAndVo:
            'Shor apne peak par pahunchta hai · faint ringing/tension build up.',
          onScreenText: '(Text gayab kar do · sirf expression bolne do)',
        },
        {
          time: '0:06 to 0:08',
          visualAndShoot:
            'Exact Grid Framing: Larka THAP! karke laptop ki screen band kar deta hai.',
          audioAndVo:
            'Crisp laptop slam SFX · usi millisecond pe saara ghar ka shor DEAD STOP.',
          onScreenText: '(Blank)',
        },
        {
          time: '0:08 to 0:09.5',
          visualAndShoot:
            'Black Screen (sirf ~1 to 1.5 sec): Zyada lambi black screen pe viewer drop ho sakta hai, isliye isko crisp rakho. Subtle green/white glow mein logo flicker ho sakta hai.',
          audioAndVo:
            'Pure silence → halki soothing room tone start. Calm, deep VO: "Your 2027 workspace partner · The Greenhouse."',
          onScreenText: '2027 needs a better setup.',
        },
        {
          time: '0:09.5 to 0:13',
          visualAndShoot:
            'Grid Match Cut: Bilkul same framing aur position! Laptop ki screen open hoti hai · aur ab larka The Greenhouse Coffee mein baitha hai. Fresh lighting, halka sa sukoon wala smile.',
          audioAndVo:
            'Soft, soothing lo fi / calm acoustic beat + gentle cafe ambience (subtle spoon clink, halka espresso hum).',
          onScreenText: '2027 Lock In Mode: ON 🌿',
        },
        {
          time: '0:13 to 0:16',
          visualAndShoot:
            'Close up: Laptop charger smoothly charging dock mein plug hota hai.',
          audioAndVo: 'Satisfying ASMR plug in click.',
          onScreenText: 'Zero distractions. Full charge. 🔌',
        },
        {
          time: '0:16 to 0:20',
          visualAndShoot:
            '3 silky cuts: Fresh coffee pour shot → larka headphones kaano pe charhata hai (halka noise cancelling whoosh) → coffee ka ek sukoon bhara sip.',
          audioAndVo:
            'Espresso pouring sound + headphones lagte hi music aur clean & immersive ho jaye.',
          onScreenText: 'Fuel. Focus. Headphones on. ☕🎧',
        },
        {
          time: '0:20 to 0:24',
          visualAndShoot:
            'Soft b roll sweep: Andar ka calm corner → bahar ki hawa daar outdoor seating → side pe fresh dessert table pe rakha jata hai.',
          audioAndVo: 'Soothing beat continue + subtle plate/cup clink.',
          onScreenText: 'Indoor Calm · Outdoor Vibe · Desserts',
        },
        {
          time: '0:24 to 0:28',
          visualAndShoot:
            'Wide hero shot: Larka Headphones lagaye focus se kaam kar raha hai · samne coffee, dessert aur plugged in laptop. Brand logo + Jan 1st badge fade in.',
          audioAndVo:
            'VO (soft, confident): "Leave the noise behind. Lock in from Jan 1st at The Greenhouse Coffee."',
          onScreenText: 'Same goals. Better space. Jan 1, 2027 📍 The Greenhouse Coffee',
        },
      ],
      textOptionsHeading: 'Black Screen & 2027 On Screen Text Options',
      textOptions: [
        {
          label: 'Option A (Relatable + Punchy · Top Pick)',
          opening: 'POV: Trying to "lock in" for 2027 at home.',
          closing: '2027 starts with a better environment. Jan 1 📍 The Greenhouse Coffee',
        },
        {
          label: 'Option B (Short & Aesthetic)',
          opening: '2027 resolution: Focus. (neeche chhota: Reality:)',
          closing: 'Same goals. Quieter space. 2027 at The Greenhouse.',
        },
        {
          label: 'Option C (Desi Humor Mix)',
          opening: 'Abba ka TV vs Mera 2027 Plan.',
          closing: 'Ghar chhoro, lock in karo. From Jan 1 📍 The Greenhouse Coffee',
        },
      ],
      voAlternativesHeading: 'Blackout Transition VO Line Alternatives',
      voAlternatives: [
        '"Your 2027 workspace partner · The Greenhouse." (clean & commercial · closest to original thought)',
        '"2027 ke goals baray hain... to jagah bhi behtar honi chahiye."',
        '"Noise off. Focus on. Welcome to The Greenhouse."',
      ],
      proTipsHeading: 'Grid Match Cut & Audio ko Clean Banane ki Pro Tips',
      proTips: [
        {
          title: 'Reference frame save kar lena',
          detail:
            'Lounge wala shot record karte hi phone/camera ke 3x3 grid mein ek screenshot le lena · dekho ke larke ki naak, dono shoulders, aur laptop ki center line kis grid intersection pe hain. Greenhouse pe exact same height aur focal length (e.g., 1x lens, bina zoom change kiye) pe rakh kar shoot karo · cut butter smooth lagega.',
        },
        {
          title: 'Motion continuity',
          detail:
            'Lounge mein haath neeche aate hain (band karte hue) aur Greenhouse mein usi speed se upar jaate hain (kholte hue). Edit mein slam ke frame aur opening ke frame ke beech sirf ~1 to 1.5 second ka blackout rakho aur VO ko halki si pehle shuru karke Greenhouse frame ke upar le jao (J cut).',
        },
        {
          title: 'Audio contrast hi asli magic hai',
          detail:
            'Pehle 6 seconds ke SFX bilkul raw, dry aur slightly chaotic rakho (TV, Amma, bacche). Jaise hi laptop thap band ho, saare audio tracks hard cut kar do. Greenhouse khulte hi warm ambient sound aur ASMR clicks (charger, coffee pour, headphones) audience ko physically sukoon mehsoos karwayenge.',
        },
        {
          title: 'Lighting flip',
          detail:
            'Ghar ka scene slightly cool/harsh ya flat indoor light mein shoot karo, aur Greenhouse wala scene warm golden/green contrast mein · bina caption parhe bhi farq foran dimagh mein baithega.',
        },
      ],
    },
  },
  {
    dayNumber: 2,
    isoDate: '2027-01-02',
    displayDate: 'Jan 02, 2027',
    weekdayName: 'Saturday',
    shortWeekday: 'Sat',
    format: 'static',
    formatCode: 'STATIC 01',
    formatLabel: 'Static Post 01 of 08',
    pillar: 'Product & Menu',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Specialty Coffee Enthusiasts',
    title: 'Signature Hot & Iced Classics Menu Card',
    hook: 'Specialty beans brewed cleanly without inflated chain markup.',
    reelDescription:
      'A 4 slide saveable botanical menu carousel highlighting our top 6 specialty drinks with transparent PKR pricing and flavor notes, paired with a companion 8 second Story motion cut showing iced caramel latte swirls.',
    shotList: [
      'Slide 1: Clean overhead espresso flight + Basque cheesecake hero frame.',
      'Slide 2 to 3: Hot & iced signature drinks with transparent everyday prices.',
      'Slide 4: Branch hours and tap for directions reminder.',
    ],
    captionAngle:
      'Save this menu card before your weekend coffee run in Gulshan or Jauhar. Transparent pricing with single origin espresso quality.',
    audioCue: 'Companion Story Reel uses soft espresso steam hiss + acoustic pluck',
    postTime: '6:30 PM',
  },
  {
    dayNumber: 3,
    isoDate: '2027-01-03',
    displayDate: 'Jan 03, 2027',
    weekdayName: 'Sunday',
    shortWeekday: 'Sun',
    format: 'reel',
    formatCode: 'REEL 02',
    formatLabel: 'Feed Reel 02 of 12',
    pillar: 'Product Showcases',
    branchFocus: 'DSH 24/7, Gulistan e Jauhar',
    audienceSegment: 'Friends & Families',
    title: 'Iced Spanish Latte + Burnt Basque Cheesecake Pour',
    hook: 'This 15 second winter afternoon pairing beats every mall dessert stop in Jauhar.',
    reelDescription:
      'High frame rate ASMR pouring condensed milk over double ristretto and crackling ice cubes, immediately cutting to a fork slicing smoothly through caramelized Basque cheesecake.',
    shotList: [
      '0 to 3s: Macro ice drop and golden espresso cascade down glass rim.',
      '3 to 10s: Condensed milk ribbon swirl + steam rising from warm slice nearby.',
      '10 to 16s: Dual cup clink across table with DSH 24/7 Jauhar evening glow.',
    ],
    captionAngle:
      'Skip crowded mall parking tonight. Smooth specialty iced Spanish latte and Basque cheesecake waiting in Gulistan e Jauhar.',
    audioCue: 'Natural ice crackle ASMR layered over upbeat Sunday soul beat',
    postTime: '8:00 PM',
  },
  {
    dayNumber: 4,
    isoDate: '2027-01-04',
    displayDate: 'Jan 04, 2027',
    weekdayName: 'Monday',
    shortWeekday: 'Mon',
    format: 'story',
    formatCode: 'STORY 01',
    formatLabel: 'Story Reel 01',
    pillar: 'Workday Habits & Floor Check',
    branchFocus: 'Maskan, Gulshan e Iqbal',
    audienceSegment: 'Students & Remote Workers',
    title: 'Monday Deep Work Check In & Desk Setup Story',
    hook: 'Where is your Monday sprint happening today?',
    reelDescription:
      '3 frame vertical Story Reel filming quiet 11 AM tables at Maskan with an interactive poll sticker ("Iced Americano" vs "Hot Flat White") and a direct Google Maps location sticker for instant navigation.',
    shotList: [
      'Frame 1: Morning sunlight across empty clean tables at 10:45 AM.',
      'Frame 2: Barista steaming milk + interactive drink poll sticker.',
      'Frame 3: Parking view + one tap Google Maps directions link.',
    ],
    captionAngle:
      'Live weekday table availability and calm ambience reminder for university students and remote teams.',
    audioCue: 'Ambient barista grinder + soft chill instrumental loop',
    postTime: '11:15 AM',
  },
  {
    dayNumber: 5,
    isoDate: '2027-01-05',
    displayDate: 'Jan 05, 2027',
    weekdayName: 'Tuesday',
    shortWeekday: 'Tue',
    format: 'reel',
    formatCode: 'REEL 03',
    formatLabel: 'Feed Reel 03 of 12',
    pillar: 'Customer Education',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Specialty Coffee Enthusiasts',
    title: 'Why Dark Burnt Chain Espresso Needs 4 Syrups (Ours Does Not)',
    hook: 'Ever wondered why chain coffee tastes bitter unless you drown it in sugar?',
    reelDescription:
      'Barista stands behind the espresso bar holding two cups side by side, explaining roast balance, fresh grind timing, and milk microfoam sweetness in plain conversational Urdu and English.',
    shotList: [
      '0 to 3s: Barista direct to camera holding naked portafilter extraction.',
      '3 to 12s: Tight shot of tiger striped golden crema flowing cleanly at 27 seconds.',
      '12 to 21s: Tasting reaction + transparent price comparison text overlay.',
    ],
    captionAngle:
      'Better beans need less syrup. Taste true balanced specialty roast every day at accessible neighborhood prices.',
    audioCue: 'Clean lavalier voiceover with crisp extraction sound bed',
    postTime: '5:30 PM',
  },
  {
    dayNumber: 6,
    isoDate: '2027-01-06',
    displayDate: 'Jan 06, 2027',
    weekdayName: 'Wednesday',
    shortWeekday: 'Wed',
    format: 'static',
    formatCode: 'STATIC 02',
    formatLabel: 'Static Post 02 of 08',
    pillar: 'Lifestyle & Facilities',
    branchFocus: 'Maskan, Gulshan e Iqbal',
    audienceSegment: 'Students & Remote Workers',
    title: '5 Practical Reasons Freelancers Choose Maskan Over Home',
    hook: 'Charging docks, quiet acoustics, parking, restrooms, and security in one spot.',
    reelDescription:
      'Clean architectural checklist carousel mapping each real branch facility so daytime workers stop guessing before driving over, paired with a quick 7 second Story pan across each amenity.',
    shotList: [
      'Slide 1: Warm editorial photo of spacious road facing booth.',
      'Slide 2 to 4: Visual cards for power sockets, parking lot, clean restrooms, and security.',
      'Slide 5: Courteous 90 minute study and work rhythm policy.',
    ],
    captionAngle:
      'Zero guessing before you leave home. Everything you need for a focused weekday session is already waiting at Maskan.',
    audioCue: 'Companion Story clip uses light acoustic guitar chord progression',
    postTime: '12:30 PM',
  },
  {
    dayNumber: 7,
    isoDate: '2027-01-07',
    displayDate: 'Jan 07, 2027',
    weekdayName: 'Thursday',
    shortWeekday: 'Thu',
    format: 'story',
    formatCode: 'STORY 02',
    formatLabel: 'Story Reel 02',
    pillar: 'Filming Day & Barista Spotlight',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Specialty Coffee Enthusiasts',
    title: 'Off Peak Shoot Preview & Secret Barista Pairing',
    hook: 'Filming Week 2 specials right now. Guess what just hit the counter.',
    reelDescription:
      'Raw handheld iPhone behind the camera Story reel capturing lights, tripod framing, and the barista pulling a limited cardamom latte test pour for followers to vote on.',
    shotList: [
      'Frame 1: Camera rig framing warm coffee pour on stone table.',
      'Frame 2: Barista smiling with tray of fresh croissants.',
      'Frame 3: Question box asking followers what flavor they want next.',
    ],
    captionAngle:
      'Builds authenticity and direct DM replies while capturing raw B roll for upcoming performance ads.',
    audioCue: 'Live cafe chatter + espresso knockbox tap',
    postTime: '3:00 PM',
  },
  {
    dayNumber: 8,
    isoDate: '2027-01-08',
    displayDate: 'Jan 08, 2027',
    weekdayName: 'Friday',
    shortWeekday: 'Fri',
    format: 'reel',
    formatCode: 'REEL 04',
    formatLabel: 'Feed Reel 04 of 12',
    pillar: 'Customer Lifestyle',
    branchFocus: 'Maskan, Gulshan e Iqbal',
    audienceSegment: 'Celebrations & Shoots',
    title: 'Intimate Birthday & Aesthetic Shoot Morning Inside Maskan',
    hook: 'Looking for a calm aesthetic space in Gulshan for an intimate birthday or brand shoot?',
    reelDescription:
      'Cinematic golden morning reel following a small 6 person table celebration with subtle floral decor, specialty iced drinks, and cake cutting without chaotic mall crowds.',
    shotList: [
      '0 to 3s: Sunlit glass window frame with friends laughing over coffee trays.',
      '3 to 12s: Slow motion sparkle candle & group toast with iced matcha and lattes.',
      '12 to 20s: Clean DM booking prompt for intimate birthdays and creative shoots.',
    ],
    captionAngle:
      'No chaotic noise. DM "BOOK" to reserve spacious sunlit tables for intimate birthdays, bridal brunches, or brand shoots.',
    audioCue: 'Warm nostalgic Rhodes melody + joyful soft laughter fade',
    postTime: '4:45 PM',
  },
  {
    dayNumber: 9,
    isoDate: '2027-01-09',
    displayDate: 'Jan 09, 2027',
    weekdayName: 'Saturday',
    shortWeekday: 'Sat',
    format: 'reel',
    formatCode: 'REEL 05',
    formatLabel: 'Feed Reel 05 of 12',
    pillar: 'Behind the Scenes',
    branchFocus: 'DSH 24/7, Gulistan e Jauhar',
    audienceSegment: 'Specialty Coffee Enthusiasts',
    title: '60 Seconds Inside Our Late Night Jauhar Bar Shift',
    hook: 'What actually happens behind the espresso machine at 12:30 AM in Gulistan e Jauhar?',
    reelDescription:
      'Fast rhythmic POV cut following our Jauhar baristas dialing in late night shots, weighing doses to 0.1g, steaming microfoam, and serving groups walking in after midnight.',
    shotList: [
      '0 to 3s: Quick slap cut of digital scale zeroing + fresh espresso grind.',
      '3 to 11s: Rapid rhythm of tamper press, portafilter lock, steam wand swirl.',
      '11 to 18s: Warm smiling handoff at counter with glowing Jauhar clock showing 12:40 AM.',
    ],
    captionAngle:
      'Quality does not drop after midnight. Precision dialed espresso served late night across Gulistan e Jauhar and Maskan.',
    audioCue: 'Percussive rhythmic hip hop lo fi beat cut precisely to grinder and tamp hits',
    postTime: '9:30 PM',
  },
  {
    dayNumber: 10,
    isoDate: '2027-01-10',
    displayDate: 'Jan 10, 2027',
    weekdayName: 'Sunday',
    shortWeekday: 'Sun',
    format: 'static',
    formatCode: 'STATIC 03',
    formatLabel: 'Static Post 03 of 08',
    pillar: 'Branch Information',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Friends & Families',
    title: 'Dual Branch Pin & Late Night Hours Saveable Guide',
    hook: 'Two Karachi branches. One consistent specialty cup until 3:00 AM.',
    reelDescription:
      'Crisp split graphic comparing Maskan (9:00 AM to 3:00 AM) and DSH 24/7 Gulistan e Jauhar (9:00 AM to 1:00 AM) with landmarks, parking notes, and family friendly comfort highlights.',
    shotList: [
      'Slide 1: Dual architectural branch overview graphic.',
      'Slide 2: Maskan, Gulshan e Iqbal exact landmark & parking guide.',
      'Slide 3: DSH 24/7, Gulistan e Jauhar exact directions & late hours.',
    ],
    captionAngle:
      'Send this to your Sunday night crew so nobody asks "where are we going?" twice.',
    audioCue: 'Companion Story uses calm nocturnal jazz brush loop',
    postTime: '7:15 PM',
  },
  {
    dayNumber: 11,
    isoDate: '2027-01-11',
    displayDate: 'Jan 11, 2027',
    weekdayName: 'Monday',
    shortWeekday: 'Mon',
    format: 'story',
    formatCode: 'STORY 03',
    formatLabel: 'Story Reel 03',
    pillar: 'Daytime Demand Boost',
    branchFocus: 'Maskan, Gulshan e Iqbal',
    audienceSegment: 'Students & Remote Workers',
    title: '90 Minute Focused Work Policy Explained Kindly',
    hook: 'How we keep Maskan calm and fair for every laptop guest.',
    reelDescription:
      'Short friendly 15 second Story reel showing how a single drink buys 90 minutes of peaceful air conditioned workspace, charging access, and attentive table service.',
    shotList: [
      'Frame 1: Calm work booth with notebook, charger, and iced americano.',
      'Frame 2: Clear overlay reading "1 Beverage = 90 Minutes Calm Focus".',
      'Frame 3: Tap for Maskan directions sticker.',
    ],
    captionAngle:
      'Clear courteous expectation setting that turns weekday seats over profitably without awkward staff conversations.',
    audioCue: 'Soft chill lo fi keys with friendly caption text pop',
    postTime: '11:45 AM',
  },
  {
    dayNumber: 12,
    isoDate: '2027-01-12',
    displayDate: 'Jan 12, 2027',
    weekdayName: 'Tuesday',
    shortWeekday: 'Tue',
    format: 'reel',
    formatCode: 'REEL 06',
    formatLabel: 'Feed Reel 06 of 12',
    pillar: 'Approved Promotions',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Students & Remote Workers',
    title: 'Weekday Morning Coffee + Flaky Croissant Bundle (No 50% Markdowns)',
    hook: 'Why wait for chaotic 50% off crowds when your weekday pairing hits better every morning?',
    reelDescription:
      'Appetizing close up of a freshly baked butter croissant tearing open with steam beside a signature cappuccino, introducing our Weekday Morning Focus Pairing (9 AM to 2 PM) at full margin value.',
    shotList: [
      '0 to 3s: Crisp slow motion flaky croissant pull + warm steam burst.',
      '3 to 10s: Latte art tulip pour directly alongside pastry plate.',
      '10 to 16s: Clean price card highlighting Weekday Focus Pairing hours.',
    ],
    captionAngle:
      'Built for daytime regulars. Enjoy specialty espresso + warm butter croissant weekdays 9 AM to 2 PM across Maskan and Jauhar.',
    audioCue: 'Crisp pastry flake crunch ASMR into warm acoustic snare groove',
    postTime: '10:30 AM',
  },
  {
    dayNumber: 13,
    isoDate: '2027-01-13',
    displayDate: 'Jan 13, 2027',
    weekdayName: 'Wednesday',
    shortWeekday: 'Wed',
    format: 'static',
    formatCode: 'STATIC 04',
    formatLabel: 'Static Post 04 of 08',
    pillar: 'Offers & Occasions',
    branchFocus: 'Maskan, Gulshan e Iqbal',
    audienceSegment: 'Celebrations & Shoots',
    title: 'Small Birthday & Creative Shoot Hosting Guide',
    hook: 'Host intimate milestones without booking an overpriced banquet hall.',
    reelDescription:
      'Clean 4 slide occasion showcase showing sunlit indoor corner layouts, group seating capacities, beverage tray options, and instant DM/website inquiry steps.',
    shotList: [
      'Slide 1: Clean celebration table spread in warm afternoon light.',
      'Slide 2: Ideal group sizes (4 to 14 guests) and creative shoot windows.',
      'Slide 3: Simple DM / Website booking checklist.',
    ],
    captionAngle:
      'DM "CELEBRATE" or tap thegreenhouse.pk to lock your intimate birthday, engagement coffee, or brand shoot slot.',
    audioCue: 'Companion Story Reel highlights glowing evening corner lighting',
    postTime: '5:00 PM',
  },
  {
    dayNumber: 14,
    isoDate: '2027-01-14',
    displayDate: 'Jan 14, 2027',
    weekdayName: 'Thursday',
    shortWeekday: 'Thu',
    format: 'story',
    formatCode: 'STORY 04',
    formatLabel: 'Story Reel 04',
    pillar: 'Google Reviews & Social Proof',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Friends & Families',
    title: 'Real Guest Reviews Spotlight & Parking Proof',
    hook: 'Why Karachi coffee regulars keep switching to The Greenhouse.',
    reelDescription:
      '3 Story frames overlaying 5 star Google Maps review quotes on real video clips of easy street parking at Maskan and attentive security at the gate.',
    shotList: [
      'Frame 1: Real guest quote praising calm atmosphere and value.',
      'Frame 2: Live evening parking lot clip + on site guard greeting.',
      'Frame 3: Link sticker to leave a Google review on your next visit.',
    ],
    captionAngle:
      'Builds neighborhood family trust around safety, easy parking, and consistent coffee hospitality.',
    audioCue: 'Gentle warm pad + subtle chime per review card',
    postTime: '6:45 PM',
  },
  {
    dayNumber: 15,
    isoDate: '2027-01-15',
    displayDate: 'Jan 15, 2027',
    weekdayName: 'Friday',
    shortWeekday: 'Fri',
    format: 'reel',
    formatCode: 'REEL 07',
    formatLabel: 'Feed Reel 07 of 12',
    pillar: 'Product Showcases',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Specialty Coffee Enthusiasts',
    title: 'Ceremonial Matcha Whisking & Cold Foam Layered Pour',
    hook: 'If your iced matcha looks pale green and tastes like milk water, watch this.',
    reelDescription:
      'Vibrant bamboo chasen whisking rich jade ceremonial matcha into silky foam before pouring smoothly over chilled milk, cold foam cap, and clear ice.',
    shotList: [
      '0 to 3s: Top down bamboo whisk froth explosion in dark ceramic bowl.',
      '3 to 10s: Side profile vibrant green ribbon sinking into cold cream.',
      '10 to 16s: Condensation glass spin in natural daylight.',
    ],
    captionAngle:
      'Real ceremonial grade matcha whisked fresh to order. Taste the vibrant difference in Maskan or Gulistan e Jauhar.',
    audioCue: 'Brisk bamboo whisk swish into smooth modern R&B instrumental',
    postTime: '4:00 PM',
  },
  {
    dayNumber: 16,
    isoDate: '2027-01-16',
    displayDate: 'Jan 16, 2027',
    weekdayName: 'Saturday',
    shortWeekday: 'Sat',
    format: 'static',
    formatCode: 'STATIC 05',
    formatLabel: 'Static Post 05 of 08',
    pillar: 'Product & Menu',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Friends & Families',
    title: 'Evening Dessert & Signature Coffee Pairing Grid',
    hook: '4 dessert and espresso combinations crafted for Saturday night catchups.',
    reelDescription:
      'Editorial 2x2 visual pairing guide matching dark chocolate brownie, Basque cheesecake, almond croissant, and lotus tres leches with ideal hot or iced drinks.',
    shotList: [
      'Slide 1: Overhead dessert & espresso pairing matrix.',
      'Slide 2: Bold espresso vs creamy cheesecake flavor balance note.',
      'Slide 3: Late hours reminder (Maskan 3 AM / Jauhar 1 AM).',
    ],
    captionAngle:
      'Turn one cup into a proper Saturday night treat. Tag the friend who owes you dessert tonight.',
    audioCue: 'Companion Story clip shows chocolate drizzle pour',
    postTime: '8:15 PM',
  },
  {
    dayNumber: 17,
    isoDate: '2027-01-17',
    displayDate: 'Jan 17, 2027',
    weekdayName: 'Sunday',
    shortWeekday: 'Sun',
    format: 'story',
    formatCode: 'STORY 05',
    formatLabel: 'Story Reel 05',
    pillar: 'Weekend Evening Crowd Check',
    branchFocus: 'DSH 24/7, Gulistan e Jauhar',
    audienceSegment: 'Friends & Families',
    title: 'Sunday Night Espresso Rush at Jauhar',
    hook: 'Sunday 10 PM and the espresso bar at Jauhar is flowing non stop.',
    reelDescription:
      'Quick 12 second Story reel capturing golden ambient lights, warm iced drinks leaving the pass, and friends relaxing outside without loud street chaos.',
    shotList: [
      'Frame 1: 4 iced signature cups lined up cleanly on pass.',
      'Frame 2: Barista calling order + smiling family pickup.',
      'Frame 3: Jauhar Google Maps tap sticker.',
    ],
    captionAngle:
      'Social proof showing vibrant weekend life while maintaining peaceful indoor conversation.',
    audioCue: 'Warm evening acoustic bassline',
    postTime: '10:00 PM',
  },
  {
    dayNumber: 18,
    isoDate: '2027-01-18',
    displayDate: 'Jan 18, 2027',
    weekdayName: 'Monday',
    shortWeekday: 'Mon',
    format: 'reel',
    formatCode: 'REEL 08',
    formatLabel: 'Feed Reel 08 of 12',
    pillar: 'Cafe Experience',
    branchFocus: 'DSH 24/7, Gulistan e Jauhar',
    audienceSegment: 'Students & Remote Workers',
    title: 'After 11 PM Study & Coding Session in Gulistan e Jauhar',
    hook: 'Where do Jauhar students and night owls actually go when every other cafe closes at midnight?',
    reelDescription:
      'Relatable late evening story reel following a developer/student arriving at DSH 24/7 Jauhar after 11 PM, ordering a fresh double espresso tonic, and finishing a deadline in peace.',
    shotList: [
      '0 to 3s: Car headlights pulling up + calm illuminated Greenhouse facade.',
      '3 to 11s: Iced espresso fizz pour + laptop screen glowing in calm booth.',
      '11 to 18s: Clean closing sign off showing late operating hours.',
    ],
    captionAngle:
      'Late deadlines need real coffee, not instant sachets. Open late in Gulistan e Jauhar and until 3:00 AM at Maskan.',
    audioCue: 'Nocturnal synth pad + subtle espresso glass clink',
    postTime: '9:00 PM',
  },
  {
    dayNumber: 19,
    isoDate: '2027-01-19',
    displayDate: 'Jan 19, 2027',
    weekdayName: 'Tuesday',
    shortWeekday: 'Tue',
    format: 'story',
    formatCode: 'STORY 06',
    formatLabel: 'Story Reel 06',
    pillar: 'Local Radius Ad Check & Q&A',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Students & Remote Workers',
    title: 'Ask Our Head Barista About Beans, Decaf & Oat Milk',
    hook: 'Have a question about roast strength, non dairy milk, or group seating? Ask below.',
    reelDescription:
      'Interactive Story Q&A reel where the barista answers top 3 DM questions directly on camera in 10 second rapid clips.',
    shotList: [
      'Frame 1: Barista holding bean bag inviting Q&A sticker responses.',
      'Frame 2: Quick clip showing oat milk steaming texture.',
      'Frame 3: Link to online menu on thegreenhouse.pk.',
    ],
    captionAngle:
      'Builds interactive Story engagement signals that boost organic feed reel reach around Gulshan.',
    audioCue: 'Natural counter voice + gentle background Rhodes chords',
    postTime: '2:15 PM',
  },
  {
    dayNumber: 20,
    isoDate: '2027-01-20',
    displayDate: 'Jan 20, 2027',
    weekdayName: 'Wednesday',
    shortWeekday: 'Wed',
    format: 'reel',
    formatCode: 'REEL 09',
    formatLabel: 'Feed Reel 09 of 12',
    pillar: 'Customer Education',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Specialty Coffee Enthusiasts',
    title: 'How to Order Your Exact Strength at The Greenhouse Bar',
    hook: 'Stop guessing between Flat White, Cortado, and Spanish Latte.',
    reelDescription:
      'Visual 3 cup glass line up demonstrating exact espresso to milk ratios, sweetness levels, and price points so first time guests order with total confidence.',
    shotList: [
      '0 to 3s: Three clear glasses filling simultaneously with milk ratios.',
      '3 to 12s: Bold text labels: Cortado (Bold), Flat White (Silky), Spanish (Sweet).',
      '12 to 19s: Barista recommending picks based on sweet vs strong taste.',
    ],
    captionAngle:
      'Save this 20 second coffee cheat sheet before your next visit. Which cup matches your mood today?',
    audioCue: 'Upbeat playful snap track synced to each cup reveal',
    postTime: '5:45 PM',
  },
  {
    dayNumber: 21,
    isoDate: '2027-01-21',
    displayDate: 'Jan 21, 2027',
    weekdayName: 'Thursday',
    shortWeekday: 'Thu',
    format: 'static',
    formatCode: 'STATIC 06',
    formatLabel: 'Static Post 06 of 08',
    pillar: 'Lifestyle & Facilities',
    branchFocus: 'Maskan, Gulshan e Iqbal',
    audienceSegment: 'Friends & Families',
    title: 'Stress Free Parking, Security & Family Comfort Spotlight',
    hook: 'Calm neighborhood hospitality built for families and evening catchups.',
    reelDescription:
      'Warm architectural carousel showing road facing access, wide driveway parking, stationed security personnel, and clean indoor booths designed for comfortable family visits.',
    shotList: [
      'Slide 1: Warm evening exterior & road facing glass entrance.',
      'Slide 2: Wide parking & security reassurance highlights.',
      'Slide 3: Comfortable indoor seating away from noisy traffic.',
    ],
    captionAngle:
      'Zero cramped valet drama or crowded mall walks. Easy arrival and calm evening comfort at Maskan.',
    audioCue: 'Companion Story pans cleanly from parked car straight to coffee tray',
    postTime: '6:30 PM',
  },
  {
    dayNumber: 22,
    isoDate: '2027-01-22',
    displayDate: 'Jan 22, 2027',
    weekdayName: 'Friday',
    shortWeekday: 'Fri',
    format: 'reel',
    formatCode: 'REEL 10',
    formatLabel: 'Feed Reel 10 of 12',
    pillar: 'Behind the Scenes',
    branchFocus: 'Maskan, Gulshan e Iqbal',
    audienceSegment: 'Specialty Coffee Enthusiasts',
    title: '7:45 AM Opening Checklist Before First Guests Walk In',
    hook: 'Ever seen a specialty coffee bar wake up before Karachi traffic starts?',
    reelDescription:
      'Calm, cinematic morning prep reel: unlocking doors, wiping wooden counters, dialing in morning test espresso, baking pastry trays, and switching on warm brass lamps.',
    shotList: [
      '0 to 3s: Crisp key turn + warm golden pendant lights flickering on.',
      '3 to 12s: Grinder purge, taste test sip, fresh pastries placed in glass display.',
      '12 to 18s: Open sign flip at 9:00 AM sharp.',
    ],
    captionAngle:
      'Every cup at 9:00 AM starts with calibration at 7:45 AM. Doors open across Maskan and Jauhar.',
    audioCue: 'Minimalist piano & soft kettle steam ASMR',
    postTime: '9:30 AM',
  },
  {
    dayNumber: 23,
    isoDate: '2027-01-23',
    displayDate: 'Jan 23, 2027',
    weekdayName: 'Saturday',
    shortWeekday: 'Sat',
    format: 'story',
    formatCode: 'STORY 07',
    formatLabel: 'Story Reel 07',
    pillar: 'Weekend Shoot & Event Inquiries',
    branchFocus: 'Maskan, Gulshan e Iqbal',
    audienceSegment: 'Celebrations & Shoots',
    title: 'Weekend Brand Shoot & Table Booking Slots Open',
    hook: '2 morning shoot windows open next week at Maskan.',
    reelDescription:
      'Quick sunlit video walk through of our brightest road facing window corner with direct DM CTA for photographers, apparel brands, and intimate birthday hosts.',
    shotList: [
      'Frame 1: Natural morning window glow across botanical plants.',
      'Frame 2: Example past creative table setup clip.',
      'Frame 3: Direct "DM for Shoot Rates" prompt.',
    ],
    captionAngle:
      'Monetizes quiet morning hours with high margin shoot and small celebration bookings.',
    audioCue: 'Light editorial lo fi strings',
    postTime: '1:00 PM',
  },
  {
    dayNumber: 24,
    isoDate: '2027-01-24',
    displayDate: 'Jan 24, 2027',
    weekdayName: 'Sunday',
    shortWeekday: 'Sun',
    format: 'static',
    formatCode: 'STATIC 07',
    formatLabel: 'Static Post 07 of 08',
    pillar: 'Branch Information',
    branchFocus: 'DSH 24/7, Gulistan e Jauhar',
    audienceSegment: 'Students & Remote Workers',
    title: 'Gulistan e Jauhar Branch Amenities & Menu Deep Link',
    hook: 'Living near Jauhar? Your specialty coffee & late study hub is 5 minutes away.',
    reelDescription:
      'Hyper local Gulistan e Jauhar neighborhood map card pinpointing driving minutes from key Jauhar blocks & universities, paired with top 4 iced & hot picks.',
    shotList: [
      'Slide 1: DSH 24/7 Jauhar storefront & cozy interior.',
      'Slide 2: Neighborhood driving radius landmarks around Jauhar.',
      'Slide 3: Quick scan menu highlights & late operating hours.',
    ],
    captionAngle:
      'No need to cross town for specialty beans. Share this Jauhar pin with your local study or coffee circle.',
    audioCue: 'Companion Story Reel shows quick 5 minute drive reel',
    postTime: '5:30 PM',
  },
  {
    dayNumber: 25,
    isoDate: '2027-01-25',
    displayDate: 'Jan 25, 2027',
    weekdayName: 'Monday',
    shortWeekday: 'Mon',
    format: 'reel',
    formatCode: 'REEL 11',
    formatLabel: 'Feed Reel 11 of 12',
    pillar: 'Customer Lifestyle',
    branchFocus: 'Maskan, Gulshan e Iqbal',
    audienceSegment: 'Students & Remote Workers',
    title: 'Why I Stopped Paying Double for Crowded Mall Coffee',
    hook: 'PKR comparison: What you actually pay vs what you get in Gulshan.',
    reelDescription:
      'Authentic first person customer POV contrasting noisy cramped seating and high bill totals at legacy mall chains against calm space, charging docks, free parking, and fair specialty pricing at Maskan.',
    shotList: [
      '0 to 3s: Relatable eye roll outside crowded noisy coffee counter.',
      '3 to 12s: Cut to peaceful Greenhouse window booth with laptop + iced latte.',
      '12 to 19s: Clean visual split of quiet comfort + accessible cup price.',
    ],
    captionAngle:
      'Better coffee, calmer seats, zero parking chaos, and smarter value every day of the week.',
    audioCue: 'Crisp conversational voiceover over subtle groovy bassline',
    postTime: '2:00 PM',
  },
  {
    dayNumber: 26,
    isoDate: '2027-01-26',
    displayDate: 'Jan 26, 2027',
    weekdayName: 'Tuesday',
    shortWeekday: 'Tue',
    format: 'story',
    formatCode: 'STORY 08',
    formatLabel: 'Story Reel 08',
    pillar: 'Community Reposts & Loyalty',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Friends & Families',
    title: 'Customer Tags & Favorite Corner Poll',
    hook: 'Window booth or long communal table? Which seat is yours?',
    reelDescription:
      'Story Reel stitching 4 real guest tagged clips from the week with a friendly seat poll sticker driving profile taps and warm retargeting audience growth.',
    shotList: [
      'Frame 1: Guest cup boomerang + "Tag us for a repost".',
      'Frame 2: Split photo of Window Booth vs Communal Table with poll.',
      'Frame 3: Direct link to weekday pairing post.',
    ],
    captionAngle:
      'Encourages organic guest tags across both Gulshan and Jauhar.',
    audioCue: 'Chill cafe acoustic shimmer',
    postTime: '4:30 PM',
  },
  {
    dayNumber: 27,
    isoDate: '2027-01-27',
    displayDate: 'Jan 27, 2027',
    weekdayName: 'Wednesday',
    shortWeekday: 'Wed',
    format: 'static',
    formatCode: 'STATIC 08',
    formatLabel: 'Static Post 08 of 08',
    pillar: 'Offers & Occasions',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Friends & Families',
    title: 'Evening Two Cup & Dessert Shareable Table Bundle',
    hook: 'Bring one friend tonight: 2 signature drinks + 1 shared Basque cheesecake.',
    reelDescription:
      'Clean full margin Duo Value Graphic showcasing a curated 2 person evening pairing bundle (protecting beverage margin while lifting average order ticket size).',
    shotList: [
      'Slide 1: Overhead shot of 2 coffees + shared cheesecake slice.',
      'Slide 2: Clear bundle details for Maskan & Jauhar dine in.',
      'Slide 3: Tap directions button on profile.',
    ],
    captionAngle:
      'End midweek stress cleanly. Tag the friend who needs this coffee and cheesecake date tonight.',
    audioCue: 'Companion Story Reel shows two forks meeting on cheesecake slice',
    postTime: '6:00 PM',
  },
  {
    dayNumber: 28,
    isoDate: '2027-01-28',
    displayDate: 'Jan 28, 2027',
    weekdayName: 'Thursday',
    shortWeekday: 'Thu',
    format: 'story',
    formatCode: 'STORY 09',
    formatLabel: 'Story Reel 09',
    pillar: 'February Prep & Menu Teaser',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Specialty Coffee Enthusiasts',
    title: 'Behind the Scenes February Menu Shoot & Taste Test',
    hook: 'Testing 2 brand new winter drinks for February. Should both hit the menu?',
    reelDescription:
      'Behind the bar Story reel letting followers vote on a toasted hazelnut latte vs salted caramel cold brew test batch during scheduled off peak filming.',
    shotList: [
      'Frame 1: Two unlabeled test cups on stone counter.',
      'Frame 2: Barista tasting reaction + honest notes.',
      'Frame 3: Poll sticker picking the February special.',
    ],
    captionAngle:
      'Generates anticipation for Month 2 specials while filming Month 2 video bank cleanly.',
    audioCue: 'Upbeat playful studio percussion',
    postTime: '3:30 PM',
  },
  {
    dayNumber: 29,
    isoDate: '2027-01-29',
    displayDate: 'Jan 29, 2027',
    weekdayName: 'Friday',
    shortWeekday: 'Fri',
    format: 'reel',
    formatCode: 'REEL 12',
    formatLabel: 'Feed Reel 12 of 12',
    pillar: 'Approved Promotions',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Friends & Families',
    title: 'Weekend Late Night Duo Bundle & Cold Foam Spotlight',
    hook: 'Your Friday night plan in Gulshan or Jauhar does not need noisy traffic.',
    reelDescription:
      'Atmospheric Friday evening closing reel combining glowing late night storefront shots, signature espresso pouring, warm dessert plating, and the Weekend Duo Table invite.',
    shotList: [
      '0 to 3s: Dramatic golden storefront glow transitioning indoors.',
      '3 to 12s: Synchronized dual espresso pour + cheesecake plate set down.',
      '12 to 20s: Warm closing invitation covering both Maskan (until 3 AM) and Jauhar.',
    ],
    captionAngle:
      'Good conversation, clean specialty cups, and zero rush until late. See you tonight at Maskan or Gulistan e Jauhar.',
    audioCue: 'Smooth late night jazz Rhodes swell into warm sub bass',
    postTime: '8:30 PM',
  },
  {
    dayNumber: 30,
    isoDate: '2027-01-30',
    displayDate: 'Jan 30, 2027',
    weekdayName: 'Saturday',
    shortWeekday: 'Sat',
    format: 'story',
    formatCode: 'STORY 10',
    formatLabel: 'Story Reel 10',
    pillar: 'Weekend Direction Push',
    branchFocus: 'Maskan, Gulshan e Iqbal',
    audienceSegment: 'Friends & Families',
    title: 'Saturday Late Night Directions & Table Vibe Check',
    hook: 'Maskan staying cozy until 3:00 AM tonight.',
    reelDescription:
      'Short 10 second Saturday atmospheric walk through highlighting warm evening table lamps, relaxed chatter, and instant Google Maps tap link.',
    shotList: [
      'Frame 1: Warm evening indoor panorama.',
      'Frame 2: Signature iced mocha top down shot.',
      'Frame 3: Maskan & Jauhar Maps pin stickers.',
    ],
    captionAngle:
      'High intent Saturday night footfall nudge to convert warm profile viewers into physical visits.',
    audioCue: 'Warm nocturnal soul groove',
    postTime: '10:15 PM',
  },
  {
    dayNumber: 31,
    isoDate: '2027-01-31',
    displayDate: 'Jan 31, 2027',
    weekdayName: 'Sunday',
    shortWeekday: 'Sun',
    format: 'story',
    formatCode: 'STORY 11',
    formatLabel: 'Story Reel 11',
    pillar: 'Month 1 Recap & Analytics Review',
    branchFocus: 'Both Branches (Maskan & Jauhar)',
    audienceSegment: 'Specialty Coffee Enthusiasts',
    title: 'January Top Pours Recap & Month 1 Commercial Review Prep',
    hook: '31 days, 20 core drops, and your favorite cups of January.',
    reelDescription:
      'Fast 14 second montage stitching January top 5 most saved drinks and peaceful workspace moments while Rex Media logs direction clicks, DM inquiries, and cashier redemptions for the monthly review.',
    shotList: [
      'Frame 1: Rapid 5 clip montage of January winning drinks.',
      'Frame 2: Question sticker asking followers what to bring to February.',
      'Frame 3: Clean sign off into February Month 2 growth wave.',
    ],
    captionAngle:
      'Closes January cleanly with community appreciation while feeding winning creative data straight into February production.',
    audioCue: 'Warm uplifting Rhodes chord cadence',
    postTime: '7:30 PM',
  },
];
