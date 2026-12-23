#!/usr/bin/env python3
"""Extend a new local copy of atlas.sqlite. The source is opened read-only."""
import argparse
import gzip
import hashlib
import json
import math
from pathlib import Path
import sqlite3
from contextlib import closing

SQL = """
PRAGMA foreign_keys=ON;
CREATE TABLE reference_sources(dataset TEXT PRIMARY KEY,filename TEXT,sha256 TEXT,
 metadata_json TEXT NOT NULL,notice TEXT NOT NULL);
CREATE TABLE anatomy(fma TEXT PRIMARY KEY,name TEXT NOT NULL,mesh_url TEXT);
CREATE TABLE part_of(child TEXT REFERENCES anatomy,parent TEXT REFERENCES anatomy,
 PRIMARY KEY(child,parent),CHECK(child<>parent)) WITHOUT ROWID;
CREATE INDEX children ON part_of(parent);
CREATE TABLE cell_paths(path_id INTEGER PRIMARY KEY,topic TEXT NOT NULL,cell_type TEXT NOT NULL,
 path_json TEXT NOT NULL UNIQUE);
CREATE INDEX cell_topics ON cell_paths(topic,cell_type);
CREATE TABLE cell_steps(path_id INTEGER REFERENCES cell_paths,ordinal INTEGER,structure TEXT NOT NULL,
 PRIMARY KEY(path_id,ordinal)) WITHOUT ROWID;
CREATE INDEX named_steps ON cell_steps(structure COLLATE NOCASE);
CREATE TABLE contact_parameters(name TEXT PRIMARY KEY,baseline REAL,low REAL,high REAL,
 CHECK(low<=baseline AND baseline<=high));
CREATE TABLE contact_grid(i INTEGER PRIMARY KEY,x INTEGER,y INTEGER,region INTEGER,
 UNIQUE(x,y),CHECK(region IN (0,7,8)));
CREATE TABLE contact_cases(observation_id TEXT PRIMARY KEY REFERENCES observations,
 activity TEXT,bw REAL,force_N REAL,peak_MPa REAL,peak_p05_MPa REAL,peak_p95_MPa REAL,
 area_mm2 REAL,balance_error_N REAL,rounded_balance_error_N REAL,refinement_pct REAL,
 unbounded_analytic_peak_MPa REAL,CHECK(peak_p05_MPa<=peak_p95_MPa));
CREATE TABLE contact_refinement(observation_id TEXT REFERENCES contact_cases,ordinal INTEGER,
 peak_MPa REAL,PRIMARY KEY(observation_id,ordinal)) WITHOUT ROWID;
CREATE TABLE contact_sensitivity(observation_id TEXT REFERENCES contact_cases,parameter TEXT,
 low_MPa REAL,high_MPa REAL,PRIMARY KEY(observation_id,parameter),CHECK(low_MPa<=high_MPa)) WITHOUT ROWID;
CREATE TABLE contact_pressure(observation_id TEXT REFERENCES contact_cases,i INTEGER REFERENCES contact_grid,
 base_MPa REAL,p05_MPa REAL,p95_MPa REAL,PRIMARY KEY(observation_id,i),
 CHECK(base_MPa>=0 AND p05_MPa>=0 AND p05_MPa<=p95_MPa)) WITHOUT ROWID;
CREATE VIEW pressure_maps AS SELECT c.activity,c.observation_id,g.i,g.x,g.y,g.region,
 p.base_MPa,p.p05_MPa,p.p95_MPa FROM contact_pressure p JOIN contact_cases c USING(observation_id)
 JOIN contact_grid g USING(i);
"""
def check(flag,msg):
    if not flag:
        raise ValueError(msg)

def packed(v):
    return json.dumps(v,allow_nan=False,ensure_ascii=False,separators=(',',':'))

def extend(db,root):
    db.executescript(SQL)
    def load(name,exclude):
        path=root/(name+('.json.gz' if name=='cells' else '.json'))
        raw=path.read_bytes()
        data=json.loads(gzip.decompress(raw) if name=='cells' else raw)
        packed(data)
        metadata={k:v for k,v in data.items() if k not in exclude}
        db.execute('INSERT INTO reference_sources VALUES(?,?,?,?,?)',
                   (name,path.name,hashlib.sha256(raw).hexdigest(),packed(metadata),
                    (root/(name+'.txt')).read_text(encoding='utf8')))
        return data
    anatomy=load('anatomy',('nodes',))
    nodes=anatomy['nodes']
    db.executemany('INSERT INTO anatomy VALUES(?,?,?)',
                   ((a['id'],a['name'],a['mesh']) for a in nodes))
    db.executemany('INSERT INTO part_of VALUES(?,?)',
                   ((a['id'],p) for a in nodes for p in a['parents']))
    paths=load('cells',('paths',))['paths']
    for i,path in enumerate(paths):
        check(isinstance(path,list) and len(path)>=2 and all(isinstance(k,str) and k.strip() for k in path),'Invalid cell path')
        db.execute('INSERT INTO cell_paths VALUES(?,?,?,?)',(i,path[0],path[-1],packed(path)))
        db.executemany('INSERT INTO cell_steps VALUES(?,?,?)',((i,j,s) for j,s in enumerate(path[1:-1],1)))
    d=load('contact',('cases','labels','baseline','bounds'))
    x,y=d['dims']
    step=d['spacing_mm']
    check((x,y,step,step)==db.execute("SELECT nx,ny,dx_mm,dy_mm FROM grids WHERE grid_id='knee-v1'").fetchone(),'Contact grid mismatch')
    n=x*y
    check(len(d['labels'])==n,'Invalid domain size')
    db.executemany('INSERT INTO contact_grid VALUES(?,?,?,?)',
                   ((i,i%x,i//x,v) for i,v in enumerate(d['labels'])))
    db.executemany('INSERT INTO contact_parameters VALUES(?,?,?,?)',
                   ((k,b,*d['bounds'][k]) for k,b in d['baseline'].items()))
    for c in d['cases']:
        oid=c['id']
        check((c['bw'],'BW',d['doi'])==db.execute('SELECT value,unit,doi FROM evidence WHERE observation_id=?',(oid,)).fetchone(),'Force source mismatch')
        check(math.isclose(c['bw']*d['mass_kg']*d['gravity_m_s2'],c['force_N'],abs_tol=1e-4),'Invalid nominal force')
        names='activity bw force_N peak_MPa peak_p05_MPa peak_p95_MPa area_mm2 balance_error_N rounded_balance_error_N refinement_pct unbounded_analytic_peak_MPa'.split()
        db.execute('INSERT INTO contact_cases VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',(oid,*(c[k] for k in names)))
        db.executemany('INSERT INTO contact_refinement VALUES(?,?,?)',
                       ((oid,i,v) for i,v in enumerate(c['refined_peaks_MPa'],1)))
        db.executemany('INSERT INTO contact_sensitivity VALUES(?,?,?,?)',
                       ((oid,k,*v) for k,v in c['sensitivity_MPa'].items()))
        for k in ['base','low','high']:
            check(len(c[k])==n and all(type(v) in (int,float) and v>=0 and (d['labels'][i] or v==0) for i,v in enumerate(c[k])),'Invalid pressure values or mask')
        check(math.isclose(max(c['base']),c['peak_MPa'],abs_tol=.001),'Peak mismatch')
        db.executemany('INSERT INTO contact_pressure VALUES(?,?,?,?,?)',
                       ((oid,i,b,l,h) for i,(b,l,h) in enumerate(zip(c['base'],c['low'],c['high'])) if d['labels'][i]))
    check(not db.execute('PRAGMA foreign_key_check').fetchall(),'Broken link')
    check(db.execute('PRAGMA integrity_check').fetchall()==[('ok',)],'Integrity check failed')
    for table in ['anatomy','part_of','cell_paths','contact_cases','contact_pressure']:
        print(table,db.execute('SELECT count(*) FROM '+table).fetchone()[0])

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root',type=Path,default=Path(__file__).resolve().parent)
    ap.add_argument('--out',type=Path,default=Path('atlas-reference.sqlite'))
    args=ap.parse_args()
    root=args.root.resolve()
    dest=args.out
    dest.touch(exist_ok=False,mode=0o600)
    try:
        with closing(sqlite3.connect((root/'atlas.sqlite').as_uri()+'?mode=ro',uri=True)) as src, closing(sqlite3.connect(dest)) as db:
            src.backup(db)
            with db:
                extend(db,root)
    except BaseException:
        dest.unlink(missing_ok=True)
        raise
    print(dest.resolve())

if __name__=='__main__':
    main()
