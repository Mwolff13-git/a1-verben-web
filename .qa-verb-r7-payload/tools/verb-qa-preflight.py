#!/usr/bin/env python3
"""Offline change inventory for Verb QA. Read-only. Not a release gate or a semantic reviewer."""
import argparse, collections, hashlib, json, pathlib, sys

FILES = ["data/verb-levels-v1.json", "data/verb-vertiefung-v1.json", "data/v16-practice.json",
         *["data/v17-source/batch-%d.txt" % i for i in range(1,5)], "modules/verb-level-model.js"]
MISSING=object()
def sha(data): return hashlib.sha256(data).hexdigest()
def data(root):
    d={}
    for f in FILES:
        raw=(root/f).read_bytes()
        if not raw: raise ValueError("empty: "+f)
        d[f]=(sha(raw),raw)
    return d
def rows(raw,kind):
    src=json.loads(raw)
    if kind=="bank":
        if not isinstance(src.get("verbs"),dict): raise ValueError("bank schema")
        items=((v,str(l),r["id"],r) for v,levels in src["verbs"].items() for l,rs in levels.items() for r in rs)
    else:
        items=((v["verbId"],"extra",str(r["slot"]),r) for v in src for r in v["items"])
    out={}
    for v,l,k,r in items:
        key=(v,l,k)
        if not all(isinstance(x,str) and x for x in key) or key in out: raise ValueError("invalid/repeated locator "+repr(key))
        out[key]=r
    return out
def diffs(a,b,path=()):
    if a==b:return
    if type(a) is dict and type(b) is dict:
        for k in sorted(a.keys()|b.keys()): yield from diffs(a.get(k,MISSING),b.get(k,MISSING),path+(k,))
    elif type(a) is list and type(b) is list and len(a)==len(b) and a and all(type(e) is dict for e in a+b):
        for i,(u,v) in enumerate(zip(a,b)):yield from diffs(u,v,path+(str(i),))
    else: yield ".".join(path) or "$"
def pathgroups(a,b,limit,full):
    changed=[]; fields=collections.Counter()
    for k in sorted(a.keys()|b.keys()):
        aa=a.get(k,MISSING);bb=b.get(k,MISSING)
        ps=["$added"] if aa is MISSING else ["$removed"] if bb is MISSING else list(diffs(aa,bb))
        if ps:changed.append({"key":k,"paths":ps});fields.update(ps)
    return {"before":len(a),"after":len(b),"changed":len(changed),"fieldCounts":dict(sorted(fields.items())),
            "examples":changed if full else changed[:limit],"omitted":0 if full else max(0,len(changed)-limit)}
def run(base,candidate,mirror,limit,full):
    a,b,m=map(data,(base,candidate,mirror))
    mismatch=[f for f in FILES if b[f][0]!=m[f][0]]
    changed=[f for f in FILES if a[f][0]!=b[f][0]]
    groups={}
    for i,kind in [(0,"bank"),(1,"extra")]:
        f=FILES[i];aa=rows(a[f][1],kind)
        bb=aa if a[f][0]==b[f][0] else rows(b[f][1],kind)
        groups[kind]=pathgroups(aa,bb,limit,full)
    return {"schema":1,"scope":"8 explicitly shared inputs only; not a full website or semantic audit",
            "mirrorEqual":not mismatch,"mismatches":mismatch,"changedFiles":changed,
            "baseBundleDigest":sha(json.dumps([(f,a[f][0]) for f in FILES],separators=(",",":")).encode()),
            "candidateBundleDigest":sha(json.dumps([(f,b[f][0]) for f in FILES],separators=(",",":")).encode()),
            "needsGradingSweep":FILES[-1] in changed,
            "reviewBothSidesOfExtra":groups["extra"]["changed"]>0,
            "nonRowDelta":[f for f in changed if f not in FILES[:2]],
            "groups":groups,"alwaysReview":"unchanged related occurrences across roles, unseen rule families and eight-area coverage"}
def main():
    p=argparse.ArgumentParser(description=__doc__)
    for flag in ["base","candidate","mirror"]: p.add_argument("--"+flag,type=pathlib.Path,required=True)
    p.add_argument("--expected-base-digest");p.add_argument("--expected-candidate-digest")
    p.add_argument("--limit",type=int,default=2);p.add_argument("--all-locations",action="store_true")
    args=p.parse_args()
    if args.limit<0: p.error("limit must be nonnegative")
    try:r=run(args.base,args.candidate,args.mirror,args.limit,args.all_locations)
    except (OSError,ValueError,KeyError,TypeError) as e:
        print(json.dumps({"status":"incomplete","error":str(e)},ensure_ascii=False),file=sys.stderr);return 2
    pins=[("base",args.expected_base_digest,r["baseBundleDigest"]),("candidate",args.expected_candidate_digest,r["candidateBundleDigest"])]
    r["pinMismatch"]=[label for label,want,got in pins if want is not None and want!=got]
    print(json.dumps(r,ensure_ascii=False,sort_keys=True,separators=(",",":")))
    return 0 if r["mirrorEqual"] and not r["pinMismatch"] else 1
if __name__=="__main__": sys.exit(main())
