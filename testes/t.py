import sys,json,time,os
from playwright.sync_api import sync_playwright
# uso: t.py saida W H "luz:cam[:id][;...]" quadros
out,W,H,jobs,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4].split(';'),int(sys.argv[5]); base=os.getcwd()+'/'
mt={'js':'text/javascript','html':'text/html','json':'application/json','glb':'model/gltf-binary','png':'image/png','jpg':'image/jpeg','webp':'image/webp'}
def rota(r):
    u=r.request.url
    if 'three@' in u: p=base+'node_modules/three/'+u.split('three@0.186.1/')[1]
    elif u.startswith('http://d/'): p=base+'fonte/'+(u[9:].split('?')[0] or 'index.html')
    else: return r.abort()
    r.fulfill(body=open(p,'rb').read(),content_type=mt.get(p.split('.')[-1],'application/octet-stream')) if os.path.exists(p) else r.fulfill(status=404,body='')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':W,'height':H}); L=[]
    g.on('console',lambda m:L.append(m.text) if m.type in('error','warning') else None); g.on('pageerror',lambda e:L.append('PE '+str(e))); g.route('**/*',rota); g.add_init_script('window.__teste=true'); g.goto('http://d/'); t=time.time()
    g.wait_for_function('window.__pronto||window.__erro',timeout=60000); print('carga',round(time.time()-t,1),g.evaluate('window.__erro||""')[:1500]); g.evaluate("document.querySelector('#capa')?.remove();document.body.classList.add('limpo');demo.E.escala=1;demo.E.auto=false;demo.U.uT.value=7.7")
    for i,j in enumerate(jobs):
        q=j.split(':'); t=time.time(); hor=float(q[3]) if len(q)>3 and q[3] else None
        g.evaluate(f"([l,c,a,h])=>{{ const tp=l.split('+'); demo.E.fonteA=null; demo.E.chuva=0; demo.E.fonte=tp[1]==='foto'||!tp[1]?'foto':'vol'; demo.E.cob=.46; demo.U.uMolh.value=0; demo.U.uChuva.value=0; demo.U.uSomN.value=tp[1]==='vol'&&tp[0]!=='noite'?1:0; if(tp[1]==='chuva'||tp[1]==='seca'){{ demo.U.uMolh.value=1; demo.U.uSeca.value=tp[1]==='seca'?.9:.3; demo.E.molhado=1; if(tp[1]==='chuva'){{demo.U.uChuva.value=1; demo.E.chuva=1; demo.E.cob=.92;}} }} else demo.E.molhado=0; l=tp[0]; if(l) demo.aplicaLuz(l); if(h!=null) demo.U.uT.value=h; if(c.startsWith('siri')||c.startsWith('peixe')||c.startsWith('estrela')){{ const w=demo.mundo.vida,k=+c.split('-')[1]; const q=c.startsWith('siri')?w.lista.find(o=>o.count==16):c.startsWith('peixe')?w.lista.find(o=>o.count==102):w.est; demo.passo(.016); const e=q.instanceMatrix.array,x=e[k*16+12],y=e[k*16+13],z=e[k*16+14],d=c.startsWith('peixe')?[4.5,4.5,3]:[.9,.75,.9]; c='@'+[x+d[0],Math.max(y,-.2)+d[1],z+d[2],x,y,z,38].join(','); }} if(/^p[-0-9]/.test(c)){{const v=c.slice(1).split(',').map(Number),A=demo.mundo.pista(v[0],v[1],v[2]).p,B=demo.mundo.pista(v[3],v[4],v[5]).p;c='@'+[A.x,A.y,A.z,B.x,B.y,B.z,v[6]].join(',');}} if(c[0]=='@'){{const v=c.slice(1).split(',').map(Number);demo.cam.position.set(v[0],v[1],v[2]);demo.ctl.target.set(v[3],v[4],v[5]);demo.cam.fov=v[6]||50;demo.E.cam='x';demo.E.voo=null;}} else demo.vaiPara(c,0); if(a=='zero') for(const k in demo.est) demo.est[k]=0; else for(const k in demo.est) demo.est[k]=1; demo.compara(a&&a!='zero'?{{id:a}}:null); demo.reset(); }}",[q[0],q[1],q[2] if len(q)>2 else '',hor])
        u=g.evaluate(f"()=>{{for(let i=0;i<{N}-1;i++) demo.passo(.033); demo.passo(.033); const u=demo.R.domElement.toDataURL('image/jpeg',.93); return [u,demo.R.info.render.triangles,demo.R.info.render.calls]; }}"); import base64
        open(f'{out}{i}.jpg','wb').write(base64.b64decode(u[0].split(',')[1])); print(j,round(time.time()-t,1),'s tri',u[1],'calls',u[2])
    print('\n'.join(dict.fromkeys('\n'.join([x[:160]]+[l for l in x.split(chr(10)) if 'ERROR' in l][:8]) for x in L[:10]))); b.close()
