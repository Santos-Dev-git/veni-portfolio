/* ==========================================================================
   Emcee Veni Kowshika — Velvet Crimson Stage Edition (home.js v2)
   Signature IMG_2347 interactions:
     - Custom desktop circular cursor ring + dot (smooth lerp, translate3d)
     - Cursor-tracking portrait 3D turn & subtle depth parallax
     - Cursor-aimed inner arrow inside bottom-center circular text ring
     - Mobile quick-nav drawer, progressive IO reveals, offscreen loop pause
     - 27-event category filter, compact accessible modal w/ timer cancel
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointerMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  var prefersReduced = reduceMQ.matches;

  function syncReducedMotion(matches) {
    prefersReduced = matches;
    root.classList.toggle('reduced-motion', matches);
    if (matches) {
      root.classList.remove('has-custom-cursor');
      var reveals = document.querySelectorAll('.reveal');
      for (var i = 0; i < reveals.length; i++) {
        reveals[i].classList.add('is-in');
      }
      var counters = document.querySelectorAll('[data-count]');
      for (var j = 0; j < counters.length; j++) {
        counters[j].textContent = counters[j].getAttribute('data-final') || counters[j].textContent;
      }
      var rig = document.getElementById('heroPortraitRig');
      if (rig) rig.style.transform = '';
      var dialArrow = document.getElementById('dialArrow');
      if (dialArrow) dialArrow.style.transform = 'rotate(45deg)';
    } else if (finePointerMQ.matches) {
      root.classList.add('has-custom-cursor');
    }
  }
  syncReducedMotion(prefersReduced);

  if (typeof reduceMQ.addEventListener === 'function') {
    reduceMQ.addEventListener('change', function (e) { syncReducedMotion(e.matches); });
  } else if (typeof reduceMQ.addListener === 'function') {
    reduceMQ.addListener(function (e) { syncReducedMotion(e.matches); });
  }

  /* ---------- Complete 27-event verified showcase data (1:1 with events.html) ---------- */
  var EVENT_DATA = {
    hamleys: {
      idx: '01',
      title: 'Hamleys',
      sub: 'Brand promotion · Mall floor',
      category: 'Launches & Brands',
      meta: ['Mall floor', 'Brand promotion', 'Chennai'],
      desc: 'A promotion desk on a busy mall floor. I called the walking crowd in, one family at a time, and ran quick games with the store team.',
      photos: [
        { src: 'assets/img/hamleys/h9747-800.webp', alt: 'Veni speaking to shoppers at the Hamleys promotion desk', w: 800, h: 1067, pos: '50% 35%' },
        { src: 'assets/img/hamleys/h9744-800.webp', alt: 'Shoppers taking part in a Hamleys mall floor game', w: 800, h: 1067, pos: '50% 30%' },
        { src: 'assets/img/hamleys/h9745-800.webp', alt: 'Veni running a quick game with the crowd', w: 800, h: 1067, pos: '50% 25%' }
      ]
    },
    mahindra: {
      idx: '02',
      title: 'Mahindra',
      sub: '81st Founders Day',
      category: 'Corporate Galas',
      meta: ['600 people', 'English & Tamil'],
      desc: 'Eighty-one years of a company, and one evening to say it out loud. I hosted the programme in English and in Tamil, so the whole hall followed every name and every line.',
      photos: [
        { src: 'assets/img/mahindra/m0803-800.webp', alt: 'Veni hosting the Mahindra 81st Founders Day on stage', w: 800, h: 533, pos: '50% 25%' },
        { src: 'assets/img/mahindra/m0806-800.webp', alt: 'Veni speaking on the mic at Mahindra Founders Day', w: 800, h: 533, pos: '50% 25%' },
        { src: 'assets/img/mahindra/m0802-800.webp', alt: 'The company crowd at the Founders Day', w: 800, h: 1200, pos: '50% 25%' }
      ]
    },
    ultratech: {
      idx: '03',
      title: 'UltraTech',
      sub: 'Stimulus · National level quiz',
      category: 'Campus & More',
      meta: ['300+ students', 'Quiz host'],
      desc: 'Three hundred students on one side of the room and one mic on the dais. I ran the questions, the clock and the scoreboard, and kept the hall quiet at the right moment.',
      photos: [
        { src: 'assets/img/ultratech/u07-800.webp', alt: 'Veni hosting the UltraTech Stimulus national quiz on stage', w: 800, h: 412, pos: '50% 28%' },
        { src: 'assets/img/ultratech/u05-800.webp', alt: 'Veni reading quiz rounds from the Stimulus dais', w: 800, h: 369, pos: '50% 20%' },
        { src: 'assets/img/ultratech/c3-800.webp', alt: 'Panel and stage during the UltraTech national quiz', w: 800, h: 629, pos: '50% 25%' }
      ]
    },
    apollo: {
      idx: '04',
      title: 'Apollo Tyres',
      sub: 'Pongal celebration · Sri City',
      category: 'Corporate Galas',
      meta: ['1,000+ employees', 'Two days'],
      desc: 'Two days on the plant ground at Sri City. Uri adithal, tug of war and track games, for a crowd that filled every side of the field.',
      photos: [
        { src: 'assets/img/apollo/img_4686-800.webp', alt: 'Veni hosting the uri adithal Pongal game at Apollo Tyres', w: 800, h: 450, pos: '50% 30%' },
        { src: 'assets/img/apollo/img_4350-800.webp', alt: 'Tug of war teams guided by Veni at Apollo Tyres', w: 800, h: 533, pos: '50% 35%' },
        { src: 'assets/img/apollo/img_4349-800.webp', alt: 'Employees cheering during Pongal games on the plant ground', w: 800, h: 533, pos: '50% 35%' }
      ]
    },
    haldi: {
      idx: '05',
      title: 'Haldi Night',
      sub: 'Waterfront night celebration',
      category: 'Weddings & Private',
      meta: ['150+ guests', 'Six rounds of games'],
      desc: 'A haldi night by the water, in a full yellow dress code. Six rounds in Telugu and English: dumb charades, tambola, dance, antakshari, couple games and a photo challenge.',
      photos: [
        { src: 'assets/img/haldi/img_7140-800.webp', alt: 'The family crowd under string lights at the haldi night', w: 800, h: 450, pos: '50% 50%' },
        { src: 'assets/img/haldi/img_7139-800.webp', alt: 'Guests in yellow at the haldi night', w: 800, h: 450, pos: '50% 40%' },
        { src: 'assets/img/haldi/img_7321-800.webp', alt: 'Veni in yellow at the haldi night', w: 800, h: 1422, pos: '50% 58%' }
      ]
    },
    revathi: {
      idx: '06',
      title: 'Roopa Revathi',
      sub: 'Live concert · Pongal celebration',
      category: 'Live Concerts',
      meta: ['2,000+ audience', 'Live concert'],
      desc: 'A Pongal ground with singer Ms. Roopa Revathi live on stage, and 2,000+ people around it. I hosted the concert and the evening around it, from the welcome to the last song.',
      photos: [
        { src: 'assets/img/revathi/revathi-host-800.webp', alt: 'Veni at the podium beside singer Roopa Revathi live on stage', w: 1322, h: 927, pos: '50% 25%' },
        { src: 'assets/img/revathi/revathi-02-800.webp', alt: 'The host and guest of honour on the Pongal concert stage', w: 680, h: 335, pos: '50% 25%' },
        { src: 'assets/img/revathi/revathi-03-800.webp', alt: 'The full stage team at the live concert', w: 686, h: 360, pos: '50% 25%' }
      ]
    },
    vatra: {
      idx: '07',
      title: 'Vatra 2025',
      sub: 'Mega intercollege cultural fest',
      category: 'Campus & More',
      meta: ['3,500+ audience', 'Rajalakshmi Institute of Technology'],
      desc: 'The Vatra 2025 cultural fest at Rajalakshmi Institute of Technology, with 3,500+ in the audience. A full ground, a big lit stage and one host on the mic from the opening act to the last prize.',
      photos: [
        { src: 'assets/img/vatra/vatra-01-800.webp', alt: 'Veni hosting Vatra 2025 in front of the fest backdrop', w: 581, h: 1025, pos: '50% 52%' },
        { src: 'assets/img/vatra/vatra-02-800.webp', alt: 'Veni with the mic on the Vatra 2025 stage', w: 569, h: 1025, pos: '50% 45%' },
        { src: 'assets/img/vatra/vatra-03-800.webp', alt: 'Calling the next act at Vatra 2025', w: 561, h: 1025, pos: '50% 50%' }
      ]
    },
    kobelco: {
      idx: '08',
      title: 'Kobelco',
      sub: 'Annual Day 2025 · Carnival edition',
      category: 'Corporate Galas',
      meta: ['Annual day', 'Open-air stage'],
      desc: 'An open-air stage, a carnival backdrop and a full company on the lawn. I held the mic from the opening address to the last prize.',
      photos: [
        { src: 'assets/img/kobelco/stage-800.webp', alt: 'Veni hosting on the Kobelco annual day carnival stage', w: 800, h: 1067, pos: '50% 48%' },
        { src: 'assets/img/kobelco/guest-800.webp', alt: 'A guest speaks to the company crowd', w: 800, h: 1067, pos: '50% 60%' },
        { src: 'assets/img/kobelco/lone-800.webp', alt: 'Open-air carnival backdrop behind the stage', w: 800, h: 1067, pos: '50% 45%' }
      ]
    },
    mssw: {
      idx: '09',
      title: 'MSSW',
      sub: 'College cultural event',
      category: 'Campus & More',
      meta: ['2,000+ audience', 'Guest: Gautham Vasudev Menon'],
      desc: 'A cultural event at MSSW with 2,000+ in the hall, and actor and director Gautham Vasudev Menon on stage as the guest. I ran the programme and the conversation, and kept the large hall with me.',
      photos: [
        { src: 'assets/img/mssw/mssw-01-800.webp', alt: 'Veni hosting the Beyond Barriers panel at MSSW', w: 800, h: 534, pos: '50% 25%' },
        { src: 'assets/img/mssw/mssw-02-800.webp', alt: 'Veni on the mic at the MSSW cultural event', w: 800, h: 534, pos: '50% 25%' },
        { src: 'assets/img/mssw/mssw-03-800.webp', alt: 'The packed hall at the MSSW event', w: 800, h: 434, pos: '50% 40%' }
      ]
    },
    phoenix: {
      idx: '10',
      title: 'Phoenix',
      sub: 'Mega campus cultural fest',
      category: 'Campus & More',
      meta: ['1,500+ audience', 'Intercollege fest'],
      desc: 'Phoenix 2025, a mega intercollege cultural fest with 1,500+ in the audience. I held the stage from the opening round to the last act, and kept the room up between every performance.',
      photos: [
        { src: 'assets/img/phoenix/phoenix-01-800.webp', alt: 'Veni hosting Phoenix on the lit stage', w: 800, h: 534, pos: '50% 25%' },
        { src: 'assets/img/phoenix/phoenix-02-800.webp', alt: 'The Phoenix screen and lights behind the host', w: 800, h: 534, pos: '50% 25%' },
        { src: 'assets/img/phoenix/phoenix-03-800.webp', alt: 'Veni with the mic on the dark Phoenix stage', w: 800, h: 534, pos: '50% 25%' }
      ]
    },
    samsung: {
      idx: '11',
      title: 'Samsung',
      sub: 'Company day out',
      category: 'Corporate Galas',
      meta: ['500+ employees', 'On-ground host'],
      desc: 'Plans on paper, energy on the field. The day ran in blocks: a gathering on the lawn, a round of field games, then the mic and the prizes.',
      photos: [
        { src: 'assets/img/samsung/mic-800.webp', alt: 'Veni with the mic at the Samsung company day out', w: 800, h: 490, pos: '50% 25%' },
        { src: 'assets/img/samsung/tug-800.webp', alt: 'A tug of war round at the Samsung day out', w: 774, h: 457, pos: '50% 45%' },
        { src: 'assets/img/samsung/circle-800.webp', alt: 'Employees in a circle for a team game', w: 774, h: 574, pos: '50% 45%' }
      ]
    },
    onam: {
      idx: '12',
      title: 'Onam Fest',
      sub: 'Rajalakshmi Institute of Technology',
      category: 'Campus & More',
      meta: ['2,000+ audience', 'Festival event'],
      desc: 'Onam at Rajalakshmi Institute of Technology with over 2,000 people. The stage ran with music, dance and the guest of the day, with the pookalam and the college ground behind us.',
      photos: [
        { src: 'assets/img/onam/onam-01-800.webp', alt: 'The Onam stage with Veni and the co-host', w: 800, h: 533, pos: '50% 28%' },
        { src: 'assets/img/onam/onam-02-800.webp', alt: 'Two hosts with the mic on the college ground', w: 800, h: 533, pos: '50% 30%' },
        { src: 'assets/img/onam/onam-03-800.webp', alt: 'Singers on the Onam stage', w: 800, h: 714, pos: '50% 30%' }
      ]
    },
    reception: {
      idx: '13',
      title: 'Reception Event',
      sub: 'Large-scale reception',
      category: 'Weddings & Private',
      meta: ['1,000+ attendees', 'Host & coordination'],
      desc: 'A large-scale reception with 1,000+ attendees. I coordinated and managed the evening on the mic, from the first welcome to the guest flow and the programme on stage.',
      photos: [
        { src: 'assets/img/reception/reception-01-800.webp', alt: 'Veni on the mic at the large reception', w: 583, h: 901, pos: '50% 10%' },
        { src: 'assets/img/reception/reception-02-800.webp', alt: 'Veni speaking to guests at the reception', w: 499, h: 452, pos: '50% 10%' },
        { src: 'assets/img/reception/reception-03-800.webp', alt: 'The host with the mic during the reception programme', w: 386, h: 291, pos: '50% 10%' }
      ]
    },
    moximo: {
      idx: '14',
      title: 'Moximo Food Tech',
      sub: 'Startup inauguration',
      category: 'Launches & Brands',
      meta: ['200+ attendees', 'Startup launch'],
      desc: 'The inauguration of Moximo Food Tech, a startup founded by Vichithra. I coordinated and supported the launch, with 200+ attendees and the founder and her guest on the mic.',
      photos: [
        { src: 'assets/img/moximo/moximo-01-800.webp', alt: 'Veni with the mic at the Moximo Food Tech launch', w: 506, h: 668, pos: '50% 12%' },
        { src: 'assets/img/moximo/moximo-02-800.webp', alt: 'The founder and guest of honour at the launch', w: 674, h: 584, pos: '50% 15%' },
        { src: 'assets/img/moximo/moximo-03-800.webp', alt: 'Guests speaking at the Moximo Food Tech inauguration', w: 563, h: 210, pos: '30% 42%' }
      ]
    },
    familyday: {
      idx: '15',
      title: 'Family Day',
      sub: 'Varroc corporate family day',
      category: 'Corporate Galas',
      meta: ['45+ families', 'Hosted evening'],
      desc: 'One room, every family. The company heads came in with their partners and children. I hosted the welcome, the rounds of games, and the long group photo that closed the day.',
      photos: [
        { src: 'assets/img/familyday/group4-800.webp', alt: 'Families together with Veni at the corporate family day', w: 800, h: 450, pos: '50% 45%' },
        { src: 'assets/img/familyday/group5-800.webp', alt: 'Families celebrating at the close of the day', w: 800, h: 450, pos: '50% 45%' },
        { src: 'assets/img/familyday/group2-800.webp', alt: 'A group of families at the family day backdrop', w: 800, h: 450, pos: '50% 45%' }
      ]
    },
    saintgobain: {
      idx: '16',
      title: 'Saint-Gobain',
      sub: 'Pongal at Sriperumbudur',
      category: 'Corporate Galas',
      meta: ['500+ employees', 'SIPCOT plant'],
      desc: 'Pongal for Saint-Gobain Glass at the Sriperumbudur SIPCOT plant. Over 500 employees, outdoor games on the ground and every shift in one place for the day.',
      photos: [
        { src: 'assets/img/saintgobain/saintgobain-01-800.webp', alt: 'Employees gathered for Pongal games led by Veni', w: 800, h: 533, pos: '50% 35%' },
        { src: 'assets/img/saintgobain/saintgobain-02-532.webp', alt: 'Veni with the plant team at Saint-Gobain', w: 532, h: 1152, pos: '50% 50%' }
      ]
    },
    tata: {
      idx: '17',
      title: 'Tata Communications',
      sub: 'Team building day',
      category: 'Corporate Galas',
      meta: ['Corporate', 'Team building'],
      desc: 'A team building day for Tata Communications (TCL). The games ran outdoors in the sun, with teams pulled from every department, then the indoor round and the prizes.',
      photos: [
        { src: 'assets/img/tata/tata-01-768.webp', alt: 'TCL teams in a circle on the lawn with Veni in the middle', w: 768, h: 512, pos: '50% 38%' },
        { src: 'assets/img/tata/tata-02-768.webp', alt: 'Chair game in progress at the TCL team building day', w: 768, h: 512, pos: '50% 40%' }
      ]
    },
    threebond: {
      idx: '18',
      title: 'Threebond',
      sub: '29th foundation day',
      category: 'Corporate Galas',
      meta: ['Foundation day', '29th year'],
      desc: "Threebond's 29th foundation day. A company anniversary in one hall: the speeches, the games and the long group photograph with the whole team at the end.",
      photos: [
        { src: 'assets/img/threebond/threebond-01-800.webp', alt: 'The Threebond team in a group photo at the 29th foundation day', w: 800, h: 446, pos: '50% 40%' },
        { src: 'assets/img/threebond/threebond-02-800.webp', alt: 'The seated team in front of the ThreeBond screen', w: 800, h: 533, pos: '50% 45%' }
      ]
    },
    award: {
      idx: '19',
      title: 'Formal Award Function',
      sub: '800+ participants',
      category: 'Campus & More',
      meta: ['800+ participants', 'Award host'],
      desc: 'A formal award function with over 800 participants. I hosted the programme from the lectern: the welcome, the list of names and the awards handed over one by one.',
      photos: [
        { src: 'assets/img/award/award-02-800.webp', alt: 'Veni calls a name at the formal award function', w: 386, h: 623, pos: '50% 24%' },
        { src: 'assets/img/award/award-01-800.webp', alt: 'Veni at the lectern hosting the formal award function', w: 391, h: 613, pos: '50% 35%' },
        { src: 'assets/img/award/award-03-800.webp', alt: 'Presenter on the mic during the awards', w: 396, h: 623, pos: '50% 28%' }
      ]
    },
    icebreak: {
      idx: '20',
      title: 'Ice Breaking',
      sub: 'Campus session',
      category: 'Campus & More',
      meta: ['600+ students', 'Games & activities'],
      desc: 'Games, activities and ice breaking sessions for 600+ college students. A hall of first-timers, and a mic that got every one of them on their feet before the first session began.',
      photos: [
        { src: 'assets/img/icebreak/icebreak-01-800.webp', alt: 'Veni with a co-host at a campus ice breaking session', w: 581, h: 1025, pos: '50% 42%' },
        { src: 'assets/img/icebreak/icebreak-02-800.webp', alt: 'Veni leading a game for college students', w: 573, h: 1025, pos: '50% 50%' },
        { src: 'assets/img/icebreak/icebreak-03-800.webp', alt: 'A student joins the ice breaking round on the mic', w: 585, h: 1025, pos: '50% 65%' }
      ]
    },
    edurun: {
      idx: '21',
      title: "Edu Run '25",
      sub: 'Marathon at Anna Nagar',
      category: 'Campus & More',
      meta: ['500+ people', 'Marathon'],
      desc: 'A marathon at Anna Nagar with 500+ runners and families. I hosted the stage, the call-ups at the finish arch and the prize rounds for the schools and the teams.',
      photos: [
        { src: 'assets/img/edurun/edurun-01-800.webp', alt: "Veni hosting the Edu Run '25 stage", w: 800, h: 1067, pos: '50% 30%' },
        { src: 'assets/img/edurun/edurun-02-800.webp', alt: "Prize winners with the host at Edu Run '25", w: 800, h: 534, pos: '50% 35%' },
        { src: 'assets/img/edurun/edurun-03-768.webp', alt: "Runners at the finish arch of Edu Run '25", w: 768, h: 619, pos: '50% 40%' }
      ]
    },
    celebrity: {
      idx: '22',
      title: 'Celebrity Interview',
      sub: 'On camera · Channel host',
      category: 'Campus & More',
      meta: ['On-camera host', 'Interview'],
      desc: 'An on-camera interview with a screen celebrity, for a channel. Two chairs, two mics and a conversation I led from the first question to the sign-off.',
      photos: [
        { src: 'assets/img/celebrity/celebrity-01-800.webp', alt: 'Veni interviewing a celebrity guest on camera', w: 462, h: 553, pos: '50% 16%' },
        { src: 'assets/img/celebrity/celebrity-02-800.webp', alt: 'The interview set with two chairs and two mics', w: 1037, h: 547, pos: '50% 25%' }
      ]
    },
    doctor: {
      idx: '23',
      title: 'Celebrity Doctor',
      sub: 'Health talk · Channel interview',
      category: 'Campus & More',
      meta: ['On-camera host', 'Health talk'],
      desc: 'A sit-down interview with a celebrity doctor, for a channel. I held the questions, the pace and the pauses, and kept the talk easy to follow for the viewer at home.',
      photos: [
        { src: 'assets/img/doctor/doctor-01-800.webp', alt: 'Veni in conversation with the doctor on the interview set', w: 829, h: 440, pos: '50% 25%' },
        { src: 'assets/img/doctor/doctor-02-800.webp', alt: 'The two mics on the table at the doctor interview', w: 825, h: 440, pos: '50% 25%' }
      ]
    },
    housewarming: {
      idx: '24',
      title: 'Housewarming',
      sub: 'Private family celebration',
      category: 'Weddings & Private',
      meta: ['20+ families', 'Host & coordination'],
      desc: 'A housewarming celebration with 20+ families. I hosted and coordinated the evening, with the games, the arrangements and the room kept warm for every guest who came through the door.',
      photos: [
        { src: 'assets/img/housewarming/housewarming-01-800.webp', alt: 'Families and friends seated for the housewarming group photo', w: 674, h: 250, pos: '50% 45%' },
        { src: 'assets/img/housewarming/housewarming-02-800.webp', alt: 'Veni speaking to guests at the housewarming party', w: 400, h: 815, pos: '50% 50%' }
      ]
    },
    dgv: {
      idx: '25',
      title: 'DG Vaishnav',
      sub: 'College farewell · Chennai',
      category: 'Campus & More',
      meta: ['College farewell', 'Chennai'],
      desc: 'A farewell day for the outgoing students of DG Vaishnav College. A hall full of students, a stage full of songs, and a host keeping the last day lively from the welcome to the group photos.',
      photos: [
        { src: 'assets/img/dgv/dgv-01-800.webp', alt: 'Students smile at the DG Vaishnav farewell', w: 600, h: 305, pos: '50% 40%' },
        { src: 'assets/img/dgv/dgv-02-800.webp', alt: 'A group of students at the farewell', w: 608, h: 305, pos: '50% 40%' },
        { src: 'assets/img/dgv/dgv-03-800.webp', alt: 'The audience sings along at the farewell', w: 600, h: 346, pos: '50% 40%' }
      ]
    },
    sriram: {
      idx: '26',
      title: 'Sriram Apartment',
      sub: 'Community event',
      category: 'Campus & More',
      meta: ['100+ families', 'Plan & coordination'],
      desc: 'Community activities for 100+ families at Sriram Apartment. I planned and coordinated the games on the ground, with the children in front and the whole block cheering them on.',
      photos: [
        { src: 'assets/img/sriram/sriram-01-800.webp', alt: 'Residents gathered for games at Sriram Apartment', w: 872, h: 545, pos: '50% 40%' },
        { src: 'assets/img/sriram/sriram-02-800.webp', alt: 'Families and children at the Sriram Apartment event', w: 840, h: 545, pos: '50% 40%' }
      ]
    },
    independence: {
      idx: '27',
      title: 'Independence Day',
      sub: 'Apartment get-together',
      category: 'Campus & More',
      meta: ['150+ neighbours', 'Apartment event'],
      desc: 'Independence Day at an apartment block, with 150+ neighbours in one hall. I hosted the night from the first welcome to the last photo, in Telugu and English, with games, dance and balloons for the children.',
      photos: [
        { src: 'assets/img/independence/independence-01-800.webp', alt: 'Neighbours and children at the Independence Day get-together', w: 872, h: 971, pos: '50% 35%' },
        { src: 'assets/img/independence/independence-02-800.webp', alt: 'Children and parents on the dance floor', w: 533, h: 392, pos: '50% 40%' },
        { src: 'assets/img/independence/independence-03-800.webp', alt: 'Neighbours around the tables during the games', w: 533, h: 365, pos: '50% 40%' }
      ]
    }
  };

  /* ---------- Sticky Header Solid State (passive scroll) ---------- */
  var topbar = document.getElementById('topbar');
  var ticking = false;
  function updateHeader() {
    ticking = false;
    if (!topbar) return;
    topbar.classList.toggle('is-solid', window.scrollY > 24);
  }
  updateHeader();
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateHeader);
    }
  }, { passive: true });

  /* ---------- Signature IMG_2347 Motion: Cursor Ring + Portrait Turn + Aimed Arrow ---------- */
  var hero = document.querySelector('.hero');
  var rig = document.getElementById('heroPortraitRig');
  var dial = document.getElementById('exploreDial');
  var dialArrow = document.getElementById('dialArrow');
  var cursorRing = document.getElementById('cursorRing');
  var cursorDot = document.getElementById('cursorDot');

  var targetX = window.innerWidth * 0.5;
  var targetY = window.innerHeight * 0.45;
  var ringX = targetX;
  var ringY = targetY;
  var curNx = 0;
  var curNy = 0;
  var targetNx = 0;
  var targetNy = 0;
  var pointerActive = false;
  var dialRect = null;
  var heroVisible = true;
  var rafId = null;

  function refreshDialRect() {
    if (dial) dialRect = dial.getBoundingClientRect();
  }
  refreshDialRect();
  window.addEventListener('resize', refreshDialRect, { passive: true });
  window.addEventListener('scroll', function () {
    if (heroVisible) refreshDialRect();
  }, { passive: true });

  function startMotionLoop() {
    if (rafId !== null || prefersReduced || !finePointerMQ.matches) return;
    rafId = window.requestAnimationFrame(tickMotion);
  }

  function tickMotion() {
    rafId = null;
    if (prefersReduced || !finePointerMQ.matches) return;

    /* Smooth ring follow (lagging behind tight dot) */
    ringX += (targetX - ringX) * 0.14;
    ringY += (targetY - ringY) * 0.14;
    curNx += (targetNx - curNx) * 0.1;
    curNy += (targetNy - curNy) * 0.1;

    if (cursorRing && pointerActive) {
      cursorRing.style.transform = 'translate3d(' + ringX.toFixed(1) + 'px,' + ringY.toFixed(1) + 'px,0)';
    }
    if (cursorDot && pointerActive) {
      cursorDot.style.transform = 'translate3d(' + targetX.toFixed(1) + 'px,' + targetY.toFixed(1) + 'px,0)';
    }

    if (heroVisible && rig) {
      var rotY = curNx * 11;
      var rotX = curNy * -4.5;
      var tx = curNx * 18;
      var ty = curNy * 8;
      rig.style.transform =
        'perspective(900px) rotateY(' + rotY.toFixed(2) + 'deg) rotateX(' + rotX.toFixed(2) + 'deg) translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)';
    }

    /* Inner arrow inside bottom circular ring literally aims at the pointer */
    if (heroVisible && dialArrow && dialRect) {
      var cx = dialRect.left + dialRect.width * 0.5;
      var cy = dialRect.top + dialRect.height * 0.5;
      var deg = Math.atan2(targetY - cy, targetX - cx) * (180 / Math.PI) + 90;
      dialArrow.style.transform = 'rotate(' + deg.toFixed(1) + 'deg)';
    }

    var stillMoving =
      Math.abs(targetX - ringX) > 0.25 ||
      Math.abs(targetY - ringY) > 0.25 ||
      Math.abs(targetNx - curNx) > 0.002 ||
      Math.abs(targetNy - curNy) > 0.002;
    if (stillMoving) {
      rafId = window.requestAnimationFrame(tickMotion);
    }
  }

  if (finePointerMQ.matches) {
    document.addEventListener('pointermove', function (e) {
      if (prefersReduced) return;
      targetX = e.clientX;
      targetY = e.clientY;
      targetNx = ((e.clientX / (window.innerWidth || 1)) - 0.5) * 2;
      targetNy = ((e.clientY / (window.innerHeight || 1)) - 0.5) * 2;
      if (!pointerActive) {
        pointerActive = true;
        ringX = targetX;
        ringY = targetY;
        if (cursorRing) cursorRing.classList.add('is-visible');
        if (cursorDot) cursorDot.classList.add('is-visible');
      }
      startMotionLoop();
    }, { passive: true });

    document.addEventListener('pointerleave', function () {
      pointerActive = false;
      targetNx = 0;
      targetNy = 0;
      if (cursorRing) cursorRing.classList.remove('is-visible', 'is-hover');
      if (cursorDot) cursorDot.classList.remove('is-visible');
      startMotionLoop();
    });

    document.addEventListener('pointerover', function (e) {
      if (!cursorRing) return;
      var interactive = e.target.closest('a, button, .ev-card, .mini-card, .explore-dial');
      cursorRing.classList.toggle('is-hover', Boolean(interactive));
    }, { passive: true });
  }

  /* ---------- Mobile / Quick Menu Drawer ---------- */
  var gridBtn = document.getElementById('navGridBtn');
  var mobileMenu = document.getElementById('mobileMenu');
  var mobileMenuClose = document.getElementById('mobileMenuClose');

  function toggleMenu(open) {
    if (!mobileMenu) return;
    if (open) {
      mobileMenu.hidden = false;
      document.body.classList.add('menu-open');
      window.requestAnimationFrame(function () {
        mobileMenu.classList.add('is-open');
        if (mobileMenuClose) mobileMenuClose.focus();
      });
    } else {
      mobileMenu.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      window.setTimeout(function () {
        if (!mobileMenu.classList.contains('is-open')) mobileMenu.hidden = true;
      }, 220);
      if (gridBtn) gridBtn.focus();
    }
  }
  if (gridBtn) {
    gridBtn.addEventListener('click', function () {
      if (window.innerWidth > 1080) {
        var target = document.getElementById('explore-events');
        if (target) target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      } else {
        toggleMenu(true);
      }
    });
  }
  if (mobileMenuClose) {
    mobileMenuClose.addEventListener('click', function () { toggleMenu(false); });
  }
  if (mobileMenu) {
    var mmLinks = mobileMenu.querySelectorAll('a');
    for (var ml = 0; ml < mmLinks.length; ml++) {
      mmLinks[ml].addEventListener('click', function () { toggleMenu(false); });
    }
  }

  /* ---------- Progressive Scroll Reveal ---------- */
  var revealNodes = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced && revealNodes.length) {
    root.classList.add('motion-ready');
    var vh = window.innerHeight || 800;
    var revealObs = new IntersectionObserver(function (entries, observer) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('is-in');
          observer.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    for (var r = 0; r < revealNodes.length; r++) {
      var node = revealNodes[r];
      if (node.getBoundingClientRect().top < vh * 0.96) {
        node.classList.add('is-in');
      } else {
        revealObs.observe(node);
      }
    }
  } else {
    for (var k = 0; k < revealNodes.length; k++) {
      revealNodes[k].classList.add('is-in');
    }
  }

  /* ---------- Offscreen Pause for Continuous CSS Loops ---------- */
  var loopContainers = document.querySelectorAll('[data-loop]');
  if ('IntersectionObserver' in window && loopContainers.length) {
    var loopObs = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var el = entries[i].target;
        el.classList.toggle('is-offscreen', !entries[i].isIntersecting);
        if (el === hero) heroVisible = entries[i].isIntersecting;
      }
    }, { threshold: 0.01 });
    for (var l = 0; l < loopContainers.length; l++) {
      loopObs.observe(loopContainers[l]);
    }
  }

  /* ---------- Role Ticker Accessible Pause/Play Toggle ---------- */
  var roleTicker = document.querySelector('.role-ticker');
  var tickerToggle = document.getElementById('tickerToggle');
  var pauseIcon = '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>';
  var playIcon = '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5l9 5.5-9 5.5V2.5z"/></svg>';

  if (tickerToggle && roleTicker) {
    tickerToggle.addEventListener('click', function () {
      var isPaused = roleTicker.classList.toggle('is-paused');
      tickerToggle.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
      tickerToggle.setAttribute('aria-label', isPaused ? 'Play role ticker' : 'Pause role ticker');
      tickerToggle.innerHTML = (isPaused ? playIcon : pauseIcon) + '<span>' + (isPaused ? 'Play' : 'Pause') + '</span>';
    });
  }

  /* ---------- Count-Up Stats (preserves '+' and commas every frame) ---------- */
  var countEls = document.querySelectorAll('[data-count]');
  function formatStat(val, suffix, useComma) {
    var num = useComma ? Math.round(val).toLocaleString('en-US') : String(Math.round(val));
    return num + suffix;
  }
  if ('IntersectionObserver' in window && !prefersReduced && countEls.length) {
    var countObs = new IntersectionObserver(function (entries, observer) {
      for (var i = 0; i < entries.length; i++) {
        if (!entries[i].isIntersecting) continue;
        var el = entries[i].target;
        observer.unobserve(el);
        animateCounter(el);
      }
    }, { threshold: 0.3 });
    for (var c = 0; c < countEls.length; c++) {
      countEls[c].setAttribute('data-final', countEls[c].textContent.trim());
      countObs.observe(countEls[c]);
    }
  }
  function animateCounter(el) {
    if (prefersReduced) return;
    var raw = el.getAttribute('data-final') || el.textContent.trim();
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    var suffix = raw.replace(/[0-9,.\s]/g, '');
    var useComma = raw.indexOf(',') !== -1;
    var duration = 1150;
    var start = null;
    function step(ts) {
      if (prefersReduced) { el.textContent = raw; return; }
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatStat(target * eased, suffix, useComma);
      if (p < 1) window.requestAnimationFrame(step);
      else el.textContent = raw;
    }
    window.requestAnimationFrame(step);
  }

  /* ---------- Category Filter for All 27 Events ---------- */
  var filterBtns = document.querySelectorAll('.filter-pill');
  var cards = document.querySelectorAll('.ev-card');
  var countEl = document.getElementById('visibleCount');
  var totalCount = cards.length;

  function applyFilter(cat) {
    var shown = 0;
    for (var i = 0; i < filterBtns.length; i++) {
      filterBtns[i].setAttribute('aria-pressed', filterBtns[i].getAttribute('data-filter') === cat ? 'true' : 'false');
    }
    var toReveal = [];
    for (var j = 0; j < cards.length; j++) {
      var card = cards[j];
      var match = cat === 'all' || card.getAttribute('data-cat') === cat;
      if (match) {
        shown++;
        card.hidden = false;
        if (!prefersReduced) {
          card.classList.add('is-entering');
          toReveal.push(card);
        } else {
          card.classList.remove('is-entering');
        }
      } else {
        card.hidden = true;
        card.classList.remove('is-entering');
      }
    }
    if (countEl) {
      countEl.innerHTML = 'Showing <strong>' + shown + '</strong> of ' + totalCount + ' featured · 17 more on Events';
    }
    if (toReveal.length) {
      window.requestAnimationFrame(function () {
        for (var m = 0; m < toReveal.length; m++) {
          toReveal[m].classList.remove('is-entering');
        }
      });
    }
  }
  for (var f = 0; f < filterBtns.length; f++) {
    filterBtns[f].addEventListener('click', function () {
      applyFilter(this.getAttribute('data-filter'));
    });
  }

  /* ---------- Accessible Quick-Preview Modal (timer-safe on quick reopen) ---------- */
  var modal = document.getElementById('eventModal');
  var modalDialog = modal ? modal.querySelector('.modal-dialog') : null;
  var modalClose = document.getElementById('modalClose');
  var modalBackdrop = modal ? modal.querySelector('.modal-backdrop') : null;
  var modalKicker = document.getElementById('modalKicker');
  var modalTitle = document.getElementById('modalTitle');
  var modalSub = document.getElementById('modalSub');
  var modalMeta = document.getElementById('modalMeta');
  var modalDesc = document.getElementById('modalDesc');
  var modalMainImg = document.getElementById('modalMainImg');
  var modalThumbs = document.getElementById('modalThumbs');
  var modalFullLink = document.getElementById('modalFullLink');
  var lastTrigger = null;
  var closeTimer = null;

  function setMainPhoto(photo) {
    if (!modalMainImg || !photo) return;
    modalMainImg.src = photo.src;
    modalMainImg.alt = photo.alt;
    modalMainImg.width = photo.w;
    modalMainImg.height = photo.h;
    modalMainImg.style.objectPosition = photo.pos || 'center';
  }

  function openModal(id, trigger) {
    var data = EVENT_DATA[id];
    if (!modal || !data) return;
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    lastTrigger = trigger || document.activeElement;

    modalKicker.textContent = data.idx + ' · ' + data.category;
    modalTitle.textContent = data.title;
    modalSub.textContent = data.sub;
    modalDesc.textContent = data.desc;
    modalFullLink.href = 'events.html#' + id;

    modalMeta.innerHTML = '';
    for (var i = 0; i < data.meta.length; i++) {
      var chip = document.createElement('span');
      chip.textContent = data.meta[i];
      modalMeta.appendChild(chip);
    }

    setMainPhoto(data.photos[0]);

    modalThumbs.innerHTML = '';
    if (data.photos.length > 1) {
      modalThumbs.hidden = false;
      data.photos.forEach(function (ph, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'modal-thumb';
        btn.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');
        btn.setAttribute('aria-label', 'Show photo ' + (idx + 1) + ' of ' + data.title);
        var thumbImg = document.createElement('img');
        thumbImg.src = ph.src;
        thumbImg.alt = '';
        thumbImg.width = ph.w;
        thumbImg.height = ph.h;
        thumbImg.decoding = 'async';
        btn.appendChild(thumbImg);
        btn.addEventListener('click', function () {
          setMainPhoto(ph);
          var allBtns = modalThumbs.querySelectorAll('.modal-thumb');
          for (var b = 0; b < allBtns.length; b++) {
            allBtns[b].setAttribute('aria-pressed', allBtns[b] === btn ? 'true' : 'false');
          }
        });
        modalThumbs.appendChild(btn);
      });
    } else {
      modalThumbs.hidden = true;
    }

    modal.hidden = false;
    document.body.classList.add('modal-open');
    if (modalDialog) modalDialog.scrollTop = 0;

    window.requestAnimationFrame(function () {
      modal.classList.add('is-open');
      if (modalClose) modalClose.focus();
    });
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    var finish = function () {
      closeTimer = null;
      modal.hidden = true;
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
      lastTrigger = null;
    };
    if (prefersReduced) finish();
    else closeTimer = window.setTimeout(finish, 240);
  }

  for (var eIdx = 0; eIdx < cards.length; eIdx++) {
    cards[eIdx].addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var id = this.getAttribute('data-event-id');
      if (id && EVENT_DATA[id]) {
        e.preventDefault();
        openModal(id, this);
      }
    });
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (mobileMenu && !mobileMenu.hidden) {
        e.preventDefault();
        toggleMenu(false);
        return;
      }
      if (modal && !modal.hidden) {
        e.preventDefault();
        closeModal();
        return;
      }
    }
    if (e.key === 'Tab' && modal && !modal.hidden && modalDialog) {
      var focusables = modalDialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
