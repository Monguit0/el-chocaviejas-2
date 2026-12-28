import truststore;truststore.inject_into_ssl()
import asyncio,edge_tts,os,subprocess,imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe()
os.makedirs('art/audio/vo',exist_ok=True)
T,V,E,P,X,U,Vv,Mx=['es-AR-TomasNeural','es-VE-SebastianNeural','es-AR-ElenaNeural','es-VE-PaolaNeural','es-ES-XimenaNeural','es-UY-MateoNeural','es-UY-ValentinaNeural','es-MX-JorgeNeural']
# locutor: grave, saturado, eco; viejas: agudas
ANN='asetrate=24000*0.84,aresample=32000,atempo=1.12,bass=g=7:f=130,acompressor=threshold=-20dB:ratio=6:makeup=8,asoftclip=type=tanh,aecho=0.8:0.6:60|120:0.35|0.18'
OLD='asetrate=24000*1.32,aresample=32000,atempo=0.9,vibrato=f=7:d=0.35,acompressor=threshold=-20dB:ratio=5:makeup=8,asoftclip=type=tanh'
def CH(p,t=1.0): return f'asetrate=24000*{p},aresample=32000,atempo={t},acompressor=threshold=-20dB:ratio=5:makeup=8,asoftclip=type=tanh'
L={
'title':(T,'¡¡CHOCA VIEJAS DOS!!','-5%',ANN),'elegi':(T,'¡Elegí tu corredor!','+15%',ANN),'tres':(T,'¡Tres!','+0%',ANN),'dos':(T,'¡Dos!','+0%',ANN),'uno':(T,'¡Uno!','+0%',ANN),
'ya':(T,'¡¡A FONDO!!','+5%',ANN),'casi':(T,'¡Casi casi!','+30%',ANN),'uff':(T,'¡Uuuh, por un pelo!','+30%',ANN),'extasis':(T,'¡¡ÉXTASIS!!','-10%',ANN),
'combo':(T,'¡Qué combo!','+15%',ANN),'brutal':(T,'¡Brutal!','+5%',ANN),'leyenda':(T,'¡Leyenda del barrio!','+5%',ANN),'primero':(T,'¡Primero!','+10%',ANN),
'ultima':(T,'¡Último tramo!','+20%',ANN),'gana':(T,'¡GANASTE, CAMPEÓN!','+5%',ANN),'perdiste':(T,'¡Qué papelón!','+5%',ANN),'control':(T,'¡Control de alcoholemia!','+25%',ANN),'soplaste':(T,'¡Positivo! ¡A la banquina!','+20%',ANN),'limpio':(T,'¡Limpito! ¡Siga, siga!','+20%',ANN),
'continuar':(T,'¿Continuar?','+0%',ANN),'gameover':(T,'Fin del juego','-10%',ANN),'record':(T,'¡Nuevo récord!','+10%',ANN),'strike':(T,'¡Chuza de viejas!','+10%',ANN),'nuevo':(T,'¡Se suma un nuevo corredor!','+20%',ANN),
'n_pana':(T,'¡PANA!','+0%',ANN),'n_rappi':(T,'¡RAPPI!','+0%',ANN),'n_james':(T,'¡James! ¡Ensalada du Fruta!','+5%',ANN),'n_norma':(T,'¡DOÑA NORMA!','+0%',ANN),'n_yesi':(T,'¡LA YESI!','+0%',ANN),'n_multa':(T,'¡SARGENTO MULTA!','+0%',ANN),
'salta':(T,'¡Saltá!','+25%',ANN),'rebote':(T,'¡Rebote!','+25%',ANN),'doble':(T,'¡Doble!','+25%',ANN),'triple':(T,'¡Triple!','+20%',ANN),'imparable':(T,'¡Imparable!','+10%',ANN),
'willy':(T,'¡Willy!','+20%',ANN),'willazo':(T,'¡Tremendo willy!','+20%',ANN),'rey':(T,'¡El rey del willy!','+10%',ANN),'aplastado':(T,'¡Aplastado!','+15%',ANN),'mision':(T,'¡Misión cumplida!','+20%',ANN),'nivel':(T,'¡Subiste de nivel!','+15%',ANN),'venganza':(T,'¡Venganza!','+5%',ANN),'bondi':(T,'¡Saltó un bondi!','+20%',ANN),'truco':(T,'¡Qué truco!','+20%',ANN),'locura':(T,'¡Una locura!','+15%',ANN),'alras':(T,'¡Al ras!','+25%',ANN),'foto':(T,'¡Fotomulta!','+20%',ANN),'eso':(T,'¡Eso!','+20%',ANN),'casirecord':(T,'¡Casi récord!','+10%',ANN),
'pana1':(V,'¡Epa, mi pana!','+20%',CH(1.16)),'pana2':(V,'¡Todo fino, pana!','+20%',CH(1.16)),'pana3':(V,'¡Nooo, vale!','+10%',CH(1.16)),
'rappi1':(U,'¡Llegó el pedido!','+35%',CH(1.12)),'rappi2':(U,'¡Cinco estrellas, por favor!','+45%',CH(1.12)),'rappi3':(U,'¡La pizza no!','+20%',CH(1.12)),
'james1':(Mx,'Mi nombre es James. Ensalada du fruta.','+0%',CH(0.9)),'james2':(Mx,'Agitado, no licuado.','+0%',CH(0.9)),'james3':(Mx,'¡Mis bananas!','+10%',CH(0.95)),
'norma1':(E,'¡Corré, mocoso!','+20%',OLD),'norma2':(E,'¡En mi época no había frenos!','+30%',OLD),'norma3':(E,'¡Ay, mis ruleros!','+20%',OLD),
'yesi1':(Vv,'¡Mirá cómo la levanto!','+20%',CH(1.05)),'yesi2':(Vv,'¡Comé tierra, gil!','+20%',CH(1.05)),'yesi3':(Vv,'¡Me rompiste la moto!','+20%',CH(1.05)),
'multa1':(T,'¡Documentos del vehículo!','+15%',CH(0.8,1.1)),'multa2':(T,'¡Multa para todos!','+15%',CH(0.8,1.1)),'multa3':(T,'¡Oficial caído!','+15%',CH(0.8,1.1)),
'v1':(E,'¡Ay, la cadera!','+25%',OLD),'v2':(P,'¡Atorrante!','+15%',OLD),'v3':(X,'¡Mis verduras!','+20%',OLD),'v4':(E,'¡Degenerado!','+15%',OLD),'v5':(P,'¡Aaaaay!','+0%',OLD),'v6':(X,'¡Mirá por dónde vas!','+35%',OLD),'v8':(Vv,'¡Sinvergüenza!','+15%',OLD),
}
async def one(k,s):
    v,t,r,f=L[k];o=f'art/audio/vo/{k}.mp3'
    if os.path.exists(o):return
    async with s:
        for a in range(4):
            try: await edge_tts.Communicate(t,v,rate=r,volume='+0%').save(o+'.tmp');break
            except Exception as e: err=e;await asyncio.sleep(1)
        else: print('FAIL',k,err);return
    sil='silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
    r=subprocess.run([FF,'-y','-loglevel','error','-i',o+'.tmp','-af',sil+f+',loudnorm=I=-13:TP=-1','-ac','1','-ar','32000','-b:a','40k',o],capture_output=True,text=True)
    if r.returncode:print(k,r.stderr[-300:])
    os.remove(o+'.tmp')
async def main():
    s=asyncio.Semaphore(5);await asyncio.gather(*[one(k,s) for k in L])
asyncio.run(main());print(len(os.listdir('art/audio/vo')),'voces')
