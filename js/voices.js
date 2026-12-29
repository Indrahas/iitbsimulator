// Who people are and what they say. All of them are invented; sources and rules for the language are in the project notes (STYLE.md, lingo.md).
// One line of talk per row:   Hinglish | English meaning      (no bar: it needs no translation)
//   {raha|rahi}  the speaker is a man or a woman        [tha|thi]  the same for the person spoken to
//   %dept %hostel %name ...  filled in when it is said  @tag  the rows below are for this moment only (see tags() in talk.js)
//   @8-11 Row ...  or  @dry,hostel Row ...   this one row only fits then: hours, tags, !not, a/b for either. Every list keeps rows that always fit
const block = (s) => {
  const o = { all: [] };
  let k = 'all';
  for (let l of s.split('\n')) {
    l = l.trim();
    if (!l) continue;
    if (/^@\S+$/.test(l)) {
      k = l.slice(1);
      o[k] = o[k] || [];
      continue;
    }
    o[k].push(l);
  }
  return o;
};
const scenes = (s) => {
  const o = { all: [] };
  let k = 'all',
    d = null;
  for (let l of s.split('\n')) {
    l = l.trim();
    if (!l) {
      d = null;
      continue;
    }
    if (/^@\S+$/.test(l)) {
      k = l.slice(1);
      o[k] = o[k] || [];
      d = null;
      continue;
    }
    if (!d) o[k].push((d = []));
    d.push(l);
  }
  return o;
};
const rows = (s) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
export const BOYS = [
    'Aarav',
    'Rohan',
    'Siddharth',
    'Imran',
    'Harsh',
    'Nikhil',
    'Aditya',
    'Pranav',
    'Gurpreet',
    'Vedant',
    'Farhan',
    'Yash',
    'Ankit',
    'Shubham',
    'Rishabh',
    'Abhinav',
    'Dhruv',
    'Kunal',
    'Mohit',
    'Zaid',
    'Raghav',
    'Piyush',
    'Utkarsh',
    'Lakshay',
  ],
  GIRLS = [
    'Ananya',
    'Isha',
    'Meera',
    'Sneha',
    'Zoya',
    'Ritika',
    'Aditi',
    'Nandini',
    'Shreya',
    'Fatima',
    'Riya',
    'Pooja',
    'Jasleen',
    'Sanjana',
    'Diya',
    'Apoorva',
    'Neha',
    'Palak',
    'Simran',
    'Anushka',
    'Khushi',
    'Saumya',
  ],
  KIDS = ['Kabir', 'Myra', 'Ayaan', 'Anvi', 'Vihaan', 'Sara', 'Reyansh', 'Pari', 'Arjun', 'Tara', 'Ishaan', 'Aarohi'],
  GUARDS = ['Ramesh ji', 'Shinde ji', 'Yadav ji', 'Sunil ji', 'Patil ji', 'Mishra ji', 'Santosh ji', 'Gaikwad ji'],
  GUARDSF = ['Sunita ji', 'Kavita ji', 'Jadhav madam'],
  COOKS = ['Raju bhaiya', 'Manoj bhaiya', 'Ganesh bhau', 'Salim bhai', 'Suresh bhaiya', 'Pappu bhai'],
  COOKSF = ['Lata tai', 'Sunita mavshi', 'Rekha tai'];
// Students who speak another language at home. They have names, a home town and a few words of their own
export const HOME = {
  te: {
    l: 'Telugu',
    b: ['Sai Kiran', 'Charan', 'Vamsi', 'Rohith', 'Teja'],
    g: ['Sravani', 'Keerthi', 'Lahari', 'Harika'],
    at: ['Vijayawada', 'Warangal', 'Vizag', 'Guntur', 'Hyderabad'],
    hello: 'Namaskaram',
    ok: 'Sare',
    yes: 'Avunu',
    no: 'Ledu',
    eat: 'Tinnara?',
    good: 'chala bagundi',
    dish: 'pulihora',
    bye: 'Sare, vellostanu',
    mean: {
      ok: 'okay',
      yes: 'yes',
      no: 'no',
      eat: 'have you eaten?',
      good: 'very good',
      dish: 'tamarind rice',
      bye: 'okay, I will go and come back',
      hello: 'hello',
    },
  },
  ta: {
    l: 'Tamil',
    b: ['Karthik', 'Arvind', 'Dinesh', 'Surya'],
    g: ['Nandhini', 'Kavya', 'Janani', 'Aishwarya'],
    at: ['Madurai', 'Coimbatore', 'Trichy', 'Chennai'],
    hello: 'Vanakkam',
    ok: 'Seri',
    yes: 'Aama',
    no: 'Illa',
    eat: 'Saptingala?',
    good: 'romba nalla irukku',
    dish: 'thayir saadam',
    bye: 'Seri, poitu varen',
    mean: {
      ok: 'okay',
      yes: 'yes',
      no: 'no',
      eat: 'have you eaten?',
      good: 'it is very good',
      dish: 'curd rice',
      bye: 'okay, I will go and come back',
      hello: 'hello',
    },
  },
  ml: {
    l: 'Malayalam',
    b: ['Joel', 'Nithin', 'Abhijith', 'Arjun'],
    g: ['Anjali', 'Gayathri', 'Neethu', 'Devika'],
    at: ['Thrissur', 'Kozhikode', 'Kottayam', 'Kochi'],
    hello: 'Namaskaram',
    ok: 'Sheri',
    yes: 'Athe',
    no: 'Illa',
    eat: 'Kazhicho?',
    good: 'adipoli',
    dish: 'puttu and kadala',
    bye: 'Sheri, pinne kaanam',
    mean: {
      ok: 'okay',
      yes: 'yes',
      no: 'no',
      eat: 'have you eaten?',
      good: 'superb',
      dish: 'steamed rice cake with chickpeas',
      bye: 'okay, see you later',
      hello: 'hello',
    },
  },
  bn: {
    l: 'Bengali',
    b: ['Arnab', 'Sourav', 'Ritwik', 'Anirban'],
    g: ['Sreeja', 'Moumita', 'Debolina', 'Ishani'],
    at: ['Kolkata', 'Siliguri', 'Durgapur', 'Kharagpur'],
    hello: 'Nomoshkar',
    ok: 'Accha',
    yes: 'Hyan',
    no: 'Na',
    eat: 'Kheyecho?',
    good: 'darun',
    dish: 'maachh bhaat',
    bye: 'Accha, aschi',
    mean: {
      ok: 'okay',
      yes: 'yes',
      no: 'no',
      eat: 'have you eaten?',
      good: 'wonderful',
      dish: 'fish and rice',
      bye: 'okay, I will be back',
      hello: 'hello',
    },
  },
  as: {
    l: 'Assamese',
    b: ['Himangshu', 'Bhaskar', 'Pranjal'],
    g: ['Junali', 'Barasha', 'Mridusmita'],
    at: ['Guwahati', 'Jorhat', 'Tezpur'],
    hello: 'Nomoskar',
    ok: 'Hobo',
    yes: 'Hoi',
    no: 'Nai',
    eat: 'Bhaat khala?',
    good: 'bor bhal',
    dish: 'masor tenga',
    bye: 'Baru, pisot log pam',
    mean: {
      ok: 'okay',
      yes: 'yes',
      no: 'no',
      eat: 'have you eaten?',
      good: 'very good',
      dish: 'sour fish curry',
      bye: 'okay, see you later',
      hello: 'hello',
    },
  },
  mr: {
    l: 'Marathi',
    b: ['Omkar', 'Tejas', 'Sanket', 'Aniket', 'Soham'],
    g: ['Mrunal', 'Tanvi', 'Gauri', 'Sayali', 'Vaishnavi'],
    at: ['Pune', 'Nashik', 'Kolhapur', 'Satara', 'Nagpur', 'Thane'],
  },
};
export const HOMES = [
  'Lucknow',
  'Kota',
  'Indore',
  'Patna',
  'Jaipur',
  'Delhi',
  'Kanpur',
  'Bhopal',
  'Ranchi',
  'Udaipur',
  'Dehradun',
  'Raipur',
  'Varanasi',
  'Gwalior',
];
export const DEPTS = [
  'CSE',
  'Elec',
  'Mech',
  'Aero',
  'Chemical',
  'Civil',
  'MEMS',
  'Engineering Physics',
  'Economics',
  'Maths',
  'Chemistry',
  'Env. Science',
  'Energy',
  'IDC Design',
];
// hostels by year, from the student guide of 2026: first-years live in 15 and 16. 10 and 11 are women's hostels, 12 to 14 are mostly postgraduate
export const HOSTELS = { b: [2, 3, 4, 5, 6, 9, 17, 18], g: [10, 11], b0: [15, 16], g0: [16], bp: [12, 13, 14, 1], gp: [10, 11] };
export const YEARS = ['1st year (freshie)', '2nd year (sophie)', '3rd year (thirdie)', '4th year (fourthie)', 'M.Tech', 'PhD'];

// ---- remarks in a bubble as you walk by (short: they have to fit over a head)
export const PASS = {
  s: block(`
@8-17.5 Attendance lag gayi kya? | Has attendance been taken?
@7-22 Tum-tum aayi kya? | Is the tum-tum here yet?
@7.5-21 Late ho {gaya|gayi} yaar. | I am so late.
@7.5-22 Mess ya canteen? | Mess or canteen?
Submission 11:59 ka hai. Hamesha 11:59. | It is due at 11:59. It is always 11:59.
Bas ek extension mil jaye. | If only I got one more extension.
CPI ki baat mat kar. | Do not talk about CPI.
Tut khola hi nahi abhi tak. | I have not even opened the tutorial sheet.
Kal quiz hai? Kaunsa quiz? | A quiz tomorrow? What quiz?
Chai? | Tea?
Slides upload hui kya? | Are the slides up?
Charger kiske paas hai? | Who has a charger?
Main paanch minute mein aa {raha|rahi} hoon. | I will be there in five minutes.
Slot clash ho gaya yaar. | Two of my courses clash.
@8-24 Library mein seat milegi? | Will there be a seat in the library?
Arre, ID card room pe reh gaya! | Oh no, my ID card is in my room!
Group project hai. Group kahan hai? | It is a group project. Where is the group?
Webmail dekha? | Did you check your mail?
@7-23 Buggy full thi, paidal aa {gaya|gayi}. | The buggy was full, so I walked.
TA ne ek number kaat liya. | The TA took off one mark.
@16-4 Wing mein kiske paas Maggi hai? | Who in the wing has Maggi?
@8-22 Quiz postpone ho gaya! Best day. | The quiz got postponed! Best day.
Yaar, neend aa rahi hai. | I am so sleepy.
@6-22,dry Kaun hai enthu? Lake chalte hain. | Who is up for it? Let us go to the lake.
@21-4 Plan ditch. So {jaata|jaati} hoon. | Forget the plan. I am going to sleep.
Delta kaam bacha hai. Delta. | Just a tiny bit of work left. Tiny.
@6-23 Aaj ka goal: kal ka kaam. | Goal for today: yesterday's work.
LDAP password phir bhool {gaya|gayi}. | I forgot my login again.
Cycle ka lock kahan gaya? | Where is my cycle lock?
Treat pending hai, yaad hai na? | You owe me a treat, remember?
@h8
@8.45-8.8 Bhaag, 8:30 ho gaya! | Run, it is 8:30!
@8.6-9.5 Breakfast aaj bhi chhoot gaya. | Missed breakfast again.
@8.4-9.5 Aankh hi 8:24 pe khuli. | I woke up at 8:24.
8:30 ki class kisne banayi? | Who invented the 8:30 class?
Attendance ke baad so {jaunga|jaungi}. | I will sleep after attendance.
@8.3-8.8 Pehli row hi bachi hogi ab. | Only the first row will be left now.
@noon
Mess mein aaj kya hai? | What is for lunch today?
Phir se rajma? Chalo theek hai. | Rajma again? Fine.
Lunch ke baad seedha neend. | Straight to sleep after lunch.
Line dekh. Canteen chalte hain. | Look at that queue. Canteen it is.
@12-13.9 Do baje lab hai, jaldi kha. | Lab at two, eat fast.
@eve
SAC chal, match hai. | Come to SAC, there is a match.
@dry Lake side walk? | A walk by the lake?
@17-18 GC practice chhe baje! | GC practice at six!
Samose garam hain, jaldi. | The samosas are hot, hurry.
@dry Aaj ground pe kaun kaun hai? | Who is on the ground today?
@late
Night canteen chalu hai na? | The night canteen is open, right?
Pehle Maggi, phir assignment. | Maggi first, then the assignment.
@1.5-3 Do baje kaun sota hai? | Who sleeps at two?
Aaj nightout pakka. | An all-nighter for sure.
Ek episode, phir pakka padhai. | One episode, then I study. Really.
@rain
Chhaata lab mein chhoot gaya. | I left my umbrella in the lab.
Joote gaye. | There go my shoes.
Yeh baarish nahi, Powai hai. | This is not rain, this is Powai.
Mera chhaata kisi ne utha liya! | Somebody took my umbrella!
@7-18 LHC tak tairna padega. | We will have to swim to LHC.
Moze tak geele hain. | Even my socks are wet.
@7-22 Buggy band? Aaj hi? | No buggy? Today of all days?
@end
Endsem ke baad do din {sounga|soungi}. | After endsems I will sleep for two days.
Syllabus kitna hai? ...Itna?! | How much is the syllabus? ...That much?!
Past papers hain kisi ke paas? | Does anybody have old papers?
Library full hai. Corridor hi sahi. | The library is full. The corridor will do.
Lock in karna hai ab. | Time to concentrate now.
@mid
Midsem ka seating plan aaya? | Is the seating plan for the midsem out?
Midsem ke baad se serious, pakka. | Serious from after the midsem, promise.
@place
Shortlist aayi kya? | Is the shortlist out?
Tie baandhna aata hai kisi ko? | Does anybody know how to tie a tie?
Kaunsa slot hai tera? | Which interview slot do you have?
@intern
Test Saturday ko hai. Har Saturday. | The test is on Saturday. Every Saturday.
Resume mein ek line aur chahiye. | I need one more line in my resume.
@fest
@14-23 Sound check abhi bhi chal raha hai! | The sound check is still going on!
@9-21 Pronite ka pass mila? | Did you get a pass for the big concert?
Aaj campus pehchan mein hi nahi aa raha. | You would not recognise the campus today.
Chhe log ruke hain mere room mein. | Six people are staying in my room.
@y0
@fresh,8-17 Bhaiya, LH 101 kidhar hai? | Which way is LH 101?
@fresh,8-20 Aaj phir orientation hai. | Another orientation today.
Mummy ka phone aaya tha. | My mother called.
@y3
@spring Yeh last semester hai yaar. | It is the last semester.
@spring Farewell ki photo kab hai? | When is the farewell photo?
@y5
Guide ne kuch bola kya? | Did my guide say anything?
Paper "minor revision" mein aaya! | The paper came back with minor revisions!
Simulation chal rahi hai. Kal se. | The simulation is running. Since yesterday.
@mr
Chala, ushir zala. | Come on, it is late.
Chaha gheu ya ka? | Shall we have tea?
Udya submission aahe na? | The submission is tomorrow, right?
@lib
Socket wali seat mil gayi! | I got a seat with a socket!
Shh. Bas ek chapter. | Shh. Just one chapter.
@lhc
@7.5-18 LC hai ya LH? | Is it LC or LH?
@7.5-18 AC wali side baith. | Sit on the AC side.
@sac
Ek baar aur, top se! | Once more, from the top!
Music room kiske paas hai? | Who has booked the music room?
@hostel
Lift phir se band hai? | Is the lift stuck again?
Washing machine khaali hai kya? | Is a washing machine free?
@dept
@8-18 Lab manual kiske paas hai? | Who has the lab manual?
@9-19 Prof cabin mein hain kya? | Is the prof in the office?
@lake
@6-19 Magarmach dikha kya? | Did you see the crocodile?
@pool
@6-22 Paani thanda hai kya? | Is the water cold?
`),
  en: block(`
@12-14 %eat Mess is still open. | %=eat
@8-17 Is attendance over already?
One coffee, then the tut.
The %dish at home. That is all I am saying. | %=dish
I will come in five minutes. Real minutes.
Quiz is next week, no? Tell me it is next week.
Amma called. I said yes, I am eating.
Did the slides come?
%ok, one last round and then we study. | %=ok
@12-15 Today the sambar? %good! | %=good
@rain
At home we call this drizzle.
My umbrella went to class with somebody else.
@late
Night canteen?
@1.5-3 Two o clock. Perfect time to begin.
@end
Endsem first. Then sleep. Then food. Then sleep.
`),
  p: block(`
Hmm. Proof trivial hai. | Hmm. The proof is trivial.
@6-12 Good morning.
@7-22 Yahan kisne park kiya hai? | Who has parked here?
Friday tak submit kar dijiye. | Submit it by Friday, please.
Office hours chaar baje hain. | Office hours are at four.
Pehle paper padhiye. | Read the paper first.
@8-20 Meeting thi kya aaj? | Was there a meeting today?
Tutorial khud kiya karo, beta. | Do the tutorial yourselves.
@8-18 Phir se projector? | The projector again?
Class mein dikhe nahi aap. | I did not see you in class.
@rain
Lecture hoga. Baarish mein bhi. | There will be a lecture. Rain or not.
@end
Paper lamba nahi hai. | The paper is not long.
`),
  j: block(`
Do round aur. | Two more rounds.
@5-11 Morning!
Left se, left se. | Keep left, keep left.
Aaj paanch ho jayenge. | Five today, I think.
Saans... ek minute. | Breath... one minute.
Hill pe thoda dheere. | A little slower on the hill.
Paani hai kisi ke paas? | Does anybody have water?
Bas is pedh tak. | Just up to this tree.
@rain
Baarish mein bhaagna best hai. | Running in the rain is the best.
`),
  guard: block(`
ID card dikhaiye. | Your ID card, please.
Dheere, dheere. | Slowly, slowly.
Namaskar.
Thamba, thamba. ID? | Wait, wait. ID?
Helmet kahan hai? | Where is your helmet?
Entry kar dijiye. | Please sign the register.
Cycle stand pe lagaiye. | Park the cycle in the stand.
Side se, side se. | Keep to the side.
Kay mhantay? Sab theek? | How are things? All well?
Aage badhiye, line mein. | Move up, in line please.
@rain
Paus khup aahe. Andar aa jaiye. | It is raining hard. Come inside.
@late
Itni raat ko? ID card. | So late? ID card.
@h8
@8.45-8.8 Bhaagiye, 8:30 ho gaya! | Run, it is 8:30!
`),
  cook: block(`
Next!
Do minute, do minute! | Two minutes, two minutes!
Garam chai! | Hot tea!
Token number?
Parcel ya yahin? | Take away or here?
UPI kar do. | Pay by UPI.
Ek vada pav, do cutting! | One vada pav, two half teas!
Chhutta nahi hai. | I have no change.
Bolo bolo, kya du? | Tell me, what will you have?
@7-11 Poha khatam. Upma hai. | Poha is over. There is upma.
Kaun cheese Maggi? | Whose is the cheese Maggi?
@rain
Pakode nikal rahe hain! | Pakoras coming out!
@late
Ek line mein, sabko milega. | One line, everybody will get some.
`),
  k: block(`
Pakad ke dikhao! | Catch me if you can!
Tu out hai! | You are out!
Didi, dekho! | Sister, look!
Meri baari! | My turn!
Cheating mat kar! | No cheating!
`),
  staff: block(`
Zara side se. | Keep to the side, please.
Patte phir gir gaye. | The leaves have fallen again.
Geela hai, sambhal ke. | It is wet, careful.
`),
  driver: block(`
Baithiye, baithiye! | Sit down, sit down!
Aage jagah hai! | There is room in front!
`),
  visitor: block(`
@6.5-18.5 Kitna hara hai yahan! | How green it is here!
@6.5-18.5 Ek photo is pedh ke saath. | One photo with this tree.
@!hostel Hostel kis taraf hoga? | Which way is the hostel, I wonder?
Thoda baith lein kahin? | Shall we sit down somewhere?
Kitna chalna padta hai yahan! | You walk so much here!
`),
  star: block(`
Stage kis taraf hai? | Which way is the stage?
Yahan toh jungle hai! | It is a forest here!
Sound check hua? | Is the sound check done?
Photo ek, bas ek! | One photo, just one!
@6.5-18.5 Kitne ped hain yahan! | So many trees here!
`),
};

// ---- what friends say to each other while you listen in; the turns go round the group
export const CHATTER = scenes(`
CPI se kya hota hai. | CPI does not matter.
Teri kitni hai? | What is yours?
9.6.
Haan, phir toh kuch nahi hota. | Right, then it does not matter.

Assignment shuru kiya? | Did you start the assignment?
PDF khola tha. | I opened the PDF.
Aadha kaam ho gaya phir. | Then half of it is done.

@paf PAF ke speaker kaun laayega? | Who is bringing the speakers for PAF?
Tu. | You.
Kab se? | Since when?
Abhi se. | Since now.

@dry,!monsoon Kal se subah chhe baje {uthunga|uthungi}. | From tomorrow I get up at six.
Yeh tune July mein bhi bola tha. | You said that in July too.
Tab baarish thi. | It was raining then.

@10-22 Hiranandani chalte hain. | Let us go to Hiranandani.
Paidal? | On foot?
Auto se. Kal quiz hai, energy bacha. | By auto. Quiz tomorrow, save your energy.

@13-24 Aaj mess mein paneer tha. | There was paneer in the mess today.
Asli paneer? | Real paneer?
Yeh philosophy ka sawaal hai. | That is a question for philosophers.

Woh bol raha tha paper easy tha. | He said the paper was easy.
Pichhle saal topper kaun tha? | Who topped last year?
Oh. Wahi. | Oh. Him.

Kal magarmach dikha! | I saw the crocodile yesterday!
Magarmach ya lakdi? | Crocodile or a log?
Lakdi. Par darawani wali. | A log. But a scary one.

GC mein hum kahan hain? | Where are we in the GC?
Neeche se second. | Second from the bottom.
Improvement hai! | That is an improvement!

Meri cycle gayab hai. | My cycle is gone.
Gayab, ya kahan lagayi woh yaad nahi? | Gone, or you forgot where you parked it?
...Library ke paas dekh ke {aata|aati} hoon. | ...I will go and check near the library.

Notes hain? | Do you have the notes?
Hain. | Yes.
Bhej na. | Send them.
Meri handwriting padh [lega|legi]? | Can you read my handwriting?
...Rehne de. | ...Never mind.

@10-24 Tu class mein [tha|thi] kya? | Were you in class?
Haan, sabse peeche. | Yes, right at the back.
Kya padhaya? | What did they teach?
Peeche tak awaaz nahi aati. | You cannot hear anything at the back.

@8-18 Attendance kitni hai teri? | What is your attendance?
Unyasi. | Seventy-nine.
Assi chahiye na? | You need eighty, no?
Isliye toh aaj {aaya|aayi} hoon. | That is why I came today.

Treat kab de [raha|rahi] hai? | When are you giving us a treat?
Kis baat ki? | What for?
Intern lagi na! | You got the internship!
Stipend toh aane de pehle. | Let the stipend come first.

@6-14 Kal kitne baje [soya|soyi]? | When did you sleep yesterday?
Kal? Mera kal abhi khatam nahi hua. | Yesterday? Mine is not over yet.

Kapde dhoye? | Did you wash your clothes?
Machine khaali nahi thi. | The machine was not free.
Teen hafte se? | For three weeks?
Lambi line hai. | It is a long queue.

Roommate kahan hai? | Where is your roommate?
Library mein padh {raha|rahi} hai. | Studying in the library.
Sach mein? | Really?
Story toh canteen ki daali hai. | The story just posted says canteen.

Maine gym join kar li! | I joined the gym!
Kab jaana hai? | When do we go?
Join kar li, itna kaafi hai. | I joined. That is enough.

Yeh course kaisa hai? | How is this course?
Prof achhe hain. | The prof is nice.
Grading?
Prof bahut achhe hain. | The prof is very nice.

Group project mein tune kya kiya? | What did you do in the group project?
Font choose kiya. | I chose the font.
Aur? | And?
Heading bold ki. | I made the heading bold.

SOP likh {raha|rahi} hoon. | I am writing my statement of purpose.
Kitna hua? | How far are you?
"Since childhood", itna. | "Since childhood", that far.

Elective kaunsa liya? | Which elective did you take?
Jo subah nahi hai. | The one that is not in the morning.
Subject kya hai? | What is the subject?
Bola na, jo subah nahi hai. | I told you, the one not in the morning.

Yeh code kisne likha? | Who wrote this code?
Tune. Pichhle hafte. | You. Last week.
Kya soch ke? | What was I thinking?

@!sun Weekend ka kya plan hai? | What is the plan for the weekend?
Neend. | Sleep.
Aur Sunday ko? | And on Sunday?
Uski recovery. | Recovering from it.

Bhai, udhaar wapas kar. | Pay me back.
Kitna tha? | How much was it?
Do Maggi aur ek cutting. | Two Maggis and a tea.
Itna toh dosti mein chalta hai. | Between friends that is nothing.

Presentation kaisi gayi? | How did the presentation go?
Pehli slide pe taali baji. | They clapped at the first slide.
Phir? | And then?
Phir doosri slide aayi. | Then came the second slide.

Naya phone? | New phone?
Purana, naya cover. | Old one, new cover.

Prof ne question poocha toh kya [bola|boli]? | What did you say when the prof asked?
"Good question, sir." | "Good question, sir."
Arre, woh unhe bolna hota hai! | That is what they are supposed to say!

Ghar jaa [raha|rahi] hai? | Are you going home?
Haan, char din ke liye. | Yes, for four days.
Kitne bag hain? | How many bags?
Ek khaali. Wapas khana aayega usme. | One empty. It comes back full of food.
@h8
@8-8.6 8:30 mein chal [raha|rahi] hai? | Coming to the 8:30?
Breakfast ya class, ek hi milega. | Breakfast or class, only one is possible.
Toh? | So?
Aaj paratha hai. | It is paratha today.

Proxy? | Will you mark me present?
Sorry rahega. Khud chal. | No chance. Come yourself.
@noon
Mess chalu hai? | Is the mess open?
Haan. | Yes.
Kya bana hai? | What is there?
Kal wala. Naye naam se. | Yesterday's. With a new name.

@12-13.5 Dahi le liya? | Did you get curd?
Khatam. | Over.
Abhi toh mess khula hai! | The mess has only just opened!
Junta gyarah baje se baithi hai. | People were sitting there from eleven.
@eve
@dry Football [khelega|khelegi]? Das log hain. | Football? We are ten.
Gyarahwa kaun hai? | Who is the eleventh?
Tujhe hi lene aaye hain. | We came to get you.

@18-19 Chai peete hain. | Let us have tea.
Abhi toh pi thi. | We just had some.
Woh paanch baje wali thi. Yeh chhe baje wali hai. | That was the five o clock tea. This is the six o clock one.
@late
@1.5-3 Bhook lagi hai. | I am hungry.
Raat ke do baje? | At two in the night?
Do baje hi toh lagti hai. | That is exactly when.
Chal, Maggi. | Come, Maggi.

So jaa yaar. | Go to sleep.
Bas ek episode. | Just one episode.
Yeh teesra "bas ek" hai. | That is the third "just one".

@0-4.5 Kal ka assignment? | What about the assignment for tomorrow?
Kal hai na. | It is for tomorrow, no?
Kal shuru ho chuka hai. | Tomorrow has already begun.
@rain
Chhaata wapas kar. | Give me back my umbrella.
Kaunsa? | Which one?
Jo mujhse liya tha. | The one you took from me.
Woh maine bhi kisi se liya tha. | I had taken it from somebody too.

@8-17 Class chalein? | Shall we go to class?
Baarish dekh. | Look at the rain.
Attendance dekh. | Look at your attendance.
...Chal. | ...Let us go.
@end
Kitna syllabus bacha hai? | How much is left to study?
Poora. | All of it.
Kal paper hai! | The exam is tomorrow!
Isliye toh aaj shuru kiya. | That is why I started today.

Past paper kiya? | Did you do the old paper?
Dekha. | I looked at it.
Solve kiya? | Did you solve it?
Dekh ke hi so {gaya|gayi}. | I looked at it and fell asleep.
@mid
Midsem kitne ka hai? | How much does the midsem count?
Pachees percent. | Twenty-five per cent.
Matlab pachhattar bacha hai! | So seventy-five are left!
@place
Interview kaisa gaya? | How was the interview?
Bole "we will get back". | They said "we will get back".
Kab? | When?
Woh nahi bole. | That they did not say.

Yeh blazer kiska hai? | Whose blazer is this?
Poori wing ka. | It belongs to the whole wing.
@intern
Test kaisa gaya? | How was the test?
Teen sawaal the. | There were three questions.
Kitne hue? | How many did you do?
Teenon padhe. | I read all three.
@fest
Moodi ke liye dost aa rahe hain. | Friends are coming for Mood Indigo.
Kitne? | How many?
Chhe. | Six.
Bed do hain! | There are two beds!
@y0,fresh
Kitne clubs mein naam diya? | How many clubs did you sign up for?
Nau. | Nine.
Nau?! | Nine?!
Sab mein samose the. | They all had samosas.

Tujhe raasta pata hai? | Do you know the way?
Haan. | Yes.
Yeh pedh teesri baar aaya hai. | We have passed this tree three times.
@lib
@9-24 Yeh seat kiski hai? | Whose seat is this?
Bottle ki. | It belongs to the bottle.
Bottle kab se padh rahi hai? | Since when has the bottle been studying?
Subah saat se. | Since seven.
@lhc
@7.5-18 Aaj kaunsa room hai? | Which room is it today?
Wahi, kal wala. | The same as yesterday.
Kal main {aaya hi nahi tha|aayi hi nahi thi}. | I did not come yesterday.
@lake
@dry Kitna shaant hai yahan. | It is so peaceful here.
Kal quiz hai. | There is a quiz tomorrow.
Kar diya na mood kharab. | And there goes the peace.
@sac
Ek baar aur, top se. | Once more from the top.
Yeh "ek baar aur" aathvi baar hai. | This is the eighth "once more".
Isliye toh achha ho raha hai. | That is why it is getting better.
@dept
@9-19 Guide aaye kya? | Is the guide here?
Nahi. | No.
Kal aayenge? | Will he come tomorrow?
Unhe bhi nahi pata. | He does not know either.
@hostel
Bandar room mein ghusa tha. | A monkey got into my room.
Kya le gaya? | What did it take?
Biscuit. Assignment chhod gaya. | The biscuits. It left the assignment.
Samajhdar hai. | Clever animal.

Lift chal rahi hai? | Is the lift working?
Haan, apni marzi se. | Yes, as it pleases.
Teen dabaya toh? | And if I press three?
Paanch dekh ke aa. | Enjoy the view from five.
@visit
@!hostel Hostel kis taraf hai? | Which way is the hostel?
Beta bola tha pedh ke paas. | He said near the tree.
Yahan toh sab pedh hi pedh hain. | But there is nothing but trees here.

Kitna bada campus hai! | What a big campus!
Auto le lein? | Shall we take an auto?
Paidal chalo, dekhte hue jayenge. | Let us walk and look around.

@mb,6.5-18.5 Ek photo le lo Main Building ke saath. | Take a photo with the Main Building.
Aankhein band ho gayi meri. | My eyes were closed.
Phir se. Is baar muskura ke. | Again. And smile this time.
@te
@11-23 Tinnava? | Have you eaten?
Ledu. Mess lo emundi? | No. What is there in the mess?
Malli rajma. | Rajma again.
Sare, canteen ki veldam. | Okay, let us go to the canteen.

Assignment ayyinda? | Is the assignment done?
Inka ledu. | Not yet.
Repu submission! | It is due tomorrow!
Telusu. Anduke tea ki vachanu. | I know. That is why I came for tea.
@ta
@11-23 Saptiya? | Have you eaten?
Illa. Mess la enna? | No. What is there in the mess?
Thirumba rajma. | Rajma again.
Seri, canteen polaam. | Okay, let us go to the canteen.

Assignment mudichiya? | Did you finish the assignment?
Innum illa. | Not yet.
Naalaikku submission! | It is due tomorrow!
Theriyum. Adhaan tea kudikka vandhen. | I know. That is why I came for tea.
@ml
@11-23 Kazhicho? | Have you eaten?
Illa. Mess il entha? | No. What is there in the mess?
Veendum rajma. | Rajma again.
Sheri, canteen il pokaam. | Okay, let us go to the canteen.

Assignment kazhinjo? | Is the assignment done?
Illa. | No.
Naale alle submission? | Is it not due tomorrow?
Athe. Athukondalle chaaya. | Yes. That is why I need tea.
@bn
@11-23 Kheyechis? | Have you eaten?
Na re. Mess e ki ache? | No. What is there in the mess?
Abar rajma. | Rajma again.
Tahole canteen e chol. | Then let us go to the canteen.

Assignment hoye geche? | Is the assignment done?
Na, ekhono na. | No, not yet.
Kal submission! | It is due tomorrow!
Jani. Tai toh cha khete elam. | I know. That is why I came for tea.
@mr
Submit kelas ka? | Did you submit it?
Nahi, ajun suru pan nahi. | No, I have not even begun.
Udya deadline aahe! | The deadline is tomorrow!
Mahit aahe. Mhanunach chaha pyayla {aalo|aale}. | I know. That is why I came for tea.

@11-23 Mess madhe aaj kay aahe? | What is there in the mess today?
Kal je hota te. | What there was yesterday.
Mag vada pav. | Then vada pav.
Chala! | Let us go!
`);
// a professor with students. p: and s: say who speaks
export const CORRIDOR = scenes(`
s:[Sir|Ma’am], ek doubt tha. | I had a question.
p:Boliye. | Tell me.
s:Yeh step kaise aaya? | How did you get this step?
p:Algebra se. | By algebra.

s:[Sir|Ma’am], quiz ke marks kab aayenge? | When will we get the quiz marks?
p:Jab main padh {lunga|lungi}. | When I have read them.
s:Kitne bache hain? | How many are left?
p:Aapka wala upar hi rakha hai. | Yours is right on top.

s:[Sir|Ma’am], extension mil sakta hai? | Could we have an extension?
p:Reason?
s:Do aur submissions hain. | We have two other submissions.
p:Toh teen ho jayenge. Friday. | Then you have three. Friday.

p:Report padhi maine. | I read your report.
s:Kaisi lagi, [sir|ma’am]? | How did you like it?
p:Font achha hai. | The font is good.

s:Project ka topic, [sir|ma’am]? | What about a project topic?
p:Pehle do papers padhiye. | First read two papers.
s:Padh liye. | We have.
p:Toh aur do. | Then two more.

@9.5-18 p:Aap log 8:30 mein the? | Were you in the 8:30?
s:Haan, [sir|ma’am]. | Yes.
p:Aaj class thi hi nahi. | There was no class today.

s:[Sir|Ma’am], paper easy hoga? | Will the paper be easy?
p:Straightforward hai. | It is straightforward.
s:Pichhli baar bhi yahi bola tha. | That is what you said last time.
p:Pichhli baar bhi tha. | It was, last time too.
`);
// ---- where you stand; the first match wins. Only things that are true or plainly a joke
const lore = (...a) => {
  const o = [];
  for (let i = 0; i < a.length; i += 2) o.push([a[i], rows(a[i + 1])]);
  return o;
};
export const LORE = lore(
  /SOM Well/,
  `
Yeh SOM Well hai. Paani nahi milega, par dost zaroor mil jaate hain. | This is the SOM Well. There is no water in it, but you will always find a friend.
Bas bolo "Well pe mil", sab samajh jaate hain. | Just say "meet at the Well", everybody knows where.
Batch photo in hi seedhiyon pe hoti hai. Har baar kisi ki aankhein band hoti hain. | Batch photos are taken on these steps. Somebody always has their eyes closed.`,
  /School of Management|SOM/,
  `
Yeh SOM hai. Neeche sab khula hai, isliye aadhi insti yahin se shortcut leti hai. | This is SOM. The ground floor is all open, so half the institute cuts through it.
SOM. Bagal mein Well hai, wahi asli meeting point hai. | SOM. The Well is next to it, and that is the real meeting point.
Placement ke time yahan itne blazer dikhte hain, lagta hai kisi ki shaadi hai. | In placement season you see so many blazers here, it looks like a wedding.`,
  /Cafe .92|Café .92/,
  `
Cafe 92, chhat ke upar. Coffee theek hai, hawa zabardast hai. | Cafe 92, up on the roof. The coffee is fine, the breeze is great.
Yahan se seedha Main Building nikal jao, road pe utarna hi nahi padta. | From here you can go straight to the Main Building without coming down to the road.`,
  /Saxena|PCSA/,
  `
Yeh PCSA hai, purana Lecture Theatre. Kaafi log abhi bhi LT hi bolte hain. | This is PCSA, the old Lecture Theatre. Many still call it LT.
Talk mein free samose hain? Toh talk yahin hogi. | Free samosas at a talk? Then the talk is here.
GC ke time shaam ko practice yahan bhi chalti hai. | In GC season there is evening practice here too.`,
  /Main Building/,
  `
MB, yaani Main Building. Har form ka janm yahin hota hai, aur ant bhi. | MB, the Main Building. Every form is born here, and dies here.
Is corridor mein May mein bhi thandak rehti hai. | This corridor stays cool even in May.
Accounts, academic office, sab yahin. Pen saath laana, wahan sab pen maangte hain. | Accounts and the academic office are here. Bring a pen, everybody there asks for one.`,
  /Lecture Hall/,
  `
Yeh LHC hai. Subah ki 8:30 wali race yahin khatam hoti hai. | This is LHC. The 8:30 race every morning ends here.
Upar se dono complex jude hue hain. Ek mein late ho, doosre se andar aa jao. | The two blocks are joined upstairs. If you are late in one, enter through the other.
AC itna tez hai ki log May mein bhi hoodie laate hain. | The AC is so strong that people bring hoodies in May.
LH, LC, LT... pehle hafte mein sab galat room mein baithte hain. | LH, LC, LT... in the first week everybody sits in the wrong room.`,
  /Infinity|Infinite/,
  `
Infinite Corridor. Infinite nahi hai, par 8:29 pe lagta hai. | The Infinite Corridor. It is not infinite, but at 8:29 it feels like it.
Baarish mein yahi corridor sabka dost hai. Ek dept se doosre dept, bina bheege. | In the rain this corridor is everybody's friend. From one department to the next without getting wet.
Yahan seedha chalte raho. Koi na koi jaan-pehchaan wala mil hi jayega. | Just keep walking straight. You are sure to meet somebody you know.`,
  /Library/,
  `
Central Library. Sirf AC ke liye bhi aana banta hai. | Central Library. Worth coming for the AC alone.
Endsem mein log yahan suraj se pehle seat pakadte hain. | During endsems people claim a seat here before sunrise.
Bagal wala pedh dekha? Insti ki saari gossip usi ko pata hai. | Did you see the tree next to it? It knows all the gossip on campus.
Yahan sabse zyada demand kitaab ki nahi, socket ki hai. | What people want most here is not a book, it is a socket.`,
  /Convocation/,
  `
Yeh Convo hai. Orientation bhi yahin, degree bhi yahin. Beech mein chaar saal. | This is Convo. Orientation here, degree here too. Four years in between.
InSync ka dance show yahin hota hai. Seat chahiye toh jaldi aana. | The InSync dance show is held here. Come early if you want a seat.`,
  /Gaitonde/,
  `
GG building. Neeche khula hai, toh project group yahin bante hain aur yahin tootte hain. | The GG building. It is open below, so project groups are formed here, and fall apart here.
"Gaitonde pe mil" bolo, chalees log aa jaate hain. | Say "meet at Gaitonde" and forty people turn up.`,
  /Electrical/,
  `
Yeh Elec hai. GG ke saath wali khuli jagah mein hawa bhi milti hai, aur guide se bachne ka mauka bhi. | This is Electrical. In the open bit next to GG you get a breeze, and a chance to avoid your guide.`,
  /KReSIT|Computer|Kanwal|CSE/,
  `
KReSIT, CS walon ka adda. Raat ke teen baje light jal rahi ho toh normal hai. | KReSIT, home of the CS people. Lights on at three in the night are normal.
Canteen neeche hai, bugs upar. | The canteen is downstairs, the bugs are upstairs.
Bahar jo globes hain, sab wahin milte hain. Matlab kisi ko nahi pata. | Everybody meets at the globes outside. Nobody knows what they mean.`,
  /Open Air Theatre|OAT/,
  `
OAT, yaani Open Air Theatre. PAF yahin hota hai. | OAT, the Open Air Theatre. PAF happens here.
Seedhiyan pathar ki hain. Do ghante ke show mein cushion le aana. | The steps are stone. For a two-hour show, bring a cushion.
Yahan log do minute ke liye baithte hain aur do ghante baad uthte hain. | People sit down here for two minutes and get up after two hours.`,
  /Activity Centre|SAC/,
  `
SAC. Music, dance, TT, aur OAT. Paanch minute ke liye yahan koi nahi aata. | SAC. Music, dance, table tennis and the OAT. Nobody comes here for five minutes.
Yahan raat ke teen baje tak practice chalti hai. Wahi aath steps, hazaar baar. | Practice goes on here till three in the night. The same eight steps, a thousand times.
Road painting yahin se shuru hoti hai, H4 tak. Us raat koi nahi sota. | Road painting begins here and goes up to H4. Nobody sleeps that night.`,
  /Swimming|Pool/i,
  `
Swimming pool. Andar gate se jaana hai, fence se nahi. | The swimming pool. You go in by the gate, not over the fence.
Garmi mein yahan aadhi insti tairti hai, aadhi kinare khadi rehti hai. | In summer half the institute swims here, and the other half stands at the edge.`,
  /Gymkhana|Pitch|field|Ground|Court|Track/i,
  `
Gymkhana side. GC ke time hostels ka shor poore campus mein sunai deta hai. | The gymkhana side. In GC season you hear the hostels shouting all over campus.
Shaam ko yahan cricket, football, running, sab ek saath hota hai. Ball se bach ke. | In the evening there is cricket, football and running all at once. Mind the ball.`,
  /Hospital/,
  `
Campus ka hospital. Khaansi ho, moch ho ya certificate, line ek hi hai. | The campus hospital. Cough, sprain or certificate, it is the same queue.
Students ka ilaaj yahan free hai. ID card saath rakhna. | Treatment is free for students here. Bring the ID card.`,
  /Victor|VMCC/,
  `
VMCC. Conference, placement talk, aur bahut hi serious carpet. | VMCC. Conferences, placement talks and very serious carpets.
Yahan sab formal mein aate hain. Neeche chappal, par shirt formal. | Everybody comes here in formals. Slippers below, but the shirt is formal.`,
  /ASPIRE|Research Park/,
  `
ASPIRE, Research Park. Yahan startup wale baithte hain. Sabke paas laptop aur ek idea hai. | ASPIRE, the Research Park. The start-up people sit here. All of them have a laptop and one idea.`,
  /Boat/,
  `
Boathouse. Kinare baitho, par boat mat kholna. | The boathouse. Sit by the water, but do not untie a boat.`,
  /Powai|Lake|Drain Wall/,
  `
Powai Lake. Sunset free hai. | Powai Lake. The sunset is free.
Magarmach ko khana mat dena. Uska apna mess hai. | Do not feed the crocodile. It has its own mess.
Quiz kharab gaya toh log yahan aate hain. Achha gaya toh Hiranandani. | After a bad quiz people come here. After a good one, to Hiranandani.`,
  /Sameer/,
  `
Sameer Hill. "Graduate hone se pehle ek baar chadhna hai", sab bolte hain. Final year mein phir bolte hain. | Sameer Hill. "Climb it once before you graduate", everybody says. In final year they say it again.
Upar se poora campus dikhta hai, lake ke saath. Neeche se sirf chadhai dikhti hai. | From the top you see the whole campus and the lake. From below you only see the climb.`,
  /Gulmohar/,
  `
Gulmohar. Treat matlab yahin. Jiski intern lagi, uska bill. | Gulmohar. A treat means here. Whoever got the internship pays.
Isi building mein Book World aur Canara Bank bhi hai. | Book World and Canara Bank are in this building too.`,
  /Shack|Chaayos/,
  `
Shack. Sab yahan "bas ek chai" bol ke aate hain. | The Shack. Everybody comes for "just one tea".`,
  /Hostel 1\b/,
  `
H1, Queen of the Campus. Yeh naam kam se kam 1990 se chala aa raha hai. | H1, Queen of the Campus. It has had that name at least since 1990.
Domino’s bilkul paas mein hai. H1 walon ke paise wahin jaate hain. | Domino’s is right next door. That is where the money of H1 goes.`,
  /Hostel 2\b/,
  `
H2. Badi building, badi awaaz. Lambi drive sirf tab lambi lagti hai jab mess band hone wala ho. | H2. Big building, big voices. The drive is only long when the mess is about to close.`,
  /Hostel 3\b/,
  `
H3. Puncture ho jaye toh yaad rakhna, cycle paas mein hi theek hoti hai. | H3. Remember it when you have a puncture, there is a cycle repair shop close by.`,
  /Hostel 4\b/,
  `
H4, Madhouse. Council ki website pe bhi yahi likha hai. | H4, the Madhouse. Even the council website says so.
Road painting ki raat yeh poori sadak canvas ban jaati hai. | On road painting night this whole road becomes a canvas.`,
  /Hostel 5\b/,
  `
H5. Reading room mein sab padhne aate hain, pankhe ke neeche sote hain. | H5. Everybody comes to the reading room to study, and falls asleep under the fan.`,
  /Hostel 6\b/,
  `
H6, Vikings. Board pe likha hai, aur GC mein sunai bhi deta hai. | H6, the Vikings. It is on the board, and in the GC you can hear it too.`,
  /Hostel 7\b/,
  `
H7, Lady of the Lake. Hostel ke naamon mein sabse sundar. | H7, Lady of the Lake. The prettiest of all hostel names.`,
  /Hostel 9\b/,
  `
H9, yaani Pluto. Planet ki list se hata diya, insti ki list se nahi. | H9, also Pluto. Struck off the list of planets, not off ours.`,
  /Hostel 10/,
  `
H10. Lawn sabse achhe, gate sabse strict. | H10. The best lawns and the strictest gate.
Girls hostel hai. Milne aaye ho toh pehle register. | It is a women's hostel. If you are visiting, the register comes first.`,
  /Hostel 11/,
  `
H11, girls hostel. Register mein naam likhna padega. | H11, a women's hostel. You will have to sign the register.`,
  /Hostel 13/,
  `
H13, House of Titans. Upar bridge pe lounge hai, wahin sab milte hain. | H13, House of Titans. There is a lounge up on the bridge, that is where everybody meets.`,
  /Hostel (12|14)/,
  `
H12, 13, 14, teeno judwa lagte hain. July mein naye log galat lobby mein ghoomte rehte hain. | H12, 13 and 14 look like triplets. In July new people keep wandering into the wrong lobby.
H12 khud ko Crown of the Campus bolta hai. Zyada PG log yahan rehte hain. | H12 calls itself the Crown of the Campus. Mostly postgraduates live here.
Teen hostel, ek mess, beech mein ek cone. Kho nahi sakte. | Three hostels, one mess and a cone in the middle. You cannot get lost.`,
  /Hostel (15|16)/,
  `
H15 aur H16, freshies ka ghar. Ek room mein do log aur chaar suitcase. | H15 and H16, home of the freshers. Two people and four suitcases to a room.
Pehle hafte mein yahan sab "hi, kaunsi branch?" bolte hain. | In the first week everybody here says "hi, which branch?".`,
  /Tansa/,
  `
Tansa House. H4 ke saamne, aur raat ko snack centre ke paas sabse zyada bheed. | Tansa House, near H4. At night the biggest crowd is at the snack centre.`,
  /Hostel/,
  `
Har hostel wala bolega uska hostel best hai. Sab galat hain, mera best hai. | Everybody will tell you their hostel is the best. They are all wrong, mine is.
Yahan ke room chhote hain, dosti badi. Aur kapdon ka dher usse bhi bada. | The rooms here are small and the friendships big. The pile of clothes is bigger still.`,
  /Market Gate|YP/,
  `
YP gate. Cycle, kitaab, haircut, post office, sab yahin. | YP gate. Cycles, books, haircuts, the post office, it is all here.
Cycle kharab hai? Market gate ke paas theek karwa lo. | Is your cycle broken? Get it repaired near the market gate.`,
  /Gate/,
  `
Yeh gate hai. Iske bahar Mumbai shuru hoti hai, horn ke saath. | This is the gate. Outside it Mumbai begins, with its horns.
Andar shaanti, bahar traffic. Beech mein ek ID card. | Peace inside, traffic outside. One ID card in between.`,
  /Kendriya|Campus School/,
  `
School hai. Chhutti ke time road pe dhyan se, bachche tez hote hain. | It is a school. Be careful on the road when it closes, children are fast.`,
  /IDC/,
  `
IDC, design wale. Insti ki sabse achhi deewarein yahin hain. | IDC, the design people. The best walls on campus are here.`,
  /Physics|Chem|Bio|Aero|Energy|Metall|Mechan|Civil|Math|Earth|Lab|Science/,
  `
Dept area hai. Corridor mein shaanti, lab mein tabahi. | It is the department area. Peace in the corridors, chaos in the labs.
Yahan dopahar do baje se lab chalti hai. Paanch baje sab ka chehra ek jaisa hota hai. | Labs run here from two in the afternoon. By five all faces look the same.
Yahan teen tarah ke log milte hain: jinka experiment chal gaya, jinka nahi chala, aur TA. | You meet three kinds of people here: those whose experiment worked, those whose did not, and the TA.`,
);

// ---- the students. Buttons: question | meaning; k: what you may type instead; the answers are under the same name below
const Q = (id, q, k, o) => ({ id, q, k, ...o });
export const ASK = {
  where: Q(
    'where',
    'Kahan hoon main? | Where am I?',
    /where am i|what is this|what'?s this|this place|which (building|place)|(main|mai|hum|ham) (abhi )?(kahan?|kidhar)|(kahan?|kidhar) (hoon|hu|hun|hain hum|hai hum|aa gay[ae])|(yeh?|ye) (kya|kaunsi|konsi|kaun ?si) (hai|jagah|building)|kaunsi jagah|mi kuthe/i,
  ),
  eat: Q(
    'eat',
    'Khana kahan milega? | Where can I eat?',
    /\beat\b|food|hungry|canteen|khana|khaana|khane|bhoo?kh?|chai|chaha|coffee|\bmess\b|maggi|samosa|vada|nashta|breakfast|lunch|dinner|snack|jevan|peene/i,
    { go: 'food' },
  ),
  way: Q(
    'way',
    'Raasta bata [doge|dogi]? | Can you show me the way?',
    /way to|how do i (get|reach|go)|where is|directions?|route|raa?sta|kaise (jau|jaau|jaun|jaaun|jana|jaana|jaye|jaaye|pahunch)/i,
    { way: 1 },
  ),
  study: Q('study', 'Kaunsi branch? | What do you study?', /study|branch|\bdept\b|department|major|course|kya padh|padhte|padhti/i),
  hostel: Q(
    'hostel',
    'Kis hostel mein ho? | Which hostel are you in?',
    /hostel|\bwing\b|\broom\b|kahan? rah|where do you (live|stay)|\blive\b|\bstay\b/i,
  ),
  mess: Q('mess', 'Mess ka khana kaisa hai? | How is the mess food?', /mess.*(kais|good|bad|how)|how.*mess/i),
  klass: Q(
    'klass',
    'Padhai kaisi chal rahi hai? | How are classes going?',
    /class|exam|quiz|midsem|endsem|grade|\bcpi\b|\bspi\b|padhai|paper|tutorial|\btut\b|marks/i,
  ),
  attend: Q('attend', 'Attendance kaisi hai? | How is your attendance?', /attendance|proxy|bunk|8:?30/i),
  fun: Q('fun', 'Time pass kya hai yahan? | What do people do for fun?', /fun\b|weekend|bored|bore|time ?pass|masti|event|club|ghoom/i),
  tip: Q('tip', 'Freshie ke liye fundae? | Any advice for a fresher?', /advice|fresher|freshie|\btips?\b|fund[ao]|suggest|salah|gyaan/i),
  animal: Q(
    'animal',
    'Koi jaanwar dikha? | Seen any animals?',
    /animal|leopard|tendu|crocodile|croc|magar|snake|saa?mp|monkey|bandar|\bcow\b|gaay|dogs?\b|kutt|billi|\bcat\b|jaa?nwar/i,
  ),
  secret: Q('secret', 'Koi raaz ki baat? | Tell me a secret of this place', /secret|raa?z\b|story|rumou?r|gossip|kahani|kuch.*batao/i),
  lingo: Q('lingo', 'Insti ki bhasha sikhao | Teach me some campus slang', /lingo|slang|bhasha|matlab|meaning of|what does .* mean|word/i),
  intern: Q('intern', 'Intern ya placement? | Internship or job?', /intern|placement|\bjob\b|package|naukri|company|resume/i),
  paf: Q('paf', 'PAF kya hota hai? | What is PAF?', /\bpaf\b|performing|natak|drama/i),
  gc: Q('gc', 'GC kya cheez hai? | What is the GC?', /\bgc\b|general championship|inter.?hostel|sports|khel|match/i),
  moodi: Q('moodi', 'Moodi kaisa hota hai? | What is Mood Indigo like?', /moodi|mood indigo|techfest|\bfest\b|concert|pronite/i),
  sleep: Q('sleep', '[Sote|Soti] kab ho? | When do you sleep?', /sleep|neend|sote|soti|\bsona\b|nightout|night out/i),
  home: Q('home', 'Ghar kahan hai? | Where is home?', /where are you from|\bhome\b|ghar|kahan? se|native|hometown|gaon/i),
  tumtum: Q('tumtum', 'Tum-tum kab aayegi? | When does the tum-tum come?', /tum.?tum|buggy|shuttle|\bbus\b|\bauto\b|rickshaw/i),
  cycle: Q('cycle', 'Cycle leni chahiye? | Should I get a cycle?', /cycle|\bbike\b|lock/i),
  plan: Q('plan', 'Iske baad kya plan hai? | What is the plan after this?', /plan|future|after (college|this)|iske baad|career|life/i),
  rain: Q('rain', 'Baarish mein kya [karte|karti] ho? | What do you do in the rain?', /monsoon|umbrella|chhaa?ta|baarish mein/i),
  prof: Q('prof', 'Profs kaise hain? | What are the profs like?', /\bprofs?\b|professor|teacher|\bsir\b|madam|faculty/i),
};
export const STUDENT = {
  topics: [
    'where',
    'eat',
    'way',
    'study',
    'hostel',
    'mess',
    'klass',
    'attend',
    'fun',
    'tip',
    'animal',
    'secret',
    'lingo',
    'intern',
    'paf',
    'gc',
    'moodi',
    'sleep',
    'home',
    'tumtum',
    'cycle',
    'plan',
    'rain',
    'prof',
  ],
  greet: block(`
Haan bolo, kya hua? | Yes, tell me, what is it?
Kho gaye kya? Tension nahi, yahan sab khote hain. | Lost? Do not worry, everybody gets lost here.
@10-22 Arre hi! Agar survey hai toh aaj teen bhar {chuka|chuki} hoon. | Oh, hi! If this is a survey, I have done three already today.
@7-22 Hi! Tum-tum aane tak time hai, bolo. | Hi! I have time until the tum-tum comes.
Hey, tumhe kahin dekha hai. Bagal wali wing mein? | Hey, I have seen you somewhere. From the wing next door?
@8.5-10.5 Please bol do ki 10:30 wali cancel ho gayi. | Please tell me the 10:30 class is cancelled.
Haan ji? Bas "ek chhota sa form" mat bolna. | Yes? Just do not say "one small form".
@9-16 Oh hi! Do minute hain, uske baad lab. | Oh hi! I have two minutes, then lab.
@8-24,!lib Hello! Library dhoondh rahe ho? Seat toh main bhi dhoondh {raha|rahi} hoon. | Hello! Looking for the library? I am looking for a seat in it myself.
Bolo bolo. Kaam taalne ka bahana chahiye tha. | Go on. I needed an excuse to put off work.
@8-20 Hi! Chalte chalte baat karein? Nahi? Theek hai, late hi sahi. | Hi! Shall we talk while walking? No? Fine, I will be late then.
Kya scene hai? | What is up?
Arre, naye ho kya? Swagat hai insti mein. | Oh, are you new? Welcome to insti.
Ek second, message bhej doon... haan, bolo. | One second, let me send this message... yes, tell me.
@h8
@8-8.6 8:30 ki class hai aur main yahan khad{a|i} hoon. Jaldi bolo! | I have an 8:30 class and I am standing here. Quick!
Good morning. "Good" thoda zyada ho gaya. | Good morning. "Good" is a bit much.
Abhi {utha|uthi} hoon, aasaan sawaal poochhna. | I just woke up, ask me something easy.
@noon
Mess jaa {raha|rahi} hoon. Chalna hai? | I am going to the mess. Want to come?
Bolo, par jaldi. Paneer khatam ho jayega. | Tell me, but fast. The paneer will run out.
@eve
Hi! Din khatam, ab asli din shuru. | Hi! The day is over, now the real day begins.
@dry Lake ki taraf jaa {raha tha|rahi thi}. Bolo. | I was on my way to the lake. Tell me.
@late
Itni raat ko? Matlab tum bhi insti ke ho. | So late? Then you really are from insti.
@hostel Shh, wing so rahi hai. Jhooth. Koi nahi so raha. | Shh, the wing is asleep. Not true. Nobody is.
@1.5-3 Do baje hain, brain band hai, canteen chalu hai. Bolo. | It is two, my brain is closed, the canteen is open. Tell me.
@rain
Andar aa jao, bheeg jaoge! | Come inside, you will get wet!
Chhaata hai? Nahi? Mere paas bhi nahi. | An umbrella? No? Me neither.
Is baarish mein bhi ghoom rahe ho? Respect. | Walking around in this rain? Respect.
@end
Endsem chal raha hai, main abhi aadha insaan hoon. Bolo. | It is endsem time, I am half a human. Tell me.
Syllabus ke alaawa kuch bhi poochh lo. | Ask me anything except the syllabus.
@mid
Midsem hafta hai. Aankhein laal hain, dil saaf hai. | It is midsem week. Red eyes, clean heart.
@place
Hi. Formal pe mat jao, andar se main wahi hoon. | Hi. Ignore the formals, I am the same person inside.
@fest
Moodi mein aaye ho kya? Sahi time pe aaye. | Are you here for Mood Indigo? You came at the right time.
Hi! Aaj campus mera kam, doosron ka zyada hai. | Hi! Today the campus belongs more to others than to me.
@y0
@fresh Hi! Main bhi nay{a|i} hoon. Dono saath mein kho jaate hain. | Hi! I am new too. Let us get lost together.
Namaste! Aap senior hain? Nahi? Phir theek hai. | Hello! Are you a senior? No? Then it is fine.
@y3
Hi. Chaar saal se yahan hoon, phir bhi log mujhse raasta poochhte hain aur main galat batat{a|i} hoon. | Hi. Four years here, people ask me the way, and I still get it wrong.
Bolo. Final year hai, ab har cheez pe emotional ho jaat{a|i} hoon. | Tell me. It is final year, I get emotional about everything.
@y5
Hello. Agar guide ne bheja hai, toh main lab mein hoon. | Hello. If my guide sent you, I am in the lab.
Haan bolo. Thesis se bada koi problem nahi ho sakta. | Yes, tell me. No problem can be bigger than my thesis.
@mr
Namaskar! Kay mhantay? | Hello! How is everything?
Are, bola na! Kay havay? | Come, tell me! What do you need?
@lib
Dheere bolo, library ke paas hain. | Speak softly, we are near the library.
@lhc
@7.5-18 Class dhoondh rahe ho? LH, LC, ya kismat? | Looking for a class? LH, LC, or luck?
@lake
Hi. Yahan sab dheere baat karte hain, pata nahi kyun. | Hi. Everybody talks softly here, I do not know why.
@sac
@10-3 Hi! Practice shuru hone mein "paanch minute" hain. Aadhe ghante se. | Hi! Practice starts in "five minutes". For the last half hour.
@hostel
@8-23 Kisse milna hai? Room number pata hai? | Whom do you want to see? Do you know the room number?
`),
  again: block(`
Arre, phir se tum! Bolo. | Oh, you again! Tell me.
Wapas aa gaye? Itni achhi baatein {karta|karti} hoon main? | Back already? Am I that good to talk to?
Hum roz milne lage hain. Wing change kar lo. | We meet every day now. Move into my wing.
Haan, ab kya bhool gaye? | Yes, what did you forget now?
Aa gaye? Chai pilaoge is baar? | You are back? Will you buy the tea this time?
Do baar ek din mein! Attendance laga doon tumhari? | Twice in a day! Shall I mark you present?
`),
  bye: block(`
Chalo, milte hain. | Okay, see you.
Chal, bhaag{ta|ti} hoon. Sach mein bhaagna padega. | I have to run. Really run.
Theek hai, phir milenge. Paani peete rehna. | All right, see you again. Drink water.
Chalo bye! Kahin dikho toh hi bolna. | Bye! Say hi if you see me somewhere.
Okay, all the best. Kis cheez ka, pata nahi. | Okay, all the best. For what, I do not know.
@8-17 Nikal{ta|ti} hoon, warna DX lag jayegi. | I am off, or my attendance will finish me.
@late
Good night. Matlab, good assignment. | Good night. I mean, good assignment.
@mr
Chala, bhetu nantar. | Okay, we will meet later.
@end
Chalo, padhne ka natak karne jaa {raha|rahi} hoon. | Okay, I am going to pretend to study.
`),
  other: block(`
Yeh out of syllabus hai. | That is outside the syllabus.
Kya arbit sawaal hai. Respect. | What an arbitrary question. Respect.
Iske fundae mere paas nahi hain, sorry. | I have no wisdom on that one, sorry.
Endsem ke baad bataun? | Can I tell you after the endsems?
Meri wing mein kisi ko pata hoga. Hamesha hota hai. | Somebody in my wing will know. Somebody always does.
Hmm. Google bhi yahin aa ke chup ho jata hai. | Hmm. Even Google goes silent at this point.
Pata nahi yaar. Jhooth bol doon? | No idea. Shall I make something up?
Iska jawab senior ke paas hota hai. Aur senior online nahi hai. | Seniors have the answer to that. And they are not online.
`),
  hurt: block(`
Oye! Phir se nahi. Haath neeche. | Hey! Not again. Hands down.
Abhi tak dard hai. Sorry bologe ya door khade rahoon? | It still hurts. Will you say sorry, or shall I stay over here?
Yeh GC boxing nahi hai. | This is not the boxing GC.
Pehle sorry, phir baat. | First sorry, then we talk.
Dekho, main yahan padhne {aaya|aayi} hoon. Maar-peet out of syllabus hai. | Look, I came here to study. Fighting is outside the syllabus.
Attendance ke liye itna gussa? Haath jeb mein rakho. | So much anger? Keep your hands in your pockets.
`),
  a: {
    eat: block(`
Sabse paas %food hai, %m. | The nearest is %food, %m.
%food chale jao, bas %m hai. Chai bhi le lena. | Go to %food, it is only %m. Have a tea too.
Bhook lagi hai? %food, %m. Arrows follow karo. | Hungry? %food, %m. Follow the arrows.
@late
%food, %m. Band ho toh time ko dosh dena, mujhe nahi. | %food, %m. If it is closed, blame the hour and not me.
Itni raat ko? %food try karo, %m. Warna Maggi zindabad. | So late? Try %food, %m. If not, long live Maggi.
@rain
%food, %m. Baarish mein pakode, aur kya chahiye. | %food, %m. Pakoras in the rain, what more do you want.
`),
    way: block(`
Haan, kahan jaana hai? | Sure, where do you want to go?
Bolo, kahan? Hostel, dept, gate? | Tell me, where? A hostel, a department, a gate?
Pakka. Bas naam bolo. | Of course. Just say the name.
`),
    study: block(`
%dept, %year. Midsem ke baad poochhna toh aur achha {bataunga|bataungi}. | %dept, %year. Ask me again after the midsems, it will sound better.
%dept. Ghar walon ko abhi bhi samajh nahi aata main kya {karta|karti} hoon. | %dept. My family still does not know what I do.
%dept, %year. Mazaa bhi aata hai, neend bhi. | %dept, %year. It is fun, and it makes me sleepy.
`),
    CSE: block(`
CSE. Nahi, laptop theek nahi {karta|karti} main. | CSE. No, I do not repair laptops.
CSE. Meri machine pe toh chal raha hai. | CSE. It works on my machine.
`),
    Elec: block(`
Elec. Pankha theek karna nahi aata, haan. | Electrical. No, I cannot repair a fan.
Elec. Circuit simulation mein chalta hai, table pe dhuaan deta hai. | Electrical. The circuit works in the simulation and smokes on the table.
`),
    Mech: block(`
Mech. Workshop mein ghis ghis ke haath ka shape badal gaya. | Mechanical. So much filing in the workshop that my hands changed shape.
Mech. Machine jitni badi, viva utna chhota. | Mechanical. The bigger the machine, the shorter the viva.
`),
    Aero: block(`
Aero. Haan, planes. Nahi, abhi tak udaya nahi. | Aero. Yes, planes. No, I have not flown one.
Aero. Paper plane bhi ab galat lagta hai. | Aero. Even paper planes look wrong to me now.
`),
    Chemical: block(`
Chemical. Chemistry nahi, woh alag dept hai. Sab yahi poochhte hain. | Chemical. Not chemistry, that is another department. Everybody asks.
Chemical. Pipe dekh ke pressure drop yaad aata hai. | Chemical. I see a pipe and think of the pressure drop.
`),
    Civil: block(`
Civil. Bridge ko aise dekh{ta|ti} hoon jaise log khaane ko. | Civil. I look at bridges the way others look at food.
Civil. Har building mein crack dhoondhna aadat hai. | Civil. Looking for cracks in every building is a habit.
`),
    MEMS: block(`
MEMS, metallurgy aur materials. Haan, sab poochhte hain matlab kya hai. | MEMS, metallurgy and materials. Yes, everybody asks what it means.
MEMS. Sabse garam lab hamari hai. Sach mein garam, furnace hai. | MEMS. We have the hottest labs. Really hot, there is a furnace.
`),
    'Engineering Physics': block(`
Engineering Physics. Aadha physics, aadha "main yahan kyun hoon". | Engineering Physics. Half physics, half "why am I here".
EP. Cat zinda hai ya nahi, yeh toh nahi pata, attendance zinda nahi hai. | EP. Whether the cat is alive I cannot say, but my attendance is dead.
`),
    Economics: block(`
Economics. Mess bill kyun badha, main bata sakt{a|i} hoon. Kam nahi kara sakt{a|i}. | Economics. I can explain why the mess bill went up. I cannot bring it down.
Eco. Sab free hai, bas opportunity cost hai. | Economics. Everything is free, except the opportunity cost.
`),
    Maths: block(`
Maths. Nahi, calculation nahi aati. Proof aata hai. | Maths. No, I cannot do sums. I can do proofs.
Maths. Pichhle semester se number nahi dekha, sab letters hain. | Maths. I have not seen a number since last semester, only letters.
`),
    Chemistry: block(`
Chemistry. Lab coat pe jo daag hai, woh bhi ek experiment hai. | Chemistry. The stain on my lab coat is also an experiment.
Chemistry. Yield 12 percent. Personality 100. | Chemistry. Yield 12 per cent. Personality 100.
`),
    'Env. Science': block(`
Env. Science. Lake ka paani dekh ke mujhe sirf numbers dikhte hain. | Environmental Science. When I look at the lake I only see numbers.
Env. Paani ka sample lene jaat{a|i} hoon, log samajhte hain picnic hai. | Environmental. I go to take water samples, people think it is a picnic.
`),
    Energy: block(`
Energy. Khud mein nahi hai, padh {raha|rahi} hoon. | Energy. I have none, so I study it.
Energy dept. Solar panel pe research, isliye baarish se personal dushmani hai. | Energy. I work on solar panels, so the monsoon is my personal enemy.
`),
    'IDC Design': block(`
IDC, design. Haan, Comic Sans dekh ke dukh hota hai. | IDC, design. Yes, Comic Sans hurts me.
IDC. Final file ka naam "final_final_7" hai. | IDC. My final file is called "final_final_7".
`),
    hostel: block(`
Hostel %hostel. Best hostel hai, objectively. | Hostel %hostel. The best one, objectively.
H%hostel. Wingies achhe hain, wifi bhi. Baaki adjust. | H%hostel. Good people in my wing, good wifi. The rest we manage.
H%hostel. Room chhota hai, view bada hai. | H%hostel. Small room, big view.
H%hostel. Lift hai. Chalti kab hai, yeh alag topic hai. | H%hostel. There is a lift. When it works is another topic.
@y0
H%hostel, freshies wala. Roommate raat ko kharraate {leta|leti} hai, par notes achhe {banata|banati} hai. | H%hostel, with the other freshers. The person I share with snores but takes good notes.
@y5
H%hostel. Itne saal se ki warden bhi "aap" bolte hain. | H%hostel. For so many years that even the warden is formal with me.
`),
    mess: block(`
Dal aisi hai ki plate ka design dikhta hai. | The dal is so thin that you can see the pattern of the plate.
Theek hai yaar. Ghar jao toh pata chalta hai ghar kya hota hai. | It is all right. When you go home you learn what home means.
Sunday ko achha hota hai. Baaki din character banta hai. | Good on Sundays. The other days build character.
Mess committee ko mail kiya hai. Mail achha tha, khana wahi hai. | We wrote to the mess committee. The mail was good, the food is the same.
Ice cream wale din sab time pe aate hain. Baaki din mess khaali. | On ice cream day everybody is on time. On other days the mess is empty.
Paratha din pe attendance 100 percent. Class ki nahi, mess ki. | On paratha day attendance is 100 per cent. In the mess, not in class.
Main crib nahi {karta|karti}. Bas roz bat{ata|ati} hoon. | I do not complain. I just mention it daily.
`),
    klass: block(`
Do tarah ke log hain: jinka tut ho gaya, aur jo tumse baat kar rahe hain. | There are two kinds of people: those who finished the tutorial, and those who are talking to you.
Body class mein hai, mind Hiranandani mein. | My body is in class, my mind is in Hiranandani.
Relative grading hai, toh please sab thoda kharab karo. | It is relative grading, so please, everybody do a little worse.
CPI ek number hai. Yeh main har semester ke end mein bol{ta|ti} hoon. | CPI is just a number. I say that at the end of every semester.
Prof ne bola "this is trivial". Uske baad teen board bhar gaye. | The prof said "this is trivial". Then he filled three boards.
Fight maar {raha|rahi} hoon. Paper bhi wapas maar raha hai. | I am fighting hard. The paper is fighting back.
Tut kal ka hai, darr aaj ka hai. | The tutorial is for tomorrow, the fear is for today.
@end
Endsem hai. Coffee pee {raha|rahi} hoon, padh nahi {raha|rahi}, par coffee pee {raha|rahi} hoon. | It is endsem time. I am drinking coffee. Not studying, but drinking coffee.
Teen paper gaye, do bache. Main bhi {thoda sa bacha|thodi si bachi} hoon. | Three papers done, two left. A little of me is left too.
@mid
Midsem se seekha ki endsem se seekhna padega. | The midsem taught me that the endsem will have to teach me.
@y5
Coursework khatam. Ab sirf ek hi exam hai, "aur kitna time lagega?" | Coursework is over. Now there is only one exam: "how much longer?"
`),
    attend: block(`
Assi percent chahiye, meri unyasi hai. Bahut tension hai. | You need eighty per cent and I have seventy-nine. I am very worried.
Main regular hoon. Kabhi kabhi. | I am regular. Sometimes.
Attendance le lete hain, par dhyan kahan hai, yeh nahi poochhte. | They take attendance, but they never ask where the mind is.
DX ka naam sunte hi neend khul jaati hai. | The word DX wakes me up at once. That is the grade for too little attendance.
8:30 wali mein aankhein band, par haath upar. Present. | In the 8:30 my eyes are closed but my hand is up. Present.
Ek baar puri attendance thi. Pehla hafta tha. | Once I had full attendance. It was the first week.
`),
    fun: block(`
Shaam ko SAC jao. Koi na koi kuch loud practice kar raha hoga. | Go to SAC in the evening. Somebody is always practising something loud.
Lake side walk, phir Maggi. Kabhi fail nahi hota. | A walk by the lake, then Maggi. It never fails.
Lukkha maarte hain. Yeh bhi ek skill hai. | We do nothing at all. That is a skill too.
Raat ko wing mein baith ke arbit baatein. Subah kisi ko yaad nahi. | Sitting in the wing at night, talking about anything. Nobody remembers it in the morning.
Inter-hostel kuch bhi. Yahan carrom bhi World Cup hai. | Anything between hostels. Even carrom is a World Cup here.
Club join karo. Dance, music, drama, debate, khana banane ka bhi club hai. | Join a club. Dance, music, drama, debate, there is even one for cooking.
Garba night, Salsa night, insti Holi. Aur beech mein thodi si engineering. | Garba night, Salsa night, insti Holi. And a little engineering in between.
@eve
@dry Abhi ground pe chalo, ek player hamesha kam hota hai. | Go to the ground now, they are always one player short.
`),
    tip: block(`
Cycle lo. Phir lock lo. Isi order mein samajh aayega kyun. | Get a cycle. Then get a lock. You will learn why, in that order.
Ek club ko haan bolo, nau ko nahi. | Say yes to one club, not to nine.
Senior se baat karo. Busy hone ka natak karte hain, par fundae dene mein maza aata hai unhe. | Talk to seniors. They pretend to be busy, but they love giving advice.
"Quiz mein sirf definitions aayenge" pe kabhi bharosa mat karna. | Never trust "the quiz is only definitions".
Raat ko library se paidal wapas aana, ek baar. Alag hi campus lagta hai. | Walk back from the library at night, once. It is a different campus.
Pehla quiz kharab jayega. Sabka jata hai. Koi batata nahi. | The first quiz will go badly. It does for everybody. Nobody says so.
Chhaate pe naam likh do. Phir bhi jayega, par naam ke saath jayega. | Write your name on your umbrella. It will still go, but with your name on it.
Ghar pe roz phone karo. Do minute kaafi hain. | Call home every day. Two minutes are enough.
Pehle saal wali dosti sambhaal ke rakhna. Baaki sab CPI hai. | Take care of the friendships of the first year. The rest is just CPI.
Class miss ho jaye toh notes maango, sharmao mat. Sab maangte hain. | If you miss a class, ask for notes and do not be shy. Everybody does.
`),
    animal: block(`
Bandar? Unhe pata hai kis room mein biscuit hai. | Monkeys? They know which room has the biscuits.
Hostel ke bahar wali gaay ki attendance mujhse achhi hai. | The cow outside the hostel has better attendance than me.
@6-18 Leopard ka bolte hain log. Main andhere se pehle room pe hot{a|i} hoon. | People talk of a leopard. I am in my room before dark.
Yahan ke kutton ka bhi apna hostel hai. Mazaak nahi, poochh lo. | Even the dogs here have their own hostels. I am serious, ask anyone.
Magarmach lake mein hai. Woh mind his own business, tum bhi. | The crocodile is in the lake. It minds its own business, so should you.
Ek billi hai jo har lecture attend karti hai. AC ke neeche. | There is a cat that attends every lecture. Under the AC.
Bandar ne mera laddu khaya, assignment chhod diya. Taste hai uska. | A monkey ate my laddu and left the assignment. It has good taste.
`),
    secret: block(`
Khaali lecture hall ki aakhri row, sabse achhi neend. Maine nahi bataya. | The last row of an empty lecture hall is the best place to sleep. You did not hear it from me.
Shaam ke chhe baje lake pe khade ho jao. Sab maaf kar doge. | Stand by the lake at six in the evening. You will forgive this place everything.
Chaar saal sab crib karte hain, phir last din sabse zyada wahi rote hain. | People complain for four years, and then the same ones cry the most on the last day.
Ek hi lift chalti hai, aur woh wali nahi jiske saamne tum khade ho. | Only one lift works, and it is never the one you are waiting for.
Sabko lagta hai baaki sabko sab aata hai. Kisi ko nahi aata. | Everybody thinks everybody else knows it all. Nobody does.
Library ke AC ke liye log hoodie rakhte hain. Mumbai mein. | People keep a hoodie for the library AC. In Mumbai.
`),
    lingo: block(`
"Junta" matlab sab log. "Junta, class cancel hai", isse achha sentence nahi hai. | "Junta" means everybody. "Junta, class is cancelled" is the best sentence there is.
"Scope" ka matlab ulta hai yahan. "Aaj submit? Scope!" matlab koi chance nahi. | "Scope" means the opposite here. "Submit today? Scope!" means no chance.
"Chamka?" matlab samajh aaya? Light jali? | "Chamka?" means did you get it? Did the light go on?
"Arbit" matlab kuch bhi, bina matlab ka. Jaise yeh conversation. | "Arbit" means random, without a reason. Like this conversation.
"Lukkha" matlab kuch na karna, poori mehnat se. | "Lukkha" means doing nothing, with full dedication.
"Enthu" matlab josh. "Kaun hai enthu?" pe sab phone dekhne lagte hain. | "Enthu" means enthusiasm. At "who has enthu?" everybody looks at their phone.
"Fight maar" matlab poori koshish kar. Kisi ko maarna nahi hai. | "Fight maar" means try your best. You are not supposed to hit anybody.
"Sorry rahega" matlab nahi hoga. Polite bhi hai, final bhi. | "Sorry rahega" means it will not happen. Polite and final.
"Infi" matlab do se zyada. Yahan ginti hai: zero, ek, do, infinite. | "Infi" means more than two. We count zero, one, two, infinite.
"Craxx" matlab phod diya. Jitne zyada x, utni badi baat. | "Craxx" means a big success. The more x, the bigger.
"Fundae" matlab senior ka gyaan. Free milta hai, isliye kabhi khatam nahi hota. | "Fundae" is the wisdom of seniors. It is free, so it never ends.
"Pain" matlab koi bhi mushkil cheez. Lab report, 8:30, ya senior ke fundae. | "Pain" is anything hard. A lab report, the 8:30, or the advice of seniors.
"Kat gaya" matlab nuksaan ho gaya. Mera roz katta hai. | "Kat gaya" means you lost out. It happens to me daily.
Freshie, sophie, thirdie, fourthie. Pehla, doosra, teesra, chautha saal. Bas. | Freshie, sophie, thirdie, fourthie. First, second, third and fourth year. That is all.
`),
    intern: block(`
Intern test Saturday ko hota hai. Weekend naam ki cheez thi kabhi. | Internship tests are on Saturdays. There used to be a thing called weekend.
Resume mein "leadership" likha hai. Wing ka wifi reset kiya tha. | My resume says "leadership". I once reset the wifi of our wing.
Shortlist ka mail har tees second mein refresh kar{ta|ti} hoon. Newsletter aata hai. | I refresh my mail every thirty seconds for the shortlist. I get newsletters.
Chill. Jiska jab hona hai, ho jaata hai. Yeh sabko bol{ta|ti} hoon, khud ko nahi. | Relax. It happens for everybody in time. I tell that to all, except myself.
@place
Pehla hafta hai placement ka. Poori wing ek hi tie share kar rahi hai. | It is the first week of placements. The whole wing is sharing one tie.
Interview mein poochha "weakness?" Maine kaha 8:30. | In the interview they asked for my weakness. I said the 8:30 class.
@intern
Intern season hai. Barsaat mein formal joote, isse bada test koi nahi. | It is intern season. Formal shoes in the monsoon, there is no bigger test.
@y0
Abhi pehla saal hai, aur ek uncle ne package poochh liya. | It is my first year, and an uncle has already asked about my salary.
`),
    paf: block(`
PAF matlab Performing Arts Festival. Teen-chaar hostel milke ek show banate hain, set samet. | PAF is the Performing Arts Festival. Three or four hostels make one show together, sets included.
PAF god hota hai. Itna hi samajh lo. | PAF is beyond words. That is all you need to know.
Prod wale raat bhar set banate hain. Subah dept mein paint laga ke baithte hain. | The set builders work all night. In the morning they sit in the department with paint on them.
Awaaz pehle record hoti hai, stage pe acting. OAT bahut bada hai na. | The voices come from the speakers, the stage is for acting. The OAT is very big.
Mera role? Pedh. Doosre act mein pedh ki parchhai. | My role? A tree. In act two, the shadow of the tree.
`),
    gc: block(`
GC, yaani General Championship. Hostel versus hostel, sports se leke quiz tak. | GC, the General Championship. Hostel against hostel, in everything from sports to quizzes.
Saal bhar points jodte hain. Trophy ek hai, bahane bahut. | We collect points all year. There is one trophy and many excuses.
Main hooting team mein hoon. Khelna nahi aata, chillana aata hai. | I am in the cheering team. I cannot play, but I can shout.
Hostel ki izzat ka sawaal hai. Chahe chess hi kyun na ho. | The honour of the hostel is at stake. Even if it is chess.
`),
    moodi: block(`
@!fest December mein aana. Char din, concerts, aur campus mein pair rakhne ki jagah nahi. | Come in December. Four days, concerts, and no place to put your feet.
Sab bade stage pe bhaagte hain. Street plays dekho, wahi best hain. | Everybody runs to the big stage. See the street plays, they are the best.
Techfest bhi December mein hota hai. Robot dekhne bachche aate hain, aur unke papa. | Techfest is in December too. Children come to see the robots, and so do their fathers.
Moodi mein mere room mein chhe log the. Main corridor mein {soya tha|soyi thi}. | During Mood Indigo there were six people in my room. I slept in the corridor.
@fest
Sound check do ghante late hai, matlab sab normal hai. | The sound check is two hours late, so everything is normal.
Raat ko bina plan ke ghoomo. Wahi asli Moodi hai. | Walk around at night without a plan. That is the real Mood Indigo.
`),
    sleep: block(`
Subah. Matlab, subah so{ta|ti} hoon. | In the morning. I mean, that is when I go to sleep.
Do baje se pehle neend aa jaye toh doctor ke paas jaat{a|i} hoon. | If I feel sleepy before two, I see a doctor.
Lecture mein. Aath credit ki neend. | In lectures. Eight credits of sleep.
Endsem ke baad. Date fix nahi hai. | After the endsems. The date is not fixed.
Kal nightout maara tha, assignment ke liye. Assignment abhi bhi baaki hai. | I stayed up all night for an assignment. The assignment is still not done.
`),
    home: block(`
%town se hoon. Wahan ki chaat yaad aati hai. | I am from %town. I miss the street food there.
%town. Mummy har phone pe poochhti hain "khana khaya?" Jawab hamesha haan hai. | %town. My mother asks "have you eaten?" on every call. The answer is always yes.
%town. Train mein ek raat, aur bag mein ghar ka khana. Aadhe raaste mein khatam. | %town. One night by train, with food from home in the bag. Gone halfway.
Ghar %town mein hai, par ab insti bhi thoda ghar hai. | Home is %town, but insti is a bit of a home too by now.
@mr
%town {cha|chi} aahe mi. Ghari {gelo|gele} ki pahila varan bhaat. | I am from %town. At home, the first thing I eat is dal and rice.
`),
    tumtum: block(`
@7-22 Paanch minute mein aayegi. Hamesha paanch minute. | It comes in five minutes. It is always five minutes.
Ab electric buggy chalti hai, par muh se tum-tum hi nikalta hai. | Electric buggies run now, but we still say tum-tum.
Jab jaldi ho tab full, jab time ho tab khaali. | When you are in a hurry it is full. When you have time it is empty.
@22-7 Itni raat ko? Pata nahi. Paidal chalo, raaste mein Maggi mil jayegi. | At this hour? No idea. Walk, you will find Maggi on the way.
Das rupaye ki ride hai. Cycle wale phir bhi overtake karte hain. | It is ten rupees a ride. The cycles still overtake it.
Auto bhi mil jaata hai. Bas jab chahiye tab nahi. | You can also find an auto. Just not when you need one.
`),
    cycle: block(`
Haan, le lo. Neeche jaate time maza, upar aate time gym. | Yes, get one. Downhill it is fun, uphill it is a gym.
Purani lena. Nayi ko sab dekhte hain, purani ko koi nahi. | Get an old one. Everybody looks at a new one, nobody at an old one.
Lock do lagana. Ek cycle ke liye, ek dil ke liye. | Use two locks. One for the cycle, one for your peace of mind.
Baarish mein zang lag jaata hai. Phir woh cycle nahi, sculpture hai. | It rusts in the monsoon. Then it is no longer a cycle but a sculpture.
Theek karwani ho toh Market Gate ya H3 ke paas. | For repairs go to the Market Gate, or near H3.
`),
    plan: block(`
@9-13 Pehle lunch. Uske baad ka abhi socha nahi. | Lunch first. I have not thought beyond that.
Job, masters, startup, UPSC. Roz subah alag jawab hota hai. | A job, a master's, a start-up, civil services. A different answer every morning.
Ghar walon ko bola hai "dekh rahe hain". Khud ko bhi yahi bola hai. | I told my family "let us see". I told myself the same.
Startup karna hai. Idea nahi hai, par naam soch liya hai. | I want to start a company. I have no idea yet, but I have the name.
@y3
Naukri lag gayi toh shehar badlega. Maggi wahi rahegi. | If I get a job the city will change. The Maggi will stay the same.
@y5
Pehle thesis. Uske baad ek lambi neend. Uske baad postdoc. | First the thesis. Then a long sleep. Then a postdoc.
`),
    rain: block(`
Bheeg{ta|ti} hoon. Aur kya. | I get wet. What else.
Chhaata le ke nikl{ta|ti} hoon, bina chhaate ke wapas aat{a|i} hoon. | I leave with an umbrella and come back without one.
July mein kapde sookhte nahi, bas kam geele hote hain. | In July clothes do not dry, they just get less wet.
Lab mein geele joote, teen ghante. Us smell ka bhi ek course hona chahiye. | Wet shoes in the lab for three hours. That smell deserves its own course.
Khidki se dekho toh sundar hai. Class jaana ho toh syllabus hai. | From the window it is beautiful. If you have a class, it is work.
`),
    prof: block(`
Zyada tar achhe hain. Bas 8:30 pe thode zyada khush rehte hain. | Most of them are nice. Only a bit too cheerful at 8:30.
Doubt poochho toh khush ho jaate hain. Extension poochho toh philosophy. | Ask them a question and they are happy. Ask for an extension and you get philosophy.
Unke office ke bahar line mein sab ek jaise lagte hain: dare hue. | In the queue outside their office everybody looks the same: scared.
Kuch sach mein god hain. Ek ghanta kab gaya, pata hi nahi chalta. | Some are really brilliant. You do not notice the hour go by.
Naam nahi {lunga|lungi}. Deewaron ke bhi kaan hain, aur grading baaki hai. | No names. The walls have ears, and grading is not over.
`),
  },
};
// ---- everybody else. label: what stands behind the name; t: the things to ask, with their answers
const role = (label, o) => ({ label, ...o });
const W = ['where', 'eat', 'way'];
export const JOG = role('Out for a run', {
  topics: ['far', 'route', ...W, 'train', 'rain'],
  ask: {
    far: Q('far', 'Kitna [daudte|daudti] ho? | How far do you run?', /\bfar\b|\brun\b|\bkm\b|\blap|distance|kitna|daud/i),
    route: Q('route', 'Daudne ke liye best route? | What is the best route for a run?', /route|best|\bpath\b|kahan daud/i),
    train: Q('train', 'Marathon ki taiyari? | Training for something?', /train|marathon|race|taiyari/i),
  },
  greet: block(`
Hi... ek second... saans aa jaye. | Hi... one second... let me get my breath.
Hello! Ek round ho gaya. Ya do. Ginti bhool {gaya|gayi}. | Hello! One round done. Or two. I lost count.
Bolo, par saath mein chalna padega. | Tell me, but you have to walk along.
Hi! Rukne ka bahana mil gaya, thank you. | Hi! A reason to stop, thank you.
Haan? Watch pause karne do pehle. | Yes? Let me pause the watch first.
@5-7.5
Good morning! Is time pe sirf hum aur kutte jaage hain. | Good morning! Only the dogs and I are up at this hour.
@eve
@dry Hi! Shaam ko thandi hawa hai, aaj ek round extra. | Hi! There is a cool breeze tonight, one round extra.
@rain
Baarish mein paseena nahi dikhta. Best din hai. | In the rain nobody sees you sweat. Best day for it.
@mr
Namaskar! Dhavnar ka majhya barobar? | Hello! Will you run with me?
`),
  other: block(`
Oxygen wapas aane do, phir poochhna. | Ask me when I have oxygen again.
Hmm. Agle round mein {sochunga|sochungi}. | Hmm. I will think about it on the next round.
Pata nahi, main bas daud{ta|ti} hoon. | No idea, I just run.
`),
  bye: block(`
Chalo, nikal{ta|ti} hoon. | Okay, off I go.
Agle round pe milte hain. | See you on the next round.
Bye! Shoelace check kar lena. | Bye! Check your shoelaces.
`),
  a: {
    far: block(`
Achhe din pe Main Gate tak aur wapas. Bure din pe canteen tak. | On good days to the Main Gate and back. On bad days, to the canteen.
Paanch kilometre. Aakhri wala sirf zidd se hota hai. | Five kilometres. The last one is pure stubbornness.
Jab tak playlist khatam na ho. | Until the playlist ends.
`),
    route: block(`
Subah subah lake ke kinare. Chhaon, chidiya, aur bas ek chadhai. | Along the lake early in the morning. Shade, birds, and only one climb.
Hostel road se upar, phir gymkhana hote hue neeche. 8:25 pe mat jaana, cycle wale rukte nahi. | Up the hostel road, then down past the gymkhana. Not at 8:25, the cycles do not stop.
Track pe. Kam se kam wahan gaadi nahi aati. | On the track. At least there are no cars there.
`),
    train: block(`
Mumbai marathon. Sabko bata diya hai, ab daudna hi padega. | The Mumbai marathon. I have told everybody, so now I have to run.
Inter-IIT ke trials. Aur raat ke dessert ke liye bhi. | Trials for the Inter-IIT meet. And for dessert.
Bas fitness. Sach bolun toh Maggi ke guilt ke liye. | Just fitness. To be honest, it is guilt about the Maggi.
`),
    rain: block(`
Dheere. Road pe patte hote hain, slip karte hain. | Slowly. There are leaves on the road and they are slippery.
Bheeg ke daud{ta|ti} hoon. Kapde phir bhi dhone hi the. | I run wet. The clothes had to be washed anyway.
`),
  },
});
export const PROF = role('Professor', {
  en: 0.1,
  topics: ['quiz', 'ext', 'work', 'change', 'where', 'way', 'adv', 'tut'],
  ask: {
    way: Q('way', 'Raasta bata [denge|dengi]? | Could you show me the way?', ASK.way.k, { way: 1 }),
    quiz: Q('quiz', 'Quiz tough hoga kya? | Will the quiz be hard?', /quiz|exam|hard|difficult|paper|tough|mushkil|easy/i),
    ext: Q('ext', 'Extension mil sakta hai? | Can I get an extension?', /extension|deadline|\blate\b|submit|submission/i),
    work: Q('work', 'Aap kis pe kaam kar [rahe|rahi] hain? | What are you working on?', /research|\bwork|\blab\b|project|kaam|guide/i),
    change: Q('change', 'Campus kitna badla hai? | How has the campus changed?', /change|before|\bold\b|years|history|badla|pehle/i),
    adv: Q('adv', 'Koi salah? | Any advice?', /advice|suggest|career|future|salah|tips?/i),
    tut: Q('tut', 'Ek doubt tha | I have a question about the course', /doubt|tutorial|\btut\b|class|attendance|marks|grade|samajh/i),
  },
  greet: block(`
Haan, boliye. Doubt hai ya extension? | Yes, tell me. Is it a question or an extension?
@7-19 Good day. Aap meri class mein hain? Lagta toh hai. | Good day. Are you in my class? You look like it.
@9-19 Hello. Saath mein chaliye, meeting hai aur mujhe jaldi nahi hai. | Hello. Walk with me. I have a meeting and I am in no hurry.
Yes? Grades ka sawaal ho toh portal dekhiye. | Yes? If it is about grades, please look at the portal.
Haan beta, kahiye. | Yes, please go ahead.
@8-17 Namaste. Do minute hain, uske baad lecture. | Hello. I have two minutes, then a lecture.
@h8
Good morning. 8:30 mein jo aate hain, unhe main yaad rakht{a|i} hoon. | Good morning. I remember those who come at 8:30.
@end
Haan? Paper ke baare mein kuch nahi {bataunga|bataungi}. | Yes? I will not say anything about the paper.
@rain
Andar aa jaiye, bheeg jayenge. Phir bahana milega aapko. | Come in, you will get wet. And then you will have an excuse.
@late
Itni raat ko? Main toh paper check kar {raha|rahi} hoon. Aap? | So late? I am correcting papers. And you?
`),
  other: block(`
Interesting. Aapne ab tak kya try kiya hai? | Interesting. What have you tried so far?
Yeh mere syllabus se bahar hai. | That is outside my syllabus.
Office hours mein aaiye, sawaal likh ke. | Come to my office hours, with the question written down.
Hmm. Iska jawab aap khud nikaliye, zyada mazaa aayega. | Hmm. Find the answer yourself, you will enjoy it more.
Achha sawaal hai. Jawab lamba hai. | Good question. The answer is a long one.
`),
  bye: block(`
Theek hai. Chaliye, dono kaam pe wapas. | All right. Back to work, both of us.
Class mein milte hain. Attendance {leta|leti} hoon main. | See you in class. I do take attendance.
Achha, chalt{a|i} hoon. Tutorial kar lena. | Well, I must go. Do the tutorial.
`),
  hurt: block(`
Maine security ko bata diya hai. Aur aapke guide ko bhi. | I have told security. And your guide.
Beta, yahan behas aise nahi hoti. Yahan hum paper likhte hain. | Young person, that is not how we argue here. We write papers.
Is vyavahaar ka koi partial marking nahi hai. | There is no partial credit for this behaviour.
`),
  again: block(`
Phir se aap? Achhi baat hai. | You again? Good.
Haan, doosra doubt? | Yes, a second question?
Wapas? Tutorial kar liya itni jaldi? | Back already? Did you finish the tutorial so fast?
`),
  a: {
    eat: block(`
%food paas mein hai, %m. Khaali pet quiz mat dijiye. | %food is close, %m. Do not write a quiz on an empty stomach.
%food, %m. Main bhi wahin {jaata|jaati} hoon, par line mein peeche rehna. | %food, %m. I go there too, but stay behind me in the queue.
Chai ke liye %food, %m. Arrows dekh lijiye. | For tea, %food, %m. Please follow the arrows.
`),
    quiz: block(`
Straightforward hai. Pichhle saal bhi yahi kaha tha. | It is straightforward. I said that last year too.
Tutorial samajh aaya toh aasaan hai. Nahi aaya toh chhota hai. | If you understood the tutorial, it is easy. If not, it is short.
Open book hai. Isse khush mat hoiye. | It is open book. Do not be happy about that.
Definitions aayengi. Aur unka matlab bhi. | There will be definitions. And what they mean.
`),
    ext: block(`
Reason bataiye. Interesting wala nahi, sach wala. | Tell me the reason. Not the interesting one, the true one.
Friday, shaam paanch baje. Uske baad portal band, aur main bhi. | Friday, five in the evening. After that the portal is closed, and so am I.
Ek din de {sakta|sakti} hoon. Ek. | I can give you one day. One.
`),
    work: block(`
%dept mein kuch aisa jo das saal baad obvious lagega. Aaj mujhe bhi nahi lagta. | Something in %dept that will look obvious in ten years. Today it is not even obvious to me.
Ek proposal pe. Research uske baad shuru hoti hai. | On a proposal. The research begins after that.
Ek paper pe. Reviewer 2 se baat-cheet chal rahi hai. | On a paper. I am in discussion with reviewer 2.
Students ke draft padh {raha|rahi} hoon. Lal pen khatam ho gaya. | I am reading drafts by my students. The red pen is empty.
`),
    change: block(`
Buildings badh gayi, khaali kone kam ho gaye. Ped jeet rahe hain, aur main unki side pe hoon. | More buildings, fewer empty corners. The trees are winning, and I am on their side.
Pehle corridor se lake ki awaaz aati thi, ab generator ki. Students waise hi hain: neend mein. | You could hear the lake from the corridor, now you hear a generator. The students are the same: half asleep.
Pehle notes haath se likhte the. Ab board ki photo lete hain, aur kabhi nahi dekhte. | They used to write notes by hand. Now they photograph the board and never look at it.
`),
    adv: block(`
Har semester ek cheez dheere aur achhe se kijiye. Baaki sab attendance hai. | Do one thing slowly and well every semester. Everything else is attendance.
Mahine mein ek lecture apne dept ke bahar suniye. Aage baith ke. | Hear one lecture outside your department each month. Sit in front.
Bewakoof wala sawaal poochhiye. Bees log intezaar kar rahe hote hain ki koi poochhe. | Ask the stupid question. Twenty people are waiting for somebody to ask it.
Neend poori kijiye. Iske liye maine paper bhi padha hai. | Get enough sleep. I have even read a paper on it.
`),
    tut: block(`
Pehle bataiye, kahan tak samajh aaya? | First tell me, how far did you understand?
Tutorial mein TA se poochha? Woh mujhse zyada patient hain. | Did you ask the TA in the tutorial? They are more patient than me.
Board pe karke dekhiye. Chalk ghalti maaf kar deta hai. | Try it on the board. Chalk forgives mistakes.
Doubt achha hai. Iska matlab aapne padha hai. | It is a good doubt to have. It means you have studied.
`),
  },
});
export const COOK = role('Behind the counter', {
  topics: ['good', 'price', 'rush', 'know', 'own', 'way', 'where'],
  ask: {
    good: Q(
      'good',
      'Aaj kya achha hai? | What is good today?',
      /good|menu|special|have|\beat\b|food|hungry|khana|khane|bhoo?kh?|snack|chai|coffee|maggi|samosa|vada|poha|achha|kya hai|mil(ta|ti|ega|egi)/i,
    ),
    price: Q('price', 'Kitne ka hai? | How much is it?', /much|price|cost|rupee|paisa|\bpay\b|\bupi\b|credit|udhaar|kitne/i),
    rush: Q('rush', 'Bheed kab hoti hai? | When is the rush?', /rush|busy|crowd|bheed|close|open|band|kab/i),
    know: Q('know', 'Sabko [pehchante|pehchanti] ho? | Do you know everybody here?', /know|everybody|student|people|remember|pehch|yaad/i),
    own: Q('own', 'Khud kya [khaate|khaati] ho? | What do you eat yourself?', /yourself|khud|you eat|aap kya/i),
  },
  greet: block(`
Bolo bolo, kya du? | Tell me, what will you have?
Chai? Coffee? Confuse ho? Teeno hai mere paas. | Tea? Coffee? Confused? I have all three.
Arre, bahut din baad! Same as usual? | Oh, after so long! The same as usual?
Jaldi bolo, line hai. Achha, line nahi hai. Aaram se bolo. | Quick, there is a queue. Okay, there is no queue. Take your time.
Haan, agla! Kya chahiye? | Yes, next! What would you like?
Namaskar! Garam garam hai, abhi nikla hai. | Hello! It is hot, just out of the pan.
@h8
Poha ya idli? Class ke pehle kha lo, baad mein kuch nahi milega. | Poha or idli? Eat before class, later there is nothing left.
@noon
Lunch time hai, bolo jaldi. Do sau log peeche hain. | It is lunch time, be quick. There are two hundred behind you.
@late
Abhi toh asli dukaan khuli hai. Bolo! | Now the shop is really open. Tell me!
@rain
Baarish hai toh pakoda hai. Kitni plate? | Where there is rain there are pakoras. How many plates?
@end
Exam hai na? Chai strong bana du? | You have exams, no? Shall I make the tea strong?
`),
  other: block(`
Yeh menu mein nahi hai. | That is not on the menu.
Yeh professor se poochho. Main sirf chai banat{a|i} hoon. | Ask a professor. I only make tea.
Haan haan. Shakkar kam ya zyada? | Yes, yes. Less sugar or more?
Bhau, itna sochoge toh chai thandi ho jayegi. | Think that much and your tea gets cold.
`),
  bye: block(`
Phir aana! Dost ko bhi lana. | Come again! Bring your friends.
Theek hai. Agla! | All right. Next!
Chalo, plate udhar rakh dena. | Okay, leave the plate over there.
`),
  hurt: block(`
Aaj chai nahi milegi. Kal dekhte hain. | No tea for you today. We will see tomorrow.
Jo Maggi banata hai usi ko maarte ho? Socho zara. | Hitting the one who makes your Maggi? Think about it.
Meri taraf haath uthaya? Ab se chutney extra nahi milegi. | You raised your hand at me? No more extra chutney.
`),
  again: block(`
Phir bhook lagi? Good. | Hungry again? Good.
Wahi wala? Ek minute. | The same one? One minute.
Aa gaye! Aapki plate abhi dhuli bhi nahi. | You are back! Your plate is not even washed yet.
`),
  a: {
    good: block(`
Sab achha hai. Samosa achha bhi hai aur garam bhi. | Everything is good. The samosa is good and hot.
Cheese Maggi. Exam ke hafte mein char sau banat{a|i} hoon, thank you koi nahi bolta. | Cheese Maggi. In exam week I make four hundred, and nobody says thank you.
Chai lo. Achhi na lage toh ek aur lo, doosri hamesha achhi lagti hai. | Take a tea. If you do not like it take another, the second is always better.
Vada pav, abhi tel se nikla hai. Sambhal ke, gussa hai. | Vada pav, just out of the oil. Careful, it is still angry.
Misal hai aaj. Teekha hai, pehle bol du. | There is misal today. It is hot, I tell you now.
Bun maska aur chai. Sasta, sundar, tikau. | Bun with butter, and tea. Cheap, nice and filling.
`),
    price: block(`
Board pe likha hai. Aapki assignment ki penalty se kam hai. | It is written on the board. It is less than your penalty for late work.
Baad mein de dena, mujhe hostel pata hai aapka. | Pay me later, I know which hostel you are in.
UPI kar do. Chhutta maangoge toh toffee {dunga|dungi}. | Pay by UPI. If you want change I will give you a toffee.
Itna hi jitna kal tha. Kal bhi aapne poochha tha. | The same as yesterday. You asked yesterday too.
`),
    rush: block(`
Raat ko gyarah baje. Din bhar sote ho, raat ko sabko bhook lagti hai. | At eleven at night. You sleep all day, and at night everybody is hungry.
Class ke beech mein: das minute, do sau log, main akel{a|i}. | Between classes: ten minutes, two hundred people, and only me.
Baarish mein. Phir koi jaata nahi, sabko pakoda chahiye. | When it rains. Then nobody leaves and everybody wants pakoras.
Kab khulta hai woh board pe hai. Kab khatam hota hai woh aap logon pe hai. | When we open is on the board. When we run out is up to you people.
`),
    know: block(`
Naam nahi, order yaad hai. "Ek cutting, shakkar kam." | Not the names, the orders. "One small tea, less sugar."
Das saal baad bachche leke aate hain, aur phir bhi extra chutney maangte hain. | They come back after ten years with children, and still ask for extra chutney.
Pehle saal sharmate hain, chauthe saal counter ke andar aa jaate hain. | In the first year they are shy, in the fourth they come behind the counter.
Aapko bhi yaad {rakhunga|rakhungi}. Bas roz aana. | I will remember you too. Just come every day.
`),
    own: block(`
Ghar ka tiffin. Kisi ko batana mat. | My lunch box from home. Do not tell anybody.
Jo last mein bachta hai. Aur aaj kal kuch bachta nahi. | Whatever is left at the end. And these days nothing is.
Bhakri aur chutney. Aap logon ka pasta nahi. | Flatbread and chutney. Not your pasta.
`),
  },
});
export const GUARD = role('Watchman', {
  topics: ['shift', 'way', 'where', 'id', 'odd', 'long', 'eat'],
  ask: {
    way: Q('way', 'Raasta bata [denge|dengi]? | Could you show me the way?', ASK.way.k, { way: 1 }),
    shift: Q('shift', 'Duty kaisi chal rahi hai? | How is the shift going?', /shift|duty|quiet|busy|night|kaisi|kaam/i),
    id: Q('id', 'Log ID bhool jaate hain? | Do people forget their ID?', /\bid\b|card|register|entry|bhool/i),
    odd: Q(
      'odd',
      'Kuch ajeeb dekha hai? | Seen anything strange?',
      /strange|weird|leopard|tendu|ghost|bhoot|animal|seen|ajeeb|dekha|croc|magar/i,
    ),
    long: Q('long', 'Kitne saal se yahan hain? | How long have you worked here?', /how long|years|since|worked|kitne saal|kab se/i),
  },
  greet: block(`
Namaskar. ID card dikhaiye... haan theek hai, jaiye. | Hello. Your ID card, please... all right, go on.
@hostel Haan ji, boliye. Kaunsa hostel? | Yes, tell me. Which hostel?
Namaste ji. Sab theek? | Hello. Is everything all right?
Aho, namaskar! Kay mhantay? | Hello there! How are things?
Boliye saheb... madam... boliye. | Yes sir... madam... please go on.
@hostel/gate Kisse milna hai? Register mein likh dijiye. | Whom do you want to meet? Please write it in the register.
@h8
Good morning. Bhaagiye, sab bhaag rahe hain. | Good morning. Run, everybody is running.
@late
Itni raat ko? Theek hai, ID dikha dijiye. | So late? All right, show me your ID.
@rain
Paus aahe khup. Idhar khade ho jaiye, bheeg jayenge. | It is raining hard. Stand here, you will get wet.
@fest
@10-23 Aaj bahut bheed hai. Pass hai na? | Very crowded today. You have a pass, yes?
`),
  other: block(`
Woh office mein poochhiye ji. | Please ask that in the office.
Mujhe gate ka pata hai aur logon ka. Unka sab pata hai. | I know the gate and I know the people. About those I know everything.
Ho. Kadachit. Matlab, shayad. | Yes. Maybe. I mean, perhaps.
Yeh toh saheb log bata sakte hain. | That only the officers can tell you.
`),
  bye: block(`
Theek hai ji. Sambhal ke jaiye. | All right. Go carefully.
Chala, ya parat. | Okay, come again.
Achha ji. Cycle mein lock lagana. | All right. Lock your cycle.
`),
  hurt: block(`
Aap. Wahin khade rahiye. Register mein likh {raha|rahi} hoon. | You. Stay right there. I am writing this in the register.
Pehle namaste kart{a|i} hoon, baad mein pakadt{a|i} hoon. Yaad rakhiye. | First I greet, then I catch. Remember that.
Ek baar aur, toh seedha security office. | Once more and it is straight to the security office.
`),
  again: block(`
Aap phir? ID wahi hai na? | You again? The ID is still the same?
Roz milte hain, achha lagta hai. | We meet daily, I like that.
Wapas aa gaye? Kuch bhool gaye kya? | Back again? Did you forget something?
`),
  a: {
    eat: block(`
%food hai ji, %m. Arrows dekh ke jaiye. | There is %food, %m. Follow the arrows.
Chai chahiye? %food, %m. Mere liye bhi ek bol dena. | You want tea? %food, %m. Order one for me too.
`),
    shift: block(`
Din mein delivery wale. "Bhaiya, kaunsi wing?" Do sau baar. | By day it is the delivery boys. "Which wing?" Two hundred times.
Achhi chal rahi hai. Kursi hai, pankha hai, aur poora campus saamne se jaata hai. | It is going well. I have a chair, a fan, and the whole campus passes by.
@late
Raat aasaan hai. Kutte, billi, aur woh jo chaabi bhool gaye. | The night is easy. Dogs, cats, and those who forgot their key.
Raat ko thandi hawa aur chai. Bas neend nahi. | At night there is a cool breeze and tea. Only no sleep.
@rain
Baarish mein sab andar bhaagte hain. Main chhatri leke bahar. | In the rain everybody runs inside. I go outside with an umbrella.
`),
    id: block(`
Roz. Wahi ladka, wahi bahana. Ab toh uski poori family ko jaant{a|i} hoon. | Daily. The same boy, the same excuse. By now I know his whole family.
Sab bolte hain "do minute". Aapke do minute aur mere do minute alag hain. | Everybody says "two minutes". Your two minutes and mine are different.
Phone mein photo dikhate hain. Photo mein baal alag, chehra alag. | They show me a photo on the phone. The hair is different, the face too.
`),
    odd: block(`
Ek baar tendua dekha, pahadi ki taraf, bahut pehle. Students se zyada discipline tha usme. | I saw a leopard once, near the hill, long ago. It had more discipline than the students.
Ek ladka neend mein chal ke mess pahunch gaya, subah char baje. Plate bhi li. | A boy walked in his sleep to the mess, at four in the morning. He even took a plate.
Pichhle hafte koi magarmach pe baith ke gaya. Register mein nahi likha. Kaun maanega? | Last week somebody rode past on a crocodile. I did not write it down. Who would believe me?
Bandar ne mera tiffin khol liya. Haath se, araam se. | A monkey opened my lunch box. With its hands, taking its time.
`),
    long: block(`
Chaudah saal. Pehli batch ke bachche ab apne bachche leke aate hain. | Fourteen years. My first batch now bring children of their own.
Itne saal ki professor bhi mujhse raasta poochhte hain. | So long that even professors ask me the way.
Jab {aaya tha|aayi thi} tab yeh pedh mere kandhe tak tha. | When I came this tree was as high as my shoulder.
`),
  },
});
export const KID = role('Playing tag', {
  topics: ['win', 'school', 'be', 'croc'],
  ask: {
    win: Q('win', 'Kaun jeet raha hai? | Who is winning?', /win|game|\btag\b|play|jeet|khel/i),
    school: Q('school', 'Kaunsi class mein ho? | Which class are you in?', /class|school|padh/i),
    be: Q('be', 'Bade hoke kya banoge? | What do you want to be?', /\bbe\b|grow|bade|banoge|banogi/i),
    croc: Q('croc', 'Magarmach dekha? | Seen the crocodile?', /croc|animal|leopard|magar|jaanwar/i),
  },
  greet: block(`
Hi! Aap bade ho? | Hi! Are you a grown-up?
Kheloge? Aap pe daam! | Want to play? You are It!
Didi ne bola hai ajnabi se baat nahi karni. Par hi. | My sister says not to talk to strangers. But hi.
Hum pakdam pakdai khel rahe hain! | We are playing tag!
`),
  other: block(`
Yeh toh mujhe nahi aata. | I do not know that one.
Kyun? | Why?
Achha. Par kyun? | Okay. But why?
`),
  bye: block(`
Byeee!
Pakad ke dikhao! | Catch me if you can!
Kal bhi aana! | Come tomorrow too!
`),
  hurt: rowsAll(`Mummyyy! | Mummy!
Bye!`),
  again: block(`
Aap phir aa gaye! | You came back!
Ab toh khelna padega. | Now you have to play.
`),
  a: {
    win: block(`
Main! Main hamesha jeet{ta|ti} hoon. | Me! I always win.
Koi nahi. Woh cheating karti hai. | Nobody. She cheats.
Abhi break hai. Break mein koi nahi jeetta. | It is a break now. Nobody wins in the break.
`),
    school: block(`
Teesri mein! Science fair hai aur main jwalamukhi hoon. | Third! There is a science fair and I am the volcano.
Doosri. Saat ka table aata hai. Aath ka nahi. | Second. I know the seven times table. Not the eight.
`),
    be: block(`
Astronaut. Ya tum-tum driver. | An astronaut. Or a tum-tum driver.
Jo batakh ko khana deta hai, woh. | The person who feeds the ducks.
Bada. | Big.
`),
    croc: block(`
Haan! Itnaaa bada! Muh khol ke so raha tha. | Yes! Thiiis big! It was sleeping with its mouth open.
Papa bolte hain door se dekhna. | Papa says to look from far away.
`),
  },
});
function rowsAll(s) {
  return block(s);
}
export const STAR = role('Mood Indigo guest', {
  topics: ['like', 'show', 'eat', 'way', 'auto', 'see'],
  ask: {
    like: Q('like', 'Campus kaisa laga? | How do you like the campus?', /campus|like|insti|place|kaisa|laga/i),
    show: Q('show', 'Show kab hai? | When is the show?', /show|when|stage|perform|dance|\bkab\b/i),
    auto: Q('auto', 'Ek photo le lein? | Can we take a photo?', /autograph|photo|selfie|picture/i),
    see: Q('see', 'Moodi mein kya dekhna chahiye? | What should I see at Mood Indigo?', /moodi|mood indigo|\bfest\b|dekhna/i),
  },
  greet: block(`
Hi! Aapka campus kamaal ka hai. Stage kis taraf hai? | Hi! Your campus is wonderful. Which way is the stage?
Aap mil gaye! Humse kaha tha koi campus dikhayega. | There you are! They told us somebody would show us around.
@6-19 Hello! Yahan hamesha itni hariyali hoti hai? | Hello! Is it always this green here?
@9-22 Namaste! Hum subah se ek hi pedh ke chakkar laga rahe hain. | Hello! We have been going round the same tree since morning.
`),
  other: block(`
Show ke baad poochhna! | Ask me after the show!
Haha, yeh line main stage pe use {karunga|karungi}. | Haha, I will use that line on stage.
`),
  bye: block(`
Show mein milte hain! | See you at the show!
Gayab mat hona, hamare liye seat rakhna. | Do not vanish, keep a seat for us.
`),
  hurt: block(`
Security! ...Mazaak tha. Par sach mein, thoda peeche. | Security! ...Joking. But seriously, step back.
`),
  again: block(`
Arre, hamare guide wapas aa gaye! | Look, our guide is back!
Phir mil gaye! Show pakka dekhoge na? | We meet again! You will come to the show, right?
`),
  a: {
    eat: block(`
Humein bhi bhook lagi hai! Kisi ne %food bataya, %m. | We are hungry too! Somebody told us about %food, %m.
`),
    like: block(`
College bola tha, yahan toh jungle hai jisme exam hote hain. | They said college, but this is a forest with exams in it.
Do do lake! Itni kismat kiski hoti hai? | Two lakes! Who has that much luck?
Ek gaay ne mujhe tab tak dekha jab tak hum hate nahi. Das mein se das. | A cow stared at me until I moved. Ten out of ten.
`),
    show: block(`
@6-21 Aaj raat OAT mein, agar sound check khatam hua toh. | Tonight in the OAT, if the sound check ever ends.
Jab music bajao tab. Dekho, sab ginti kar rahe hain. | Whenever you start the music. Look, they are all counting already.
`),
    auto: block(`
Haan haan! Pehle photo, phir samosa. | Yes, of course! First the photo, then a samosa.
Bilkul. Par pedh bhi aana chahiye frame mein. | Sure. But the tree has to be in the picture too.
`),
    see: block(`
Street plays dekhiye. Sab bade stage pe bhaagte hain aur best cheez chhoot jaati hai. | See the street plays. Everybody runs to the big stage and misses the best part.
Raat ko bas ghoomiye. Wahi asli show hai. | Just walk around at night. That is the real show.
`),
  },
});
// Not on the map yet, ready for whoever places them: who:'driver' and who:'visitor'
export const DRIVER = role('Tum-tum driver', {
  topics: ['when', 'stop', ...W, 'fast'],
  ask: {
    way: Q('way', 'Raasta bata [denge|dengi]? | Could you show me the way?', ASK.way.k, { way: 1 }),
    when: Q('when', 'Kab chalegi? | When do you leave?', /\bkab\b|when|leave|start|chal/i),
    stop: Q('stop', 'Kahan kahan rukti hai? | Where does it stop?', /stop|ruk|route|kahan/i),
    fast: Q('fast', 'Thoda tez nahi chala sakte? | Can you not go a bit faster?', /fast|tez|speed|slow|dheere/i),
  },
  greet: block(`
Baithiye, baithiye. Aage jagah hai! | Sit, sit. There is room in front!
Kahan jaana hai? LHC? Main Building? | Where to? LHC? The Main Building?
Pakad ke baithna, aage mod hai. | Hold on, there is a bend ahead.
@h8
8:30 wale? Sab latak jao, nahi, sab baith jao! | The 8:30 crowd? Everybody hang on... no, everybody sit down!
@rain
Parda neeche kar lo, paani aa raha hai. | Pull the flap down, the rain is coming in.
`),
  other: block(`
Mujhe bas route pata hai. | I only know the route.
Yeh aage wale stop pe poochhna. | Ask at the next stop.
`),
  bye: block(`
Utarte time peeche dekh ke! | Look behind you when you get off!
Chalo, agla stop! | Okay, next stop!
`),
  hurt: block(`
Ab paidal jao. | Now you can walk.
`),
  again: block(`
Phir aap? Pass banwa lo. | You again? Get yourself a pass.
`),
  a: {
    eat: block(`
%food, %m. Paas hi hai, paidal nikal jao. | %food, %m. It is close, just walk.
%food utaar {deta|deti}, par %m ke liye kaun baithta hai? | I would drop you at %food, but who takes a ride for %m?
`),
    when: block(`
Do minute mein. Bhar jaye toh ek minute mein. | In two minutes. If it fills up, in one.
Bas ek aur savaari, phir chale. | One more passenger and we go.
`),
    stop: block(`
Hostel, gymkhana, Main Building, LHC. Haath dikhao toh beech mein bhi. | Hostels, gymkhana, Main Building, LHC. Wave and I stop in between too.
Jahan log khade hon wahan. | Wherever people are standing.
`),
    fast: block(`
Tez chalaun toh speed breaker naaraaz ho jaate hain. | If I go faster the speed breakers get upset.
Cycle wale overtake karte hain, karne do. | The cycles overtake me. Let them.
`),
  },
});
export const VISITOR = role('Visitor', {
  topics: ['why', 'where', 'eat', 'think'],
  ask: {
    why: Q('why', 'Yahan kaise aana hua? | What brings you here?', /why|kaise aana|kyun|visit/i),
    think: Q('think', 'Campus kaisa laga? | How do you like the campus?', /like|kaisa|laga|campus/i),
  },
  greet: block(`
Namaste beta. Hum pehli baar aaye hain, raasta bata doge? | Hello. It is our first time here, could you show us the way?
@mb Namaste. Hum pehli baar aaye hain, yeh Main Building hi hai na? | Hello. It is our first time here, this is the Main Building, right?
@!convo Suniye, convocation hall kis taraf hai? | Excuse me, which way is the convocation hall?
@8-21 Namaste beta. Hostel mein milne aaye hain. | Hello. We have come to see somebody in the hostel.
`),
  other: block(`
Humein nahi pata, hum toh mehmaan hain. | We do not know, we are guests here.
`),
  bye: block(`
Achha, chalte hain. Dhanyavaad. | Well, we will go now. Thank you.
Theek hai beta, khush raho. | All right, stay well.
`),
  hurt: block(`
Arre! Yeh kya tareeka hai? | Oh! What kind of behaviour is this?
`),
  again: block(`
Aap phir mil gaye! Hum abhi bhi dhoondh rahe hain. | We meet again! We are still looking.
`),
  a: {
    eat: block(`
Suna hai %food paas mein hai, %m. Hum bhi wahin jaa rahe hain. | We heard %food is close, %m. We are going there too.
`),
    why: block(`
Bachche ka admission hua hai. Usse zyada hum ghabra rahe hain. | Our child got admission. We are more nervous than the child.
Pachees saal pehle yahin {padha tha|padhi thi}. Room dhoondh {raha|rahi} hoon, building hi badal gayi. | I studied here twenty-five years ago. I am looking for my room, and the whole building has changed.
Techfest dekhne aaye the, ped dekh ke khush ho gaye. | We came to see Techfest and were happy with the trees.
`),
    think: block(`
Bahut hara hai. Mumbai mein hain, yeh yaad hi nahi raha. | It is very green. We forgot that we are in Mumbai.
Achha hai. Bas chadhai bahut hai. | It is lovely. Only very hilly.
`),
  },
});

// ---- students with another language at home speak the Hindi of the campus like everybody else, with a word of their own in it. %mdish is the dish in English
export const MIX = {
  pass: block(`
%eat | Have you eaten?
%ok, chal. | Okay, let us go.
Arre, yeh toh %good! | Oh, this is really good!
Ghar ka %dish yaad aa raha hai. | I miss the %mdish from home.
`),
  greet: block(`
%hello! Bolo, kya scene hai? | Hello! Tell me, what is up?
@8-23 %hello! %eat Nahi? Toh chalo, main canteen jaa {raha|rahi} hoon. | Hello! Have you eaten? No? Then come, I am going to the canteen.
Hi! Hindi mein poochh lo, jawab mein thoda %lang mil jayega. | Hi! Ask me in Hindi, the answer comes with a little %lang in it.
Haan bolo. Ek second, ghar se phone hai... %ok, ab bolo. | Yes, tell me. One second, a call from home... okay, now tell me.
Arre hi! %town se ho kya? Nahi? Chalo, koi nahi. | Oh, hi! Are you from %town by any chance? No? Never mind.
@h8
%hello. 8:30 wali class ka asar hai, aankhein aadhi khuli hain. Bolo. | Hello. That is what an 8:30 class does, my eyes are half open. Tell me.
@noon
%eat Main mess jaa {raha|rahi} hoon, chalna hai? | Have you eaten? I am going to the mess, want to come?
@late
%hello! Itni raat ko? %eat Canteen mein Maggi hai. | Hello! So late? Have you eaten? There is Maggi in the canteen.
@rain
%hello! Andar aa jao, bheeg jaoge. | Hello! Come inside, you will get wet.
`),
  again: block(`
Arre, phir tum! %eat | You again! Have you eaten?
%ok %ok, bolo, ab kya hua? | Okay, okay, tell me, what is it now?
`),
  bye: block(`
%bye! Phir milte hain. | Bye! See you again.
%ok, chal{ta|ti} hoon. Paani peete rehna. | Okay, I am off. Drink water.
`),
  other: block(`
%no yaar, yeh toh mujhe bhi nahi pata. | No, I do not know that either.
Iska jawab mere paas %lang mein bhi nahi hai. | I do not have the answer to that, not even in %lang.
`),
  a: {
    home: block(`
%town se. Mummy phone pe pehle "%eat" poochhti hain, hello baad mein. | From %town. On the phone my mother first asks "have you eaten?" and says hello later.
%town. Kabhi jao toh %dish zaroor khaana. Yeh salah nahi, order hai. | %town. If you ever go, eat the %mdish. That is not advice, it is an order.
`),
    mess: block(`
Theek hai, par ghar ke %dish ki yaad aati hai. | It is all right, but I miss the %mdish from home.
Jis din achha bana, us din %good! Baaki din achaar hai na. | When it turns out well it is really good! On the other days there is pickle.
`),
    lingo: block(`
%lang mein "%ok" matlab theek hai, aur "%good" matlab bahut badhiya. Itna kaafi hai. | In %lang "%ok" means okay and "%good" means very good. That is enough.
"%eat" seekh lo, matlab "khana khaya?". Dosti yahin se shuru hoti hai. | Learn "%eat", it means "have you eaten?". Friendship begins there.
`),
    fun: block(`
Common room mein %lang film, subtitles ke saath. Sab aa jaate hain. | A %lang film in the common room, with subtitles. Everybody comes.
`),
  },
};
// ---- students from a Telugu-speaking home answer you in English, and in Telugu among friends. Whatever is not here they answer with the English half of the lines above
export const ENG = {
  greet: block(`
%hello! English is fine? My Hindi stops at "bhaiya, ek chai". | %=hello
@8-24 Hey! %eat If not, walk with me, I am going to the canteen. | %=eat
Hi! You look lost. Same here, and I live here.
Hello! If you speak %lang you are my new best friend. If not, also welcome.
Hi. I understand Hindi. I just answer in English, it is faster for everybody.
%hello! Sorry, one second, I am on the phone with home. ...Okay, tell me. | %=hello
@8-18 Hey, are you also looking for LA 202? No? Lucky you.
@h8
Good morning. I have an 8:30 and no breakfast. Speak.
Morning! If I stop walking I will fall asleep, so quickly.
@8-9 %hello! It is 8 something. My eyes are open, that is all I can promise. | %=hello
@noon
Hi! There is sambar today. I have checked. %good. | %=good
@late
You are awake too? Good, let us discuss life for five minutes.
Hi! Everybody at home is asleep, everybody here is having dinner. I love this place.
@1.5-3 Two in the night and somebody wants to talk. %ok, sit. | %=ok
@eve
Hey! Badminton in ten minutes. Until then I am yours.
Hi! Best hour of the day, no? No class, no hurry, only tea.
@fest
Hello! Are you here for Mood Indigo? Come, everything is that way. Everything is every way.
@rain
Come, stand here. At home we call this a light shower.
%hello! My umbrella has a new owner, so we share this roof. | %=hello
@end
Hi. Endsems. I am made of coffee now. What is it?
Hey. Two more papers and I can go home. Talk to me about anything else.
@y0,fresh
Hi! I am new. I can say "kitna hua" and "bas, bas". That is my whole Hindi so far.
`),
  again: block(`
Oh, you again! %eat | %=eat
Back already? %ok, tell me. | %=ok
Hello again! I learnt a new Hindi word since then. It was "extension".
We meet every day now. Next time I am teaching you %lang.
`),
  bye: block(`
%bye! | %=bye
Okay, see you! Drink water.
Bye! And try the %dish once, you will thank me. | %=dish
`),
  other: block(`
That one I cannot answer in any language.
Out of syllabus, sorry.
Arbit question. I like it. No idea.
Let me ask my group. We have a group for everything.
Hmm. %no. I mean, I do not know. | %=no
`),
  hurt: block(`
Ayyo! What was that for? Say sorry first.
Not again. I bruise in every language.
Hands down, please. Then we talk.
`),
  a: {
    eat: block(`
%food, %m. The arrows will take you. Tell them less oil, they will laugh.
Closest is %food, %m. If they ever make %dish, call me at once. | %=dish
@8-22 Yes, %food, %m. Go now, in ten minutes there will be a queue.
@late
%food, %m. If it is closed we suffer together.
`),
    home: block(`
%town! One long train ride and somebody at the station holding a tiffin.
I am from %town. My mother asks "%eat" before she says hello. | %=eat
%town. If you ever go, eat the %dish. That is not advice, that is an order. | %=dish
`),
    mess: block(`
On sambar days it is %good. On other days I think of home. | %=good
They try. I also try. We meet somewhere in the middle, near the pickle.
There are four of us at one table and we rate the rice every day. Average so far: three.
`),
    lingo: block(`
Learn "junta", "arbit" and "scope". Scope means no scope. It took me one semester.
In %lang, "%ok" is okay and "%good" is very good. That is all you need. | %=ok %=good
"Chamka?" they ask. I say yes. Sometimes it is even true. It means: did you get it?
`),
    fun: block(`
Friday nights we watch %lang films in the common room. With subtitles, so everybody comes.
Badminton at SAC, then tea. The tea is the serious part.
The Indian languages club has open mics. I read one poem. My voice shook, but they clapped.
`),
    tip: block(`
Find your people first, the ones you do not have to translate for. Then go and meet everybody else.
Learn ten words of everyone's language. "Have you eaten?" is the best one to start with.
Sit in front for the first two weeks. It is easier to understand, and the fan is better.
`),
    klass: block(`
I think in %lang, take notes in English and panic in both.
Maths is the same in every language. That is why I like it. Also why I fear it.
There are help sessions in Telugu too, not only in Hindi. They save lives.
`),
  },
};

// ---- small talk, whoever it is. en: typed in any language
export const SM = {
  how: block(`
Zinda hoon. Tum batao? | Alive. And you?
Badhiya. Neend mein hoon, par badhiya. | Great. Sleepy, but great.
@dry Chal raha hai. Mausam bhi theek hai aaj. | Getting along. Even the weather is behaving today.
Mast! Aur tumhara? | Splendid! And you?
`),
  name: block(`
%name. Aur tum? | %name. And you?
Main %name. Yaad rakhna, attendance nahi {lunga|lungi}. | I am %name. Remember it, I will not take attendance.
`),
  nameprof: block(`
Professor bol dijiye. Sab yahi bolte hain. | Just say Professor. Everybody does.
`),
  thanks: block(`
Arre, koi nahi. | No problem at all.
Mention not. | Do not mention it.
Bas, ek cutting pila dena kabhi. | Just buy me a tea some day.
Dosti mein no thanks. | No thanks between friends.
`),
  sorry1: block(`
Chalo, maaf kiya. Haath jeb mein rakhna. | Fine, forgiven. Keep your hands in your pockets.
Theek hai. Chai tumhari taraf se. | All right. The tea is on you.
`),
  sorry0: block(`
Kis baat ka sorry? | Sorry for what?
Kuch kiya bhi nahi aur sorry? Achhe insaan ho. | You did nothing and say sorry? You are a good person.
`),
  wet: block(`
@9-24 Subah se baras raha hai. Shayad June se. | It has been raining since morning. Maybe since June.
Baarish hai. Pakode ka time hai, class ka nahi. | It is raining. Time for pakoras, not for class.
`),
  dry: block(`
@!winter Humid hai. Mumbai mein yeh mausam nahi, address hai. | Humid. In Mumbai that is not weather, it is an address.
Khidki se dekh lo na. Mumbai ka mausam aadhe ghante mein badal jaata hai. | Just look outside. In Mumbai the weather changes in half an hour.
@winter Theek hai. Na zyada garmi, na baarish. Aise din kam milte hain. | It is all right. Not too hot, no rain. You do not get many such days.
@winter Mumbai ki thand hai. Hoodie sirf style ke liye hai. | It is winter, the Mumbai kind. The hoodie is only for style.
@19-6 Abhi thandi hawa hai. Din mein poochhte toh jawab alag hota. | There is a cool breeze now. By day the answer would be different.
@9-19,!winter Garmi hai. Library chalo, AC free hai. | It is hot. Come to the library, the AC is free.
`),
  joke: block(`
Student ne road kyun cross ki? Attendance sheet doosri taraf thi. | Why did the student cross the road? The attendance sheet was on the other side.
Guide se deadline poochhi. Bole, "life is one." | I asked my guide for the deadline. The answer was "life is one".
Do cheezein mushkil hain: linear algebra, aur chalta hua cycle pump. | Two things are hard: linear algebra, and finding a cycle pump that works.
{Mera|Meri} roommate itn{a|i} shaant hai ki teen din baad pata chala, ghar {gaya hua|gayi hui} hai. | The person I share a room with is so quiet, it took me three days to notice the trip home.
Group project mein sabse zyada kaam kisne kiya? WhatsApp ne. | Who did the most work in the group project? WhatsApp.
`),
  love: block(`
Haha, nahi. Par himmat ke marks milenge. | Haha, no. But you get marks for courage.
Yeh line PAF ke liye bacha ke rakho. | Save that line for PAF.
@8-17 Thank you. Ab chalo, class hai. | Thank you. Now go on, there is class.
`),
  rude: block(`
Din kharab tha? Chai pi lo, phir se try karo. | Bad day? Have some tea and try that again.
Itna gussa? Raasta phir bhi {bataunga|bataungi}, yahi farak hai hum dono mein. | So angry? I will still show you the way. That is the difference between us.
Thoda pyaar se bolo yaar. | Say it a little more kindly.
`),
  nick: block(`
Yeh word rehne do, bahut logon ko bura lagta hai. Bhasha ka naam bol do, simple. | Leave that word, it hurts many people. Just say the name of the language, simple.
Kisi ko aise nahi bulate yaar. Naam poochh lo, sab bata dete hain. | We do not call people that. Ask their name, everybody will tell you.
`),
  ai: block(`
Main is map mein {rehta|rehti} hoon, toh nahi, asli nahi hoon. Assignments asli lagte hain bas. | I live in this map, so no, I am not real. Only the assignments feel real.
`),
  gloss: block(`
Haan, no problem. Neeche English mein bhi aa jayega. | Sure, no problem. From now on the English is written below.
`),
  marathi: block(`
Ho, thoda thoda yeta. Tumhi Marathi aahat ka? | Yes, a little. Are you Marathi?
Are wa! Chala, chaha gheuya. | Oh, lovely! Come, let us have tea.
`),
  low: block(`
Arre. Akele mat raho, kisi dost ke paas baitho. Campus mein Student Wellness Centre bhi hai, wahan baat kar sakte ho. | Hey. Do not stay alone with it, go and sit with a friend. There is a Student Wellness Centre on campus where you can talk.
Aise din sabke aate hain. Kisi se baat kar lo, ghar pe ya dost se. Main bhi yahin hoon. | Everybody has such days. Talk to somebody, at home or a friend. I am here too.
`),
  crisis: block(`
Yeh baat akele mat sambhalo. Abhi kisi se baat karo: Tele-MANAS, 14416, free hai, din raat. Paas mein koi hai toh unhe bata do. | Please do not carry this alone. Talk to somebody now: Tele-MANAS, 14416 in India, free, day and night. If anybody is near you, tell them.
`),
  rag: block(`
Ragging bilkul allowed nahi hai. Koi pareshan kare toh mentor, warden ya security ko batao, usi waqt. | Ragging is not allowed at all. If anybody bothers you, tell a mentor, the warden or security, right away.
`),
  loo: block(`
Map pe mark nahi hai. Paas ki kisi bhi building mein poochh lo. | It is not marked on the map. Ask in any building near here.
`),
  wifi: block(`
Wifi LDAP se chalta hai, sabka apna apna. Mera password mera hi hai. | The wifi works with your own campus login. My password stays mine.
`),
  yes: block(`
Bas, yahi sunna tha. | That is all I wanted to hear.
Sahi hai. Aur kuch? | Good. Anything else?
`),
  no: block(`
Theek hai, koi zabardasti nahi. | Fine, nobody is forcing you.
Achha, koi baat nahi. | Okay, no problem.
`),
  busy: block(`
Lukkha maar {raha|rahi} hoon, par busy dikh {raha|rahi} hoon. | I am doing nothing, but I look busy.
@8.5-17 Class ke beech ka gap hai. Isi mein poori life nikal jaati hai. | I have a gap between classes. A whole life goes by in it.
Assignment se door bhaag {raha|rahi} hoon. | I am running away from an assignment.
`),
};
// ---- the way to a place. $n name, $d distance, $m minutes, $s where it starts
export const GO = {
  hi: rows(`
$n? $d, paidal $m minute. $s se shuru, orange arrows ke peeche peeche. | $n? $d, $m min on foot. It starts $s, just follow the orange arrows.
Aasaan hai. $n yahan se $d hai, $m minute. $s dekho, arrows wahin se hain. | Easy. $n is $d from here, $m min. Look $s, the arrows begin there.
$n, haan. $d, $m minute. $s se jao, arrows follow karo. | $n, yes. $d, $m min. It starts $s, follow the arrows.`),
  guard: rows(`
$n? $d hai, chalke $m minute. $s se jaiye, orange arrows dikhenge. | $n? It is $d, $m min on foot. Start $s, you will see orange arrows.
Haan ji, $n. $s se seedha arrows pakad lijiye. $d, $m minute. | Yes, $n. Take the arrows $s. $d, $m min.
~mr Ho, $n. $s bagha, arrows aahet. $d, $m minute. | Yes, $n. Look $s, there are arrows. $d, $m min.`),
  prof: rows(`
$n? $d, about $m minute. $s se arrows hain, follow kijiye. | $n? $d, about $m min. The arrows start $s, please follow them.`),
  side: {
    hi: ['saamne', 'left', 'right', 'peeche'],
    mr: ['samor', 'davikade', 'ujvikade', 'maage'],
    en: ['straight ahead', 'to your left', 'to your right', 'behind you'],
  },
  far: rows(`
Door hai, cycle le lo. | It is far, take a cycle.
@7-22 Ya phir buggy ka wait karo. | Or wait for the buggy.
Paani saath le lena. | Take some water along.`),
  here: rows(`
$n? Uske saamne hi toh khade ho. | $n? You are standing right in front of it.
Yahi toh hai $n! | This is it, $n!`),
  none: rows(`
Yeh naam pehli baar suna. Koi aur naam batao? | I have never heard that name. Try another one?
Pata nahi yeh kahan hai. H12, SAC, library, aisa kuch bolo. | I do not know where that is. Say something like H12, SAC, library.`),
  way: rows(`
Haan, kahan jaana hai? | Sure, where do you want to go?
Bolo, kahan? Hostel, dept, gate? | Tell me, where? A hostel, a department, a gate?`),
  wayp: rows(`
Haan, kahan jaana hai? | Yes, where do you want to go?
Boliye, kahan? Hostel, dept, gate? | Tell me, where? A hostel, a department, a gate?`),
  nonep: rows(`
Yeh naam maine nahi suna. Koi aur naam bataiye? | I have not heard that name. Could you try another?
Yeh kahan hai, pata nahi. H12, SAC, library, aisa kuch boliye. | I do not know where that is. Say something like H12, SAC, library.`),
  lost: rows(`
Tum %place ke paas ho. Yahan sab das minute door hai, bas chalte raho. | You are near %place. Everything here is ten minutes away, just keep walking.`),
  mid: rows(`
Insti ke beech mein. Idhar udhar sab das minute door hai. | In the middle of insti. Everything is ten minutes away from here.`),
  mess: rows(`
Sach bolun? Mess. | Honestly? The mess.`),
  near: rows(`
%food yahin hai, saamne. Khushboo nahi aa rahi? | %food is right here. Can you not smell it?
Yahin! %food. Do kadam aur. | Right here! %food. Two more steps.`),
};
// cleaners and gardeners (who:'staff', or a.job in folk.js)
export const STAFF = role('Campus staff', {
  topics: ['work', ...W, 'home'],
  ask: {
    work: Q('work', 'Kaam kaisa chal raha hai? | How is the work going?', /kaam|work|busy|jhaadu|garden|ped|paudh/i),
    home: Q('home', 'Aap kahan se hain? | Where are you from?', /kahan? se|\bhome\b|ghar|gaon|from/i),
  },
  greet: block(`
Namaskar! Kay havay? | Hello! What do you need?
Haan bolo beta. | Yes, tell me.
Namaste. Zara side se, geela hai. | Hello. Keep to the side, it is wet.
@5-8
Good morning. Itni subah? Achhi baat hai. | Good morning. So early? That is good.
@rain
Paus aala ki kaam double. | When it rains the work doubles.
`),
  other: block(`
Mala nahi mahit. | I do not know.
Yeh office mein poochho. | Ask that in the office.
`),
  bye: block(`
Chala, kaam baaki hai. | Okay, there is work left.
Theek hai, sambhal ke. | All right, take care.
`),
  hurt: block(`
Aisa nahi karte. Supervisor ko {bolunga|bolungi}. | One does not do that. I will tell the supervisor.
`),
  again: block(`
Phir aa gaye? Bolo. | Back again? Tell me.
`),
  a: {
    work: block(`
Subah saat baje se. Patte girte hain, main uthat{a|i} hoon, phir girte hain. | Since seven in the morning. The leaves fall, I pick them up, they fall again.
Aadha ho gaya. Baaki aadhe pe abhi koi chal ke gaya. | Half is done. Somebody just walked over the other half.
Achha hai. Yahan subah chidiyon ki awaaz aati hai, traffic ki nahi. | It is good. Here you hear birds in the morning, not traffic.
`),
    home: block(`
Paas mein hi, Powai. Paidal aat{a|i} hoon. | Close by, in Powai. I come on foot.
Gaon Satara ke paas hai. Diwali mein {jaata|jaati} hoon. | My village is near Satara. I go there at Diwali.
`),
  },
});
export const DO = {
  staff: STAFF,
  s: STUDENT,
  j: JOG,
  p: PROF,
  cook: COOK,
  guard: GUARD,
  k: KID,
  star: STAR,
  driver: DRIVER,
  visitor: VISITOR,
};
