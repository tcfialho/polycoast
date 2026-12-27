import sys,re
s=open('testes/t.py').read(); i=s.index("out,W,H,jobs"); s=s.replace("out,W,H,jobs,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4].split(';'),int(sys.argv[5])","W,H=640,360")
s=s[:s.index("    g.wait_for_function")]+'''    g.wait_for_function('window.__pronto||window.__erro',timeout=60000); g.evaluate("document.querySelector('#capa')?.remove();document.body.classList.add('limpo')")
    import cv2,numpy as np
    for lz in ('dia','noite'):
        g.evaluate("([z])=>{demo.aplicaLuz(z);demo.vaiPara(z=='dia'?'enseada':'poste',0);demo.E.pausa=true;demo.E.auto=false;for(let i=0;i<24;i++)demo.passo(.016);}",[lz]); F=[]
        for k in range(6):
            g.evaluate("demo.passo(.016)"); F.append(cv2.imdecode(np.frombuffer(g.screenshot(type='png'),np.uint8),1).astype(np.float32))
        print(lz,'variação média entre quadros',round(float(np.mean([np.abs(F[i+1]-F[i]).mean() for i in range(5)])),3),'p99.5',round(float(np.mean([np.percentile(np.abs(F[i+1]-F[i]),99.5) for i in range(5)])),2),flush=True)
        cv2.imwrite(f'th/{lz}.png',F[-1])
    print(set(x[:200] for x in L if 'stall' not in x and 'ERR_FAILED' not in x)); b.close()
'''
exec(s)
