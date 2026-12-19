"""Offline WAV→MP3 packager; creates a candidate directory, never publishes."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import wave

MAX_MP3_TOTAL = 12_000_000
VOICE = "de-de-concierge-4"
MODEL = "gemini-3.8-flash-tts"

def digest(p):
    with p.open("rb") as f: return hashlib.file_digest(f,"sha256").hexdigest()

def strict_file(p):
    if not p.is_file() or p.is_symlink(): raise ValueError("Expected plain file")
    return p

def js(file,data):
    file.write_text('window.A1_VERBEN_GOOGLE_AUDIO=Object.freeze('+json.dumps(data,ensure_ascii=True,separators=(",",":"))+');\n',encoding="utf-8")

def package(manifest,reuse_list,generated,output):
    missing_bytes=(json.dumps(manifest["missing"],ensure_ascii=False,separators=(",",":"))+"\n").encode()
    missing_sha=hashlib.sha256(missing_bytes).hexdigest()
    missing={x["id"]:x["text"] for x in manifest["missing"]}
    items={r["id"]:r for r in manifest["items"]}
    if not items or len(items)!=len(manifest["items"]) or not all(re.fullmatch(r"[0-9a-f]{24}",id) for id in items): raise ValueError("Bad item coverage")
    if set(missing)!={id for id,r in items.items() if r["source"]["type"]=="generate"}: raise ValueError("Unexpected missing set")
    if missing!={id:items[id]["text"] for id in missing}: raise ValueError("Unexpected missing text")
    if set(manifest["lookup"].values())!={f"audio/{id}.mp3" for id in items}: raise ValueError("Unexpected lookup coverage")
    proof={}
    for report in generated:
        p=strict_file(report)
        d=json.loads(p.read_bytes())
        if d["manifest_sha256"]!=missing_sha or d["voice"]!=VOICE or d["model"]!=MODEL or d["audio_status"]!="technical-only-unheard": raise ValueError("Unexpected private artifact provenance")
        if not 1 <= len(d["items"]) <= 40: raise ValueError("Unexpected private chunk count")
        for a in d["items"]:
            id=a["id"]; expected=id+".wav"
            if id in proof or id not in missing or a["text"]!=missing[id] or a["file"]!=expected: raise ValueError("Unexpected generated row")
            proof[id]=(strict_file(p.parent/expected),a["sha256"],a["bytes"])
    if set(proof)!=set(missing): raise ValueError("Generated set is incomplete")
    for id, name in reuse_list.items():
        if id in proof or id not in items or items[id]["source"]["type"]!="reused": raise ValueError("Unexpected reused row")
        s=items[id]["source"]
        if s["voice"]!=VOICE: raise ValueError("Unexpected reuse voice")
        proof[id]=(strict_file(Path(name)),s["sha256"],s["bytes"])
    if set(proof)!=set(items): raise ValueError("Incomplete website audio")
    for id,(p,expected,length) in proof.items():
        if not 7244<=length<=576256 or p.stat().st_size!=length or digest(p)!=expected: raise ValueError("Unexpected WAV evidence "+id)
        with wave.open(str(p),"rb") as w:
            if (w.getnchannels(),w.getsampwidth(),w.getframerate())!=(1,2,24000) or not 3600<=w.getnframes()<=288000: raise ValueError("Unexpected PCM WAV "+id)
    output.mkdir()
    folder=output/"audio"; folder.mkdir()
    total=0
    for id in sorted(proof):
        p=proof[id][0]; dst=folder/(id+".mp3")
        subprocess.run(["ffmpeg","-nostdin","-v","error","-xerror","-i",str(p.resolve()),"-map_metadata","-1","-vn","-ac","1","-ar","24000","-codec:a","libmp3lame","-b:a","48k","-write_id3v1","0","-id3v2_version","0","-n",str(dst)],check=True)
        subprocess.run(["ffmpeg","-nostdin","-v","error","-xerror","-i",str(dst),"-f","null","-"],check=True)
        total+=dst.stat().st_size
    if total>MAX_MP3_TOTAL: raise ValueError("Public audio budget exceeded")
    js(output/"audio-manifest.js",manifest["lookup"])
    print(json.dumps({"verified_mp3":len(proof),"public_audio_bytes":total,"provider_scope_sha256":missing_sha,"listening_status":"not-a-human-listening-test"}))

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("manifest",type=Path)
    p.add_argument("reuse_list",type=Path)
    p.add_argument("output",type=Path)
    p.add_argument("--generated",type=Path,nargs="*",default=[])
    a=p.parse_args()
    package(json.loads(a.manifest.read_bytes()),json.loads(a.reuse_list.read_bytes()),a.generated,a.output)
