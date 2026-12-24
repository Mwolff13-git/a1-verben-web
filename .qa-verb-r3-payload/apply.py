import base64,gzip,hashlib,json,pathlib,sys
path=pathlib.Path(sys.argv[1]);delta=pathlib.Path(sys.argv[2])
raw=path.read_bytes();assert hashlib.sha256(raw).hexdigest()=='11e85394af538146b31503ed75ba0a9511d3950a287a9c6adc4894f7128eff8b'
b=json.loads(raw);ops=json.loads(gzip.decompress(base64.b64decode(delta.read_text(),validate=True)))
assert len(ops)==447;seen=set()
for v,l,id,fields,dels in ops:
 assert (v,l,id) not in seen and set(fields)<={'model','context','objective'} and not dels
 seen.add((v,l,id))
 r=next(r for r in b['verbs'][v][l] if r['id']==id)
 r.update(fields);assert r['id']==id
out=(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n').encode()
assert hashlib.sha256(out).hexdigest()=='6fdc1ca9681dc8b9aaad068196ff40ce06e624034cb863714dcdfac980e28435'
path.write_bytes(out)
