import base64,gzip,hashlib,json,pathlib,sys
path=pathlib.Path(sys.argv[1]); delta=pathlib.Path(sys.argv[2])
raw=path.read_bytes(); assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()=='7aafef4e726a08c65093cf4dded604ed14045c99'
b=json.loads(raw); ops=json.loads(gzip.decompress(base64.b64decode(delta.read_text(),validate=True)))
assert len(ops)==1031; seen=set()
for v,l,id,fields,dels in ops:
 assert (v,l,id) not in seen;seen.add((v,l,id))
 r=next(r for r in b['verbs'][v][l] if r['id']==id)
 for k in dels:del r[k]
 r.update(fields)
 assert r['id']==id
out=(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n').encode()
assert hashlib.sha256(out).hexdigest()=='11e85394af538146b31503ed75ba0a9511d3950a287a9c6adc4894f7128eff8b'
path.write_bytes(out)
