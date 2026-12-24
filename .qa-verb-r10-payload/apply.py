import base64,gzip,hashlib,json,pathlib,sys
path=pathlib.Path(sys.argv[1]);delta=pathlib.Path(sys.argv[2])
raw=path.read_bytes();assert hashlib.sha256(raw).hexdigest()=='6a6cedd376cc4c3a88e4bc31304c55334179a2f3143fefdf258588537d03a7e4'
b=json.loads(raw);ops=json.loads(gzip.decompress(base64.b64decode(delta.read_text(),validate=True)))
assert len(ops)==57;seen=set()
for v,l,id,row in ops:
 assert (v,l,id) not in seen and row['id']==id
 seen.add((v,l,id))
 rows=b['verbs'][v][l];i=next(i for i,r in enumerate(rows) if r['id']==id)
 rows[i]=row
out=(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n').encode()
assert hashlib.sha256(out).hexdigest()=='417e6a45136787d33b89d91a99014eedc4a8121cca4d7d1d0dd200afb8f0dd96'
path.write_bytes(out)
