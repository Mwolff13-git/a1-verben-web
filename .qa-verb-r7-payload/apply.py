import base64,gzip,hashlib,json,pathlib,sys
path=pathlib.Path(sys.argv[1]);delta=pathlib.Path(sys.argv[2])
raw=path.read_bytes();assert hashlib.sha256(raw).hexdigest()=='4ac02aa1054cb751fb3a4da1f7d3c873a3fb962a2e9cb8c9c63fb072053ab601'
b=json.loads(raw);ops=json.loads(gzip.decompress(base64.b64decode(delta.read_text(),validate=True)))
assert len(ops)==205;seen=set()
for v,l,id,row in ops:
 assert (v,l,id) not in seen and row['id']==id
 seen.add((v,l,id))
 rows=b['verbs'][v][l];i=next(i for i,r in enumerate(rows) if r['id']==id)
 rows[i]=row
out=(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n').encode()
assert hashlib.sha256(out).hexdigest()=='7a4178e39d54766d4899fb7374a4f6384c8de808c32cb3de25076bf650a19464'
path.write_bytes(out)
