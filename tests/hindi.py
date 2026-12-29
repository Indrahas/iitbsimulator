# lists spoken lines in the place files that are plain English without a Hindi version. usage: english.py <js/places>
import re,glob,sys
EN=set('the is are you your this that they was were have has had with from what when where which who how will would can not does did very every nobody everybody we our my it its for of and but than then there here all any some one two three them his her if so or in on at to be been'.split())
HI=set('hai hain ka ki ke ko se mein main nahi bhai yaar kya aur toh bhi yeh woh par pe hi ho gaya gayi raha rahi karo kar bolo bas aaj kal kahan aap mera meri tera ek do namaskar haan theek abhi sab saheb ji aho'.split())
n=0
for f in sorted(glob.glob(sys.argv[1]+'/*.js')):
    s=open(f,encoding='utf8').read()
    for m in list(re.finditer(r"\bsay\s*[:=]\s*\[(.*?)\]",s,re.S))+list(re.finditer(r"const say=\{(.*?)\};",s,re.S))+list(re.finditer(r"\bsay\w*=\{(.*?)\]\}",s,re.S)):
        for q in re.findall(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"|`([^`]*)`",m.group(1)):
            t=''.join(q)
            if '||' in t or len(t)<6:continue
            w=re.findall(r"[a-z']+",t.lower());e=sum(x in EN for x in w);h=sum(x in HI for x in w)
            if e>h:n+=1;print('ENGLISH',f.split('/')[-1],'|',t)
print('english lines',n)
