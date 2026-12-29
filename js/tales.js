// What people have going on. A topic of voices.js opens a tale, and from there you can keep asking: each reply leads to the next line.
// Everybody gets up to three that fit who they are, and keeps them. How to write one:
//   # name topic who     who: b g (students) p guard cook staff driver visitor j, y0 to y5 (year), f m, hi (no other home language), or a department; "," and, "/" or
//   1 What they say | What it means          the first line answers the topic; {he|she} is about the speaker, [he|she] about the listener
//   - What you can say | What it means > 2   leads to line 2; a line without replies ends the tale
//   ~ What they say when you meet again later (it may have replies too)
// Tone: a person talking, with details of their own. No punchlines, no morals, no advice nobody asked for.
const TEXT = `
# branch study y0
1 %dept mein hoon. Waise mujhe CS chahiye tha, rank thodi peeche reh gayi. | I am in %dept. I wanted CS actually, my rank fell a little short.
- Branch change [karoge|karogi]? | Will you try to change branch? > 2
- Ab kaisa lag raha hai? | How do you feel about it now? > 3
2 Try kar {raha|rahi} hoon. CPI achhi chahiye uske liye, toh pehla saal poora usi mein jaa raha hai. | I am trying. You need a good CPI for it, so the whole first year is going into that.
- Aur agar nahi hua? | And if it does not work out? > 4
- Thak nahi [jaate|jaati]? | Does it not tire you out? > 5
3 Pehle mahine bura laga tha. Ab dept ke seniors se mil{a|i} toh laga itna bhi bura nahi hai. | I felt bad the first month. Then I met seniors from the department and it did not seem so bad.
- Unhone kya bola? | What did they say? > 6
- Ghar pe kya bolte hain? | What do they say at home? > 7
4 Toh yahin {rahunga|rahungi}, aur CS ke courses minor mein le {lunga|lungi}. Yeh plan maine papa ko abhi bataya nahi hai. | Then I stay, and take CS courses as a minor. I have not told my father about that plan yet.
- Kyun nahi? | Why not? > 7
5 Hota hai. Wing mein sab football khelne jaate hain aur main tut leke baith{ta|ti} hoon. Kabhi kabhi lagta hai kuch miss ho raha hai. | It does. My wing goes to play football and I sit with a tutorial. Sometimes I feel I am missing out.
- Ek din chale jao unke saath | Go with them one day > 8
- Kitna time aur hai? | How much longer? > 9
6 Ek senior ne bola pehle do core course kar lo, phir decide karo. Unhone khud change ka form bhara tha, phir wapas le liya. | One senior said, do two core courses first, then decide. They had filled in the form themselves and then took it back.
- Tum bhi le [loge|logi] wapas? | Will you take yours back too? > 9
7 Papa ne sabko bol diya tha ki CS milega. Ab rishtedaar poochhte hain toh woh baat badal dete hain. Mujhe woh zyada bura lagta hai. | My father had told everybody I would get CS. Now when relatives ask he changes the subject. That is what bothers me more.
- Unse baat hui iske baare mein? | Have you talked to him about it? > 10
8 Haan, is weekend {jaunga|jaungi} shayad. Do ghante se kya hi farak padega. | Yes, maybe this weekend. What difference will two hours make.
9 Second sem ke baad pata chalega. Tab tak dono taraf ka soch ke chal {raha|rahi} hoon. | I will know after the second semester. Until then I am planning for both.
10 Seedhe nahi. Phone pe hum khana, mausam, exam, bas yahi baat karte hain. | Not directly. On the phone we talk about food, the weather and exams, that is all.
~ Hi. Papa ko bata diya minor wala plan. Unhone bola "jo theek lage". Pata nahi khush the ya nahi. | Hi. I told my father about the minor. He said "whatever you think is right". I could not tell if he was happy.
- Tumhe kaisa laga? | How did you feel? > 11
11 Halka laga. Kam se kam ab chhupana nahi padta. | Lighter. At least I do not have to hide it now.

# hindi klass b/g,y0/y1,hi
1 Ab theek hai. Shuru mein mushkil thi, main Hindi medium se {aaya|aayi} hoon. | It is all right now. It was hard at first, I come from a Hindi-medium school.
- Kya mushkil tha? | What was hard? > 2
- Kisi ne help ki? | Did anybody help? > 3
2 Maths aati thi, par prof "without loss of generality" bolte the toh main wahin atak {jaata|jaati} {tha|thi}. | I knew the maths, but the prof would say "without loss of generality" and I would get stuck right there.
- Phir kya kiya? | What did you do? > 4
- Kisi ko bataya? | Did you tell anybody? > 5
3 Roommate ne. Raat ko woh lecture dobara Hindi mein samjha {deta tha|deti thi}. Badle mein main usko integration {karata tha|karati thi}. | My roommate. At night they would explain the lecture again in Hindi. In return I did integration with them.
- Ab bhi [karte|karti] ho? | Do you still do that? > 6
4 Ek copy banayi, usme aise saare words likhe. Do mahine mein bhar gayi. Ab usko khol{ta|ti} nahi, par rakhi hai. | I kept a notebook of all such words. It was full in two months. I do not open it any more, but I have kept it.
- Ab class mein sawaal [poochhte|poochhti] ho? | Do you ask questions in class now? > 7
5 Nahi. Class mein sab itni aasaani se English bolte the ki laga problem sirf meri hai. Baad mein pata chala chaar aur log the. | No. Everybody spoke English so easily that I thought it was only me. Later I found four others.
- Unse dosti ho gayi? | Did you become friends? > 6
6 Haan, ab hum log saath mein hi padhte hain. Quiz se pehle wali raat common room mein. | Yes, we study together now. In the common room, the night before a quiz.
7 Ek baar poochha hai. Pehle likh ke {gaya|gayi} {tha|thi}. Prof ne araam se jawab diya, kisi ne dekha bhi nahi. | Once. I wrote it down first. The prof answered calmly, nobody even looked.
~ Hi. Aaj presentation di, English mein. Beech mein {atka|atki}, phir Hindi mein bol diya. Chal gaya. | Hi. I gave a presentation today, in English. I got stuck in the middle and said it in Hindi. It was fine.

# ghar home b/g,y0/y1
1 %town se. Pehli baar itne din ghar se door hoon. | From %town. It is the first time I am away from home this long.
- Yaad aati hai? | Do you miss it? > 2
- Kitni baar [jaate|jaati] ho? | How often do you go? > 3
2 Din mein nahi. Sunday shaam ko aati hai, jab sab phone pe hote hain. | Not during the day. On Sunday evenings, when everybody is on the phone.
- Ghar pe kaun hai? | Who is at home? > 4
- Tab kya [karte|karti] ho? | What do you do then? > 5
3 Diwali pe {gaya|gayi} {tha|thi}. Mera kamra behen ne le liya hai, main mehmaan {jaisa baitha tha|jaisi baithi thi}. | I went for Diwali. My sister has taken my room, I sat there like a guest.
- Ajeeb laga? | Was that strange? > 6
4 Mummy, papa, chhoti behen. Behen ab dasvi mein hai, usko main pehle {padhata tha|padhati thi}. Ab woh YouTube se padhti hai. | My parents and my little sister. She is in the tenth now, I used to teach her. Now she learns from YouTube.
- Usse baat hoti hai? | Do you talk to her? > 7
5 Lake tak {chala|chali} {jaata|jaati} hoon. Wapas aate aate theek ho jaata hai. | I walk to the lake. By the time I am back it has passed.
6 Thoda. Do din baad mujhe yahan ki yaad aane lagi, aur yeh maine kisi ko bola nahi. | A bit. After two days I started missing this place, and I did not tell anybody that.
- Mummy ko bura lagta? | Would your mother have minded? > 8
7 Raat ko message karti hai, doubt poochhne ke bahane. Phir ek ghanta idhar udhar ki baatein. | She messages at night, with a question as an excuse. Then we talk about other things for an hour.
8 Shayad. Unhone train ke liye itna khana pack kiya tha ki teen din chala. | Maybe. She packed so much food for the train that it lasted three days.
~ Hey. Behen ka phone aaya tha. Bol rahi hai use bhi yahan aana hai, ek baar dekhne. | Hey. My sister called. She says she wants to come here too, just to see it.
- Bula lo | Ask her to come > 9
9 Haan, chhuttiyon mein. Usko library dikhani hai pehle. | Yes, in the holidays. I want to show her the library first.

# cpi klass b/g,y1/y2
1 Theek nahi chal rahi sach bolun toh. Pichhle sem do course kharab gaye. | Honestly, not well. Two courses went badly last semester.
- Kya hua tha? | What happened? > 2
- Ab kaisa hai? | And now? > 3
2 Pehla midsem kharab gaya, phir maine class jaana hi kam kar diya. Jitna peeche {hua|hui}, utna aur mann nahi kiya. | The first midsem went badly, and then I went to class less. The further behind I got, the less I felt like going.
- Kisi se baat ki? | Did you talk to anybody? > 4
- Ab [jaate|jaati] ho class? | Do you go now? > 3
3 Is baar aage baith{ta|ti} hoon, aur har Sunday tuts {karta|karti} hoon. Bahut achha nahi hai, par saath chal {raha|rahi} hoon. | This time I sit in front and do the tutorials every Sunday. It is not great, but I am keeping up.
- Ghar pe pata hai? | Do they know at home? > 5
- Kis course mein dikkat hai? | Which course is the trouble? > 6
4 Der se. Faculty advisor ko mail likha, delete kiya, do hafte baad bheja. Unhone agle din bula liya. | Late. I wrote to my faculty advisor, deleted it, and sent it two weeks later. They called me in the next day.
- Kya bole? | What did they say? > 7
5 CPI pata hai. Kyun giri, woh nahi pata. Maine bola paper tough tha. | They know the CPI. They do not know why it fell. I said the paper was tough.
- Sach batana [chahte|chahti] ho? | Do you want to tell them the truth? > 8
6 Signals. Baaki sab padh ke ho jaata hai, isme mujhe do baar padhna padta hai. | Signals. The rest I manage by studying, this one I have to read twice.
7 Daant nahi padi. Unhone poochha so kitna rahe ho. Phir ek heavy course drop karwa diya. | They did not scold me. They asked how much I was sleeping. Then they had me drop one heavy course.
8 Is sem ke marks aa jayein, phir. Tab batana aasaan hoga. | When this semester's marks are in. It will be easier to say then.
~ Hi. Quiz ke marks aaye, class average se thoda upar. Bahut time baad. | Hi. The quiz marks came, a little above the class average. After a long time.
- Badhiya! | Great! > 9
9 Haan. Maine abhi tak kisi ko nahi bataya, tumhe hi bata {raha|rahi} hoon. | Yes. I have not told anybody yet, you are the first.

# mechf study g,Mech/Civil/MEMS/Aero
1 %dept. Hamari class mein ladkiyan kam hain, ek row mein aa jaate hain hum sab. | %dept. There are few women in our class, we all fit in one row.
- Kaisa lagta hai? | What is that like? > 2
- %dept kyun liya? | Why did you choose it? > 3
2 Ab aadat hai. Shuru mein prof attendance dekhte hi naam yaad kar lete the. Bunk nahi kar sakti thi. | I am used to it now. At first the profs knew my name right away. I could never skip a class.
- Log alag treat karte hain? | Do people treat you differently? > 4
3 Papa ka chhota workshop hai. Bachpan se wahin homework karti thi. Mujhe machine ki awaaz se neend aati hai. | My father has a small workshop. I did my homework there as a child. The sound of a machine puts me to sleep.
- Woh khush the? | Was he happy? > 5
- Wapas wahin jaogi? | Will you go back there? > 6
4 Zyada tar nahi. Lab group mein kabhi kabhi mujhe report likhne ko de dete the. Maine bola lathe main chalaungi, report tum likho. | Mostly not. In lab groups they would sometimes hand me the report. I said I will run the lathe, you write the report.
- Maan gaye? | Did they agree? > 7
5 Unhone bola CS le lo, AC mein baithogi. Phir bhi har hafte poochhte hain workshop mein kya banaya. | He said take CS, you will sit in an AC room. Still, every week he asks what I made in the workshop.
6 Pata nahi. Bhai ko interest nahi hai. Papa ne seedha poochha nahi, par do baar baat uthayi hai. | I do not know. My brother is not interested. Papa has not asked directly, but he has brought it up twice.
- Tum kya chahti ho? | What do you want? > 8
7 Haan. Ek ne bola usko lathe se darr lagta tha, isliye woh khud khush tha. | Yes. One of them said he was scared of the lathe, so he was glad.
8 Pehle do saal kahin aur kaam karna hai. Phir jaungi toh kuch leke jaungi. | First I want to work somewhere else for two years. Then if I go, I go with something to bring.
~ Hi. Papa ko lab ki photo bheji thi. Unhone wapas voice note mein bataya ki clamp galat laga hai. | Hi. I sent my father a photo from the lab. He sent a voice note saying the clamp was on wrong.
- Sahi bole? | Was he right? > 9
9 Haan. Tolerance usi se kharab aa rahi thi. | Yes. That is why my tolerance was off.

# band fun b/g,y1/y2/y3
1 Hum chaar log SAC mein bajate hain. Main guitar. Kal ek show hai chhota sa. | Four of us play at SAC. I am on guitar. We have a small show tomorrow.
- Kab se [bajate|bajati] ho? | How long have you played? > 2
- Nervous ho? | Are you nervous? > 3
2 Saatvi se. JEE ke do saal band tha, guitar cupboard ke upar pada raha. Yahan laya toh strings zang kha gayi thi. | Since the seventh. I stopped for the two JEE years, the guitar lay on top of the cupboard. When I brought it here the strings had rusted.
- Do saal mein miss kiya? | Did you miss it? > 4
- Ab kitna time [dete|deti] ho? | How much time do you give it now? > 5
3 Show ka nahi. Drummer final year mein hai, uske baad yeh band rahega ya nahi, uska socht{a|i} hoon. | Not about the show. Our drummer is in the final year, I wonder if there will be a band after that.
- Naya drummer? | A new drummer? > 6
4 Socha nahi us time. Yahan aake ek din corridor mein kisi ko bajate suna, tab laga ki kitna time ho gaya. | I did not think about it then. Here I heard somebody playing in a corridor one day, and realised how long it had been.
5 Roz ek ghanta. Raat ko gyarah ke baad room milta hai practice ka. Acads pe asar padta hai, jhooth nahi {bolunga|bolungi}. | An hour a day. We get the practice room after eleven. It does affect my academics, I will not lie.
- Worth it hai? | Is it worth it? > 7
6 Mil jayega. Par usne hi humein bulaya tha pehli baar. Alag hai na. | We will find one. But he was the one who got us together. It is not the same.
- Usko bola yeh? | Have you told him that? > 8
7 Mere liye haan. Din mein yahi ek ghanta hai jisme main kuch aur nahi socht{a|i}. | For me, yes. It is the one hour of the day when I think of nothing else.
8 Nahi. Humne last gaana uski pasand ka rakha hai. Samajh jayega. | No. We made the last song his favourite. He will get it.
~ Show ho gaya. Mic ek baar band hua, par log ruke rahe. | The show is done. The mic went off once, but people stayed.
- Drummer ne kya bola? | What did the drummer say? > 9
9 Kuch nahi. Pack karte time bola agle hafte same time. | Nothing. While packing up he said, same time next week.

# mainstage paf b/g,y1/y2
1 PAF matlab Performing Arts Festival, hostels milke OAT mein show karte hain. Main lights pe {tha|thi} is saal. | PAF is the Performing Arts Festival, hostels do a show together in the OAT. I was on lights this year.
- Lights mein kya [karte|karti] ho? | What do you do on lights? > 2
- Kitna time jaata hai? | How much time does it take? > 3
2 Cue sheet leke baith{ta|ti} hoon. Actor kahan khada hoga, kis line pe light jayegi, sab likha hota hai. Mere paas do sau cues the. | I sit with a cue sheet. Where the actor stands, on which line the light goes, it is all written. I had two hundred cues.
- Koi galti hui? | Did anything go wrong? > 4
3 Chhe hafte. Aakhri hafte mein so nahi paate theek se. Us time do quiz bhi the. | Six weeks. In the last week you hardly sleep. I had two quizzes then as well.
- Phir [karoge|karogi] agle saal? | Will you do it again? > 5
4 Ek jagah light jaldi chali gayi. Actor ne andhere mein hi poora dialogue bol diya. Log samjhe aisa hi hona tha. | In one place the light went early. The actor said the whole line in the dark. People thought it was meant to be like that.
- Usne kuch bola baad mein? | Did he say anything later? > 6
5 {Bola tha|Boli thi} nahi. Par kal kisi ne script bheji hai, padh {raha|rahi} hoon. | I said no. But somebody sent me a script yesterday, and I am reading it.
6 Usne bola achha laga, agli baar jaan ke karna. | He said he liked it, do it on purpose next time.

# football gc b/g,y1/y2/y3
1 GC, matlab hostels ke beech ka General Championship. Main football team mein hoon. | GC, the General Championship between hostels. I am on the football team.
- Kaisi team hai? | How is the team? > 2
- Kis position pe? | Which position? > 3
2 Theek hai. Pichhle saal semi mein penalty pe haare. Ek meri thi. | Decent. We lost the semi-final on penalties last year. One of them was mine.
- Miss ho gayi? | You missed? > 4
3 Left back. Pehle goal karna {chahta tha|chahti thi}, par left foot wala koi aur nahi tha. | Left back. I wanted to score goals, but nobody else was left-footed.
- Achha lagta hai ab? | Do you like it now? > 5
4 Bar pe lagi. Raat ko sab canteen gaye, kisi ne uski baat nahi ki. Usse aur bura laga. | It hit the bar. At night everybody went to the canteen and nobody mentioned it. That felt worse.
- Is saal phir [loge|logi] penalty? | Will you take one this year? > 6
5 Haan. Peeche se poora ground dikhta hai. Kaun thak gaya hai, woh bhi. | Yes. From the back you see the whole ground. Also who is getting tired.
6 Captain ne poochha hai. Roz practice ke baad das maar{ta|ti} hoon. Aaj saat gayi. | The captain has asked me. I take ten every day after practice. Seven went in today.
~ Hi. Aaj das mein se nau gayi. | Hi. Nine out of ten went in today.

# noint intern b/g,y2
1 Abhi tak nahi hua kahin. Wing mein sabka ho gaya hai lagbhag. | Nothing so far. Almost everybody in my wing has one.
- Kitne interviews diye? | How many interviews have you had? > 2
- Wing mein ajeeb lagta hai? | Is it awkward in the wing? > 3
2 Chaar. Do mein last round tak {gaya|gayi}. Ek ne bola "we will get back", aur main do hafte mail {dekhta raha|dekhti rahi}. | Four. I got to the last round in two. One said "we will get back", and I kept checking my mail for two weeks.
- Kya galat gaya lagta hai? | What do you think went wrong? > 4
- Ab kya [karoge|karogi]? | What will you do now? > 5
3 Woh log mere saamne kam baat karte hain iski. Achhe ke liye karte hain, par mujhe pata chal jaata hai. | They talk about it less when I am there. They mean well, but I notice.
- Kisi ek se baat [karte|karti] ho? | Do you talk to any one of them? > 6
4 Main bahut jaldi jawab {deta|deti} hoon. Mock mein senior ne bola, sawaal sun ke paanch second ruk ja. | I answer too fast. In a mock interview a senior told me to wait five seconds after the question.
- Farak pada? | Did it help? > 7
5 Ek prof ke saath summer project ki baat chal rahi hai. Paise kam hain, par kaam mujhe pasand hai. | I am talking to a prof about a summer project. It pays less, but I like the work.
- Toh woh kyun nahi? | So why not that? > 8
6 Roommate se. Woh roz raat ko mere liye khaana bacha ke {rakhta tha|rakhti thi} interview wale din. Bola kuch nahi. | My roommate. On interview days they kept dinner for me. They never said anything about it.
7 Pichhle wale mein thoda. Kam se kam mujhe yaad hai maine kya bola tha. | A little, in the last one. At least I remember what I said.
8 Woh hi {karunga|karungi} shayad. Bas {chahta|chahti} hoon ki choose karun, bacha hua na lun. | I probably will. I just want to choose it, not take it because it is what was left.
~ Hi. Prof wale project ko haan bol diya. Uske baad ek company ka mail aaya, maine mana kar diya. | Hi. I said yes to the prof's project. Then a company wrote, and I said no.
- Pakka? | Are you sure? > 9
9 Raat bhar socha. Subah tak wahi jawab tha. | I thought about it all night. In the morning the answer was the same.

# offer plan b/g,y3
1 Job lag gayi hai, Bangalore mein. July se. | I have a job, in Bangalore. From July.
- Khush ho? | Are you happy? > 2
- Kaam kya hai? | What is the work? > 3
2 Haan. Ghar pe loan hai, toh sabse pehle woh khatam karna hai. Do saal lagenge. | Yes. There is a loan at home, so that comes first. It will take two years.
- Uske baad? | And after that? > 4
- Education loan? | An education loan? > 5
3 Software. Jo padha usse thoda alag hai. %dept se zyada tar log yahi kar rahe hain is saal. | Software. A bit different from what I studied. Most people from %dept are doing that this year.
- %dept chhodna bura lagta hai? | Do you mind leaving %dept? > 6
4 Masters ka mann hai. Prof ne bola recommendation do saal baad bhi de denge. Yeh baat maine likh ke rakhi hai. | I would like to do a master's. My prof said they will write the recommendation even after two years. I have written that down.
5 Aadha mera, aadha behen ki shaadi ka. Papa ne kabhi bataya nahi, maine bank ka kaagaz dekh liya tha. | Half mine, half from my sister's wedding. My father never told me, I saw a paper from the bank.
- Unko pata hai tumhe pata hai? | Does he know that you know? > 7
6 Thoda. Teesre saal ka ek project tha, usme sach mein mazaa aaya tha. Uski report abhi bhi laptop pe hai. | A little. There was a project in the third year that I really enjoyed. The report is still on my laptop.
7 Ab pata hai. Offer aaya toh maine bola pehli salary se EMI main {dunga|dungi}. Woh chup rahe, phir bole khaana kha liya? | Now he does. When the offer came I said I would pay the instalments. He was quiet, then he asked if I had eaten.
~ Hi. Ghar dhoondh {raha|rahi} hoon Bangalore mein, photo dekh ke. Kiraya dekh ke PG hi lagta hai. | Hi. I am looking for a flat in Bangalore, from photos. Looking at the rents, it will be a shared place.

# last hostel b/g,y3
1 H%hostel. Chautha saal hai, May mein khaali karna hai room. | H%hostel. It is my fourth year, I have to clear the room in May.
- Kya kya hai room mein? | What do you have in there? > 2
- Wing wale kahan jaa rahe hain? | Where are your wingmates going? > 3
2 Ek kettle jo teen logon ki hai, aur deewar pe pehle saal ka timetable. Hataya hi nahi kabhi. | A kettle that belongs to three people, and the first-year timetable on the wall. I never took it down.
- Kettle kaun lega? | Who gets the kettle? > 4
- Timetable [rakhoge|rakhogi]? | Will you keep the timetable? > 5
3 Do US, teen Bangalore, ek ghar wapas. Ek ka pata nahi, usne bataya nahi hai. | Two to the US, three to Bangalore, one back home. One we do not know about yet.
- Poochha usse? | Did you ask him? > 6
4 Juniors ko de denge. Hamein bhi waise hi mili thi. | We will give it to the juniors. That is how we got it.
5 Nahi yaar. Photo le li hai. | No. I took a photo.
6 Maine poochha tha. Bola offer nahi hai abhi. Humne group mein uske saamne flats ki baat band kar di. | I did. He said he has no offer yet. We stopped talking about flats in the group.
- Usne notice kiya hoga | He must have noticed > 7
7 Haan. Usne khud hi bola, normal raho yaar. Toh ab uske saath mock interview kar rahe hain. | Yes. He told us himself to be normal. So now we do mock interviews with him.
~ Hi. Kettle juniors ko de di. Do din baad woh poochhne aaye ki yeh band kaise hoti hai. | Hi. We gave the kettle to the juniors. Two days later they came to ask how to switch it off.

# phd klass y5
1 Coursework ho gaya. Ab research hai, aur chhe mahine se ek hi experiment atka hua hai. | Coursework is done. Now it is research, and one experiment has been stuck for six months.
- Kahan atka hai? | Where is it stuck? > 2
- Guide kya bolte hain? | What does your guide say? > 3
2 Pehli baar mein result aa gaya tha. Uske baad se woh dobara nahi aaya. Ya toh woh galat tha ya main ab kuch galat kar {raha|rahi} hoon. | It worked the first time. It has not worked since. Either that one was wrong, or I am doing something wrong now.
- Zyada darr kisse hai? | Which would be worse? > 4
- Kisi aur ne try kiya? | Has anybody else tried it? > 5
3 Woh patient hain. Har Thursday poochhte hain, main har Thursday wahi graph dikhat{a|i} hoon thoda alag scale pe. | They are patient. Every Thursday they ask, and every Thursday I show the same graph on a slightly different scale.
- Seedha bol do unko | Just tell them > 6
4 Pehle wala galat nikle, woh. Usi pe ek poster de chuk{a|i} hoon. | That the first one was wrong. I have already presented a poster on it.
- Toh ab? | So now? > 6
5 Ek junior ne. Usko bhi nahi aaya. Sach bolun toh thodi raahat mili. | A junior did. It did not work for them either. Honestly, I was a little relieved.
- Kyun? | Why? > 7
6 Is Thursday {bolunga|bolungi}. Raw data leke {jaunga|jaungi}, graph nahi. | I will, this Thursday. I will take the raw data, not the graph.
7 Matlab problem mere haath mein nahi hai, setup mein hai. Setup theek ho sakta hai. | It means the problem is not my hands, it is the setup. A setup can be fixed.
~ Guide ko sab dikha diya. Unhone ek hi sawaal poochha, "us din humidity kitni thi?" Hum dono hans diye. | I showed my guide everything. They asked one question, "what was the humidity that day?" We both laughed.
- Humidity thi wajah? | Was it the humidity? > 8
8 Lagta hai. Pehla run January mein tha. Ab dry box ka intezaam kar rahe hain. | It looks like it. The first run was in January. Now we are arranging a dry box.

# umar plan y5
1 Pehle thesis. Uske baad ka {sochta|sochti} hoon toh umar yaad aa jaati hai. | First the thesis. When I think beyond that I remember my age.
- Kitne saal ho gaye? | How long has it been? > 2
- Ghar pe kya bolte hain? | What do they say at home? > 3
2 Paanchva saal hai. Mere college ke dost manager ban gaye. Reunion mein sab poochhte hain, abhi bhi padh rahe ho? | It is the fifth year. My college friends are managers now. At reunions they all ask, still studying?
- Kya [bolte|bolti] ho? | What do you say? > 4
- Chhodne ka socha kabhi? | Ever thought of quitting? > 5
3 Ab nahi bolte. Papa ne ek baar phone pe kisi ko bataya ki main scientist hoon. Maine theek nahi kiya. | They do not say anything now. My father once told somebody on the phone that I am a scientist. I did not correct him.
- Ho toh sahi | Well, you are one > 6
4 Haan bol {deta|deti} hoon. Samjhane mein aadha ghanta lagta hai aur khaana thanda ho jaata hai. | I say yes. Explaining takes half an hour and the food gets cold.
5 Doosre saal mein. Resign ka mail draft mein pada tha. Phir ek paper accept hua aur main bhool {gaya|gayi} usko delete karna. | In the second year. The mail was in my drafts. Then a paper got accepted and I forgot to delete it.
- Abhi bhi hai? | Is it still there? > 7
6 Shayad. Pehla paper aane ke baad thoda laga tha. | Maybe. It felt a bit like that after the first paper.
7 Hai. Kabhi kabhi padh {leta|leti} hoon. Usme spelling mistake hai ek. | Yes. I read it now and then. It has a spelling mistake.

# mtech study y4
1 %dept, M.Tech. Pehle do saal naukri ki thi, phir GATE diya. | %dept, M.Tech. I worked for two years first, then took GATE.
- Naukri kyun chhodi? | Why did you leave the job? > 2
- Wapas padhna kaisa hai? | How is it to study again? > 3
2 Kaam theek tha. Par main har din wahi teen Excel sheet khol{ta|ti} {tha|thi}. Ek din laga ki paanch saal baad bhi yahi khulengi. | The work was fine. But I opened the same three Excel sheets every day. One day I thought, in five years it will still be these.
- Ghar wale maane? | Did your family agree? > 4
3 Haath se likhne ki aadat chali gayi thi. Pehle exam mein teen page ke baad haath dard karne laga. | I had lost the habit of writing by hand. In the first exam my hand hurt after three pages.
- B.Tech walon ke saath class hai? | Are your classes with the B.Techs? > 5
4 Mummy ko salary band hone ki tension thi. Maine chhe mahine ki savings dikhayi, tab maani. | My mother worried about the salary stopping. I showed her six months of savings, then she agreed.
- Ab kya socha hai? | What are you thinking now? > 6
5 Kuch. Woh mujhe {"sir"|"ma'am"} bolte the pehle hafte. Ab naam se bulate hain, achha lagta hai. | Some. They called me formally for the first week. Now they use my name, I like that.
6 Core company mein try {karunga|karungi}. Nahi hua toh wahi Excel, par is baar mujhe pata hoga ki maine try kiya. | I will try for a core company. If not, Excel again, but then I will know I tried.

# neend sleep b/g
1 Aaj kal teen baje ke baad. Let {jaata|jaati} hoon par neend nahi aati. | These days after three. I lie down but I do not fall asleep.
- Kuch chal raha hai? | Is something on your mind? > 2
- Kab se? | Since when? > 3
2 Kuch bada nahi. Din bhar kaam mein nikal jaata hai, phir raat ko sab ek saath yaad aata hai. | Nothing big. The day goes in work, and then at night I think of everything at once.
- Kisi se baat ki? | Have you talked to anybody? > 4
- Phone door rakh ke dekha? | Have you tried keeping the phone away? > 5
3 Midsem ke baad se. Pehle exam ki wajah se jaag{ta|ti} {tha|thi}, ab exam nahi hai par aadat hai. | Since the midsems. I stayed up for the exams, now there are none but the habit is there.
- Kisi se baat ki? | Have you talked to anybody? > 4
4 Haan, wellness centre {gaya|gayi} {tha|thi} ek baar. Laga tha ajeeb hoga, par bas baat hi thi. Agle hafte phir jaana hai. | Yes, I went to the wellness centre once. I thought it would be strange, but it was just talking. I go again next week.
- Achha kiya | Good that you went > 6
5 Haan, do din chala. Phir alarm ke liye wapas le liya. | Yes, it worked for two days. Then I took it back for the alarm.
- Alarm clock le lo ek | Get an alarm clock > 7
6 Roommate ne bola tha jaane ko. Main {hota|hoti} toh nahi {jaata akele|jaati akeli}. | My roommate told me to go. I would not have gone by myself.
7 Haan, market mein mil jayegi. Yeh maine socha hi nahi. | Yes, I can get one in the market. I had not thought of that.
~ Hi. Kal ek baje so {gaya|gayi}. Pehli baar is mahine. | Hi. I was asleep by one yesterday. First time this month.

# dost hostel b/g,y1/y2
1 H%hostel. Is saal wing badal gayi, pehle saal wale sab alag ho gaye. | H%hostel. The wing changed this year, everybody from the first year is spread out.
- Miss [karte|karti] ho? | Do you miss them? > 2
- Nayi wing kaisi hai? | How is the new wing? > 3
2 Ek ko. Hum roz saath khaate the. Ab milte hain toh "chalte hain kabhi" bolte hain aur jaate nahi. | One of them. We ate together every day. Now when we meet we say "let us go sometime" and never do.
- Kuch hua tha? | Did something happen? > 4
- Tum bula lo | You could ask > 5
3 Achhi hai, sab padhne wale hain. Darwaze band rehte hain. Pehle saal mein koi band nahi karta tha. | Good, everybody studies. The doors stay shut. In the first year nobody shut theirs.
- Tum khula [rakhte|rakhti] ho? | Do you keep yours open? > 6
4 Nahi, wahi toh. Ladaai hoti toh sorry bol dete. Bas timetable alag ho gaya. | No, that is it. If we had fought one of us could say sorry. It is just that the timetables changed.
- Tum bula lo | You could ask > 5
5 Haan. Uska birthday hai Friday ko. Cake se zyada usko Gulmohar ka dosa pasand hai. | Yes. It is their birthday on Friday. They like the dosa at Gulmohar more than cake.
6 Raat ko, haan. Pichhle hafte {ek ladka charger maangne aaya aur do ghante baitha raha|ek ladki charger maangne aayi aur do ghante baithi rahi}. | At night, yes. Last week someone came to borrow a charger and stayed for two hours.
~ Hey. Gaye the dosa khaane. Do minute ajeeb tha, phir normal. | Hey. We went for the dosa. It was awkward for two minutes, then normal.

# lab prof b/g,y2/y3/y4
1 Zyada tar achhe hain. Ek ke saath main project kar {raha|rahi} hoon, unse kaafi seekha. | Most of them are good. I am doing a project with one, I have learnt a lot from them.
- Kya seekha? | What did you learn? > 2
- Project mein kaise liya? | How did you get the project? > 3
2 Bolna ki mujhe nahi pata. Woh khud meeting mein bolte hain, "yeh mujhe nahi aata, tum padh ke batao". | To say I do not know. They say it themselves in meetings, "I do not know this, read up and tell me".
- Aur tum [batate|batati] ho? | And do you? > 4
3 Teen profs ko mail kiya tha. Do ka jawab nahi aaya. Inhone bola kal aa jao, aur ek paper pakda diya. | I wrote to three profs. Two did not answer. This one said come tomorrow, and handed me a paper.
- Samajh aaya paper? | Did you understand it? > 5
4 Pehli baar galat bataya tha. Unhone board pe mere saath poora kiya, ek ghanta laga. | The first time I got it wrong. They worked through it on the board with me, it took an hour.
5 Pehla page. Maine wahi bola, pehla page samajh aaya. Unhone bola theek hai, doosre se shuru karte hain. | The first page. That is what I said. They said fine, we start from the second.

# coaching home b/g,hi
1 %town se hoon, par do saal Kota mein {tha|thi}. Toh ghar se door rehne ki aadat thi. | I am from %town, but I was in Kota for two years. So I was used to being away.
- Kaisa tha Kota? | What was Kota like? > 2
- Yahan se alag hai? | Is it different here? > 3
2 Ek kamra, ek table, aur deewar pe formule. Dost the, par sabko sabki rank pata thi. | One room, one table, and formulas on the wall. I had friends, but we all knew each other's rank.
- Kisi se contact hai? | Are you in touch with anybody? > 4
- Wapas [gaye|gayi] kabhi? | Did you ever go back? > 5
3 Bahut. Pehle hafte yahan kisi ne poochha tumhe kya pasand hai, aur mere paas jawab nahi tha. | Very. In the first week here somebody asked what I like, and I had no answer.
- Ab hai? | Do you have one now? > 6
4 Ek hai. Uska nahi hua tha. Woh ab BSc kar raha hai, khush hai. Shuru mein main use phone karne se bach{ta|ti} {tha|thi}. | One. He did not get in. He is doing a BSc now and is happy. At first I avoided calling him.
- Kyun? | Why? > 7
5 Ek baar, train badalni thi. Mess wale bhaiya ne pehchaan liya. Unhone sabse pehle poochha, wazan badha? | Once, I had to change trains. The man from the mess recognised me. The first thing he asked was whether I had put on weight.
6 Thoda. Birding. Subah chhe baje lake pe {jaata|jaati} hoon do logon ke saath. Pehle naam bhi nahi pata the. | A little. Birds. I go to the lake at six in the morning with two others. I did not even know the names before.
- Kya dikhta hai? | What do you see? > 8
7 Laga ki main kya {bolunga|bolungi}. Phir usne khud phone kiya, aur poochha hostel ka khana kaisa hai. | I did not know what I would say. Then he called me himself and asked how the hostel food is.
8 Kingfisher roz. Heron. Ek baar osprey, par uspe hum teeno abhi bhi agree nahi karte. | Kingfishers every day. Herons. Once an osprey, but the three of us still do not agree on that.

# lakewater animal Env. Science/Chemistry/Civil
1 Magarmach dekha hai do baar. Main lake ke paani ka sample {leta|leti} hoon, isliye wahan aana jaana hai. | I have seen the crocodile twice. I take water samples from the lake, so I am there often.
- Paani kaisa hai? | How is the water? > 2
- Darr nahi lagta? | Are you not scared? > 3
2 Hyacinth bahut hai, matlab paani mein nutrients zyada hain. Uske neeche oxygen kam ho jaati hai. | There is a lot of hyacinth, which means too many nutrients. Under it there is less oxygen.
- Hataate nahi usko? | Do they not remove it? > 4
- Tumhara data kya bolta hai? | What does your data say? > 5
3 Hum kinare se lete hain, aur do log hote hain. Ek sirf paani dekhta rehta hai. | We work from the edge, and there are always two of us. One only watches the water.
- Aur dikha tab? | And when you saw it? > 6
4 Hataate hain, phir aa jaata hai. Jab tak ganda paani aata rahega tab tak yahi hoga. | They do, and it comes back. As long as dirty water keeps coming in it will be like this.
5 Baarish ke baad thoda better, phir wapas. Mere paas sirf ek saal ka data hai, usse bada kuch bol nahi sakte. | A little better after the rains, then back. I only have one year of data, you cannot claim much from that.
6 Door tha, dhoop mein leta hua. Humne bottle band ki aur chale aaye. Report mein likha "sampling incomplete". | It was far off, lying in the sun. We closed the bottle and left. In the report we wrote "sampling incomplete".

# khaana mess b/g
1 Chal jaata hai. Waise main ab khud banana seekh {raha|rahi} hoon, induction pe. | It will do. I am learning to cook myself now, on an induction plate.
- Kya [banate|banati] ho? | What do you make? > 2
- Kyun shuru kiya? | Why did you start? > 3
2 Khichdi, anda, aur ek sabzi. Mummy ko video call pe {dikhata|dikhati} hoon, woh bolti hain gas kam karo. Induction hai mummy. | Khichdi, eggs and one vegetable. I show my mother on a video call, she says turn the gas down. It is induction, Ma.
- Unki recipe hai? | Is it her recipe? > 4
3 Agle saal bahar rehna hoga. Aur nani ki ek kadhi hai jo mummy ko bhi nahi aati. Woh seekhni hai. | Next year I have to live outside. And there is a kadhi my grandmother makes that even my mother cannot. I want to learn that.
- Nani se poochha? | Did you ask her? > 5
4 Recipe nahi hai. Woh bolti hain "andaaz se". Maine ek baar unka andaaz weighing scale pe naap liya. | There is no recipe. She says "by feel". Once I measured her feel on a weighing scale.
- Kitna nikla? | And? > 6
5 Phone pe bataya unhone, do baar, dono baar alag. Ab chhuttiyon mein saath {khade|khadi} hoke {seekhunga|seekhungi}. | She told me on the phone twice, differently each time. In the holidays I will stand next to her and learn.
6 Har baar wahi, do gram idhar udhar. Main {hairan tha|hairan thi}. | The same every time, give or take two grams. I was surprised.
~ Hi. Kadhi banayi kal. Phati nahi is baar. Taste nani jaisa nahi tha, par theek tha. | Hi. I made the kadhi yesterday. It did not split this time. It did not taste like hers, but it was good.

# startup plan b/g,y2/y3/y4
1 Do dost ke saath kuch bana rahe hain. Mess ke waste ko track karne ka. | I am building something with two friends. It tracks food waste in the mess.
- Kaise kaam karta hai? | How does it work? > 2
- Job nahi [loge|logi]? | Will you not take a job? > 3
2 Bin ke neeche scale hai. Roz ka number aata hai. Rajma wale din sabse kam waste, lauki wale din sabse zyada. | There is a scale under the bin. You get a number every day. The least is wasted on rajma day, the most on bottle gourd day.
- Mess walon ne kya bola? | What did the mess people say? > 4
- Kisi ne kharida? | Has anybody bought it? > 5
3 Yahi jhagda chal raha hai. Teen mein se ek ko offer hai, usko April tak jawab dena hai. | That is the argument right now. One of the three has an offer and has to answer by April.
- Tum kya [chahte|chahti] ho? | What do you want? > 6
4 Pehle laga hum unki galti nikaal rahe hain. Phir ek cook ne khud bola, isse pata chalega kitna banana hai. | At first they thought we were finding fault. Then one of the cooks said it would tell them how much to make.
- Phir? | Then? > 5
5 Ek hostel use kar raha hai, free mein. Paise lene ki baat aati hai toh hum teeno ek doosre ko dekhte hain. | One hostel uses it, for free. When it comes to charging money the three of us look at each other.
6 Ki woh ruke. Par yeh usko bola nahi hai, kyunki uske ghar ki situation mujhe pata hai. | I want him to stay. But I have not told him, because I know how things are at his home.
- Bol dena chahiye shayad | Maybe you should tell him > 7
7 Haan. Kam se kam usko pata toh ho. | Yes. At least he should know.
~ Usse baat ki. Woh job le raha hai, par weekend pe kaam karega. Pata nahi kitna chalega, par theek hai. | I talked to him. He is taking the job, but will work on weekends. I do not know how long that will last, but it is fine.

# teach fun b/g
1 Weekend pe hum kuch log campus ke staff ke bachchon ko padhate hain. | On weekends some of us teach the children of campus staff.
- Kya [padhate|padhati] ho? | What do you teach? > 2
- Kaise shuru hua? | How did you start? > 3
2 Aathvi ki maths. Ek ladki hai, har sawaal ka doosra tareeka nikaal deti hai. Mujhe ghar se padh ke jaana padta hai. | Eighth-grade maths. There is one girl who finds a second way for every problem. I have to prepare at home.
- Usko bataya yeh? | Have you told her that? > 4
- Padhana mushkil hai? | Is teaching hard? > 5
3 Room saaf karne wale bhaiya ne poochha tha, bete ko fractions samjha doge? Phir woh teen aur bachche le aaya. | The man who cleans our rooms asked, can you explain fractions to my son? Then the boy brought three more.
- Fractions samjhe woh? | Did he get fractions? > 6
4 Haan. Usne bola aapka tareeka lamba hai. | Yes. She said my way is long.
5 Jo cheez mujhe aati hai woh kyun aati hai, yeh batana mushkil hai. Minus into minus plus kyun hota hai, do din socha maine. | It is hard to say why I know the things I know. Why minus times minus is plus, I thought about that for two days.
6 Roti se. Copy pe nahi samjha, roti ke chaar tukde kiye toh turant. | With a roti. Not on paper, but when we tore a roti in four he had it at once.

# tippast tip b/g,y3/y4/y5
1 Pehle saal mein maine sab join kar liya tha. Chaar clubs, do teams. Kuch bhi theek se nahi hua. | In my first year I joined everything. Four clubs, two teams. Nothing got done properly.
- Phir kya chhoda? | What did you drop? > 2
- Pachtava hai? | Do you regret it? > 3
2 Sab, ek ko chhod ke. Debate rakha. Usme main sabse kharab {tha|thi}, par wahan jaane ka mann karta tha. | Everything but one. I kept debating. I was worst at it, but I felt like going.
- Ab kaisa hai? | How are you at it now? > 4
3 Nahi. Par teen logon ko maine bola tha aa {raha|rahi} hoon, aur {gaya|gayi} nahi. Woh yaad rehta hai. | No. But I told three people I was coming, and did not go. I remember that.
- Unse mile baad mein? | Did you meet them later? > 5
4 Theek. Ab freshers ko judge {karta|karti} hoon. Sabke haath kaanpte hain, mere bhi kaanpte the. | Decent. I judge the freshers now. Everybody's hands shake, mine did too.
5 Ek mere saath lab mein nikla. Usko yaad bhi nahi tha. | One turned up in my lab. They did not even remember.

# teachp work p
1 Is sem mein pehle saal ka course padha {raha|rahi} hoon. Research thodi peeche chal rahi hai. | I am teaching the first-year course this semester. Research has fallen a little behind.
- Pehla saal mushkil hai? | Is the first year hard to teach? > 2
- Research mein kya chal raha hai? | What is happening in research? > 3
2 Haan. Sab apne school ke topper hain, aur pehle quiz mein aadhe fail hote hain. Uske baad wali class sabse zaroori hoti hai. | Yes. All of them topped their schools, and half fail the first quiz. The class after that is the most important one.
- Us class mein kya [karte|karti] hain? | What do you do in that class? > 4
- Kisi student ki yaad hai? | Is there a student you remember? > 5
3 Ek student ka kaam teen baar reject hua. Teesri baar reviewer sahi tha, humein bhi dikh gaya. Ab dobara kar rahe hain. | One student's work was rejected three times. The third time the reviewer was right, we saw it too. Now we are redoing it.
- Student kaisa hai? | How is the student taking it? > 6
4 Main paper dobara board pe solve {karta|karti} hoon, aur {batata|batati} hoon ki maine khud pehli baar kahan galti ki thi. | I solve the paper again on the board, and show where I went wrong myself the first time.
5 Ek the, peeche baithte the, kabhi nahi bole. Course ke baad mail aaya, do line ka. Us mail ko maine rakha hai. | There was one who sat at the back and never spoke. After the course a mail came, two lines. I have kept it.
- Kya likha tha? | What did it say? > 7
6 Pehle hafte lab nahi aaye. Phir aaye aur khud bole ki control experiment hi galat tha. Us din mujhe laga PhD ho jayegi. | They stayed away for a week. Then they came and said themselves that the control was wrong. That day I knew they would finish.
7 Ki unhone major badalne ka irada chhod diya. Maine kabhi poochha nahi ki kyun. | That they had decided not to change their field. I never asked why.

# failp adv p
1 Advice toh kya dun. Ek baat jo main {dekhta|dekhti} hoon: log madad bahut der se maangte hain. | I am not sure about advice. One thing I notice: people ask for help very late.
- Kyun, lagta hai aapko? | Why do you think that is? > 2
- Aapne maangi thi? | Did you ask? > 3
2 Unko lagta hai mujhe time nahi hai. Aur sach yeh hai ki kabhi kabhi nahi hota. Phir bhi aana chahiye. | They think I have no time. And the truth is, sometimes I do not. They should still come.
- Office hours mein kitne aate hain? | How many come to your office hours? > 4
3 Nahi. Apni PhD mein ek saal galat equation pe lagaya. Bagal wale office mein jisko pata tha, usse nahi poochha. | No. I spent a year of my PhD on a wrong equation. The person in the next office knew, and I did not ask.
- Kab pata chala? | How did you find out? > 5
4 Exam se pehle bees. Baaki hafte mein ek ya do. Woh ek do mujhe naam se yaad rehte hain. | Twenty before an exam. One or two in other weeks. Those one or two I know by name.
5 Chai pe. Unhone napkin pe likh ke dikhaya, do minute mein. | Over tea. They wrote it on a napkin for me, in two minutes.

# oldp change p
1 Buildings bahut badh gayi. Par jo sach mein badla hai, woh yeh ki ab class ke baad koi rukta nahi. | A lot more buildings. But the real change is that nobody stays back after class now.
- Pehle rukte the? | Did they before? > 2
- Phone ki wajah se? | Because of phones? > 3
2 Haan, corridor mein aadha ghanta aur chalta tha. Kabhi kabhi asli lecture wahi hota tha. | Yes, it went on for half an hour in the corridor. Sometimes that was the real lecture.
- Aap kuch [karte|karti] hain iske liye? | Do you do anything about it? > 4
3 Mujhe nahi lagta. Unke paas agli class hai, phir club, phir assignment. Humne hi timetable aisa banaya hai. | I do not think so. They have the next class, then a club, then an assignment. We made the timetable like that.
4 Lecture dus minute pehle khatam kar {deta|deti} hoon. Zyada tar chale jaate hain. Teen ruk jaate hain. | I finish ten minutes early. Most leave. Three stay.

# guardnight shift guard
1 Theek hai ji. Is mahine raat ki hai, das se chhe. | It is all right. This month I have nights, ten to six.
- Raat ko kya [karte|karti] hain? | What do you do at night? > 2
- Ghar wale kya bolte hain? | What does your family say? > 3
2 Do baje tak bachche aate jaate rehte hain. Teen se paanch koi nahi. Tab main register ki purani entries {padhta|padhti} hoon. | Students come and go till two. From three to five, nobody. Then I read the old entries in the register.
- Kuch interesting milta hai? | Anything interesting? > 4
3 Beti subah school jaati hai jab main ghar {pahunchta|pahunchti} hoon. Das minute milte hain. Uski copy main raat ko le {aata|aati} hoon, check karke. | My daughter leaves for school when I get home. We get ten minutes. I bring her notebook here at night and check it.
- Kaunsi class mein hai? | Which class is she in? > 5
- Aap [padhate|padhati] hain? | You teach her? > 6
4 Purpose ke column mein ek ladka roz likhta tha "chai". Ek din likha "last chai". Us din uska convocation tha. | Under purpose one boy wrote "tea" every day. One day he wrote "last tea". It was his convocation.
- Baat hui usse? | Did you talk to him? > 7
5 Gyarahvi, science. Bolti hai yahin aana hai. Main kuch nahi bolta, bas form ki date yaad rakhi hai. | Eleventh, science. She says she wants to come here. I say nothing, I just remember the date of the form.
6 Maths tak aati thi mujhe. Ab nahi. Yahan ke ek PhD wale saheb Sunday ko dekh dete hain. | I could do the maths up to a point. Not any more. A PhD student here looks at it on Sundays.
7 Haan, haath milaya. Ab har saal New Year pe phone karta hai. | Yes, we shook hands. He calls every New Year.
~ Namaskar. Beti ka test tha. Pachasi aaye. Usko kam lage, mujhe nahi. | Hello. My daughter had a test. She got eighty-five. She thinks it is low, I do not.

# guardlong long guard
1 Baarah saal. Pehle yeh saamne wali building nahi thi, seedha pahadi dikhti thi. | Twelve years. This building in front was not there, you could see straight to the hill.
- Kya kya badla hai? | What has changed? > 2
- Yahan aane se pehle? | And before you came here? > 3
2 Pehle sabko chehre se jaante the. Ab itne log hain ki card dekhna padta hai. Bachche bura maan jaate hain kabhi kabhi. | We used to know everybody by face. Now there are so many that we have to check cards. Students mind it sometimes.
- Aapko bura lagta hai? | Does that bother you? > 4
3 Gaon mein kheti thi, Satara side. Do saal paani nahi aaya, phir bhai ne yahan ka bataya. | We farmed in the village, near Satara. Two years without water, then my brother told me about this place.
- Wapas jaane ka mann hai? | Do you want to go back? > 5
4 Nahi ji. Ek baar jisko roka tha, uske papa ko main hi hospital leke {gaya tha|gayi thi} raat ko. Uske baad woh khud card nikaal leta hai. | No. One I had stopped, I took his father to the hospital one night. Since then he takes out his card by himself.
5 Zameen hai abhi bhi. Retire hoke. Aam ke chaar pedh lagaye hain, tab tak bade ho jayenge. | The land is still there. When I retire. I have planted four mango trees, they will be grown by then.

# cookhome own cook
1 Hum log last mein khaate hain, saadhe teen baje. Kabhi kabhi ghar jaisa kuch bana lete hain apne liye. | We eat last, at half past three. Sometimes we make something from home for ourselves.
- Ghar kahan hai aapka? | Where is home? > 2
- Kya [banate|banati] hain? | What do you make? > 3
2 Udupi ke paas. Pandrah saal ho gaye yahan. Saal mein ek baar {jaata|jaati} hoon, pandrah din. | Near Udupi. I have been here fifteen years. I go once a year, for fifteen days.
- Yahan kaise aaye? | How did you come here? > 4
3 Machhi, kabhi kabhi. Menu mein nahi hai, toh smell aate hi students poochhne lagte hain. | Fish, sometimes. It is not on the menu, so when they smell it the students start asking.
- Dete hain unko? | Do you give them some? > 5
4 Chacha ka counter tha. Chhe mahine ke liye {aaya tha|aayi thi}. Pehle din mujhse do sau dosa mein se aadhe jal gaye. | My uncle had the counter. I came for six months. On the first day I burnt half of two hundred dosas.
- Phir kab seekha? | When did you learn? > 6
5 Ek plate alag rakhte hain. Jo bachcha exam mein nahi kha raha hota, usko. | We keep one plate aside. For whoever is not eating during exams.
- Pata chal jaata hai? | You can tell? > 7
6 Teen mahine mein. Ab tawa ki awaaz se pata chalta hai garam hai ya nahi. | In three months. Now I can hear whether the pan is hot.
7 Roz do samosa lene wala sirf chai le, toh pata chal jaata hai. | When somebody who takes two samosas daily takes only tea, you know.

# staffwork work staff
1 Subah saat baje se. Baarish ke baad patte zyada hote hain, toh do round lagte hain. | Since seven. After rain there are more leaves, so it takes two rounds.
- Kitna area hai aapka? | How big is your area? > 2
- Subah kaisa hota hai yahan? | What is it like here in the morning? > 3
2 Yahan se us mod tak. Is saal ek aadmi kam hai, toh thoda zyada. | From here to that bend. We are one short this year, so a bit more.
- Bola aapne kisi ko? | Did you tell anybody? > 4
3 Achha. Pakshi bahut hote hain. Ek dhanesh aata hai us pedh pe, aath baje se pehle. | Nice. There are many birds. A hornbill comes to that tree, before eight.
- Maine kabhi nahi dekha | I have never seen it > 5
4 Supervisor ko pata hai. Bola hai agle mahine koi aayega. | The supervisor knows. He says somebody will come next month.
5 Saat baje aao. Upar dekhna, awaaz pehle aati hai. | Come at seven. Look up, you hear it first.

# parent why visitor
1 Bete ka admission hua hai. Kal chhod ke wapas jaana hai. | Our son got admission. Tomorrow we leave him and go back.
- Kaisa lag raha hai? | How does it feel? > 2
- Woh kahan hai abhi? | Where is he now? > 3
2 Khushi hai. Subah se teen baar uski bucket kharidi hai, ek hi kaafi thi. | Happy. We have bought him three buckets since morning, one was enough.
- Roz phone karega woh | He will call every day > 4
- Pehli baar door jaa raha hai? | Is it his first time away? > 5
3 Apne naye doston ke saath. Bola aap log ghoom lo. Hum ghoom rahe hain. | With his new friends. He said, you go and look around. So we are looking around.
- Achha hai na yeh? | That is a good thing, no? > 6
4 Pehle mahine karega. Phir kam. Humne bhi apne ghar pe yahi kiya tha. | For the first month. Then less. We did the same to our parents.
5 Haan. Raat ko paani peene uthta hai, light nahi jalata. Yahan toh usko kamra bhi nahi pata. | Yes. He gets up for water at night and does not put the light on. Here he does not even know the room.
6 Haan. Bas itni jaldi hoga yeh nahi socha tha. | Yes. I just did not think it would be this soon.

# alum why visitor
1 Main yahin {padha tha|padhi thi}, bees saal pehle. Kaam se Mumbai {aaya|aayi}, toh socha dekh loon. | I studied here, twenty years ago. I came to Mumbai for work and thought I would have a look.
- Kya dhoondh [rahe|rahi] hain? | What are you looking for? > 2
- Pehchaan mein aa raha hai? | Do you recognise it? > 3
2 Apna room. Hostel mein ab koi aur hai, usne andar bula liya. Khidki se wahi pedh dikhta hai. | My old room. Somebody else lives there now, they asked me in. The same tree is outside the window.
- Kya baat hui usse? | What did you talk about? > 4
3 Aadha. Raaste wahi hain, buildings nayi hain. Pair khud mud jaate hain, phir saamne kuch aur hota hai. | Half. The roads are the same, the buildings are new. My feet turn by themselves, and then something else is standing there.
- Purane dost milte hain? | Do you meet your old friends? > 5
4 Usne poochha, tension kam hoti hai baad mein? Maine bola alag hoti hai. Shayad kuch aur bolna chahiye tha. | They asked if the worry gets less later. I said it becomes a different kind. Maybe I should have said something else.
- Sach toh yahi hai | It is the truth > 6
5 Teen se. Group mein sau log hain, par phone teen ka hi aata hai. | Three of them. There are a hundred in the group, but only three call.
6 Haan. Maine apna number de diya usko. | Yes. I gave them my number.

# runj train j
1 Marathon ke liye. Pehli baar hai, aur sach mein mujhe daudna pasand nahi tha. | For the marathon. It is my first, and I did not even like running.
- Toh kyun shuru kiya? | Then why did you start? > 2
- Kitna ho jaata hai ab? | How far do you get now? > 3
2 Papa ko sugar nikla. Doctor ne unhe chalne bola. Maine bola aap chalo, main bhi {daudunga|daudungi}, phone pe batayenge. | My father was found to have diabetes. The doctor told him to walk. I said you walk and I will run, and we tell each other on the phone.
- Woh chalte hain? | Does he walk? > 4
3 Barah kilometre. Aath ke baad dimaag bolta hai ruk ja. Uske baad ek kilometre aur, phir woh chup ho jaata hai. | Twelve kilometres. After eight my mind says stop. One more after that and it goes quiet.
4 Roz. Mujhse zyada regular hain. Kal unka chhe hua, mera paanch. | Every day. He is more regular than me. Yesterday he did six and I did five.
~ Hi! Aaj pandrah ho gaya. Papa ko screenshot bheja hai. | Hi! I did fifteen today. I sent my father the screenshot.

# drive stop driver
1 Hostel, gymkhana, Main Building, LHC. Din mein chaalees chakkar ho jaate hain. | Hostels, gymkhana, Main Building, LHC. It comes to forty rounds a day.
- Bore nahi hote? | Do you not get bored? > 2
- Pehle kya [chalate the|chalati thi]? | What did you drive before? > 3
2 Nahi. Subah sab chup hote hain, shaam ko sab bolte hain. Raasta wahi, par log alag. | No. In the morning everybody is quiet, in the evening they all talk. The road is the same, the people are not.
- Kya [sunte|sunti] hain? | What do you hear? > 4
3 Auto, Kurla mein. Wahan paise zyada the, par ghar pahunchne ka time nahi tha. | An auto, in Kurla. The money was better, but I never knew when I would get home.
4 Exam ka zyada. Kabhi koi phone pe ro raha hota hai. Tab main breaker pe dheere {karta|karti} hoon. | Exams mostly. Sometimes somebody is crying on the phone. Then I go slowly over the breakers.
`;
export const TALES = TEXT.split(/\n(?=# )/)
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => {
    const [h, ...L] = s.split('\n'),
      [, id, on, ...w] = h.split(' '),
      who = w
        .join(' ')
        .split(',')
        .map((g) => g.split('/')),
      N = {};
    let n = null;
    for (const l of L) {
      const r = /^- (.*) > (\d+)$/.exec(l);
      if (r) n.r.push({ q: r[1], to: r[2] });
      else {
        const m = /^(\d+|~) (.*)$/.exec(l);
        n = N[m[1]] = { t: m[2], r: [] };
      }
    }
    return { id, on, N, fits: (k) => who.every((g) => g.some((x) => k.includes(x))) };
  });
