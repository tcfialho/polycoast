import cv2,numpy as np,sys,glob
n,c=int(sys.argv[1]),int(sys.argv[2]); R=[cv2.imread(f'th/s{i}.jpg') for i in range(n)]; R=[r if r is not None else R[0]*0 for r in R]
while len(R)%c: R.append(R[0]*0)
cv2.imwrite('th/b.jpg',np.vstack([np.hstack(R[i:i+c]) for i in range(0,len(R),c)]))
