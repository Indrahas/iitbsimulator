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
@8-17.5 Attendance ho gayi kya? | Has attendance been taken?
@7-22 Tum-tum aayi kya? | Is the tum-tum here yet?
@7.5-21 Late ho {gaya|gayi} yaar. | I am late.
@7.5-22 Mess ya canteen? | Mess or canteen?
Submission kab tak hai? | When is it due?
Tut kiya tune? | Did you do the tutorial?
Kal quiz hai kya? | Is there a quiz tomorrow?
Chai peeni hai? | Want some tea?
Slides upload hui kya? | Are the slides up?
Charger hai kisi ke paas? | Does anybody have a charger?
Main paanch minute mein aa {raha|rahi} hoon. | I will be there in five minutes.
Mera slot clash ho raha hai. | Two of my courses clash.
@8-24 Library mein seat milegi? | Will there be a seat in the library?
ID card room pe reh gaya yaar. | I left my ID card in my room.
Webmail dekha? | Did you check your mail?
@7-23 Buggy full thi, paidal aa {gaya|gayi}. | The buggy was full, so I walked.
@16-4 Maggi hai kisi ke paas? | Does anybody have Maggi?
@8-22 Quiz postpone ho gaya. | The quiz got postponed.
Neend aa rahi hai yaar. | I am sleepy.
@6-22,dry Lake chalein? | Shall we go to the lake?
@21-4 Main so {raha|rahi} hoon, kal milte hain. | I am going to sleep, see you tomorrow.
Thoda sa kaam bacha hai. | There is a little work left.
Cycle kahan lagayi thi maine? | Where did I park my cycle?
Raat ko call kar{ta|ti} hoon. | I will call you tonight.
Tu nikal, main aat{a|i} hoon. | You go ahead, I am coming.
@h8
@8.4-8.8 Chal jaldi, 8:30 ho raha hai. | Come on, it is almost 8:30.
@8.6-9.5 Breakfast nahi kiya aaj. | I had no breakfast today.
@8.4-9.5 Alarm baja hi nahi. | My alarm did not ring.
Kaunse room mein hai class? | Which room is the class in?
@noon
Mess mein kya hai aaj? | What is there in the mess today?
Khana kha liya? | Have you eaten?
Line lambi hai, canteen chalein? | The queue is long, shall we go to the canteen?
@12-13.9 Do baje lab hai. | I have a lab at two.
@eve
SAC jaa {raha|rahi} hoon, aayega koi? | I am going to SAC, is anybody coming?
@dry Lake side chalein? | Shall we walk by the lake?
@17-18 Practice chhe baje hai na? | Practice is at six, right?
@dry Football ke liye kitne log hain? | How many are we for football?
@late
Canteen khuli hai abhi? | Is the canteen still open?
Assignment ho gaya tera? | Is your assignment done?
Kal subah uthna hai yaar. | I have to get up in the morning.
@rain
Chhaata laya hai kya? | Did you bring an umbrella?
Joote poore geele ho gaye. | My shoes are soaked.
Ruk ja, thodi kam hone de. | Wait, let it slow down.
@7-22 Buggy chal rahi hai kya? | Is the buggy running?
@end
Syllabus kahan tak hai? | How far does the syllabus go?
Past papers hain kisi ke paas? | Does anybody have old papers?
Library full hai. | The library is full.
Kitne paper bache hain tere? | How many exams do you have left?
@mid
Seating plan aaya kya? | Is the seating plan out?
@place
Shortlist aayi kya? | Is the shortlist out?
Tie baandhna aata hai? | Do you know how to tie a tie?
Interview kitne baje hai? | What time is the interview?
@intern
Test Saturday ko hai na? | The test is on Saturday, right?
Resume dekh lega ek baar? | Will you look at my resume once?
@fest
@14-23 Sound check chal raha hai. | They are doing the sound check.
@9-21 Pass mil gaya kya? | Did you get a pass?
@y0
@fresh,8-17 LH 101 kidhar hai? | Which way is LH 101?
@fresh,8-20 Orientation kitne baje hai? | What time is the orientation?
@y3
@spring Farewell kab hai? | When is the farewell?
@y5
Guide se baat hui? | Did you talk to your guide?
Paper ka review aa gaya. | The reviews of my paper are in.
@mr
Chala, ushir zala. | Come on, it is late.
Chaha gheu ya ka? | Shall we have tea?
Udya submission aahe na? | The submission is tomorrow, right?
@lib
Socket wali seat hai kya? | Is there a seat with a socket?
Dheere bol. | Speak softly.
@lhc
@7.5-18 LC hai ya LH? | Is it LC or LH?
@7.5-18 Peeche baithte hain. | Let us sit at the back.
@sac
Ek baar aur karte hain. | Let us do it once more.
Music room khaali hai kya? | Is the music room free?
@hostel
Lift band hai kya? | Is the lift not working?
Washing machine khaali hai? | Is a washing machine free?
@dept
@8-18 Lab manual hai kya tere paas? | Do you have the lab manual?
@9-19 Sir cabin mein hain kya? | Is the prof in the office?
@lake
@6-19 Magarmach dikha kya? | Did you see the crocodile?
@pool
@6-22 Paani thanda hai kya? | Is the water cold?
`),
  en: block(`
@12-14 %eat Mess is still open. | %=eat
@8-17 Is attendance over?
Did the slides come?
Quiz is next week, no?
I will come in five minutes.
I am just going to call home.
%ok, let us go. | %=ok
@12-15 There is sambar today. %good. | %=good
@rain
Did you bring an umbrella?
@late
Is the night canteen open?
@end
How many exams do you have left?
`),
  p: block(`
@6-12 Good morning.
Hmm, theek hai. Kal dekhte hain. | All right. Let us look at it tomorrow.
Friday tak submit kar dijiye. | Please submit it by Friday.
Office hours chaar baje hain. | Office hours are at four.
@8-20 Meeting kitne baje hai? | What time is the meeting?
@8-18 Projector chal raha hai kya? | Is the projector working?
Mail kar dijiye mujhe. | Please send me a mail.
@end
Seating plan notice board pe hai. | The seating plan is on the notice board.
`),
  j: block(`
Do round aur. | Two more rounds.
@5-11 Morning!
Left se, left se. | On your left.
Ek minute ruk. | Wait a minute.
Paani hai kya? | Do you have water?
Dheere, dheere. | Slowly.
`),
  guard: block(`
ID card dikhaiye. | Your ID card, please.
Namaskar.
Thamba. ID? | Wait. ID?
Entry kar dijiye. | Please sign the register.
Cycle stand pe lagaiye. | Park the cycle in the stand.
Side se, side se. | Keep to the side.
Kay mhantay? | How are things?
Aage badhiye. | Move along, please.
@rain
Andar aa jaiye. | Come inside.
@late
ID card dikhaiye, der ho gayi hai. | Your ID card please, it is late.
`),
  cook: block(`
Next!
Do minute. | Two minutes.
Chai, chai! | Tea, tea!
Token number?
Parcel ya yahin? | Take away or here?
UPI kar do. | Pay by UPI.
Ek vada pav, do cutting! | One vada pav, two half teas!
Chhutta hai kya? | Do you have change?
Bolo, kya du? | What will you have?
@7-11 Poha khatam, upma hai. | Poha is over, there is upma.
Cheese Maggi kiski hai? | Whose is the cheese Maggi?
@rain
Pakode garam hain. | The pakoras are hot.
`),
  k: block(`
Pakad ke dikhao! | Catch me!
Tu out hai! | You are out!
Didi, dekho! | Sister, look!
Meri baari! | My turn!
Cheating mat kar! | No cheating!
`),
  staff: block(`
Zara side se. | Keep to the side, please.
Geela hai, sambhal ke. | It is wet, careful.
Udhar ka ho gaya? | Is that side done?
`),
  driver: block(`
Baithiye, baithiye. | Sit down, sit down.
Aage jagah hai. | There is room in front.
`),
  visitor: block(`
@6.5-18.5 Kitna hara hai yahan. | How green it is here.
@6.5-18.5 Ek photo le lo. | Take a photo.
@!hostel Hostel kis taraf hai? | Which way is the hostel?
Thoda baith jaate hain. | Let us sit for a bit.
`),
  star: block(`
Stage kis taraf hai? | Which way is the stage?
Kitna bada campus hai! | What a big campus!
Sound check hua? | Is the sound check done?
@6.5-18.5 Kitne ped hain yahan! | So many trees here!
`),
};

// ---- what friends say to each other while you listen in; the turns go round the group
export const CHATTER = scenes(`
Ghar pe bataya CPI ka? | Did you tell them about your CPI at home?
Haan, kal raat. | Yes, last night.
Kya bole? | What did they say?
Papa chup the. Phir poochha khaana theek mil raha hai na. | Papa was quiet. Then he asked if I was getting proper food.
Bas? | That is all?
Bas. Maine aadha ghanta socha tha kya {bolunga|bolungi}. | That is all. I had spent half an hour thinking what to say.

@13-24 Tu sach mein masters [karega|karegi]? | Are you really going to do a master's?
Mann toh hai. Loan ka dekhna padega. | I want to. I have to see about the loan.
Pehle do saal job kar le. | Work for two years first.
Phir wapas padhne ka mann rahega? | Will I still want to study after that?
Pata nahi. Mere cousin ka raha. | I do not know. My cousin did.

Usne branch change ka form bhar diya. | He filled in the branch change form.
Achha? Usne toh bola tha nahi karega. | Really? He said he would not.
Ghar se phone aaya tha. | He got a call from home.
Aur woh khud kya chahta hai? | And what does he want himself?
Yeh maine poochha. Usne topic badal diya. | I asked him that. He changed the subject.

@17-24 Tu aaj kal dinner pe nahi [dikhta|dikhti]. | I do not see you at dinner these days.
Lab se late {aata|aati} hoon. | I get back late from the lab.
Bol [deta|deti], plate rakh dete. | You could have said, we would keep a plate.
Roz roz kya bolun. | I did not want to ask every day.
Roz nahi, ek baar bol de. | Not every day, just once.

Farewell ke baad sab alag ho jayenge. | After the farewell we will all be in different places.
Call karte rahenge. | We will keep calling.
Pichhle batch ne bhi yahi bola tha. | The last batch said that too.
Toh? Karte hain woh? | And? Do they?
Do teen log. Baaki birthday pe. | Two or three do. The rest on birthdays.

@19-24 Guide ko bata diya result galat tha. | I told my guide the result was wrong.
Gussa hue? | Were they angry?
Nahi. Bole, do mahine pehle batana tha. | No. They said I should have told them two months ago.
Woh toh sahi hai. | That is fair.
Haan. Ab phir se shuru karna hai. | Yes. Now I start again.

Assignment shuru kiya? | Did you start the assignment?
Nahi yaar. Tune? | No. You?
Do question ho gaye. | I have done two questions.
Dikha dena baad mein. | Show me later.

Notes hain tere paas? | Do you have the notes?
Haan, bhej{ta|ti} hoon. | Yes, I will send them.
Thanks yaar. | Thanks.

@10-22 Hiranandani chalein? | Shall we go to Hiranandani?
Kab? | When?
Saat baje? | At seven?
Theek hai. | All right.

@13-24 Aaj mess mein paneer tha. | There was paneer in the mess today.
Achha tha? | Was it good?
Theek tha. | It was all right.

Paper kaisa gaya? | How did the exam go?
Theek. Last wala nahi hua. | All right. I could not do the last one.
Kisi se nahi hua woh. | Nobody could.

Meri cycle nahi mil rahi. | I cannot find my cycle.
Kahan lagayi thi? | Where did you park it?
Library ke paas, shayad. | Near the library, I think.
Chal, dekhte hain. | Come, let us look.

@10-24 Class mein kya hua aaj? | What happened in class today?
Naya chapter shuru kiya. | They started a new chapter.
Attendance li? | Did they take attendance?
Haan. | Yes.
Arre yaar. | Oh no.

@8-18 Attendance kitni hai teri? | What is your attendance?
Unyasi. | Seventy-nine.
Assi chahiye na? | You need eighty, no?
Haan, isliye aaj {aaya|aayi}. | Yes, that is why I came today.

Intern lag gayi teri? | Did you get the internship?
Haan, kal mail aaya. | Yes, the mail came yesterday.
Congrats! Treat kab? | Congrats! When is the treat?
Weekend pe. | On the weekend.

Kapde dhone hain. Machine khaali hai? | I have to wash clothes. Is a machine free?
Nahi, line hai. | No, there is a queue.
Raat ko kar{ta|ti} hoon phir. | I will do it at night then.

Roommate kahan hai tera? | Where is your roommate?
Library mein. | In the library.
Call kar na, dinner ke liye. | Call them, for dinner.

Yeh course kaisa hai? | How is this course?
Achha hai, par assignments bahut hain. | Good, but there are lots of assignments.
Grading?
Theek hai. | All right.

Elective kaunsa liya? | Which elective did you take?
Psychology.
Seat thi? | Were there seats?
Haan, abhi bhi hai. | Yes, there still are.

@!sun Weekend pe kya kar [raha|rahi] hai? | What are you doing on the weekend?
Kuch nahi. Tu? | Nothing. You?
Trek ka plan hai. Chalega koi? | We are planning a trek. Want to come?
Kitne baje nikalna hai? | What time do we leave?

Presentation kab hai? | When is the presentation?
Kal do baje. | Tomorrow at two.
Slides ho gayi? | Are the slides done?
Aadhi. | Half.

Ghar kab jaa [raha|rahi] hai? | When are you going home?
Friday ki train hai. | I have a train on Friday.
Wapas? | And back?
Agle Wednesday. | Next Wednesday.
@h8
@8-8.6 8:30 mein aa [raha|rahi] hai? | Coming to the 8:30?
Haan, ruk, bag le loon. | Yes, wait, let me get my bag.
Jaldi kar. | Be quick.

Breakfast kiya? | Did you have breakfast?
Nahi, time nahi tha. | No, there was no time.
Class ke baad canteen chalte hain. | Let us go to the canteen after class.
@noon
Mess mein kya hai? | What is there in the mess?
Rajma chawal. | Rajma and rice.
Chal phir. | Let us go then.

@12-13.5 Do baje lab hai na? | We have lab at two, right?
Haan. Lab coat le lena. | Yes. Bring your lab coat.
@eve
@dry Football khelne chalein? | Shall we go and play football?
Kitne log hain? | How many are we?
Das. | Ten.
Aa {raha|rahi} hoon, joote pehen loon. | Coming, let me put on my shoes.

@17-19 Chai? | Tea?
Haan, chal. | Yes, come.
@late
@23-3 Bhook lagi hai. | I am hungry.
Canteen khuli hogi. | The canteen should be open.
Chal, Maggi kha ke aate hain. | Come, let us have Maggi.

Soya nahi abhi tak? | Still not asleep?
Submission hai subah. | I have something due in the morning.
Kitna bacha hai? | How much is left?
Ek ghanta aur. | One more hour.
@rain
Chhaata hai? | Do you have an umbrella?
Ek hi hai, aa jaa. | Only one, come under.

@8-17 Class chalein? | Shall we go to class?
Thodi kam ho jaye, phir. | When it slows down a bit.
@end
Kitna bacha hai? | How much is left?
Do chapter. | Two chapters.
Kal paper kitne baje hai? | What time is the exam tomorrow?
Saadhe nau. | Half past nine.

Past paper hai? | Do you have the old paper?
Haan, drive pe hai. | Yes, it is on the drive.
Link bhej de. | Send me the link.
@mid
Midsem kitne ka hai? | How much does the midsem count?
Pachees. | Twenty-five.
Theek hai phir. | That is fine then.
@place
Interview kaisa gaya? | How was the interview?
Theek tha. Do round hue. | All right. There were two rounds.
Result kab? | When is the result?
Aaj raat tak bola hai. | By tonight, they said.
@intern
Test kaisa gaya? | How was the test?
Teen mein se do hue. | I did two out of three.
Achha hai yaar. | That is good.
@fest
Dost aa rahe hain kal. | My friends are coming tomorrow.
Kitne? | How many?
Chaar. Gadda hai extra? | Four. Do you have a spare mattress?
Ek hai. | I have one.
@y0,fresh
Kaunsi branch? | Which branch?
Civil. Teri? | Civil. Yours?
Chemical.
Hostel mein kaunsa floor? | Which floor in the hostel?

LHC kidhar hai? | Which way is LHC?
Seedha, shayad. | Straight, I think.
Map dekh le ek baar. | Check the map once.
@lib
@9-24 Yahan koi baitha hai? | Is anybody sitting here?
Haan, bas aa raha hai. | Yes, they will be right back.
Okay. | Okay.
@lhc
@7.5-18 Aaj kaunsa room hai? | Which room is it today?
Kal wala hi. | The same as yesterday.
@lake
@dry Achha lagta hai yahan. | It is nice here.
Haan. Roz aana chahiye. | Yes. We should come daily.
@sac
Ek baar aur karte hain. | Let us do it once more.
Beech wala part theek nahi hai. | The middle part is not right.
Haan, wahin se shuru kar. | Yes, start from there.
@dept
@9-19 Sir hain cabin mein? | Is the prof in the office?
Nahi, meeting mein hain. | No, in a meeting.
Kab tak aayenge? | Until when?
Chaar baje bola hai. | Four, they said.
@hostel
Bandar aaya tha room mein. | A monkey came into my room.
Kya le gaya? | What did it take?
Biscuit ka packet. | A packet of biscuits.
Khidki band rakha kar. | Keep the window shut.

Lift chal rahi hai? | Is the lift working?
Haan, theek ho gayi. | Yes, it is fixed.
@visit
@!hostel Hostel kis taraf hai? | Which way is the hostel?
Usne bola tha seedha. | He said straight ahead.
Phone kar lo ek baar. | Call him once.

@mb,6.5-18.5 Main Building ke saath ek photo le lo. | Take a photo with the Main Building.
Ruko, sab aa jao. | Wait, everybody come in.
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
p:Haan, boliye. | Yes, tell me.
s:Yeh step kaise aaya? | How did you get this step?
p:Upar wali equation se. Dikhaiye. | From the equation above. Show me.

s:[Sir|Ma’am], quiz ke marks kab aayenge? | When will we get the quiz marks?
p:Is hafte. | This week.
s:Okay, thank you. | Okay, thank you.

s:[Sir|Ma’am], extension mil sakta hai? | Could we have an extension?
p:Kitne din? | How many days?
s:Do din. | Two days.
p:Friday tak de dijiye. | Give it by Friday.

p:Report padhi maine. | I read your report.
s:Kaisi hai, [sir|ma’am]? | How is it?
p:Theek hai. Section teen dobara likhiye. | It is fine. Rewrite section three.

s:Project ke liye baat karni thi. | I wanted to talk about a project.
p:Kal gyarah baje aa jaiye. | Come tomorrow at eleven.
s:Ji, [sir|ma’am]. | Yes.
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
Yeh SOM Well hai. Sab yahin baithte hain. | This is the SOM Well. Everybody sits here.
"Well pe mil" bolte hain, matlab yahi. | When people say "meet at the Well", they mean this.
Batch photo in hi seedhiyon pe hoti hai. | Batch photos are taken on these steps.`,
  /School of Management|SOM/,
  `
Yeh SOM hai, School of Management. Neeche se seedha nikal sakte ho. | This is SOM, the School of Management. You can walk straight through below.
SOM. Bagal mein Well hai. | SOM. The Well is next to it.`,
  /Cafe .92|Café .92/,
  `
Cafe 92, chhat ke upar. Coffee mil jaati hai. | Cafe 92, up on the roof. You can get coffee.
Yahan se Main Building upar hi upar jaa sakte ho. | From here you can go to the Main Building without coming down.`,
  /Saxena|PCSA/,
  `
Yeh PCSA hai, purana Lecture Theatre. Kaafi log LT hi bolte hain. | This is PCSA, the old Lecture Theatre. Many people still call it LT.
Talks aur bade lectures yahan hote hain. | Talks and big lectures are held here.`,
  /Main Building/,
  `
Yeh Main Building hai, sab MB bolte hain. | This is the Main Building, everybody calls it MB.
Accounts aur academic office yahin hain. | The accounts and academic offices are here.`,
  /Lecture Hall/,
  `
Yeh LHC hai, Lecture Hall Complex. Zyada tar classes yahin hoti hain. | This is LHC, the Lecture Hall Complex. Most classes are here.
Upar se dono complex jude hue hain. | The two blocks are joined upstairs.
AC tez hota hai, jacket le aana. | The AC is strong, bring a jacket.`,
  /Infinity|Infinite/,
  `
Yeh Infinite Corridor hai. Saare depts isse jude hain. | This is the Infinite Corridor. It connects the departments.
Baarish mein sab yahin se jaate hain. | When it rains everybody goes through here.`,
  /Library/,
  `
Central Library. Exam time pe seat nahi milti. | The Central Library. In exam time you do not get a seat.
Library hai. ID card lagta hai andar. | This is the library. You need the ID card inside.`,
  /Convocation/,
  `
Yeh Convo hai, Convocation Hall. Orientation bhi yahin hoti hai. | This is Convo, the Convocation Hall. Orientation is here too.
InSync ka dance show yahin hota hai. | The InSync dance show is held here.`,
  /Gaitonde/,
  `
GG building, Girish Gaitonde. Neeche khuli jagah hai, log baithte hain. | The GG building, Girish Gaitonde. It is open below, people sit there.`,
  /Electrical/,
  `
Yeh Electrical hai. Saamne GG building hai. | This is Electrical. The GG building is opposite.`,
  /KReSIT|Computer|Kanwal|CSE/,
  `
KReSIT, CSE wale yahan baithte hain. | KReSIT, the CSE people are here.
Bahar jo globes hain, wahin milte hain sab. | People meet at the globes outside.`,
  /Open Air Theatre|OAT/,
  `
OAT, Open Air Theatre. PAF yahin hota hai. | The OAT, Open Air Theatre. PAF happens here.
Shaam ko log aise hi baithne aate hain. | In the evening people just come here to sit.`,
  /Activity Centre|SAC/,
  `
SAC. Music, dance, TT, sab yahin hota hai. | SAC. Music, dance and table tennis are all here.
Raat ko practice chalti hai yahan. | There is practice here at night.`,
  /Swimming|Pool/i,
  `
Swimming pool. Entry gate se hai. | The swimming pool. You enter by the gate.`,
  /Gymkhana|Pitch|field|Ground|Court|Track/i,
  `
Gymkhana. Shaam ko cricket aur football hota hai. | The gymkhana. There is cricket and football in the evening.
GC ke matches yahin hote hain. | The GC matches are played here.`,
  /Hospital/,
  `
Campus ka hospital. Students ke liye free hai, ID card lagta hai. | The campus hospital. It is free for students, you need the ID card.`,
  /Victor|VMCC/,
  `
VMCC. Conferences aur talks yahan hote hain. | VMCC. Conferences and talks are held here.`,
  /ASPIRE|Research Park/,
  `
ASPIRE, Research Park. Startups aur companies ke office hain. | ASPIRE, the Research Park. Start-ups and companies have offices here.`,
  /Boat/,
  `
Boathouse. Yahan baithna achha lagta hai. | The boathouse. It is nice to sit here.`,
  /Powai|Lake|Drain Wall/,
  `
Powai Lake. Shaam ko sunset achha dikhta hai. | Powai Lake. The sunset is nice from here.
Magarmach hai lake mein, kinare se door rehna. | There is a crocodile in the lake, keep away from the edge.`,
  /Sameer/,
  `
Sameer Hill. Upar se campus aur lake dono dikhte hain. | Sameer Hill. From the top you see the campus and the lake.`,
  /Gulmohar/,
  `
Gulmohar. Treat dene sab yahin aate hain. | Gulmohar. People come here for treats.
Isi building mein Book World aur Canara Bank bhi hai. | Book World and Canara Bank are in this building too.`,
  /Shack|Chaayos/,
  `
Shack. Chai ke liye achhi jagah hai. | The Shack. A good place for tea.`,
  /Hostel 1\b/,
  `
H1. Isko Queen of the Campus bolte hain. | H1. They call it Queen of the Campus.
Domino’s bilkul paas mein hai. | Domino’s is right next door.`,
  /Hostel 2\b/,
  `
Yeh Hostel 2 hai. | This is Hostel 2.`,
  /Hostel 3\b/,
  `
Hostel 3. Cycle repair paas mein hai. | Hostel 3. There is a cycle repair shop close by.`,
  /Hostel 4\b/,
  `
H4, isko Madhouse bolte hain. | H4, they call it the Madhouse.
Road painting isi sadak pe hoti hai. | Road painting is done on this road.`,
  /Hostel 5\b/,
  `
H5. Reading room achha hai yahan ka. | H5. It has a good reading room.`,
  /Hostel 6\b/,
  `
H6, Vikings. Board pe bhi likha hai. | H6, the Vikings. It is on the board too.`,
  /Hostel 7\b/,
  `
H7. Isko Lady of the Lake bolte hain. | H7. They call it Lady of the Lake.`,
  /Hostel 9\b/,
  `
H9. Pluto bhi bolte hain isko. | H9. It is also called Pluto.`,
  /Hostel 10/,
  `
H10, girls hostel hai. Milna ho toh register mein likhna padta hai. | H10, it is a women's hostel. To visit you sign the register.`,
  /Hostel 11/,
  `
H11, girls hostel. Register mein naam likhna padega. | H11, a women's hostel. You will have to sign the register.`,
  /Hostel 13/,
  `
H13. Lounge upar bridge pe hai. | H13. The lounge is up on the bridge.`,
  /Hostel (12|14)/,
  `
H12, 13 aur 14 ek jaise dikhte hain. Mess common hai. | H12, 13 and 14 look the same. They share a mess.
Zyada tar PG log rehte hain yahan. | Mostly postgraduates live here.`,
  /Hostel (15|16)/,
  `
H15 aur H16. Freshies yahin rehte hain. | H15 and H16. The first-years live here.`,
  /Tansa/,
  `
Tansa House, H4 ke paas. Snack centre bhi hai. | Tansa House, near H4. There is a snack centre too.`,
  /Hostel/,
  `
Yeh hostel area hai. | This is the hostel area.
Hostel hai. Mess neeche hota hai zyada tar. | It is a hostel. The mess is mostly on the ground floor.`,
  /Market Gate|YP/,
  `
YP gate, Market Gate bhi bolte hain. Bahar dukaanein hain. | YP gate, also called Market Gate. There are shops outside.
Cycle theek karwani ho toh yahin paas mein hai. | If your cycle needs repair, there is a place near here.`,
  /Gate/,
  `
Yeh gate hai. ID card dikhana padta hai. | This is the gate. You have to show your ID card.`,
  /Kendriya|Campus School/,
  `
Yeh school hai. Chhutti ke time bheed hoti hai. | This is a school. It gets crowded when it closes.`,
  /IDC/,
  `
IDC, design school hai. | IDC, the design school.`,
  /Physics|Chem|Bio|Aero|Energy|Metall|Mechan|Civil|Math|Earth|Lab|Science/,
  `
Yeh dept area hai. Labs dopahar ko hoti hain. | This is the department area. Labs are in the afternoon.
Classes aur labs hain yahan. | There are classrooms and labs here.`,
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
  secret: Q(
    'secret',
    'Yahan dekhne layak kya hai? | What is worth seeing here?',
    /worth|to see|kya dekh|dekhne|secret|raa?z\b|story|rumou?r|gossip|kahani|kuch.*batao/i,
  ),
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
    'sleep',
    'home',
    'tumtum',
    'cycle',
    'plan',
    'rain',
    'prof',
  ],
  greet: block(`
Haan, bolo? | Yes?
Hi! Kya hua? | Hi! What is it?
Haan bolo, kuch chahiye? | Yes, do you need something?
Hey. Kisi ko dhoondh rahe ho? | Hey. Are you looking for somebody?
Hi. Naye ho yahan? | Hi. Are you new here?
Ek second... haan, bolo. | One second... yes, tell me.
Hi! Kahan jaana hai? | Hi! Where do you want to go?
@7-22 Hi. Tum-tum ka wait kar {raha|rahi} hoon, bolo. | Hi. I am waiting for the tum-tum, tell me.
@9-16 Hi! Thodi der mein lab hai, bolo. | Hi! I have a lab in a bit, tell me.
@h8
@8-8.6 Haan? 8:30 ki class hai, thoda jaldi. | Yes? I have an 8:30 class, so quickly please.
Good morning. Abhi {utha|uthi} hoon. Bolo. | Good morning. I just got up. Tell me.
@noon
Hi. Lunch ke liye jaa {raha|rahi} hoon. Tumne khaya? | Hi. I am going for lunch. Have you eaten?
@eve
Hi! Class khatam, ab free hoon. Bolo. | Hi! Classes are over, I am free now. Tell me.
@dry Hi. Lake ki taraf jaa {raha tha|rahi thi}. | Hi. I was going towards the lake.
@late
Haan? Itni raat ko kya hua? | Yes? What is it, so late?
Hi. Neend nahi aa rahi kya? | Hi. Cannot sleep?
@rain
Andar aa jao, bheeg jaoge. | Come inside, you will get wet.
Hi. Chhaata nahi hai kya? | Hi. No umbrella?
@end
Hi. Exam chal rahe hain, thoda thak {gaya|gayi} hoon. Bolo. | Hi. It is exam time, I am a bit tired. Tell me.
@mid
Hi. Midsem hai kal. Bolo? | Hi. I have a midsem tomorrow. Yes?
@place
Hi. Interview se aa {raha|rahi} hoon. Bolo. | Hi. I am just back from an interview. Tell me.
@fest
Hi! Moodi ke liye aaye ho? | Hi! Are you here for Mood Indigo?
@y0
@fresh Hi! Main bhi nay{a|i} hoon yahan. | Hi! I am new here too.
@y5
Hi. Lab se break pe hoon, bolo. | Hi. I am on a break from the lab, tell me.
@mr
Namaskar! Kay mhantay? | Hello! How is everything?
Haan, bola. Kay pahije? | Yes, tell me. What do you need?
@lib
Hi. Thoda dheere, library hai. | Hi. Softly please, this is the library.
@lhc
@7.5-18 Hi. Class dhoondh rahe ho? Room number kya hai? | Hi. Looking for a class? What is the room number?
@sac
@10-3 Hi! Practice shuru hone wali hai, bolo. | Hi! Practice is about to start, tell me.
@hostel
@8-23 Kisse milna hai? Room number pata hai? | Whom do you want to see? Do you know the room number?
`),
  again: block(`
Hey, phir mil gaye. | Hey, we meet again.
Haan, bolo? | Yes?
Mil gaya jo dhoondh rahe the? | Did you find what you were looking for?
Arre hi! Kya hua? | Oh hi! What is it?
Wapas? Bolo. | Back? Tell me.
`),
  bye: block(`
Chalo, milte hain. | Okay, see you.
Okay, bye! | Okay, bye!
Theek hai, main nikal{ta|ti} hoon. | All right, I am off.
Chal, baad mein milte hain. | See you later.
@8-17 Chalo, class hai meri. | Okay, I have a class.
@late
Good night.
@mr
Chala, bhetu nantar. | Okay, we will meet later.
@end
Chalo, padhna hai. Bye. | Okay, I have to study. Bye.
`),
  other: block(`
Pata nahi yaar. | No idea.
Yeh mujhe nahi pata, sorry. | I do not know that, sorry.
Hmm, kisi senior se poochh lo. | Hmm, ask a senior.
Samajh nahi aaya, phir se bolo? | I did not get that, say it again?
Matlab? | Meaning?
Sure nahi hoon. | I am not sure.
`),
  hurt: block(`
Oye! Kya kar rahe ho? | Hey! What are you doing?
Maara kyun mujhe? | Why did you hit me?
Pehle sorry bolo. | Say sorry first.
Door raho yaar. | Stay away from me.
Mujhe baat nahi karni tumse. | I do not want to talk to you.
`),
  a: {
    eat: block(`
Sabse paas %food hai, %m. | The nearest is %food, %m.
%food chale jao, %m hai. | Go to %food, it is %m.
%food, %m. Arrows follow karo. | %food, %m. Follow the arrows.
@late
%food, %m. Khula hoga shayad. | %food, %m. It should be open.
`),
    way: block(`
Haan, kahan jaana hai? | Sure, where do you want to go?
Bolo, kahan? | Tell me, where?
Haan, naam batao. | Sure, tell me the name.
`),
    study: block(`
%dept, %year. | %dept, %year.
%dept mein hoon, %year. Tum? | I am in %dept, %year. And you?
%dept. Achha chal raha hai abhi tak. | %dept. It is going well so far.
`),
    CSE: block(`
CSE. Is sem mein assignments bahut hain. | CSE. There are a lot of assignments this semester.
CSE. Zyada time KReSIT mein hi nikalta hai. | CSE. I spend most of my time in KReSIT.
`),
    Elec: block(`
Elec. Lab kaafi rehti hai. | Electrical. We have a lot of labs.
Electrical. GG ke saath wali building. | Electrical. The building next to GG.
`),
    Mech: block(`
Mech. Is sem mein workshop hai. | Mechanical. We have workshop this semester.
Mechanical. Thermo thoda mushkil lag raha hai. | Mechanical. I am finding thermo a bit hard.
`),
    Aero: block(`
Aero. Chhoti batch hai, sab ek doosre ko jaante hain. | Aero. It is a small batch, we all know each other.
Aerospace. Wind tunnel dekhne layak hai. | Aerospace. The wind tunnel is worth seeing.
`),
    Chemical: block(`
Chemical. Chemistry nahi, woh alag dept hai. | Chemical. Not chemistry, that is another department.
Chemical engineering. Lab reports bahut hain. | Chemical engineering. Lots of lab reports.
`),
    Civil: block(`
Civil. Abhi structures padh rahe hain. | Civil. We are doing structures now.
Civil. Survey ke liye campus mein ghoomna padta hai. | Civil. We walk around campus for surveying.
`),
    MEMS: block(`
MEMS, matlab metallurgy aur materials. | MEMS, that is metallurgy and materials.
MEMS. Furnace wali lab garam rehti hai. | MEMS. The furnace lab gets hot.
`),
    'Engineering Physics': block(`
Engineering Physics. Quantum chal raha hai abhi. | Engineering Physics. We are doing quantum now.
EP. Theory zyada hai, par mujhe pasand hai. | Engineering Physics. A lot of theory, but I like it.
`),
    Economics: block(`
Economics. Haan, IIT mein bhi hai. | Economics. Yes, IIT has it too.
Eco. Maths kaafi hai isme bhi. | Economics. There is a lot of maths in it too.
`),
    Maths: block(`
Maths. Zyada tar proofs hi hote hain. | Maths. It is mostly proofs.
Maths. Is sem mein analysis hai. | Maths. We have analysis this semester.
`),
    Chemistry: block(`
Chemistry. Hafte mein do din lab hai. | Chemistry. We have lab twice a week.
Chemistry. Organic theek hai, physical mushkil hai. | Chemistry. Organic is fine, physical is hard.
`),
    'Env. Science': block(`
Env. Science. Lake ke paani pe project kar {raha|rahi} hoon. | Environmental Science. I am doing a project on the lake water.
Environmental. Field work zyada hota hai. | Environmental. We do a lot of field work.
`),
    Energy: block(`
Energy. Solar pe kaam kar {raha|rahi} hoon. | Energy. I am working on solar.
Energy Science. Naya dept hai, achha hai. | Energy Science. It is a newer department, it is good.
`),
    'IDC Design': block(`
IDC, design. Project submission hai is hafte. | IDC, design. I have a project due this week.
Design. Studio mein hi rehte hain zyada tar. | Design. We are mostly in the studio.
`),
    hostel: block(`
Hostel %hostel. | Hostel %hostel.
H%hostel mein. Wing achhi hai. | In H%hostel. It is a good wing.
H%hostel. Room chhota hai, par theek hai. | H%hostel. The room is small, but it is fine.
@y0
H%hostel, saare freshies wahin hain. | H%hostel, all the first-years are there.
@y5
H%hostel. Kaafi saal ho gaye wahan. | H%hostel. I have been there for years.
`),
    mess: block(`
Theek hai. Sunday ko achha hota hai. | It is all right. Sundays are good.
Dal patli hoti hai, baaki theek hai. | The dal is thin, the rest is fine.
Aaj achha tha. Kal nahi tha. | It was good today. It was not yesterday.
Breakfast achha hota hai. Raat ko main canteen {jaata|jaati} hoon. | Breakfast is good. At night I go to the canteen.
Ghar jaisa nahi hai, par chal jaata hai. | Not like home, but it will do.
`),
    klass: block(`
Theek chal rahi hai. Ek do course heavy hain. | It is going all right. One or two courses are heavy.
Is hafte do quiz hain, usi ki padhai. | I have two quizzes this week, so I am studying for those.
Thoda peeche hoon, weekend pe karna padega. | I am a bit behind, I have to catch up on the weekend.
Achhi. Is sem ke profs achhe hain. | Well. The profs are good this semester.
Tut kal tak dena hai, abhi shuru karna hai. | The tutorial is due tomorrow, I still have to start.
@end
Endsem chal rahe hain. Do paper bache hain. | It is endsem time. Two exams left.
@mid
Midsem hain is hafte. Pehla theek gaya. | Midsems are this week. The first one went all right.
@y5
Coursework ho gaya, ab thesis pe kaam hai. | Coursework is done, now I work on my thesis.
`),
    attend: block(`
Assi percent chahiye. Meri abhi theek hai. | You need eighty per cent. Mine is fine for now.
Unyasi hai, ab koi class miss nahi kar {sakta|sakti}. | Seventy-nine. I cannot miss another class.
8:30 wali mein thodi kam hai. | A bit low in the 8:30 one.
Kam ho jaye toh DX lag jaata hai, isliye {jaata|jaati} hoon. | If it is too low you get a DX, so I go. That is the grade for short attendance.
`),
    fun: block(`
Shaam ko SAC jao, wahan kuch na kuch chalta rehta hai. | Go to SAC in the evening, there is always something on.
Lake side walk karte hain, phir chai. | We walk by the lake, then have tea.
Raat ko wing mein baith ke baatein. Bas. | We sit in the wing at night and talk. That is it.
Clubs hain kaafi: dance, music, drama, debate. | There are many clubs: dance, music, drama, debate.
Weekend pe Hiranandani chale jaate hain. | On weekends we go to Hiranandani.
@eve
@dry Ground pe football chal raha hoga abhi, chale jao. | There should be football on the ground now, go there.
`),
    tip: block(`
Cycle le lo, aana jaana aasaan ho jaata hai. | Get a cycle, it makes getting around easy.
Shuru mein zyada clubs mat lo. Ek do kaafi hain. | Do not join too many clubs at first. One or two are enough.
Seniors se poochh liya karo, sab help karte hain. | Ask the seniors, they all help.
Pehla quiz kharab jaye toh tension mat lena. | Do not worry if the first quiz goes badly.
Tuts time pe kar lo, exam mein kaam aate hain. | Do the tutorials on time, they help in the exam.
Class miss ho jaye toh kisi se notes le lena. | If you miss a class, get the notes from somebody.
`),
    animal: block(`
Bandar hote hain, khidki band rakhna. | There are monkeys, keep your window shut.
Gaay ghoomti rehti hai hostel ke paas. | There is a cow that walks around near the hostels.
@6-18 Leopard ka suna hai, maine dekha nahi kabhi. | I have heard about the leopard, I have never seen it.
Magarmach lake mein hai. Kinare se thoda door rehna. | There is a crocodile in the lake. Keep a little away from the edge.
Kutte bahut hain, par kuch karte nahi. | There are many dogs, but they do nothing.
`),
    secret: block(`
Shaam ko lake side jao, achha lagta hai. | Go to the lake side in the evening, it is nice.
Cafe 92 ki chhat pe jao, hawa achhi hai. | Go up to the roof of Cafe 92, there is a good breeze.
Library ke baad Convo, phir lake. Aadhe ghante mein ho jayega. | The library, then Convo, then the lake. It takes half an hour.
Infinite Corridor dekh lo, lamba hai kaafi. | See the Infinite Corridor, it is really long.
SOM Well pe baitho thodi der. | Sit at the SOM Well for a while.
`),
    lingo: block(`
"Junta" matlab sab log. | "Junta" means everybody.
"Scope" matlab chance nahi hai. "Aaj hoga? Scope." | "Scope" means there is no chance. "Will it happen today? Scope."
"Chamka?" matlab samajh aaya? | "Chamka?" means did you get it?
"Arbit" matlab kuch bhi, random. | "Arbit" means random.
"Lukkha" matlab khaali baithna. | "Lukkha" means sitting around doing nothing.
"Enthu" matlab josh. "Kaun hai enthu?" | "Enthu" means enthusiasm. "Who is up for it?"
"Fight maar" matlab achhe se koshish kar. | "Fight maar" means try hard.
"Sorry rahega" matlab nahi hoga. | "Sorry rahega" means it will not happen.
"Infi" matlab bahut saara. | "Infi" means a lot.
"Craxx" matlab bahut achha kiya. | "Craxx" means very well done.
"Fundae" matlab seniors ki advice. | "Fundae" means advice from seniors.
"Pain" matlab mushkil ya boring kaam. | "Pain" means something hard or boring.
"Kat gaya" matlab nuksaan ho gaya. | "Kat gaya" means you lost out.
Freshie, sophie, thirdie, fourthie. Pehle se chauthe saal tak. | Freshie, sophie, thirdie, fourthie. From first to fourth year.
`),
    intern: block(`
Abhi resume bana {raha|rahi} hoon. | I am working on my resume.
Tests Saturday ko hote hain zyada tar. | The tests are mostly on Saturdays.
Shortlist ka wait hai. | I am waiting for the shortlist.
Seniors se mock interview karwa lo, kaam aata hai. | Do a mock interview with a senior, it helps.
@place
Placement chal rahe hain. Kal interview hai mera. | Placements are on. I have an interview tomorrow.
@intern
Intern season hai. Ab tak teen test diye. | It is intern season. I have taken three tests so far.
@y0
Abhi toh pehla saal hai, socha nahi. | It is only my first year, I have not thought about it.
`),
    paf: block(`
PAF matlab Performing Arts Festival. Teen-chaar hostel milke ek show banate hain. | PAF is the Performing Arts Festival. Three or four hostels make one show together.
OAT mein hota hai. Zaroor dekhna. | It happens in the OAT. Do see it.
Main production mein {tha|thi}, set banate hain hum log. | I was in production, we build the sets.
`),
    gc: block(`
GC yaani General Championship. Hostels ke beech, sports se quiz tak. | GC is the General Championship. Between hostels, from sports to quizzes.
Saal bhar points jodte hain, end mein trophy. | Points add up all year, and there is a trophy at the end.
Hum pichhle saal chauthe aaye the. | We came fourth last year.
`),
    moodi: block(`
@!fest December mein hota hai, char din ka. Concerts hote hain. | It is in December, four days long. There are concerts.
Bheed bahut hoti hai. Street plays achhe hote hain. | It gets very crowded. The street plays are good.
@fest
Aaj shaam ka show OAT mein hai. | The show this evening is in the OAT.
`),
    sleep: block(`
Do baje ke aas paas. | Around two.
Jaldi so {jaata|jaati} hoon, barah baje tak. | I sleep early, by twelve.
Assignment ho toh der ho jaati hai. | It gets late when there is an assignment.
Kal theek se {soya|soyi} nahi. | I did not sleep well last night.
`),
    home: block(`
%town se hoon. Tum? | I am from %town. And you?
%town. Diwali pe {gaya tha|gayi thi} ghar. | %town. I went home for Diwali.
%town. Train se ek raat lagti hai. | %town. It is one night by train.
@mr
%town {cha|chi} aahe mi. | I am from %town.
`),
    tumtum: block(`
@7-22 Paanch das minute mein aa jayegi. | It will come in five or ten minutes.
Hostel road pe milti hai, haath dikha do. | You get it on the hostel road, just wave.
@22-7 Is time nahi chalti shayad. Paidal chalo. | I do not think it runs at this hour. Walk.
Das rupaye lagte hain. | It costs ten rupees.
`),
    cycle: block(`
Haan, le lo. Door padta hai sab kuch. | Yes, get one. Everything is far apart.
Purani mil jaati hai, sasti. | You can get an old one, cheap.
Lock zaroor lagana. | Do lock it.
Theek karwani ho toh Market Gate ya H3 ke paas. | For repairs go to the Market Gate, or near H3.
`),
    plan: block(`
Abhi decide nahi kiya. Shayad masters. | I have not decided. Maybe a master's.
Job {dekhunga|dekhungi} pehle. | I will look for a job first.
Pata nahi yaar, dekhte hain. | No idea, let us see.
@y5
Pehle thesis khatam ho jaye. | Let me finish the thesis first.
`),
    rain: block(`
Room mein hi rehte hain, chai pe. | We stay in the room and have tea.
Chhaata rakh{ta|ti} hoon, phir bhi bheeg jaat{a|i} hoon. | I carry an umbrella and still get wet.
Kapde nahi sookhte, wahi problem hai. | The clothes do not dry, that is the problem.
Football khelte hain, mazaa aata hai. | We play football, it is fun.
`),
    prof: block(`
Achhe hain zyada tar. | Most of them are good.
Office hours mein jao, achhe se samjhate hain. | Go to the office hours, they explain well.
Kuch strict hain, par theek hai. | Some are strict, but it is fine.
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
Hi. Ek minute, saans le loon. | Hi. One minute, let me catch my breath.
Haan, bolo? | Yes?
Hi! Break pe hi {tha|thi}, bolo. | Hi! I was taking a break anyway, tell me.
@5-7.5
Good morning!
@mr
Namaskar! Bola. | Hello! Tell me.
`),
  other: block(`
Pata nahi, sorry. | No idea, sorry.
Yeh nahi pata mujhe. | I do not know that.
`),
  bye: block(`
Chalo, bye. | Okay, bye.
Theek hai, main chal{ta|ti} hoon. | All right, I am off.
`),
  a: {
    far: block(`
Paanch kilometre, roz. | Five kilometres, every day.
Main Gate tak aur wapas. | To the Main Gate and back.
Teen round, zyada nahi. | Three rounds, not more.
`),
    route: block(`
Lake side road. Subah khaali rehti hai. | The lake side road. It is empty in the morning.
Hostel road se gymkhana, phir track. | The hostel road to the gymkhana, then the track.
`),
    train: block(`
Mumbai marathon ke liye. Pehli baar hai. | For the Mumbai marathon. It is my first.
Nahi, bas fitness ke liye. | No, just to stay fit.
`),
    rain: block(`
Halki ho toh daud {leta|leti} hoon. | If it is light I still run.
Road slippery ho jaati hai, dheere {daudta|daudti} hoon. | The road gets slippery, I run slowly.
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
Haan, boliye. | Yes, tell me.
Yes? Kuch poochhna tha? | Yes? Did you want to ask something?
@7-19 Hello. Aap meri class mein hain? | Hello. Are you in my class?
@8-17 Namaste. Lecture hai thodi der mein, boliye. | Hello. I have a lecture in a bit, go on.
@h8
Good morning. Boliye. | Good morning. Go on.
@rain
Andar aa jaiye, baarish tez hai. | Come inside, it is raining hard.
@late
Haan, boliye. Der ho gayi aaj. | Yes, go on. It got late today.
`),
  other: block(`
Yeh mera area nahi hai. | That is not my area.
Office hours mein aaiye, baat karte hain. | Come to my office hours, we can talk.
Mujhe dekhna padega. | I would have to check.
Thoda aur detail mein bataiye? | Could you tell me in more detail?
`),
  bye: block(`
Theek hai. Class mein milte hain. | All right. See you in class.
Achha, main chalt{a|i} hoon. | Well, I must go.
`),
  hurt: block(`
Yeh kya tareeka hai? | What is this behaviour?
Maine security ko bata diya hai. | I have told security.
`),
  again: block(`
Haan, boliye? | Yes, go on?
Phir se aap. Kuch reh gaya? | You again. Did you forget something?
`),
  a: {
    eat: block(`
%food paas mein hai, %m. | %food is close, %m.
%food, %m. Main bhi wahin {jaata|jaati} hoon. | %food, %m. I go there too.
`),
    quiz: block(`
Tutorial kiye hain toh ho jayega. | If you did the tutorials you will manage.
Class mein jo kiya wahi aayega. | It will be what we did in class.
Open notes hai. Phir bhi padh ke aaiye. | It is open notes. Study anyway.
`),
    ext: block(`
Reason kya hai? | What is the reason?
Friday shaam tak de dijiye. | Give it by Friday evening.
Ek din de {sakta|sakti} hoon. | I can give you one day.
`),
    work: block(`
%dept mein ek project chal raha hai, students ke saath. | There is a project in %dept, with my students.
Ek paper likh rahe hain abhi. | We are writing a paper now.
Is sem mein teaching zyada hai. | I have more teaching this semester.
`),
    change: block(`
Buildings kaafi badh gayi hain. | There are a lot more buildings.
Students zyada ho gaye hain, hostels bhi. | There are more students, and more hostels.
`),
    adv: block(`
Basics pe dhyan dijiye. | Pay attention to the basics.
Apne dept ke bahar bhi ek do course kijiye. | Take a course or two outside your department.
Samajh na aaye toh poochh liya kijiye. | When you do not understand, ask.
`),
    tut: block(`
Kahan tak samajh aaya? | How far did you understand?
TA se baat kijiye, woh dikha denge. | Talk to the TA, they will show you.
Kal class ke baad aa jaiye. | Come after class tomorrow.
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
Bolo, kya du? | Tell me, what will you have?
Haan, kya chahiye? | Yes, what would you like?
Chai? Coffee? | Tea? Coffee?
Namaskar! Bolo. | Hello! Tell me.
@h8
Poha aur idli hai. Kya du? | There is poha and idli. Which one?
@noon
Haan, jaldi bolo, line hai. | Yes, quickly, there is a queue.
@rain
Pakode bhi hain aaj. | There are pakoras too today.
`),
  other: block(`
Yeh nahi hai yahan. | We do not have that here.
Mujhe nahi pata. | I do not know.
Kuch khana hai? | Do you want to eat something?
`),
  bye: block(`
Phir aana. | Come again.
Theek hai. Plate udhar rakh dena. | All right. Leave the plate over there.
`),
  hurt: block(`
Kya kar rahe ho? Jao yahan se. | What are you doing? Go away.
Haath mat lagao. Security bula {lunga|lungi}. | Do not touch me. I will call security.
`),
  again: block(`
Aur kuch? | Anything else?
Haan, bolo. | Yes, tell me.
Wahi doon? | The same again?
`),
  a: {
    good: block(`
Samosa garam hai. | The samosas are hot.
Vada pav lo, abhi nikla hai. | Have a vada pav, it is just out.
Misal hai aaj, thodi teekhi hai. | There is misal today, it is a bit hot.
Cheese Maggi sabse zyada chalti hai. | Cheese Maggi sells the most.
Bun maska aur chai. | Bun with butter, and tea.
`),
    price: block(`
Board pe likha hai sab. | It is all written on the board.
UPI kar do, scanner udhar hai. | Pay by UPI, the scanner is there.
`),
    rush: block(`
Raat ko gyarah ke baad. | After eleven at night.
Class ke beech mein, das minute. | Between classes, for ten minutes.
Lunch time pe. | At lunch time.
`),
    know: block(`
Naam nahi, chehre yaad rehte hain. | Not the names, I remember the faces.
Jo roz aate hain unko haan. | Those who come every day, yes.
`),
    own: block(`
Ghar se tiffin {laata|laati} hoon. | I bring a lunch box from home.
Yahin kha {leta|leti} hoon, last mein. | I eat here, at the end.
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
Namaskar. ID card? ...Theek hai. | Hello. ID card? ...All right.
Haan ji, boliye. | Yes, please tell me.
Namaste ji. Kahan jaana hai? | Hello. Where do you want to go?
Namaskar! Kay mhantay? | Hello! How are things?
@hostel/gate Kisse milna hai? Register mein likh dijiye. | Whom do you want to meet? Please write it in the register.
@h8
Good morning ji. | Good morning.
@late
ID dikha dijiye. Itni raat ko kahan? | Show me your ID. Where to, so late?
@rain
Idhar khade ho jaiye, bheeg jayenge. | Stand here, you will get wet.
@fest
@10-23 Pass hai? Dikha dijiye. | Do you have a pass? Please show it.
`),
  other: block(`
Office mein poochhiye ji. | Please ask in the office.
Yeh mujhe nahi pata ji. | I do not know that.
`),
  bye: block(`
Theek hai ji. | All right.
Cycle mein lock lagana. | Lock your cycle.
Chala, ya parat. | Okay, come again.
`),
  hurt: block(`
Aap yahin ruko. Control room ko bata {raha|rahi} hoon. | You wait here. I am telling the control room.
Yeh mat kijiye. ID dijiye apni. | Do not do that. Give me your ID.
`),
  again: block(`
Haan ji? | Yes?
Wapas aa gaye? Boliye. | Back again? Tell me.
`),
  a: {
    eat: block(`
%food hai ji, %m. | There is %food, %m.
%food, %m. Arrows dekh ke jaiye. | %food, %m. Follow the arrows.
`),
    shift: block(`
Theek chal rahi hai. Aath ghante ki hai. | It is going fine. It is eight hours long.
Din mein delivery wale bahut aate hain. | By day there are many delivery people.
@late
Raat ko shaanti rehti hai. | It is quiet at night.
@rain
Baarish mein kam log aate hain. | Fewer people come when it rains.
`),
    id: block(`
Roz koi na koi bhool jaata hai. | Every day somebody forgets it.
Phone pe photo dikha dete hain, chal jaata hai. | They show a photo on the phone, that is fine.
`),
    odd: block(`
Tendua dekha tha ek baar, pahadi ki taraf. | I saw a leopard once, near the hill.
Bandar aate hain, tiffin le jaate hain. | Monkeys come and take the lunch box.
Raat ko saanp dikh jaata hai kabhi kabhi. | Sometimes there is a snake at night.
`),
    long: block(`
Chaudah saal ho gaye. | Fourteen years now.
Aath saal. Pehle gate pe {tha|thi}. | Eight years. I was at the gate before.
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
Hi!
Aap bhi kheloge? | Do you want to play too?
Hum pakdam pakdai khel rahe hain. | We are playing tag.
`),
  other: block(`
Mujhe nahi pata. | I do not know.
Kyun? | Why?
`),
  bye: block(`
Bye!
Kal aana! | Come tomorrow!
`),
  hurt: block(`
Mummyyy! | Mummy!
Bye!
`),
  again: block(`
Aap phir aa gaye! | You came back!
Kheloge ab? | Will you play now?
`),
  a: {
    win: block(`
Main! | Me!
Woh. Woh tez bhaagti hai. | Her. She runs fast.
`),
    school: block(`
Teesri mein. | Third.
Doosri mein. Aaj chhutti hai. | Second. There is no school now.
`),
    be: block(`
Pilot.
Doctor. Ya cricketer. | A doctor. Or a cricketer.
Pata nahi. | I do not know.
`),
    croc: block(`
Haan! Itna bada tha! | Yes! It was this big!
Papa ne dikhaya tha, door se. | Papa showed me, from far away.
`),
  },
});
export const STAR = role('Mood Indigo guest', {
  topics: ['like', 'show', 'eat', 'way', 'auto', 'see'],
  ask: {
    like: Q('like', 'Campus kaisa laga? | How do you like the campus?', /campus|like|insti|place|kaisa|laga/i),
    show: Q('show', 'Show kab hai? | When is the show?', /show|when|stage|perform|dance|\bkab\b/i),
    auto: Q('auto', 'Ek photo le lein? | Can we take a photo?', /autograph|photo|selfie|picture/i),
    see: Q('see', 'Moodi mein kya dekhna chahiye? | What should I see at Mood Indigo?', /moodi|mood indigo|\bfest\b|dekhna/i),
  },
  greet: block(`
Hi! Stage kis taraf hai, pata hai? | Hi! Do you know which way the stage is?
Hello! Aap yahin padhte ho? | Hello! Do you study here?
@6-19 Hi! Bahut sundar campus hai. | Hi! It is a beautiful campus.
`),
  other: block(`
Show ke baad baat karein? | Can we talk after the show?
Yeh toh nahi pata mujhe. | I do not know that.
`),
  bye: block(`
Bye! Show mein aana. | Bye! Come to the show.
Chalo, milte hain. | Okay, see you.
`),
  hurt: block(`
Excuse me! Peeche raho please. | Excuse me! Stay back, please.
`),
  again: block(`
Hi again! Show mein aa rahe ho na? | Hi again! You are coming to the show, right?
`),
  a: {
    eat: block(`
Kisi ne %food bataya, %m. Chalein? | Somebody told us about %food, %m. Shall we go?
`),
    like: block(`
Bahut achha. Itna hara nahi socha tha. | Very nice. I did not expect it to be so green.
Bada hai kaafi. Subah se chal rahe hain. | It is quite big. We have been walking since morning.
`),
    show: block(`
@6-21 Aaj raat, OAT mein. | Tonight, in the OAT.
Sound check ke baad. | After the sound check.
`),
    auto: block(`
Haan, bilkul. | Yes, of course.
Sure! Jaldi le lo. | Sure! Take it quickly.
`),
    see: block(`
Street plays dekho, achhe hain. | See the street plays, they are good.
Raat ka concert. | The concert at night.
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
Baithiye. Kahan jaana hai? | Sit down. Where to?
Haan, boliye. | Yes, tell me.
@rain
Parda neeche kar lo. | Pull the flap down.
`),
  other: block(`
Yeh nahi pata. | I do not know that.
Aage stop pe poochh lo. | Ask at the next stop.
`),
  bye: block(`
Theek hai. Sambhal ke utarna. | All right. Mind your step.
`),
  hurt: block(`
Haath mat uthao. Utro neeche. | Do not raise your hand. Get off.
`),
  again: block(`
Haan, phir se? Baithiye. | Yes, again? Sit down.
`),
  a: {
    eat: block(`
%food, %m. Paas hi hai. | %food, %m. It is close.
`),
    when: block(`
Do minute mein. | In two minutes.
Thode log aa jayein, phir chalte hain. | When a few more people come, we go.
`),
    stop: block(`
Hostel, gymkhana, Main Building, LHC. | Hostels, gymkhana, Main Building, LHC.
`),
    fast: block(`
Campus mein itni hi speed hai. | This is the speed limit on campus.
Speed breaker bahut hain. | There are a lot of speed breakers.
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
Namaste beta. Raasta bata doge? | Hello. Could you show us the way?
@mb Namaste. Yeh Main Building hai na? | Hello. This is the Main Building, right?
@!convo Suniye, convocation hall kis taraf hai? | Excuse me, which way is the convocation hall?
@8-21 Namaste beta. Hostel mein milne aaye hain. | Hello. We have come to see somebody in the hostel.
`),
  other: block(`
Humein nahi pata, pehli baar aaye hain. | We do not know, it is our first time here.
`),
  bye: block(`
Achha, chalte hain. Dhanyavaad. | Well, we will go now. Thank you.
`),
  hurt: block(`
Arre! Yeh kya kar rahe ho? | Oh! What are you doing?
`),
  again: block(`
Haan beta? | Yes?
`),
  a: {
    eat: block(`
%food paas mein hai shayad, %m. | I think %food is close, %m.
`),
    why: block(`
Bachche ka admission hua hai, chhodne aaye hain. | Our child got admission, we have come to drop them off.
Main yahin {padha tha|padhi thi}, pachees saal pehle. Kaafi badal gaya hai. | I studied here twenty-five years ago. It has changed a lot.
`),
    think: block(`
Bahut achha hai. Hariyali hai. | It is very nice. So green.
Achha hai. Chalna bahut padta hai. | It is nice. There is a lot of walking.
`),
  },
});

// ---- students with another language at home speak the Hindi of the campus like everybody else, with a word of their own in it. %mdish is the dish in English
export const MIX = {
  pass: block(`
%eat | Have you eaten?
%ok, chal. | Okay, let us go.
Yeh %good! | This is really good!
`),
  greet: block(`
%hello! Bolo? | Hello! Yes?
@8-23 Hi! %eat Main canteen jaa {raha|rahi} hoon. | Hi! Have you eaten? I am going to the canteen.
Haan, ek second... %ok, bolo. | Yes, one second... okay, tell me.
@rain
%hello! Andar aa jao. | Hello! Come inside.
`),
  again: block(`
Hi again! Bolo. | Hi again! Tell me.
%ok, bolo. | Okay, tell me.
`),
  bye: block(`
%bye! | Bye!
%ok, chal{ta|ti} hoon. | Okay, I am off.
`),
  other: block(`
%no yaar, mujhe nahi pata. | No, I do not know.
Yeh nahi pata, sorry. | I do not know that, sorry.
`),
  a: {
    home: block(`
%town se. Tum? | From %town. And you?
%town. Train se do din lagte hain. | %town. It is two days by train.
`),
    mess: block(`
Theek hai, par %dish yaad aata hai. | It is all right, but I miss %mdish.
Chal jaata hai. Ghar ka khana alag hai. | It will do. Food at home is different.
`),
    lingo: block(`
%lang mein "%ok" matlab theek hai, "%good" matlab bahut badhiya. | In %lang "%ok" means okay and "%good" means very good.
"%eat" matlab "khana khaya?". | "%eat" means "have you eaten?".
`),
    fun: block(`
Common room mein %lang film dekhte hain kabhi kabhi. | Sometimes we watch a %lang film in the common room.
`),
  },
};
// ---- students from a Telugu-speaking home answer you in English, and in Telugu among friends. Whatever is not here they answer with the English half of the lines above
export const ENG = {
  greet: block(`
%hello! Yes, tell me. | %=hello
Hi! Do you need something?
Hey. Are you looking for somebody?
Hi. Sorry, my Hindi is not great. English is okay?
@8-24 Hey! %eat I am going to the canteen. | %=eat
@h8
Good morning. I have an 8:30, but tell me.
@noon
Hi! I am going for lunch. Did you eat?
@late
Hi. You are also awake?
@eve
Hey! I am free now, tell me.
@fest
Hi! Are you here for Mood Indigo?
@rain
Come, stand here. You will get wet.
@end
Hi. I have two exams left. What is it?
@y0,fresh
Hi! I am new here. First year.
`),
  again: block(`
Hi again! | Hi again!
Yes? Did you find it?
%ok, tell me. | %=ok
`),
  bye: block(`
%bye! | %=bye
Okay, see you!
Bye, take care.
`),
  other: block(`
I do not know, sorry.
%no, no idea. | %=no
You can ask somebody in the office.
Sorry, say that again?
`),
  hurt: block(`
Hey! Why did you hit me?
Please stay away.
Say sorry first.
`),
  a: {
    eat: block(`
%food, %m. Follow the arrows.
The nearest is %food, %m.
@late
%food, %m. It should be open.
`),
    home: block(`
I am from %town. You?
%town. I go home twice a year.
`),
    mess: block(`
It is okay. I like it when there is sambar.
Not bad. Too much rajma for me.
`),
    lingo: block(`
"Junta" is everybody, "arbit" is random. And "scope" means no chance.
In %lang, "%ok" is okay and "%good" is very good. | %=ok %=good
"Chamka?" means did you get it?
`),
    fun: block(`
Badminton at SAC, then tea.
Some Fridays we watch %lang films in the common room.
We walk to the lake in the evening.
`),
    tip: block(`
Do the tutorials on time. It helps a lot.
Do not worry about the first quiz.
Talk to people in your wing. They will help you with everything.
`),
    klass: block(`
Going okay. Two courses are heavy.
There are help sessions in Telugu too, they are useful.
I have a quiz this week, so I am studying.
`),
  },
};

// ---- small talk, whoever it is. en: typed in any language
export const SM = {
  how: block(`
Theek hoon. Tum batao? | I am fine. And you?
Badhiya. Tum? | Good. You?
Thoda thak {gaya|gayi} hoon, baaki theek. | A little tired, otherwise fine.
`),
  name: block(`
%name. Aur tum? | %name. And you?
Main %name. | I am %name.
`),
  nameprof: block(`
Professor bol dijiye. | Just say Professor.
`),
  thanks: block(`
Arre, koi nahi. | No problem.
No problem.
Theek hai yaar. | It is fine.
`),
  sorry1: block(`
Theek hai. Phir se mat karna. | All right. Do not do it again.
Chalo, koi baat nahi. | Okay, never mind.
`),
  sorry0: block(`
Kis baat ka? | For what?
Arre, kuch nahi hua. | Oh, nothing happened.
`),
  wet: block(`
@9-24 Subah se ho rahi hai baarish. | It has been raining since morning.
Baarish hai, thodi der ruk jao. | It is raining, wait a little.
`),
  dry: block(`
@!winter Humid hai aaj. | It is humid today.
Theek hai aaj. | It is all right today.
@winter Achha hai, zyada garmi nahi hai. | It is nice, not too hot.
@19-6 Abhi thandi hawa hai. | There is a cool breeze now.
@9-19,!winter Garmi hai bahut. | It is very hot.
`),
  joke: block(`
Mujhe jokes nahi aate yaar. | I am bad at jokes.
Haha, nahi. Tum sunao. | Haha, no. You tell one.
`),
  love: block(`
Haha, nahi. | Haha, no.
Umm, thank you. Par nahi. | Umm, thank you. But no.
`),
  rude: block(`
Aise mat bolo yaar. | Do not talk like that.
Kya problem hai? | What is the problem?
Theek se baat karo. | Talk properly.
`),
  nick: block(`
Yeh word rehne do, bahut logon ko bura lagta hai. Bhasha ka naam bol do, simple. | Leave that word, it hurts many people. Just say the name of the language, simple.
Kisi ko aise nahi bulate yaar. Naam poochh lo, sab bata dete hain. | We do not call people that. Ask their name, everybody will tell you.
`),
  ai: block(`
Main is map mein {rehta|rehti} hoon, toh nahi, asli nahi hoon. | I live in this map, so no, I am not real.
`),
  gloss: block(`
Haan, no problem. Neeche English mein bhi aa jayega. | Sure, no problem. From now on the English is written below.
`),
  marathi: block(`
Ho, thoda thoda yeta. Tumhi Marathi aahat ka? | Yes, a little. Are you Marathi?
Ho, yeta. Bola na. | Yes, I do. Go on.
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
Wifi LDAP se chalta hai, sabka apna apna. Guest ke liye office mein poochhna padega. | The wifi works with your own campus login. For guests you have to ask at the office.
`),
  yes: block(`
Achha. | Okay.
Theek hai. Aur kuch? | All right. Anything else?
`),
  no: block(`
Theek hai. | All right.
Achha, koi baat nahi. | Okay, no problem.
`),
  busy: block(`
Kuch khaas nahi. | Nothing much.
@8.5-17 Class ke beech ka gap hai. | I have a gap between classes.
Bas, break le {raha|rahi} hoon. | Just taking a break.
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
$n? Yahi hai, saamne. | $n? This is it, in front of you.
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
Tum %place ke paas ho. Kahan jaana hai? | You are near %place. Where do you want to go?`),
  mid: rows(`
Insti ke beech mein. Kahan jaana hai? | In the middle of insti. Where do you want to go?`),
  mess: rows(`
Mess mein dekh lo. | Try the mess.`),
  near: rows(`
%food yahin hai, saamne. | %food is right here, in front of you.
%food, bas yahin. | %food, just here.`),
};
// cleaners and gardeners (who:'staff', or a.job in folk.js)
export const STAFF = role('Campus staff', {
  topics: ['work', ...W, 'home'],
  ask: {
    work: Q('work', 'Kaam kaisa chal raha hai? | How is the work going?', /kaam|work|busy|jhaadu|garden|ped|paudh/i),
    home: Q('home', 'Aap kahan se hain? | Where are you from?', /kahan? se|\bhome\b|ghar|gaon|from/i),
  },
  greet: block(`
Namaskar. Kay havay? | Hello. What do you need?
Haan, bolo beta. | Yes, tell me.
Namaste. Side se, geela hai. | Hello. Keep to the side, it is wet.
`),
  other: block(`
Mala nahi mahit. | I do not know.
Office mein poochho. | Ask in the office.
`),
  bye: block(`
Theek hai. | All right.
Chala, kaam aahe. | Okay, there is work.
`),
  hurt: block(`
Aisa mat karo. Supervisor ko {bolunga|bolungi}. | Do not do that. I will tell the supervisor.
`),
  again: block(`
Haan, bolo. | Yes, tell me.
`),
  a: {
    work: block(`
Subah saat baje se hai. Aadha ho gaya. | Since seven in the morning. Half is done.
Patte bahut girte hain aaj kal. | A lot of leaves are falling these days.
Theek chal raha hai. | It is going fine.
`),
    home: block(`
Powai mein hi {rehta|rehti} hoon. | I live here in Powai.
Gaon Satara ke paas hai. | My village is near Satara.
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
