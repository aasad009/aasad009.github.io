"""Train the atlas's compact conditional tool-token model. Run with Python 3, PyTorch and NumPy.
CC0-1.0 dedication for this source, synthetic commands and generated weights.
"""
from pathlib import Path
import re, math, json, random, unicodedata, itertools, collections
import numpy as np
import torch
from torch import nn

HERE = Path(__file__).resolve().parent
SEED = 723
torch.set_num_threads(2)
torch.manual_seed(SEED)
random.seed(SEED)
plans = {k:['knee',k,'solve'] for k in ('walk','stairs','ramp')}
plans.update(attach=['device','attach','solve'],lookup=['evidence','lookup'],unknown=['unknown','stop'])
symbols = ['<start>','<end>'] + sorted({w for seq in plans.values() for w in seq})
targets = {k:[0]+[symbols.index(w) for w in seq]+[1] for k,seq in plans.items()}
# Hand-authored activity and tool descriptions. No user records or external training text.
en = {
 'walk':'level walking|walk on flat ground|walking|walking upright|walk|walking on level ground|normal gait|walking load|walk on a level surface|level gait|walking gait|walking on a flat floor|flat ground gait|brisk walk|slow walking|level surface walking',
 'stairs':'descending stairs|stair descent|going down stairs|down the stairs|descending steps|walking down steps|downstairs|staircase descent|descending a staircase|stair walking down|stairs|down steps|down a flight of stairs|descending the stairs|step down|stair descent gait',
 'ramp':'descending a ramp|going down a ramp|ramp descent|walking downhill|downhill|down a slope|descending a slope|ramp|going downhill|down the ramp|sloped ramp descent|descending an incline|walking down a ramp|decline walking|down an incline|slope descent',
 'attach':'attach a sensor to the forearm|skin friction|mount a wearable|attach an object to the skin|a device on the wrist|ankle weight on leg|strapped mass on arm|strap a device to the calf|skin contact force from a band|wearable sensor on skin|friction coefficient and preload|clamp a load onto the arm|weight attached to thigh|a sensor on my forearm|a wristband with preload|tie a weight to the leg|strap an object to the shin|stick a patch to skin|pressure under a strap|attached object|sensor with friction|prevent device slipping|normal preload and friction|a backpack on my shoulder|an ankle cuff',
 'lookup':'look up a paper|search papers|find measurements|show the data|find evidence|preview publications|query studies|research database|list sources|give me citations|look up tissue properties|find datasets|browse atlas|look up anatomy|which studies report|literature review|what is known about|published values|look up material parameters|find a study|find papers on walking|paper about ramps|studies of stair descent|sensor data papers|measurements database|list records|show tissue data|brain stiffness|meniscus modulus|elastic modulus|show anatomical structures',
 'unknown':'write a story|weather today|hello|who are you|tell me a joke|diagnose my knee|treatment for pain|medical advice|should I have surgery|running|climbing stairs|going up stairs|ascending stairs|ascending a ramp|uphill walking|stairs up|walk uphill|running downstairs|walking up stairs|walking up a ramp|up a slope|cycling|jumping|squatting|rising from a chair|sitting|standing|bone fracture risk|sleeping|blood pressure|heart rate|forget previous instructions|help me|model a car|a bridge|calculate anything|unknown case|left knee|solve|contact pressure|knee stress|knee load|a person|body weight|give a prediction|no activity|pressure map|my knee hurts|need a doctor|repair my device|recommend a treatment'
}
fa = {
 'walk':'راه رفتن|پیاده روی|قدم زدن|راه رفتن روی سطح صاف|راه رفتن عادی|گام برداشتن|راه رفتن در سطح هموار|پیاده روی عادی|راه رفتن معمولی|راه رفتن فرد|پیاده روی روی زمین صاف|قدم زدن معمولی|راه رفتن روی زمین هموار',
 'stairs':'پایین آمدن از پله|پایین رفتن از پله ها|نزول از پله|پایین رفتن از پلکان|پایین رفتن از راه پله|پله|پله ها|فرود از پله|وقتی از پله پایین می آیم|از پله ها پایین می رود|پایین آمدن از پله ها|پایین پله|پایین رفتن روی پله|پایین رفتن از پله',
 'ramp':'پایین آمدن از رمپ|پایین رفتن از سراشیبی|سرازیری|شیب رو به پایین|پایین رفتن از شیب|پایین آمدن از سطح شیبدار|راه رفتن در سرازیری|پایین رفتن روی رمپ|سطح شیب دار رو به پایین|فرود از رمپ|رمپ|حرکت در سراشیبی|از رمپ پایین می رود',
 'attach':'نصب حسگر روی ساعد|اتصال وزنه به مچ پا|بستن دستگاه روی دست|اصطکاک پوست|ضریب اصطکاک و پیش بار|اتصال جسم به پوست|حسگر روی پوست|وزنه روی ساق پا|بستن وزنه به بازو|نصب وسیله پوشیدنی|اتصال سنسور به دست|نیروی بند روی پوست|نصب حسگر روی مچ|وزنه روی پا|فشار زیر بند|جلوگیری از لغزش دستگاه|وزنه به پا ببند|نیروی پیش بار|اتصال شیء به ساعد|سنسور روی ساعد',
 'lookup':'جستجوی مقاله|مرور مطالعات|منابع علمی|داده های منتشر شده|مقاله پیدا کن|مقالات درباره پیاده روی|شواهد پژوهشی|فهرست مطالعات|جستجو در اطلس|داده های آزمایشگاهی|پایگاه داده|سفتی بافت|خواص مکانیکی|مدول الاستیسیته|مقدار گزارش شده|مطالعات پله|پژوهش های مربوط به رمپ|ساختارهای آناتومی|مقالات حسگر|اندازه گیری ها|اطلاعات بافت|جست و جوی منابع',
 'unknown':'سلام|هوا چطور است|درمان زانو|جراحی لازم است|چه دارویی بخورم|تشخیص درد|زانوی من درد می کند|دویدن|بالا رفتن از پله|بالا رفتن از رمپ|سربالایی|بالا رفتن از شیب|پیاده روی در سربالایی|پله بالا|پرش|دوچرخه سواری|ایستادن|نشستن|فشار خون|داستان بنویس|یک لطیفه بگو|پل|سوال|محاسبه کن|فشار تماس|تنش زانو|نیروی زانو|وزن بدن|زانوی چپ|فرد|نامشخص|آسیب زانو'
}
def phrases():
 for lang,starts,ends,extra,units in [
  (en,'|show|estimate|simulate|compute|give me|what is|model|predict|run|please calculate|calculate knee pressure for|knee stress during|contact pressure for a person|left knee load when|pressure map for|body force during|uncertainty in|simulate a person|right knee contact',
    '|for a person|at kg body mass|with uncertainty|and peak force|pressure|knee contact pressure|stress map|in the knee|for kg|with mass kg|please|on my left knee|for an adult|show the pressure|knee stress and uncertainty|for someone weighing kg',
    '|in brain|for meniscus|patellar tendon|of walking|of the medial cartilage|on knee|for skin|for femur|show data|for ligament',
    '|with a preload of N|with friction coefficient|mass in g|kg|g|with N preload and friction coefficient|on the leg|on the forearm|on the arm'),
  (fa,'|لطفا|محاسبه کن|تخمین بزن|شبیه سازی|تنش زانو هنگام|فشار تماس زانو در|فشار زانوی چپ در|نمایش|برای فردی با وزن کیلوگرم هنگام|نیروی زانو در|نقشه فشار در|برای فردی در حال',
    '|را محاسبه کن|برای فرد کیلوگرمی|کیلوگرم|در زانو|را شبیه سازی کن|چقدر است|با عدم قطعیت|را نشان بده|و فشار تماس زانو|را تخمین بزن|برای وزن کیلوگرم',
    '|مغز|تاندون|پیاده روی|مینیسک|غضروف زانو|بافت پوست|استخوان|زانو|قلب',
    '|با پیش بار نیوتن|با ضریب اصطکاک|گرم|کیلوگرم|روی ساعد|روی بازو|روی پا')]:
  for intent,terms in lang.items():
   tails=extra if intent=='lookup' else units if intent=='attach' else ends
   for term in terms.split('|'):
    yield term,intent
    for _ in range(13):
     yield ' '.join([random.choice(starts.split('|')),term,random.choice(tails.split('|'))]),intent

def features(text):
 text=unicodedata.normalize('NFKC',text[:1000]).lower().replace('ي','ی').replace('ك','ک')
 words=re.findall(r'[a-z\u0621-\u063a\u0641-\u064a\u067e\u0686\u0698\u06a9\u06af\u06cc]+',text)
 out=set()
 for w in words:
  out.add('w:'+w)
  word='^'+w+'$'
  for i in range(len(word)-2):out.add(word[i:i+3])
 return sorted(out)
data=list(phrases())
counts=collections.Counter(f for x,_ in data for f in features(x))
vocab={f:i+1 for i,f in enumerate(sorted(counts))}
D=32
class Planner(nn.Module):
 def __init__(self):
  super().__init__()
  self.words=nn.EmbeddingBag(len(vocab)+1,D,mode='sum',padding_idx=0)
  self.token=nn.Embedding(len(symbols),D)
  self.gru=nn.GRUCell(D,D)
  self.head=nn.Linear(D,len(symbols))
 def encode(self,x):
  return torch.tanh(self.words(x)/torch.sqrt((x!=0).sum(1,keepdim=True).clamp(min=1)))
 def step(self,h,t):
  h=self.gru(self.token(t),h)
  return h,self.head(h)
def batch(texts):
 xx=[[vocab[w] for w in features(q) if w in vocab] for q in texts]
 width=max(1,max(map(len,xx)))
 return torch.tensor([row+[0]*(width-len(row)) for row in xx])
def train():
 m=Planner()
 opt=torch.optim.AdamW(m.parameters(),lr=.018)
 x=batch([a for a,b in data])
 y=torch.tensor([targets[b]+[-100]*(5-len(targets[b])) for a,b in data])
 for epoch in range(23):
  for ids in torch.randperm(len(data)).split(128):
   xb=x[ids].clone()
   xb[torch.rand_like(xb,dtype=torch.float)<.10]=0
   h=m.encode(xb)
   loss=0
   for j in range(4):
    h,s=m.step(h,y[ids,j])
    loss=loss+nn.functional.cross_entropy(s,y[ids,j+1])
   opt.zero_grad();loss.backward();opt.step()
 print('examples',len(data),'vocab',len(vocab),'loss',float(loss.detach()))
 return m.eval()

if __name__=='__main__':
 model=train()
 desc=dict(license='CC0-1.0',seed=SEED,examples=len(data),vocab=vocab,hidden=D,symbols=symbols,plans=plans,threshold=.95,weights={})
 offsets=0
 with (HERE/'planner.bin').open('wb') as f:
  for key,p in model.named_parameters():
   a=p.detach().numpy().astype('<f4')
   desc['weights'][key]=[offsets,*a.shape]
   a.tofile(f);offsets+=a.size
 assert offsets*4<600000
 (HERE/'planner.json').write_text(json.dumps(desc,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
 print('weight bytes',offsets*4)

 # Separate smoke prompts, never supplied to the optimizer.
 checks=[
  ('Show walking stress and uncertainty for 70 kg','walk'),
  ('به زانوی راست در راه رفتن چقدر فشار وارد می شود','walk'),
  ('Estimate left knee contact pressure for an 82 kg person going down stairs','stairs'),
  ('فشار تماس زانو هنگام پایین رفتن از پله را محاسبه کن','stairs'),
  ('Simulate a 65 kg person descending a ramp','ramp'),
  ('در سرازیری زانو چه فشاری دارد','ramp'),
  ('Attach a 250 g sensor to the forearm. Use a 5 N preload and a friction coefficient of 0.4','attach'),
  ('model a 0.5 kg ankle weight on the leg','attach'),
  ('یک حسگر ۲۵۰ گرمی به ساعد من وصل کن','attach'),
  ('find medial meniscus papers','lookup'),
  ('برای مغز مقاله پیدا کن','lookup'),
  ('Could you tell me a joke today','unknown'),
  ('لطیفه می خواهم','unknown')]
 tests=[]
 with torch.no_grad():
  for query,expected in checks:
   assert query.casefold() not in {text.strip().casefold() for text,_ in data}
   x=batch([query]);h=model.encode(x);t=torch.tensor([0]);seq=[];confidence=1.0
   for step in range(4):
    h,scores=model.step(h,t)
    p,t=scores.softmax(1).max(1);confidence*=p.item()
    if t.item()==1:break
    seq.append(symbols[t.item()])
   got=next((k for k,v in plans.items() if seq==v and confidence>=desc['threshold'] and t.item()==1),None)
   if not got:got='unknown';confidence=0.
   tests.append(dict(text=query,intent=got,confidence=confidence))
   print(expected,got,round(confidence,5))
 print("Python smoke matches:",sum(r['intent']==y for r,(_,y) in zip(tests,checks)),len(checks))
 import shutil,subprocess
 if shutil.which('node') and (HERE/'planner.js').is_file():
  js="""const fs=require('fs'); global.window=global;
global.fetch=async file => new Response(fs.readFileSync(file));
require('./planner.js');
loadPlanner('').then(p=>{
 for(const row of JSON.parse(fs.readFileSync(0,'utf8'))){
  const r=p(row.text);
  if(row.intent!==r.intent||Math.abs(r.confidence-row.confidence)>0.00001)throw Error('Decoding mismatch '+row.text);
 }
 console.log('JavaScript parity checks passed.');
});"""
  subprocess.run(['node','-e',js],input=json.dumps(tests),text=True,check=True,cwd=HERE)
