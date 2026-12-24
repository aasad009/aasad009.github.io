"""Local atlas viewer and opt-in OpenAI vision bridge. See vision.txt."""
import argparse
import base64
import http.client
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import math
import os
from pathlib import Path
import re
import threading

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
TASKS = ["solid","stairs","ramp","walk","attach","lookup","unknown"]
TEMPLATES = ["","Medial meniscus","Lateral meniscus","Anterior cruciate ligament",
             "Posterior cruciate ligament","Lateral collateral ligament","Medial collateral ligament",
             "Cortical organoid","Spinal cord organoid"]
TEXT = {"type":"string"}
FLAG = {"type":"boolean"}
PAIR = {"type":"array","items":{"type":"number"}}
POLY = {"type":"array","items":PAIR}
NULLABLE = {"type":["number","null"]}
POINT = {"type":["array","null"],"items":{"type":"number"}}
NOTES = {"type":"array","items":TEXT}
LOCK = threading.Lock()


def record(**fields):
    return dict(type="object",properties=fields,required=list(fields),additionalProperties=False)


TRACK = record(frame={"type":"integer"},visible=FLAG,outline=POLY,object=TEXT,occluded=FLAG)
SCHEMA = record(task={"type":"string","enum":TASKS},object=TEXT,
                template={"type":"string","enum":TEMPLATES},outline=POLY,
                tracks={"type":"array","items":TRACK},assumptions=NOTES,questions=NOTES,
                support_xy=POINT,load_xy=POINT,width_mm=NULLABLE,thickness_mm=NULLABLE,
                force_N=NULLABLE,angle_deg=NULLABLE)


BODY = record(frame={"type":"integer"},object=TEXT,human=FLAG,outline=POLY,width_mm=NULLABLE,
              thickness_mm=NULLABLE,template={"type":"string","enum":TEMPLATES})
ASSEMBLY = record(task={"type":"string","enum":["assembly"]},bodies={"type":"array","items":BODY},
                  axis={"type":"string","enum":["x","y"]},order={"type":"array","items":{"type":"integer"}},
                  force_N=NULLABLE,assumptions=NOTES,questions=NOTES,supported=FLAG)
ANALOGUES = ["stone","concrete","timber","steel","brick","sandstone","unknown"]
REGION = record(object=TEXT,outline=POLY,material={"type":"string","enum":ANALOGUES},reason=TEXT)
SCENERY = record(task={"type":"string","enum":["scenery"]},
                 regions={"type":"array","items":REGION,"maxItems":12},assumptions=NOTES)


def check(condition):
    if not condition:
        raise ValueError("Invalid data")


def settings():
    key = os.environ.get("OPENAI_API_KEY","").strip()
    model = os.environ.get("ATLAS_VISION_MODEL","").strip()
    if not key or not re.fullmatch(r"[A-Za-z0-9_.:-]{1,120}",model) or model.startswith("sk-") or model==key:
        return None, None
    return key, model


def jpeg_size(url):
    prefix = "data:image/jpeg;base64,"
    check(type(url) is str and url.startswith(prefix))
    img = base64.b64decode(url[len(prefix):],validate=True)
    check(len(img)<=2*1024**2 and img.startswith(b"\xff\xd8") and img.endswith(b"\xff\xd9"))
    i = 2
    while i+9<len(img) and img[i]==255:
        marker = img[i+1]
        size = int.from_bytes(img[i+2:i+4],"big")
        check(size>=2 and i+size+2<=len(img))
        if marker in (192,193,194):
            w, h = int.from_bytes(img[i+7:i+9],"big"),int.from_bytes(img[i+5:i+7],"big")
            check(size>=8 and 0<w<=4096 and 0<h<=4096)
            return w,h
        i += size+2
    raise ValueError("Expected JPEG header")


def validate_input(data):
    check(type(data) is dict and set(data)<={"prompt","frames","width","height","assembly","scenery"})
    prompt, frames = data.get("prompt",""), data.get("frames",[])
    check(type(prompt) is str and len(prompt)<=6000)
    check(type(frames) is list and len(frames)<=4 and (frames or prompt.strip()))
    assembly,scenery=data.get("assembly",False),data.get("scenery",False)
    check(type(assembly) is bool and type(scenery) is bool and not (assembly and scenery))
    if scenery:
        check(len(frames)==1)
    if assembly:
        check(len(frames)>=2 and prompt.strip())
    for name in ("width","height"):
        v = data.get(name)
        check(v is None or type(v) is int and 0<=v<=65536)
    for frame in frames:
        jpeg_size(frame)
    return prompt, frames


def infer(prompt,frames,key,model,assembly=False,scenery=False):
    # Only this explicit POST path makes a network request. No redirects or proxy.
    if scenery:
        instructions=(HERE/"scenery_prompt.txt").read_text(encoding="utf-8")
        schema=SCENERY
        prompt=prompt.strip() or "Outline the visible supported solid regions, if any."
    else:
        ordinary,multi=(HERE/"vision_prompt.txt").read_text(encoding="utf-8").split("--- ASSEMBLY PROMPT ONLY ---")
        instructions=multi if assembly else ordinary.split("When using this prompt manually")[0]
        schema=ASSEMBLY if assembly else SCHEMA
    content = [{"type":"input_text","text":prompt or "Identify the single clear target, if present."}]
    content.extend({"type":"input_image","image_url":frame} for frame in frames)
    body=dict(model=model,store=False,instructions=instructions,
              input=[{"role":"user","content":content}],max_output_tokens=6400,
              text={"format":dict(type="json_schema",name="atlas_draft",strict=True,schema=schema)})
    conn=http.client.HTTPSConnection("api.openai.com",timeout=120)
    try:
        conn.request("POST","/v1/responses",json.dumps(body).encode(),
                     {"Content-Type":"application/json","Authorization":"Bearer "+key})
        response=conn.getresponse()
        check(response.status==200)
        data=json.loads(response.read(1_000_000))
    finally:
        conn.close()
    check(data.get("status")=="completed")
    parts=[item for msg in data["output"] if msg.get("type")=="message" for item in msg["content"]]
    check(len(parts)==1 and parts[0]["type"]=="output_text")
    return json.loads(parts[0]["text"])


def number(v):
    return type(v) in (int,float) and math.isfinite(v)


def point(v):
    return type(v) is list and len(v)==2 and all(number(a) and 0<=a<=1 for a in v)


def polygon(v):
    check(type(v) is list and (not v or 3<=len(v)<=64) and all(map(point,v)))
    if not v:
        return []
    if v[0]==v[-1]:
        v=v[:-1]
    check(len(v)>=3 and len(set(map(tuple,v)))==len(v))
    check(abs(sum(x*b-y*a for (x,y),(a,b) in zip(v,v[1:]+v[:1])))>1e-8)
    return v


def short(v):
    return type(v) is str and len(v)<=500 and not any(c in v for c in "<>\x00")


def scene_outline(vertices):
    """Reject crossing edges, non-adjacent touches and backtracking."""
    pts=polygon(vertices)
    check(pts)
    def turn(a,b,c):
        return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    edges=list(zip(pts,pts[1:]+pts[:1]))
    for i,(a,b) in enumerate(edges):
        prev=pts[i-1]
        if turn(prev,a,b)==0:
            check(sum((prev[k]-a[k])*(b[k]-a[k]) for k in (0,1))<0)
        for j in range(i+2,len(edges)):
            if i==0 and j==len(edges)-1:
                continue
            c,d=edges[j]
            if any(max(a[k],b[k])<min(c[k],d[k]) or max(c[k],d[k])<min(a[k],b[k]) for k in (0,1)):
                continue
            check(turn(a,b,c)*turn(a,b,d)>0 or turn(c,d,a)*turn(c,d,b)>0)
    return pts


def scene_note(v):
    return (short(v) and bool(v.strip()) and not any(ord(c)<32 for c in v)
            and not re.search(r"https?://|\d\s*(?:(?:[kmg]?pa|[km]?n|mm|cm|m|ft|kg|lb|psi)\b|نیوتن|پاسکال|متر)",v,re.I))


def validate_scenery(d,prompt,count):
    check(count==1 and type(d) is dict and set(d)==set(SCENERY["required"]))
    check(d["task"]=="scenery" and type(d["regions"]) is list and len(d["regions"])<=12)
    check(type(d["assumptions"]) is list and len(d["assumptions"])<=8 and all(map(scene_note,d["assumptions"])))
    outlines=set()
    for region in d["regions"]:
        check(type(region) is dict and set(region)==set(REGION["required"]))
        check(scene_note(region["object"]) and scene_note(region["reason"]))
        check(region["material"] in ANALOGUES)
        region["outline"]=scene_outline(region["outline"])
        key=frozenset(map(tuple,region["outline"]))
        check(key not in outlines)
        outlines.add(key)
    return d


def typed_values(prompt):
    # Retain a scalar only if accompanied by explicit text and the same unit.
    p=prompt.casefold().replace("٫",".").replace("−","-").replace("ي","ی").replace("ك","ک")
    num=r"(?<![\w.,+-])([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*"
    for key,names,units in [
        ("width_mm","width|wide|عرض|پهنا",r"mm|میلی[ ‌-]?متر"),
        ("thickness_mm","thickness|thick|ضخامت",r"mm|میلی[ ‌-]?متر"),
        ("force_N","","n|newtons?|نیوتن")]:
        values=set()
        for m in re.finditer(num+"(?:"+units+r")(?!\w)",p):
            left,right=p[:m.start()],p[m.end():]
            if names and not (re.search(r"(?:"+names+r")\s*(?:of|is|[=:])?\s*$",left)
                              or re.match(r"\s*(?:"+names+r")\b",right)):
                continue
            values.add(float(m.group(1)))
        yield key, values


def validate_draft(d,prompt,count):
    check(type(d) is dict and set(d)==set(SCHEMA["required"]))
    check(d["task"] in TASKS and short(d["object"]) and d["template"] in TEMPLATES)
    for k in ("assumptions","questions"):
        check(type(d[k]) is list and len(d[k])<=8 and all(map(short,d[k])))
    for k in ("support_xy","load_xy"):
        check(d[k] is None or point(d[k]))
    d["outline"]=polygon(d["outline"])
    check(type(d["tracks"]) is list and len(d["tracks"])==count)
    for i,t in enumerate(d["tracks"]):
        check(type(t) is dict and set(t)==set(TRACK["required"]))
        check(type(t["frame"]) is int and t["frame"]==i and short(t["object"]))
        check(type(t["visible"]) is bool and type(t["occluded"]) is bool)
        t["outline"]=polygon(t["outline"])
        check(not t["visible"] or (t["object"] and t["object"]==d["object"]))
        if not t["visible"] or t["occluded"]:
            t["outline"]=[]
    if count:
        d["outline"]=d["tracks"][0]["outline"]
    angle=d["angle_deg"]
    check(angle is None or number(angle) and -360<=angle<=360)
    proposed=any(d[k] is not None for k in ("support_xy","load_xy","angle_deg"))
    explained=any(s.casefold().startswith("boundaries:") and len(s)>20 for s in d["assumptions"])
    if not d["outline"] or not explained:
        d["support_xy"]=d["load_xy"]=d["angle_deg"]=None
    if proposed:
        d["questions"]=d["questions"][:7]+["Confirm support, load point and direction before solving."]
    if d["template"].casefold() not in prompt.casefold():
        d["template"]=""
    for k,values in typed_values(prompt):
        x=d[k]
        if x is None:
            continue
        check(number(x))
        if values!={x} or (k in ("width_mm","thickness_mm") and x<=0) or (k=="force_N" and x<0):
            d[k]=None
    return d


def validate_assembly(d,prompt,count):
    check(type(d) is dict and set(d)==set(ASSEMBLY["required"]))
    check(d["task"]=="assembly" and d["axis"] in ("x","y") and type(d["supported"]) is bool)
    check(type(d["order"]) is list and all(type(v) is int for v in d["order"])
          and sorted(d["order"])==list(range(count)))
    check(type(d["bodies"]) is list and len(d["bodies"])==count and 2<=count<=4)
    for k in ("assumptions","questions"):
        check(type(d[k]) is list and len(d[k])<=8 and all(map(short,d[k])))
    # Only accept per-frame dimensions and references from explicit, indexed clauses.
    clauses={}
    markers=list(re.finditer(r"(?i)(?:\bframe|فریم)\s*#?([0-3۰-۳٠-٣])\s*[:：]",prompt))
    for i,m in enumerate(markers):
        index=int(m[1])
        text=prompt[m.end():markers[i+1].start() if i+1<len(markers) else len(prompt)]
        clauses[index]="" if index in clauses else text
    for i,b in enumerate(d["bodies"]):
        check(type(b) is dict and set(b)==set(BODY["required"]))
        check(type(b["frame"]) is int and b["frame"]==i and type(b["human"]) is bool)
        check(short(b["object"]) and b["template"] in TEMPLATES)
        b["outline"]=polygon(b["outline"])
        if not b["outline"] or not b["object"].strip():
            d["supported"]=False
        clause=clauses.get(i,"")
        values=dict(typed_values(clause))
        for key in ("width_mm","thickness_mm"):
            value=b[key]
            if value is not None:
                check(number(value))
                if value<=0 or values[key]!={value}:
                    b[key]=None
        if b["template"].casefold() not in clause.casefold():
            b["template"]=""
    force=d["force_N"]
    if force is not None:
        check(number(force))
        if force<=0 or dict(typed_values(prompt))["force_N"]!={force}:
            d["force_N"]=None
    if re.search(r"\b(?:impact\w*|crash\w*|collision\w*|collid\w*|high[- ]?(?:speed|velocity)|falling|"
                 r"free[- ]?fall|explosi\w*|ballistic\w*|injur\w*|fracture\w*|torsion\w*|bending|shear|sliding)\b"
                 r"|برخورد|ضربه|تصادف|سرعت بالا|سقوط|شکستگی|آسیب|خمش|پیچش|برش",prompt,re.I):
        d["supported"]=False
        d["assumptions"]=d["assumptions"][:7]+["Only guided quasi-static compression is supported."]
    if any(b["human"] for b in d["bodies"]):
        d["assumptions"]=d["assumptions"][:7]+["A human silhouette is illustrative only. No anatomical, injury or safety predictions."]
    note=("Confirm frame order, fixed end, dimensions and compressive load before solving." if d["supported"]
          else "Do not solve this draft. Clarify the targets or use a model suited to this interaction.")
    d["questions"]=d["questions"][:7]+[note]
    return d


TYPES={"html":"text/html; charset=utf-8","css":"text/css","svg":"image/svg+xml","webm":"video/webm","mp4":"video/mp4","npz":"application/octet-stream",
       "js":"text/javascript","mjs":"text/javascript","json":"application/json",
       "txt":"text/plain; charset=utf-8","png":"image/png","jpg":"image/jpeg","jpeg":"image/jpeg",
       **dict.fromkeys(("py","ts","mts","m","r"),"text/plain; charset=utf-8"),
       **dict.fromkeys(("zip","sqlite","gz","bin","wasm"),"application/octet-stream")}


def index_html(fa):
    prefix="fa/" if fa else ""
    target=ROOT/prefix/"mechanical-atlas/index.html"
    text=target.read_text(encoding="utf-8")
    if text.startswith("---"):
        layout=(ROOT/"_layouts/mechanical-atlas.html").read_text(encoding="utf-8")
        text=(layout.replace("{{ page.lang }}","fa" if fa else "en")
              .replace("{{ page.dir }}","rtl" if fa else "ltr")
              .replace("{% include seo.html %}","<title>Human Mechanical Atlas</title>")
              .replace("{{ content }}",text.split("---",2)[2]))
        text=re.sub(r"{% if page.lang.*?{% endif %}","",text,flags=re.S)
    return text.encode("utf-8")


class Handler(BaseHTTPRequestHandler):
    timeout=20

    def log_message(self,*args):
        pass

    def send(self,status,value,mime="application/json"):
        body=value if type(value) is bytes else json.dumps(value,allow_nan=False).encode()
        self.send_response(status)
        self.send_header("Content-Type",mime)
        self.send_header("Content-Length",str(len(body)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Cross-Origin-Resource-Policy","same-origin")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy","default-src 'self'; style-src 'self' 'unsafe-inline'; "
                         "img-src 'self' data: blob:; media-src 'self' blob:; worker-src 'self' blob:; "
                         "connect-src 'self' https://raw.githubusercontent.com; object-src 'none'; "
                         "frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
        self.end_headers()
        if self.command!="HEAD":
            self.wfile.write(body)

    def local(self,post=False):
        host="127.0.0.1:"+str(self.server.server_port)
        origins=self.headers.get_all("Origin",[])
        return (self.headers.get_all("Host",[])==[host] and
                (origins==["http://"+host] or (not post and not origins)) and
                self.headers.get("Sec-Fetch-Site","same-origin") in ("none","same-origin"))

    def do_GET(self):
        if not self.local():
            return self.send(403,{"error":"Open the local atlas address."})
        path=self.path.partition("?")[0]
        try:
            if path=="/atlas-vision":
                key,model=settings()
                return self.send(200,{"enabled":bool(key),"model":model})
            if path in ("/","/index.html","/fa/","/mechanical-atlas","/fa/mechanical-atlas",
                        "/mechanical-atlas/","/fa/mechanical-atlas/","/mechanical-atlas/index.html",
                        "/fa/mechanical-atlas/index.html"):
                return self.send(200,index_html(path.startswith("/fa/")),TYPES["html"])
            if re.fullmatch(r"/assets/atlas/(?:v1/)?[A-Za-z0-9_-][A-Za-z0-9_.-]*",path):
                f=(ROOT/path[1:]).resolve()
                ext=f.suffix.lower()[1:]
                if f==ROOT/path[1:] and ext in TYPES and ext!="html" and f.is_file():
                    return self.send(200,f.read_bytes(),TYPES[ext])
        except (OSError,IndexError):
            pass
        self.send(404,{"error":"Missing atlas resource."})

    do_HEAD=do_GET

    def do_POST(self):
        if self.path!="/atlas-vision" or not self.local(post=True):
            return self.send(403,{"error":"Use the same-origin local atlas."})
        key,model=settings()
        if not key:
            return self.send(503,{"error":"Configure the local server first."})
        try:
            check(self.headers.get_content_type()=="application/json" and "Transfer-Encoding" not in self.headers)
            check(len(self.headers.get_all("Content-Length",[]))==1)
            size=int(self.headers["Content-Length"])
            check(0<size<=12*1024**2)
            data=self.rfile.read(size)
            check(len(data)==size)
            data=json.loads(data.decode("utf-8"))
            prompt,frames=validate_input(data)
            assembly=data.get("assembly",False)
            scenery=data.get("scenery",False)
        except (ValueError,RecursionError,TimeoutError):
            return self.send(400,{"error":"Invalid prompt, JPEG frames or request size."})
        if not LOCK.acquire(blocking=False):
            return self.send(429,{"error":"A draft is already in progress."})
        try:
            if scenery:
                draft=validate_scenery(infer(prompt,frames,key,model,scenery=True),prompt,len(frames))
            else:
                validate=validate_assembly if assembly else validate_draft
                draft=validate(infer(prompt,frames,key,model,assembly),prompt,len(frames))
        except (OSError,http.client.HTTPException,ValueError,TypeError,KeyError,AttributeError,ArithmeticError,RecursionError):
            return self.send(502,{"error":"Draft unavailable. Check the selected model, API access or case clarity."})
        finally:
            LOCK.release()
        self.send(200,draft)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port",type=int,default=8765)
    port=parser.parse_args().port
    if not 1024<=port<=65535:
        parser.error("Choose a port from 1024 to 65535")
    if not (ROOT/"mechanical-atlas/index.html").is_file():
        parser.error("Use the complete software archive with the website folder layout.")
    with ThreadingHTTPServer(("127.0.0.1",port),Handler) as server:
        print(f"Open http://127.0.0.1:{port}/   Vision configured: {bool(settings()[0])}")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
