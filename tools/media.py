# build/img/*.png -> build/webp (sin pérdida) y audio original -> mp3 liviano
import glob,os,subprocess,sys
from PIL import Image
os.makedirs('build/webp',exist_ok=True);a=b=0
for f in glob.glob('build/img/*.png'):
    o='build/webp/'+os.path.basename(f)[:-4]+'.webp'
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(f):Image.open(f).convert('RGBA').save(o,lossless=True,quality=100,method=6,exact=False)
    a+=os.path.getsize(f);b+=os.path.getsize(o)
print('imagen',a//1024,'->',b//1024,'KB')
if len(sys.argv)>1:
    import imageio_ffmpeg;FF=imageio_ffmpeg.get_ffmpeg_exe();R=sys.argv[1]
    for m in ['intro1','barrio1','barrio2','neon1','neon2','final1','select']:subprocess.run([FF,'-y','-loglevel','error','-i',f'art/audio/{m}.mp3','-af','loudnorm=I=-14:TP=-1','-ar','32000','-compression_level','0','-abr','1','-b:a',R,f'build/audio/m_{m}.mp3'],check=True)
    print('música',sum(os.path.getsize(f) for f in glob.glob('build/audio/m_*'))//1024,'KB')
