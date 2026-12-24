#!/usr/bin/env python3
"""Build a local, self-contained SQLite index. See database.txt. Python 3.9+."""
import argparse
from collections import Counter
import gzip
import hashlib
import json
import math
import os
from pathlib import Path
import re
import sqlite3
import tempfile

HERE = Path(__file__).resolve().parent
DEFAULT = HERE if (HERE / 'atlas.json').exists() else HERE / 'web/assets/atlas/v1'
SCHEMA = """
PRAGMA foreign_keys = ON;
PRAGMA user_version = 1;
CREATE TABLE release(version TEXT PRIMARY KEY, release_date TEXT NOT NULL, scope TEXT, rights_note TEXT);
CREATE TABLE files(filename TEXT PRIMARY KEY, byte_count INTEGER, sha256 TEXT NOT NULL);
CREATE TABLE sources(source_id TEXT PRIMARY KEY, doi TEXT NOT NULL COLLATE NOCASE UNIQUE,
 citation TEXT, context TEXT, resource TEXT, rights TEXT, pmid TEXT);
CREATE TABLE subjects(subject_id TEXT PRIMARY KEY, source_id TEXT NOT NULL REFERENCES sources,
 group_name TEXT, study_or_group_n INTEGER, n_unit TEXT, cohort TEXT, individual_history TEXT);
CREATE TABLE tests(test_id TEXT PRIMARY KEY, subject_id TEXT NOT NULL REFERENCES subjects,
 system TEXT, site TEXT, regime TEXT, protocol TEXT, raw_trace TEXT);
CREATE INDEX test_site ON tests(system, site);
CREATE TABLE grids(grid_id TEXT PRIMARY KEY, system TEXT NOT NULL UNIQUE,
 nx INTEGER, ny INTEGER, nz INTEGER, dx_mm REAL, dy_mm REAL, dz_mm REAL, affine_json TEXT,
 volume_file TEXT REFERENCES files, metadata_file TEXT REFERENCES files, notice_file TEXT REFERENCES files,
 license_and_provenance TEXT);
CREATE TABLE labels(grid_id TEXT REFERENCES grids, label INTEGER, name TEXT, voxel_count INTEGER,
 PRIMARY KEY(grid_id,label)) WITHOUT ROWID;
CREATE TABLE voxel_groups(group_id TEXT PRIMARY KEY, grid_id TEXT NOT NULL REFERENCES grids,
 site TEXT, anchor_x INTEGER, anchor_y INTEGER, anchor_z INTEGER, voxel_count INTEGER,
 UNIQUE(group_id,grid_id));
CREATE TABLE group_labels(group_id TEXT, grid_id TEXT, label INTEGER,
 PRIMARY KEY(group_id,label), FOREIGN KEY(group_id,grid_id) REFERENCES voxel_groups(group_id,grid_id),
 FOREIGN KEY(grid_id,label) REFERENCES labels(grid_id,label)) WITHOUT ROWID;
CREATE INDEX find_label ON group_labels(grid_id,label);
CREATE TABLE mappings(mapping_id INTEGER PRIMARY KEY, test_id TEXT NOT NULL REFERENCES tests,
 group_id TEXT REFERENCES voxel_groups, kind TEXT NOT NULL,
 specimen_transform TEXT, registration_error_mm REAL CHECK(registration_error_mm>=0),
 UNIQUE(test_id,group_id,kind));
CREATE INDEX group_tests ON mappings(group_id);
CREATE TABLE observations(observation_id TEXT PRIMARY KEY, test_id TEXT NOT NULL REFERENCES tests,
 locator TEXT, scale TEXT, quantity TEXT, unit TEXT, value REAL NOT NULL, condition TEXT,
 evidence TEXT, statistic TEXT, limits TEXT);
CREATE INDEX observation_test ON observations(test_id);
CREATE INDEX observation_quantity ON observations(quantity,unit);
CREATE TABLE spread(observation_id TEXT PRIMARY KEY REFERENCES observations,
 kind TEXT NOT NULL, value REAL, lower_value REAL, upper_value REAL);
CREATE TABLE attributes(observation_id TEXT REFERENCES observations, attribute TEXT, value_json TEXT,
 PRIMARY KEY(observation_id,attribute)) WITHOUT ROWID;
CREATE TABLE series(series_id TEXT PRIMARY KEY, test_id TEXT NOT NULL REFERENCES tests,
 representation TEXT NOT NULL);
CREATE TABLE channels(series_id TEXT REFERENCES series, channel TEXT, quantity TEXT NOT NULL, unit TEXT NOT NULL,
 PRIMARY KEY(series_id,channel)) WITHOUT ROWID;
CREATE TABLE points(series_id TEXT REFERENCES series, point_no INTEGER CHECK(point_no>=0),
 observation_id TEXT REFERENCES observations, PRIMARY KEY(series_id,point_no)) WITHOUT ROWID;
CREATE TABLE samples(series_id TEXT, point_no INTEGER, channel TEXT, value REAL,
 PRIMARY KEY(series_id,point_no,channel), FOREIGN KEY(series_id,point_no) REFERENCES points,
 FOREIGN KEY(series_id,channel) REFERENCES channels) WITHOUT ROWID;
CREATE TABLE fields(field_id TEXT PRIMARY KEY, test_id TEXT NOT NULL REFERENCES tests,
 grid_id TEXT REFERENCES grids, uri TEXT NOT NULL, quantity TEXT NOT NULL, unit TEXT NOT NULL,
 media_type TEXT NOT NULL, coordinates TEXT NOT NULL, component_order TEXT,
 axis_quantity TEXT, axis_unit TEXT, axis_uri TEXT, transform_json TEXT, sha256 TEXT,
 license TEXT NOT NULL, provenance TEXT NOT NULL);
CREATE TABLE searches(search_id TEXT PRIMARY KEY, query_text TEXT);
CREATE TABLE papers(pmid TEXT PRIMARY KEY, title TEXT NOT NULL, year INTEGER, doi TEXT COLLATE NOCASE,
 topic TEXT, search_id TEXT REFERENCES searches);
CREATE TABLE tags(pmid TEXT REFERENCES papers, tag TEXT, PRIMARY KEY(pmid,tag)) WITHOUT ROWID;
CREATE INDEX tagged ON tags(tag);
CREATE TABLE drafts(draft_id TEXT PRIMARY KEY, version TEXT NOT NULL, status TEXT CHECK(status='unreviewed'),
 doi TEXT, locator TEXT, site TEXT, protocol TEXT, regime TEXT, grid_id TEXT NOT NULL REFERENCES grids,
 mapping TEXT CHECK(mapping='user_drawn'), registration_error_mm REAL CHECK(registration_error_mm IS NULL),
 notes TEXT);
CREATE TABLE draft_voxels(draft_id TEXT REFERENCES drafts, flat_index INTEGER CHECK(flat_index>=0),
 PRIMARY KEY(draft_id,flat_index)) WITHOUT ROWID;
CREATE TABLE draft_channels(draft_id TEXT REFERENCES drafts, channel TEXT, quantity TEXT, unit TEXT,
 PRIMARY KEY(draft_id,channel)) WITHOUT ROWID;
CREATE TABLE draft_samples(draft_id TEXT, point_no INTEGER, channel TEXT, value REAL,
 PRIMARY KEY(draft_id,point_no,channel), FOREIGN KEY(draft_id,channel) REFERENCES draft_channels) WITHOUT ROWID;
CREATE VIEW evidence AS
 SELECT o.*, t.system, t.site, t.protocol, t.regime, u.subject_id, u.group_name,
 u.study_or_group_n, u.n_unit, u.cohort, s.source_id, s.doi, s.pmid, s.citation, s.context,
 d.kind AS spread_kind, d.value AS spread_value, d.lower_value, d.upper_value
 FROM observations o JOIN tests t USING(test_id) JOIN subjects u USING(subject_id)
 JOIN sources s USING(source_id) LEFT JOIN spread d USING(observation_id);
CREATE VIEW locations AS
 SELECT m.test_id,m.kind,m.registration_error_mm,m.specimen_transform,g.*,l.label,l.name
 FROM mappings m LEFT JOIN voxel_groups g USING(group_id) LEFT JOIN group_labels gl USING(group_id,grid_id)
 LEFT JOIN labels l ON l.grid_id=gl.grid_id AND l.label=gl.label;
CREATE VIEW curves AS
 SELECT s.test_id,s.representation,p.series_id,p.point_no,p.observation_id,
 c.channel,c.quantity,c.unit,v.value
 FROM series s JOIN points p USING(series_id) JOIN samples v USING(series_id,point_no)
 JOIN channels c USING(series_id,channel);
CREATE VIEW reading_list AS SELECT p.*,s.source_id FROM papers p LEFT JOIN sources s ON s.doi=p.doi;
CREATE VIEW draft_coordinates AS
 SELECT d.draft_id,d.grid_id,v.flat_index,v.flat_index%g.nx AS x,
 (v.flat_index/g.nx)%g.ny AS y,v.flat_index/(g.nx*g.ny) AS z
 FROM draft_voxels v JOIN drafts d USING(draft_id) JOIN grids g USING(grid_id);
"""

def require(ok, why):
    if not ok:
        raise ValueError(why)

def encode(x):
    return json.dumps(x,ensure_ascii=False,sort_keys=True,allow_nan=False,separators=(',',':'))

def read(path):
    def pairs(items):
        obj = dict(items)
        require(len(obj)==len(items), f'Duplicate JSON key in {path.name}')
        return obj
    result=json.loads(path.read_text(encoding='utf-8-sig'),object_pairs_hook=pairs)
    encode(result)  # Reject NaN, Infinity and numeric overflow to infinity.
    return result

def put(db,table,*values):
    db.execute('INSERT INTO '+table+' VALUES ('+','.join('?' for _ in values)+')', values)

def optional(value):
    return value if value is None or isinstance(value,str) else encode(value)

def add_release(db,root):
    data=read(root/'atlas.json')
    put(db,'release',data['version'],data['date'],data['scope'],
        'Grid terms are listed in grids. Source rights vary. No blanket rights to article texts, raw traces or external fields are implied.')
    def register(filename):
        b=(root/filename).read_bytes()
        put(db,'files',filename,len(b),hashlib.sha256(b).hexdigest())
        return b
    for f in ('atlas.json','papers.json','queries.json'):
        register(f)
    grids=data['grids']
    counts={}
    for system,g in grids.items():
        key=g['id']
        register(g['metadata'])
        notice=register(g['notice']).decode('utf8')
        meta=read(root/g['metadata'])
        volume=register(g['file'])
        expected=meta.get('compressedSHA256') or meta.get('sha256')
        require(not expected or expected==hashlib.sha256(volume).hexdigest(),f'Grid checksum mismatch: {key}')
        require(all(g[k]==meta[k] for k in ('dims','spacing','affine','labels')),f'Grid metadata mismatch: {key}')
        raw=gzip.decompress(volume)
        n=math.prod(g['dims'])
        require(len(raw)==n*2, f'Grid length mismatch: {key}')
        counts[key]=Counter(raw[n:])
        put(db,'grids',key,system,*g['dims'],*g['spacing'],encode(g['affine']),g['file'],g['metadata'],g['notice'],notice)
        for code,name in g['labels'].items():
            put(db,'labels',key,int(code),name,counts[key][int(code)])
    for gid,g in data['groups'].items():
        key=grids[g['grid']]['id']
        require(sum(counts[key][i] for i in g['labels'])==g['voxel_count'],f'Voxel count mismatch: {gid}')
        put(db,'voxel_groups',gid,key,g['site'],*g['anchor'],g['voxel_count'])
        for i in g['labels']:
            put(db,'group_labels',gid,key,i)
    for i,r in data['sources'].items():
        put(db,'sources',i,r['doi'],r['citation'],r['context'],r.get('resource'),optional(r.get('rights')),r.get('pmid'))
    for i,r in data['subjects'].items():
        put(db,'subjects',i,r['source'],r['group'],r['study_or_group_n'],r['n_unit'],r['cohort'],optional(r.get('individual_history')))
    for i,r in data['tests'].items():
        require(r['source']==data['subjects'][r['subject']]['source'],f'Source mismatch: {i}')
        put(db,'tests',i,r['subject'],r['system'],r['site'],r['regime'],r['protocol'],optional(r.get('raw_trace')))
    for r in data['mappings']:
        put(db,'mappings',None,r['test'],r['voxel_group'],r['kind'],optional(r.get('specimen_transform')),r.get('registration_error_mm'))
    obs={}
    for r in data['observations']:
        i=r['id']
        obs[i]=r
        put(db,'observations',i,*(r[k] for k in ('test','locator','scale','quantity','unit','value','condition','evidence','statistic','limits')))
        if r.get('spread'):
            h=r['spread']
            put(db,'spread',i,h['kind'],h.get('value'),*h.get('limits',[None,None]))
        for k,v in r.get('metadata',{}).items():
            put(db,'attributes',i,k,encode(v))
    for sid,r in data['series'].items():
        put(db,'series',sid,r['test'],r['representation'])
        count=len(r['axis']['values'])
        links=r.get('observations',[None]*count)
        require(len(links)==count, f'Point count mismatch: {sid}')
        for j,oid in enumerate(links):
            if oid is not None:
                o=obs[oid]
                resp=r['response']
                require((o['test'],o['quantity'],o['unit'],o['value'])==(r['test'],resp['quantity'],resp['unit'],resp['values'][j]),f'Point provenance mismatch: {sid} {j}')
            put(db,'points',sid,j,oid)
        for k,ch in r.items():
            if isinstance(ch,dict) and 'values' in ch:
                require(len(ch['values'])==count, f'Channel length mismatch: {sid} {k}')
                put(db,'channels',sid,k,ch['quantity'],ch['unit'])
                db.executemany('INSERT INTO samples VALUES (?,?,?,?)',((sid,j,k,v) for j,v in enumerate(ch['values'])))
    for fid,field in data.get('fields',{}).items():
        put(db,'fields',fid,field['test'],field.get('grid'),field['uri'],field['quantity'],field['unit'],
            field['media_type'],field['coordinates'],optional(field.get('component_order')),field.get('axis_quantity'),
            field.get('axis_unit'),field.get('axis_uri'),optional(field.get('transform')),field.get('sha256'),
            field['license'],field['provenance'])
    for i,q in read(root/'queries.json').items():
        put(db,'searches',i,q)
    for r in read(root/'papers.json'):
        put(db,'papers',r['pmid'],r['title'],r['year'],r['doi'],r['topic'],r['search'])
        for tag in set(r['tags']):
            put(db,'tags',r['pmid'],tag)
    return {g['id']:math.prod(g['dims']) for g in grids.values()}

def draft(db,obj,sizes):
    fields='version status doi locator site protocol regime grid indices mapping registration_error_mm series notes'.split()
    require(type(obj) is dict and set(obj)==set(fields),'Unexpected or missing draft keys')
    def string(x):
        return type(x) is str and x.strip() and '\0' not in x
    def number(x):
        return type(x) in (int,float) and math.isfinite(x)
    for name in fields:
        if name not in ('indices','registration_error_mm','series','notes'):
            require(string(obj[name]),'Expected text in '+name)
    require(type(obj['notes']) is str and '\0' not in obj['notes'],'Notes must be text')
    require(obj['version']=='1.0' and obj['status']=='unreviewed','Only unreviewed version 1.0 drafts are accepted')
    doi=re.sub(r'^(?:https?://(?:dx\.)?doi\.org/|doi:\s*)','',obj['doi'].strip(),flags=re.I)
    require(re.fullmatch(r'10\.[0-9]{4,9}/[^\s\x00-\x1f<>"]+',doi),'Invalid DOI syntax')
    require(obj['mapping']=='user_drawn' and obj['registration_error_mm'] is None,'Registration of drawn voxels must be unknown')
    key=obj['grid']
    require(key in sizes,'Unknown grid ID')
    ids=obj['indices']
    require(type(ids) is list and 0<len(ids)<=sizes[key],'Empty or oversized voxel group')
    require(all(type(i) is int and 0<=i<sizes[key] for i in ids),'Invalid zero-based voxel index')
    require(len(ids)==len(set(ids)),'Duplicate voxel indices')
    regime=obj['regime']
    require(regime in ('static','dynamic','harmonic','ramp_hold'),'Unknown loading regime')
    series=obj['series']
    require(type(series) is dict and set(series)=={'axis','input','response'},'Expected axis, input, response')
    count=None
    for k in ('axis','input','response'):
        ch=series[k]
        require(type(ch) is dict and set(ch)=={'quantity','unit','values'},'Invalid channel in '+k)
        require(string(ch['quantity']) and string(ch['unit']),'Missing quantity or unit in '+k)
        values=ch['values']
        require(type(values) is list and values,'Missing array in '+k)
        if count is None:
            count=len(values)
        require(count==len(values),'Channel lengths differ')
        require(all(number(v) or (v is None and k!='axis') for v in values),'Nonfinite or nonnumeric data in '+k)
    require(any(v is not None for v in series['response']['values']),'Response has no measurements')
    axis=series['axis']
    values=axis['values']
    time=axis['quantity'].strip().casefold() in ('time','elapsed time','t','زمان')
    if regime=='dynamic':
        require(time and count>=2,'Dynamic series need at least two time samples')
    if time:
        require(all(b>a for a,b in zip(values,values[1:])),'Time must increase strictly')
    if axis['quantity'].strip().casefold() in ('frequency','فرکانس'):
        require(all(v>=0 for v in values),'Negative frequency')
    obj=dict(obj,indices=sorted(ids),doi=doi)
    keyhash=hashlib.sha256(encode(obj).encode('utf8')).hexdigest()
    put(db,'drafts',keyhash,obj['version'],obj['status'],doi,obj['locator'],obj['site'],obj['protocol'],regime,key,'user_drawn',None,obj['notes'])
    db.executemany('INSERT INTO draft_voxels VALUES (?,?)',((keyhash,i) for i in obj['indices']))
    for k,ch in series.items():
        put(db,'draft_channels',keyhash,k,ch['quantity'],ch['unit'])
        db.executemany('INSERT INTO draft_samples VALUES (?,?,?,?)',((keyhash,j,k,v) for j,v in enumerate(ch['values'])))

def build(root,out,paths):
    sizes=None
    root=root.resolve()
    out=out.resolve()
    require(out.suffix.lower() in ('.sqlite','.sqlite3','.db'),'Use a .sqlite, .sqlite3 or .db filename')
    require(not paths or out!=root/'atlas.sqlite','Keep local submissions separate from the public release')
    fd,name=tempfile.mkstemp(dir=out.parent,suffix='.sqlite')
    os.close(fd)
    db=sqlite3.connect(name)
    try:
        db.executescript(SCHEMA)
        with db:
            sizes=add_release(db,root)
            for path in paths:
                try:
                    draft(db,read(path),sizes)
                except (ValueError,sqlite3.Error,OverflowError) as error:
                    raise ValueError(f'{path.name}: {error}') from error
            require(not db.execute('PRAGMA foreign_key_check').fetchall(),'Broken foreign keys')
            require(db.execute('PRAGMA integrity_check').fetchall()==[('ok',)],'Integrity check failed')
            for t in ('sources','tests','observations','series','points','papers','drafts'):
                print(t,db.execute('SELECT COUNT(*) FROM '+t).fetchone()[0])
        db.close()
        if not paths:
            os.chmod(name,0o644)
        os.replace(name,out)
        print(out)
    finally:
        db.close()
        Path(name).unlink(missing_ok=True)

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('contributions',nargs='*',type=Path,help='One unreviewed v1.0 contribution JSON per file')
    ap.add_argument('--root',type=Path,default=DEFAULT,help='Directory containing the release JSON and volume files')
    ap.add_argument('--out',type=Path,help='Database to rebuild from scratch')
    args=ap.parse_args()
    dest=args.out or (Path('atlas-local.sqlite') if args.contributions else args.root/'atlas.sqlite')
    try:
        build(args.root,dest,args.contributions)
    except (OSError,KeyError,IndexError,TypeError,OverflowError,ValueError,sqlite3.Error) as exc:
        ap.error(str(exc))
