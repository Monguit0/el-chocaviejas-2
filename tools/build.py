import json,base64,glob,os
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
A={'img':{os.path.basename(f)[:-5]:b(f) for f in sorted(glob.glob('build/webp/*.webp'))},'snd':{os.path.basename(f)[:-4]:b(f) for f in sorted(glob.glob('build/audio/*.mp3')) if 'intro2' not in f},'meta':json.load(open('build/meta.json')),'fonts':json.load(open('build/fonts.json',encoding='utf8'))}
code='\n'.join(open(f,encoding='utf8').read() for f in sorted(glob.glob('src/*.js')))
t=open('src/index.tpl.html',encoding='utf8').read().replace('/*ASSETS*/','window.ASSETS='+json.dumps(A,ensure_ascii=False)+';').replace('/*CODE*/',code)
os.makedirs('dist',exist_ok=True);open('dist/index.html','w',encoding='utf8').write(t);print(round(len(t.encode())/1048576,2),'MiB')
