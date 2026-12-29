import json,re,os,collections
O='out/';D=os.environ['DEST']+'/data/';os.makedirs(D,exist_ok=True)
B=json.load(open(O+'buildings_raw.json'))
FIX={'Viktor Menezes Convention Centre':'Victor Menezes Convention Centre','Hotel 13':'Hostel 13','Hostel 19m':'Hostel 19','Hostel No. 10':'Hostel 10','Lecture Hall':'Lecture Hall Complex 1 & 2','IIT Bombay Central Library':'Central Library','SOM':'Shailesh J. Mehta School of Management','OLD CSE':'Old CSE Building','Computer Science & Engineering Center (New)':'CSE New Building','Department of Metalurgical and Material Science Engineering':'Metallurgical Engineering & Materials Science','Department of Bio sciences and Bio engineering':'Biosciences & Bioengineering','Project staff reisdence':'Project Staff Residence','SAC':'Students’ Activity Centre (New SAC)','Indoor court':'Gymkhana Indoor Courts','VanVihar':'Van Vihar Guest House','Jal Vihar Guest House':'Jal Vihar Guest House','PC Saxena Auditorium LT':'P. C. Saxena Auditorium','CEN':'Centre of Excellence in Nanoelectronics (CEN)','Industrial Design Center':'IDC School of Design','F1 Shed , Virtual Labs':'F1 Shed, Virtual Labs','Society for Applied Microwave Electronics Engineering & Research':'SAMEER','hostel 6 mess':'Hostel 6 Mess','PHO':'Public Health Office (PHO)','ASPIRE IIT Bombay Research Park Foundation':'ASPIRE Research Park','IIT Powai Mumbai SO':'IIT Powai Post Office','Earth Science Department':'Earth Sciences','Mathematics Department':'Mathematics','Aerospace Department':'Aerospace Engineering','Mechanical Engineering Department':'Mechanical Engineering','Centre of Studies in Resources Engineering':'CSRE','CSRE Building':'CSRE Annexe','H-15 Wing B':'Hostel 15 B','Rahul Bajaj Technology Innovation Centre':'Rahul Bajaj Technology Innovation Centre','Convocation Hall':'Convocation Hall','Mess':'Hostel Mess','0th Wing of Hostel-1':'Hostel 1, Wing 0','H2 Canteen':'Hostel 2 Canteen'}
FLAT=re.compile(r'^(2B|B ?-? ?\d|B\d|C-?\d|H[12]|KV-\d|Type ?1|DRDO \(|CTR|White House|MW)')
TOW={'Ananta','Aravali','Gulmohar','Himadri','Nilgiri','Sahyadri','Satpura','Shivalik','Tulsi','Vidya Nivas','Vihar House','Tansa House'}
rows=[]
for b in B:
    n=b['n'].strip();t=b['t'];c='out'
    if b['c']:
        n=FIX.get(n,n)
        m=re.match(r'Hostel (?:No\. )?(\d+)',n);hn=int(m.group(1)) if m else None
        if t=='bungalow' and n.startswith('Bungalow'):n='Faculty bungalow';c='home'
        elif FLAT.match(n) and not hn and 'Canteen' not in n:n='Staff quarters';c='home'
        elif hn or 'Hostel' in n or t=='dormitory' or n.startswith('Tansa'):c='hostel'
        elif any(n.startswith(x) for x in TOW) or t in('apartments','residential','bungalow') and 'CSRE' not in n:
            c='home';n=re.sub(r' ?\([^)]*\)','',n)
        elif n in('Gymkhana Indoor Courts','Students’ Activity Centre (New SAC)'):c='sport'
        elif t in('hotel',) or 'Guest House' in n:c='guest'
        elif t in('university','construction','industrial','greenhouse','garage') or 'Library' in n or 'CSRE' in n or 'Main Building' in n or 'ASPIRE' in n or 'Convention' in n:c='academic'
        elif t=='roof':c='roof'
        elif n=='Gulmohar':c='food'
        else:c='service'
        if n=='Gulmohar' and t=='yes':c='food'
        r=dict(n=n,c=c,hn=hn)
    else:r=dict(n='',c='out')
    r.update(h=b['h'],s=b['src'],lv=b['lv'],y=b['y'],yl=b['yl'],a=b['a'],x=b['x'],z=b['z'],r=b['r'],t=t)
    if t=='roof':r['roof']=1
    rows.append({k:v for k,v in r.items() if v is not None and v!=''})
# Height corrections, checked against photos on Wikimedia Commons. The satellite layer reads low for old hostels
# hidden under trees (Hostel 5 has three floors) and high for towers (Padmavihar has about twelve).
PHOTO={'Hostel 5 A':10.5,'Hostel 5 B':10.5,'Hostel 5 C':10.5,'Nandan Nilekani Main Building':17,'Padmavihar Guest House':42}
for r in rows:
    n=r.get('n','')
    if n in PHOTO:r['h'],r['s']=PHOTO[n],'photo'
    elif r.get('hn') in(1,2,3,4,6,7,8,9,11) and r['h']<=13 and not re.search('mess|canteen|Wing 0',n,re.I):r['h'],r['s']=10.5,'est'
    elif r['s']=='sat' and r['h']>45:r['h'],r['s']=round(45+(r['h']-45)*.4,1),'adj'
    if n=='Hostel-1, 22kV Sub-station':r['n']='Hostel 1 Substation (22 kV)';r['c']='service';r.pop('hn',None)
    if n=='Kendriya Vidyalaya Regional Office':r['c']='service'
rows.sort(key=lambda r:(r['c']=='out',r['c'],r.get('n','~')))
open(D+'buildings.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n')
print(collections.Counter(r['c'] for r in rows))
print('unnamed big',[(r['c'],r['t'],r['a'],r['h'],r['x'],r['z']) for r in rows if r['c']!='out' and not r.get('n') and r['a']>450])
print('roofs',[(r.get('n'),r['a'],r['x'],r['z'],len(r['r'][0])//2) for r in rows if r.get('roof') and r['c']!='out'])
print('tall',sorted([(r['h'],r.get('n'),r['a']) for r in rows if r['c']!='out'],reverse=True,key=lambda q:q[0])[:26])
P=json.load(open(O+'places_raw.json'));out=[];seen=set()
PF={'dhaba':'Dhaba (Academic Area)','badlu canteen(kresit)':'Badlu Canteen, KReSIT','chef talk, hostel 2':'Hostel 2 Mess','shiru cafe':'Shiru Café','hostel 10':'Hostel 10 Canteen','H1: Canteen':'Hostel 1 Canteen','H3 canteen':'Hostel 3 Canteen','Hostel-9 Canteen':'Hostel 9 Canteen','shiv jumbo hostel 15':'Shiv Jumbo, Hostel 15','Jeevan jyoti, hostel 15 c wing':'Jeevan Jyoti, Hostel 15','Amul parlour':'Amul Parlour, H12–13','शिरु':'','KreSIT - globes':'KReSIT Globes','Nature Embedded - The Tree':'Nature Embedded: The Tree','Hostel 14 - Conical sculpture':'Conical Sculpture, H14','imk Bakery':'IMK Bakery','Hostel 10 - open air':'Hostel 10 Open Air Stage','Open air theatre':'Open Air Theatre (OAT)','Convocation Hall':None,'PC Saxena Auditorium':None,'patel stationary':None,'anjali services pvt ltd, hostel 1':None,'sai sidhi hospitality private ltd, hostel 5':None,'subhash caterers, hostel 5,':None,'shree ganesh snack center, hostel tansa':'Shree Ganesh Snack Centre, Tansa','technosky, hostel 13, wing A':'Hostel 13 Canteen','Security check':None,'Freya Hair & Beauty Salon':'Freya Salon','Gulmohar':None,'Badminton Court,Hostel 18':'Hostel 18 Badminton Court'}
for p in P:
    n=p['n']
    if n in PF:n=PF[n]
    if n is None or (p['k']!='sport' and not n):continue
    if re.search('[\u0900-\u097f]',n):continue
    if p['k']=='sport' and not n:
        n={'basketball':'Basketball Court','tennis':'Tennis Court','volleyball':'Volleyball Court','multi':'Multi-sport Court','cricket':'Gymkhana Cricket Ground'}.get(p['s'])
        if not n:continue
    if p['k']=='bus':n='Tum-tum stop: '+re.sub(r' \((No|Only)[^)]*\)','',n)
    if p['k']=='bench':n='Bench: '+n
    key=(n,round(p['x']/60),round(p['z']/60))
    if key in seen:continue
    seen.add(key);out.append(dict(k=p['k'],n=n,x=p['x'],z=p['z']))
open(D+'places.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in out)+'\n]\n');print(len(out),'places')
for f in('terrain','trees','roads','land'):open(D+f+'.json','w').write(open(O+f+'.json').read())
print({f:os.path.getsize(D+f) for f in os.listdir(D)},sum(os.path.getsize(D+f) for f in os.listdir(D)))
