# st.py W H frac passos lista : um quadro por cena da apresentação
import sys
EX=None
if len(sys.argv)>7: exec(open(sys.argv[7]).read())
s=open('testes/t.py').read(); i=s.index("    for i,j in enumerate(jobs):"); s=s[:i].replace("out,W,H,jobs,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4].split(';'),int(sys.argv[5])","out,W,H,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),9")
s+='''    fr=[float(v) for v in sys.argv[4].split(',')]; ps=int(sys.argv[5]); n=g.evaluate("demo.show.CENAS.length"); li=[int(v) for v in sys.argv[6].split(',')] if len(sys.argv)>6 else range(n); import base64; q=0; g.evaluate("document.body.classList.remove('limpo')")
    for k in li:
        for f in fr:
            u=g.evaluate("""([k,f,n])=>{ const S=demo.show,d=S.CENAS[k].c*2; const T=S.ini[k]+d*f; S.em(T-.033*n); demo.reset(); for(let i=0;i<n;i++){ S.em(T-.033*(n-1-i)); if(i<n-1||1) demo.passo(.033);} return 1; }""",[k,f,ps]); EX(g) if EX else 0; g.screenshot(path=f'{out}{q}.jpg',type='jpeg',quality=90,timeout=120000); q+=1; print(k,f,flush=True)
'''+s[s.index("    print('\\n'.join(dict") if 0 else len(s):]
s+="    print('\\n'.join(dict.fromkeys(x[:400] for x in L if 'stall' not in x and 'ERR_FAILED' not in x))); b.close()\n"
s=s.replace("document.querySelector('#capa')?.remove();document.body.classList.add('limpo');","document.querySelector('#capa')?.remove();")
exec(s)
