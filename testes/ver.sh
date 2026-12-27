# ver.sh "jobs" W H quadros colunas
node ferramentas/verifica.mjs || exit 1; mkdir -p th; rm -f th/b*.jpg; timeout 590 python3 testes/t.py th/b $2 $3 "$1" $4 2>&1 | grep -v "GPU stall\|ERR_FAILED" | cut -c1-260 | tail -${6:-6}
python3 - $5 <<'P'
import cv2,numpy as np,glob,sys
c=int(sys.argv[1]); F=sorted(glob.glob('th/b[0-9]*.jpg'),key=lambda s:int(s[4:-4])); R=[cv2.imread(f) for f in F]
while len(R)%c: R.append(R[0]*0)
cv2.imwrite('th/b.jpg',np.vstack([np.hstack(R[i:i+c]) for i in range(0,len(R),c)]))
P
