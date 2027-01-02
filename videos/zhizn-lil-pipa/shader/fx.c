// Пиксельные шейдеры кадра на процессоре. Слои: фон, герои, свет (1/4), надписи -> готовый кадр
// Объём из формы (высота = размытая заливка между контурами), цветной контур, свет по краю, тень на фон,
// размытие фона, свечение, плёночная кривая, раздельная тонировка, виньетка, дизеринг.
// Туман, отражения в мокром асфальте, лучи света с загораживанием, блики, дрожание кадра, зерно и живой дым.
#include <node_api.h>
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#define RE restrict
typedef float F;
static inline F cl(F x,F a,F b){return x<a?a:x>b?b:x;}
static inline F ss(F a,F b,F x){F t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static F*al(size_t n){F*p=aligned_alloc(64,(n*4+127)/64*64);memset(p,0,n*4);return p;}
// одно прямоугольное размытие, r в точках
static void boxh(const F*RE s,F*RE d,int w,int h,int r){F k=1.f/(2*r+1);for(int y=0;y<h;y++){const F*a=s+(size_t)y*w;F*b=d+(size_t)y*w;F q=a[0]*(r+1);for(int i=1;i<=r;i++)q+=a[i<w?i:w-1];for(int x=0;x<w;x++){b[x]=q*k;int i=x+r+1,j=x-r;q+=a[i<w?i:w-1]-a[j>0?j:0];}}}
static void boxv(const F*RE s,F*RE d,int w,int h,int r,F*RE q){F k=1.f/(2*r+1);for(int x=0;x<w;x++)q[x]=s[x]*(r+1);for(int i=1;i<=r;i++){const F*a=s+(size_t)(i<h?i:h-1)*w;for(int x=0;x<w;x++)q[x]+=a[x];}
 for(int y=0;y<h;y++){F*b=d+(size_t)y*w;int i=y+r+1,j=y-r;const F*a=s+(size_t)(i<h?i:h-1)*w,*c=s+(size_t)(j>0?j:0)*w;for(int x=0;x<w;x++){b[x]=q[x]*k;q[x]+=a[x]-c[x];}}}
static void blur(const F*s,F*d,F*t,F*q,int w,int h,int r,int n){if(r<1){if(s!=d)memcpy(d,s,(size_t)w*h*4);return;}for(int i=0;i<n;i++){boxh(i?d:s,t,w,h,r);boxv(t,d,w,h,r,q);}}
// уменьшение вдвое: альфа, маска заливки (не контур), цвет
static void half(const uint8_t*RE p,int w,int h,F*RE A,F*RE M,F*RE R,F*RE G,F*RE B){int W2=w/2,H2=h/2;const F k=1.f/1020;for(int y=0;y<H2;y++){const uint8_t*a=p+(size_t)y*2*w*4,*b=a+w*4;F*oA=A+y*W2,*oM=M+y*W2,*oR=R+y*W2,*oG=G+y*W2,*oB=B+y*W2;for(int x=0;x<W2;x++){int i=x*8;F r=(a[i]+a[i+4]+b[i]+b[i+4])*k,g=(a[i+1]+a[i+5]+b[i+1]+b[i+5])*k,l=(a[i+2]+a[i+6]+b[i+2]+b[i+6])*k,q=(a[i+3]+a[i+7]+b[i+3]+b[i+7])*k;F m=r>g?r:g;m=m>l?m:l;F t=cl((m-.085f*q)/(.10f*q+1e-4f),0,1);oA[x]=q;oM[x]=q*t;oR[x]=r;oG[x]=g;oB[x]=l;}}}
static void up(const F*RE s,int W2,int H2,int y,F*RE o,int w){F fy=(y-.5f)*.5f;if(fy<0)fy=0;int y0=(int)fy;F v=fy-y0;int y1=y0+1<H2?y0+1:H2-1;if(y0>H2-1)y0=H2-1;const F*a=s+(size_t)y0*W2,*b=s+(size_t)y1*W2;static __thread F t[4096];for(int x=0;x<W2;x++)t[x]=a[x]+(b[x]-a[x])*v;t[W2]=t[W2-1];o[0]=t[0];for(int x=0;x<W2-1;x++){o[2*x+1]=t[x]*.75f+t[x+1]*.25f;o[2*x+2]=t[x]*.25f+t[x+1]*.75f;}o[w-1]=t[W2-1];}
static void up4(const F*RE s,int W4,int H4,int y,F*RE o,int w){F fy=(y-1.5f)*.25f;if(fy<0)fy=0;int y0=(int)fy;F v=fy-y0;int y1=y0+1<H4?y0+1:H4-1;const F*a=s+(size_t)y0*W4,*b=s+(size_t)y1*W4;static __thread F t[2050];for(int x=0;x<W4;x++)t[x]=a[x]+(b[x]-a[x])*v;t[W4]=t[W4-1];o[0]=o[1]=t[0];for(int x=0;x<W4;x++)for(int k=0;k<4;k++){int i=4*x+2+k;if(i<w)o[i]=t[x]+(t[x+1]-t[x])*(.125f+.25f*k);}}
static uint32_t hs(uint32_t x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
static F vn(F x,F y,int s){int X=(int)floorf(x),Y=(int)floorf(y);F u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);
#define N(a,b) (hs((uint32_t)((X+a)*73856093)^(uint32_t)((Y+b)*19349663)^(uint32_t)(s*83492791))*(1.f/4294967296.f))
 F a=N(0,0),b=N(1,0),c=N(0,1),d=N(1,1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
// ---- запекание слоя декорации: объём, цветной контур, фактура (один раз на слой) ----
static void bake(uint8_t*RE p,int w,int h,F lx,F ly,F st,F tx,F line){int W2=w/2,H2=h/2;size_t n=(size_t)W2*H2;F*A=al(n),*M=al(n),*R=al(n),*G=al(n),*B=al(n),*t=al(n),*q=al(w),*H1=al(n),*S2=al(n),*bA=al(n);half(p,w,h,A,M,R,G,B);
 blur(M,H1,t,q,W2,H2,4,2);blur(M,S2,t,q,W2,H2,17,2);blur(A,bA,t,q,W2,H2,8,2);blur(R,R,t,q,W2,H2,8,2);blur(G,G,t,q,W2,H2,8,2);blur(B,B,t,q,W2,H2,8,2);
 for(size_t i=0;i<n;i++)H1[i]=H1[i]*1.0f+S2[i]*2.6f;F*N1=al(n);for(int y=1;y<H2-1;y++)for(int x=1;x<W2-1;x++){size_t i=(size_t)y*W2+x;N1[i]=-((H1[i+1]-H1[i-1])*lx+(H1[i+W2]-H1[i-W2])*ly);}
 F*u[7];for(int i=0;i<7;i++)u[i]=al(w+8);
 for(int y=0;y<h;y++){up(N1,W2,H2,y,u[0],w);up(S2,W2,H2,y,u[1],w);up(bA,W2,H2,y,u[2],w);up(R,W2,H2,y,u[3],w);up(G,W2,H2,y,u[4],w);up(B,W2,H2,y,u[5],w);uint8_t*o=p+(size_t)y*w*4;
  for(int x=0;x<w;x++){F a=o[x*4+3]*(1.f/255);if(a<=0)continue;F r=o[x*4]*(1.f/255),g=o[x*4+1]*(1.f/255),b=o[x*4+2]*(1.f/255);F m=r>g?r:g;m=m>b?m:b;F ln=1-cl((m-.085f*a)/(.10f*a+1e-4f),0,1);F ia=line/(u[2][x]+1e-3f)*.46f*a;r+=(u[3][x]*ia-r*line)*ln;g+=(u[4][x]*ia-g*line)*ln;b+=(u[5][x]*ia-b*line)*ln;
   F s=cl(u[0][x]*st,-.34f,.30f)*(1-ln*.7f);F ao=1-.13f*(1-cl(u[1][x]/(u[2][x]+1e-3f),0,1))*(1-ln);F e=(vn(x*.021f,y*.021f,1)-.5f)*.07f+(vn(x*.11f,y*.13f,2)-.5f)*.045f+(vn(x*.6f,y*.55f,3)-.5f)*.045f;F k=(1+e*tx)*ao;
   if(s>0){r+=(a-r)*s*.75f;g+=(a-g)*s*.70f;b+=(a-b)*s*.55f;}else{r*=1+s*1.05f;g*=1+s*1.0f;b*=1+s*.78f;}
   r*=k;g*=k;b*=k;o[x*4]=(uint8_t)(cl(r,0,a)*255+.5f);o[x*4+1]=(uint8_t)(cl(g,0,a)*255+.5f);o[x*4+2]=(uint8_t)(cl(b,0,a)*255+.5f);}}
 free(A);free(M);free(R);free(G);free(B);free(t);free(q);free(H1);free(S2);free(bA);free(N1);for(int i=0;i<7;i++)free(u[i]);}
// ---- кадр ----
#define W 1920
#define H 1080
#define W2 960
#define H2 540
#define W4 480
#define H4 270
static F*m[24],*cR,*cG,*cB,*ub[20],*q4[12],*tq,*vg,*dz;static int ready=0;static F*fogm,*shf[3],*tmpR[3];
static void init(void){if(ready)return;ready=1;for(int i=0;i<24;i++)m[i]=al(W2*H2);for(int i=0;i<12;i++)q4[i]=al(W4*H4+8);cR=al(W*H);cG=al(W*H);cB=al(W*H);for(int i=0;i<20;i++)ub[i]=al(W+16);tq=al(4096);fogm=al(W4*H4+8);for(int i=0;i<3;i++){shf[i]=al(W4*H4+8);tmpR[i]=al(W*H);}vg=al(W*H);dz=al(W*H);
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){F dx=(x-960)/960.f,dy=(y-520)/540.f;F d=sqrtf(dx*dx*.62f+dy*dy*.55f);vg[y*W+x]=ss(.55f,1.25f,d);F a=hs(y*W+x)*(1.f/4294967296.f),b=hs(y*W+x+7777777)*(1.f/4294967296.f);dz[y*W+x]=(a+b-1)*1.1f;}}
enum{LX,LY,KEY,RIM,RR,RG,RB,SDX,SDY,SST,DOF,BLOOM,MR,MG,MB,MA,SAT,VIG,LIN,WR,WG,WB,CR,CG,CB,EXP,CON,AMB,FOGA,FGR,FGG,FGB,FGY,TM,WETA,WYB,WYF,PZ,PX,PY,WCOV,SHA,SHX,SHY,STHR,DIS,CAB,GRN,STK,RIP,FFG,NP};
static void frame(const uint8_t*RE bg,const uint8_t*RE fg,const uint8_t*RE ov,const uint8_t*RE li,const F*P,uint8_t*RE out,int yuv){init();F*A=m[0],*M=m[1],*R=m[2],*G=m[3],*B=m[4],*t=m[5],*H1=m[6],*Hb=m[7],*As=m[8],*Sh=m[9],*Ao=m[10],*N1=m[11],*N2=m[12],*bR=m[13],*bG=m[14],*bB=m[15];
 half(fg,W,H,A,M,R,G,B);
 blur(M,H1,t,tq,W2,H2,5,2);blur(M,Hb,t,tq,W2,H2,18,2);blur(A,As,t,tq,W2,H2,3,2);blur(A,Sh,t,tq,W2,H2,9,2);blur(Sh,Ao,t,tq,W2,H2,22,1);blur(R,R,t,tq,W2,H2,9,2);blur(G,G,t,tq,W2,H2,9,2);blur(B,B,t,tq,W2,H2,9,2);
 const F lx=P[LX],ly=P[LY];for(int y=0;y<H2;y++){int a=y?-W2:0,b=y<H2-1?W2:0;F*RE o=N1+y*W2,*RE o2=N2+y*W2;const F*RE h1=H1+y*W2,*RE h2=Hb+y*W2,*RE s=As+y*W2;for(int x=1;x<W2-1;x++){o[x]=-((h1[x+1]-h1[x-1]+3.6f*(h2[x+1]-h2[x-1]))*lx+(h1[x+b]-h1[x+a]+3.6f*(h2[x+b]-h2[x+a]))*ly);o2[x]=-((s[x+1]-s[x-1])*lx+(s[x+b]-s[x+a])*ly);}}
 // размытый фон (глубина резкости)
 int dr=(int)(P[DOF]*.5f+.5f);F dw=cl(P[DOF]-.6f,0,1);if(dw>0){for(int y=0;y<H2;y++){const uint8_t*a=bg+(size_t)y*2*W*4,*b=a+W*4;F*r=bR+y*W2,*g=bG+y*W2,*l=bB+y*W2;const F k=1.f/1020;for(int x=0;x<W2;x++){int i=x*8;r[x]=(a[i]+a[i+4]+b[i]+b[i+4])*k;g[x]=(a[i+1]+a[i+5]+b[i+1]+b[i+5])*k;l[x]=(a[i+2]+a[i+6]+b[i+2]+b[i+6])*k;}}int n=dr>1?2:1;blur(bR,bR,t,tq,W2,H2,dr<1?1:dr,n);blur(bG,bG,t,tq,W2,H2,dr<1?1:dr,n);blur(bB,bB,t,tq,W2,H2,dr<1?1:dr,n);}
 for(int c=0;c<3;c++){for(int i=0;i<W4*H4;i++)q4[c][i]=li[i*4+c]*(1.f/255);blur(q4[c],q4[c],t,tq,W4,H4,2,2);}
 if(P[FOGA]>0){const F z=P[PZ],t=P[TM];for(int y=0;y<H4;y++){F wy=(y*4-540)/z+P[PY],hy=(y*4-P[FGY])/540.f;F hm=hy<0?expf(hy*2.0f):expf(-hy*.8f);for(int x=0;x<W4;x++){F wx=(x*4-960)/z+P[PX];F n=vn(wx*.0021f+t*.07f,wy*.0052f,31)*.55f+vn(wx*.0058f-t*.11f,wy*.013f+t*.03f,32)*.30f+vn(wx*.015f+t*.2f,wy*.03f,33)*.15f;fogm[y*W4+x]=cl(hm*(.25f+1.25f*n)-.05f,0,1);}}}
 int sdx=(int)P[SDX],sdy=(int)P[SDY];const F key=P[KEY],rim=P[RIM],lin=P[LIN],sst=P[SST],amb=P[AMB];
 for(int y=0;y<H;y++){F*n1=ub[0],*n2=ub[1],*ur=ub[2],*ug=ub[3],*ubb=ub[4],*ua=ub[5],*sh=ub[6],*ao=ub[7],*br=ub[8],*bgg=ub[9],*bb=ub[10],*l0=ub[11],*l1=ub[12],*l2=ub[13],*sh0=ub[14];
  up(N1,W2,H2,y,n1,W);up(N2,W2,H2,y,n2,W);up(R,W2,H2,y,ur,W);up(G,W2,H2,y,ug,W);up(B,W2,H2,y,ubb,W);up(Sh,W2,H2,y,ua,W);int sy=y-sdy;sy=sy<0?0:sy>H-1?H-1:sy;up(Sh,W2,H2,sy,sh0,W);for(int x=0;x<W;x++){int i=x-sdx;i=i<0?0:i>W-1?W-1:i;sh[x]=sh0[i];}up(Ao,W2,H2,y,ao,W);if(dw>0){up(bR,W2,H2,y,br,W);up(bG,W2,H2,y,bgg,W);up(bB,W2,H2,y,bb,W);}up4(q4[0],W4,H4,y,l0,W);up4(q4[1],W4,H4,y,l1,W);up4(q4[2],W4,H4,y,l2,W);
  const uint8_t*RE pb=bg+(size_t)y*W*4,*RE pf=fg+(size_t)y*W*4;F*RE oR=cR+(size_t)y*W,*RE oG=cG+(size_t)y*W,*RE oB=cB+(size_t)y*W;const F k=1.f/255;
  const F fa=P[FOGA];F*fg4=ub[15];if(fa>0)up4(fogm,W4,H4,y,fg4,W);
  // отражения в мокрой земле: фон отражаем от линии стен, героев от линии ног; лужи привязаны к миру, а не к экрану
  F*RE wr=ub[16],*RE wg=ub[17],*RE wb=ub[18],*RE wm=ub[19];int wet=P[WETA]>0&&y>P[WYB];if(wet){const F z=P[PZ],wy=(y-540)/z+P[PY],dy=y-P[WYB],dp=1/(1+dy*.0016f);F t=P[TM];
   for(int x=0;x<W;x++){F wx=(x-960)/z+P[PX];F n=vn(wx*.0042f,wy*.019f,11)*.65f+vn(wx*.013f,wy*.05f,12)*.35f;F m=ss(1-P[WCOV],1.16f-P[WCOV],n+.18f);F rp=(vn(wx*.03f,wy*.16f-t*1.3f,13)-.5f)*2+(vn(wx*.11f,wy*.42f+t*2.1f,14)-.5f)*P[RIP];F q=rp*(2.2f+dy*.030f)*z;
    int yb=(int)(P[WYB]-dy*1.28f+q*1.7f),xb=(int)(x+q*1.3f);yb=yb<0?0:yb>H-1?H-1:yb;xb=xb<0?0:xb>W-1?W-1:xb;const uint8_t*b0=bg+((size_t)yb*W+xb)*4;int yb2=yb-7<0?0:yb-7;const uint8_t*b1=bg+((size_t)yb2*W+xb)*4;F R0=(b0[0]+b1[0])*.5f/255,G0=(b0[1]+b1[1])*.5f/255,B0=(b0[2]+b1[2])*.5f/255;
    int lx4=xb>>2,ly4=yb>>2;if(lx4>W4-1)lx4=W4-1;if(ly4>H4-1)ly4=H4-1;int li4=ly4*W4+lx4;F g0=q4[0][li4],g1=q4[1][li4],g2=q4[2][li4];R0+=g0*(.35f+.8f*R0);G0+=g1*(.35f+.8f*G0);B0+=g2*(.35f+.8f*B0);
    if(y>P[WYF]){int yf=(int)(2*P[WYF]-y+q*.9f);if(yf>=0&&yf<H){const uint8_t*f0=fg+((size_t)yf*W+xb)*4;F af=f0[3]/255.f*.92f;R0=R0*(1-af)+f0[0]/255.f*.80f;G0=G0*(1-af)+f0[1]/255.f*.82f;B0=B0*(1-af)+f0[2]/255.f*.9f;}}
    F fr=(.34f+.66f*m)*P[WETA]*(.72f+.28f*dp);wr[x]=R0;wg[x]=G0;wb[x]=B0;wm[x]=fr;}}
  for(int x=0;x<W;x++){F r=pb[x*4]*k,g=pb[x*4+1]*k,b=pb[x*4+2]*k;if(dw>0){r+=(br[x]-r)*dw;g+=(bgg[x]-g)*dw;b+=(bb[x]-b)*dw;}
   F s=1-sst*sh[x]*.85f-sst*.45f*ao[x];r*=s;g*=s;b*=1-(1-s)*.80f;
   if(wet){F e=wm[x];F d0=1-.42f*e;r=r*d0*(1-e*.55f)+wr[x]*e*.62f;g=g*d0*(1-e*.55f)+wg[x]*e*.64f;b=b*d0*(1-e*.5f)+wb[x]*e*.70f;}
   F a=pf[x*4+3]*k,fr=pf[x*4]*k,fgx=pf[x*4+1]*k,fb=pf[x*4+2]*k;F mx=fr>fgx?fr:fgx;mx=mx>fb?mx:fb;F ln=1-cl((mx-.085f*a)/(.10f*a+1e-4f),0,1);
   F ia=.40f*a/(ua[x]+2e-2f);F ll=lin*ln;fr+=(ur[x]*ia-fr)*ll;fgx+=(ug[x]*ia-fgx)*ll;fb+=(ubb[x]*ia-fb)*ll;
   F q=cl(n1[x]*key,-.42f,.36f)*(1-.75f*ln);F lum=fr*.4f+fgx*.5f+fb*.1f;F qp=(q>0?q:0)*(1.15f-.95f*lum),qn=q<0?q:0;fr=(fr+(a*1.02f-fr)*qp*.52f)*(1+qn*.80f);fgx=(fgx+(a*.95f-fgx)*qp*.46f)*(1+qn*1.04f);fb=(fb+(a*.86f-fb)*qp*.36f)*(1+qn*.92f);
   F e=cl(n2[x]*2.6f-.10f,0,1)*rim*a;e=e*(1-.45f*ln);fr+=e*P[RR];fgx+=e*P[RG];fb+=e*P[RB];fr*=amb;fgx*=amb;fb*=amb;
   F ai=1-a;r=r*ai+fr;g=g*ai+fgx;b=b*ai+fb;
   if(fa>0){F f=fg4[x]*fa;F f2=f*(1-.55f*a);r+=(P[FGR]-r)*f2;g+=(P[FGG]-g)*f2;b+=(P[FGB]-b)*f2;}
   F lk=1-.62f*a;r+=l0[x]*lk*(.24f+.9f*r)*(1.1f-.75f*r);g+=l1[x]*lk*(.24f+.9f*g)*(1.1f-.75f*g);b+=l2[x]*lk*(.24f+.9f*b)*(1.1f-.75f*b);
   oR[x]=r;oG[x]=g;oB[x]=b;}}
 // свечение ярких мест
 F*c3[3]={cR,cG,cB};for(int y=0;y<H4;y++)for(int x=0;x<W4;x++){F v[3];for(int c=0;c<3;c++){F*p=c3[c]+(size_t)(y*4+1)*W+x*4+1;v[c]=(p[0]+p[1]+p[W]+p[W+1])*.25f;}F l=v[0]*.3f+v[1]*.55f+v[2]*.15f,k=ss(.80f,1.15f,l);for(int c=0;c<3;c++)q4[3+c][y*W4+x]=v[c]*k;}
 for(int c=0;c<3;c++){blur(q4[3+c],q4[6+c],t,tq,W4,H4,4,2);blur(q4[6+c],q4[9+c],t,tq,W4,H4,14,2);for(int i=0;i<W4*H4;i++)q4[6+c][i]=q4[6+c][i]*.6f+q4[9+c][i]*.75f;}
 if(P[SHA]>0){F sx=P[SHX]*.25f,sy=P[SHY]*.25f;F*src[3]={q4[9],q4[10],q4[11]};for(int y=0;y<H4;y++)for(int x=0;x<W4;x++){int i=y*W4+x;F v[3];for(int c=0;c<3;c++){F*p=c3[c]+(size_t)(y*4+1)*W+x*4+1;v[c]=(p[0]+p[2]+p[2*W]+p[2*W+2])*.25f;}F l=v[0]*.33f+v[1]*.5f+v[2]*.17f;F dx=(x-sx)/480.f,dy=(y-sy)/480.f;F k=ss(P[STHR],P[STHR]+.35f,l)*expf(-(dx*dx+dy*dy)*5.5f);for(int c=0;c<3;c++)src[c][i]=v[c]*k;}
  for(int y=0;y<H4;y++)for(int x=0;x<W4;x++){F jt=.5f+.5f*vn(x*.9f,y*.9f,55);F dx=(sx-x)/26.f,dy=(sy-y)/26.f,px=x+dx*jt,py=y+dy*jt,w=1;F R0=0,G0=0,B0=0;for(int i=0;i<26;i++){int X=(int)px,Y=(int)py;if(X>=0&&X<W4&&Y>=0&&Y<H4){int j=Y*W4+X;R0+=src[0][j]*w;G0+=src[1][j]*w;B0+=src[2][j]*w;}w*=.965f;px+=dx;py+=dy;}int i=y*W4+x;shf[0][i]=R0*.055f;shf[1][i]=G0*.055f;shf[2][i]=B0*.055f;}
  for(int c=0;c<3;c++)blur(shf[c],shf[c],t,tq,W4,H4,1,2);for(int c=0;c<3;c++)for(int i=0;i<W4*H4;i++)q4[6+c][i]+=shf[c][i]*P[SHA]/(P[BLOOM]+.05f);}
 // горизонтальные блики от ярких огней
 if(P[STK]>0){for(int c=0;c<3;c++){boxh(q4[3+c],shf[c],W4,H4,34);boxh(shf[c],shf[c]==shf[0]?t:t,W4,H4,20);F g=c==2?1.25f:c==1?1.0f:.8f;for(int i=0;i<W4*H4;i++)q4[6+c][i]+=t[i]*P[STK]*g*2.2f;}}
 // дрожание картинки и расхождение цветов по краям
 if(P[DIS]>0||P[CAB]>0){const F dA=P[DIS],ca=P[CAB],t=P[TM];for(int c=0;c<3;c++){F*s0=c3[c],*d0=tmpR[c];F cz=1+(c==0?ca:c==2?-ca:0)*.010f;for(int y=0;y<H;y++){F sY=dA*(sinf(y*.0093f+t*1.7f)*9+sinf(y*.021f-t*2.3f)*4);for(int x=0;x<W;x++){F X=(x-960)*cz+960,Y=(y-540)*cz+540;if(dA>0){X+=sY+dA*sinf(y*.013f+x*.004f+t*1.1f)*7;Y+=dA*(sinf(x*.0085f+t*1.35f)*9+sinf(x*.019f+y*.006f-t*1.9f)*4);}X=cl(X,0,W-1.01f);Y=cl(Y,0,H-1.01f);int ix=(int)X,iy=(int)Y;F u=X-ix,v=Y-iy;F*p=s0+(size_t)iy*W+ix;if(ix>W-2)ix=W-2;d0[(size_t)y*W+x]=(p[0]*(1-u)+p[1]*u)*(1-v)+(p[W]*(1-u)+p[W+1]*u)*v;}}}for(int c=0;c<3;c++)memcpy(c3[c],tmpR[c],(size_t)W*H*4);}
 const F bl=P[BLOOM],MAa=P[MA],mr=1-MAa+MAa*P[MR],mg=1-MAa+MAa*P[MG],mb=1-MAa+MAa*P[MB],sat=P[SAT],ex=P[EXP],co=P[CON],gr=P[GRN];const uint32_t gs=(uint32_t)((int)(P[TM]*24+.5f))*977u+13u;static __thread F yr[2][W+8],yg[2][W+8],yb[2][W+8];uint8_t*Yp=out,*Up=out+W*H,*Vp=out+W*H+W2*H2;
 for(int y=0;y<H;y++){F*b0=ub[0],*b1=ub[1],*b2=ub[2];up4(q4[6],W4,H4,y,b0,W);up4(q4[7],W4,H4,y,b1,W);up4(q4[8],W4,H4,y,b2,W);const F*RE r0=cR+(size_t)y*W,*RE g0=cG+(size_t)y*W,*RE l0=cB+(size_t)y*W,*RE v=vg+(size_t)y*W,*RE d=dz+(size_t)y*W;const uint8_t*RE po=ov+(size_t)y*W*4;F*RE o0=yr[y&1],*RE o1=yg[y&1],*RE o2=yb[y&1];
  for(int x=0;x<W;x++){F r=(r0[x]+b0[x]*bl)*mr*ex,g=(g0[x]+b1[x]*bl)*mg*ex,b=(l0[x]+b2[x]*bl)*mb*ex;
   F l=r*.3f+g*.55f+b*.15f;r=l+(r-l)*sat;g=l+(g-l)*sat;b=l+(b-l)*sat;
   // мягкая S-кривая и раздельная тонировка
   F lc=cl(l,0,1),sh=(1-lc)*(1-lc),hi=lc*lc;r+=sh*P[CR]+hi*P[WR];g+=sh*P[CG]+hi*P[WG];b+=sh*P[CB]+hi*P[WB];
   r=cl(r,0,1.6f);g=cl(g,0,1.6f);b=cl(b,0,1.6f);r=r>.88f?.88f+(1-expf(-(r-.88f)*5.0f))*.12f:r;g=g>.88f?.88f+(1-expf(-(g-.88f)*5.0f))*.12f:g;b=b>.88f?.88f+(1-expf(-(b-.88f)*5.0f))*.12f:b;
   r+=(r*r*(3-2*r)-r)*co;g+=(g*g*(3-2*g)-g)*co;b+=(b*b*(3-2*b)-b)*co;
   F vv=1-v[x]*P[VIG];r*=vv;g*=vv;b*=1-(1-vv)*.82f;
   if(gr>0){F n=(hs((uint32_t)(y*W+x)*2654435761u^gs)*(1.f/4294967296.f)-.5f)*gr*(1.15f-cl(r*.35f+g*.5f+b*.15f,0,1));r+=n;g+=n;b+=n;}
   F a=1-po[x*4+3]*(1.f/255);o0[x]=cl((r*a)*255+po[x*4]+d[x],0,255);o1[x]=cl((g*a)*255+po[x*4+1]+d[x],0,255);o2[x]=cl((b*a)*255+po[x*4+2]+d[x],0,255);}
  if(!yuv){uint8_t*RE p=out+(size_t)y*W*4;for(int x=0;x<W;x++){p[x*4]=(uint8_t)(o0[x]+.5f);p[x*4+1]=(uint8_t)(o1[x]+.5f);p[x*4+2]=(uint8_t)(o2[x]+.5f);p[x*4+3]=255;}}
  else{uint8_t*RE p=Yp+(size_t)y*W;for(int x=0;x<W;x++)p[x]=(uint8_t)(16.5f+o0[x]*.18259f+o1[x]*.61423f+o2[x]*.06201f);
   if(y&1){uint8_t*RE u=Up+(size_t)(y/2)*W2,*RE w=Vp+(size_t)(y/2)*W2;for(int x=0;x<W2;x++){F r=(yr[0][2*x]+yr[0][2*x+1]+yr[1][2*x]+yr[1][2*x+1])*.25f,g=(yg[0][2*x]+yg[0][2*x+1]+yg[1][2*x]+yg[1][2*x+1])*.25f,b=(yb[0][2*x]+yb[0][2*x+1]+yb[1][2*x]+yb[1][2*x+1])*.25f;u[x]=(uint8_t)(128.5f-r*.10064f-g*.33857f+b*.43922f);w[x]=(uint8_t)(128.5f+r*.43922f-g*.39894f-b*.04027f);}}}}}
// ---- живой дым: тело из шаров, клубы из шума, свет сбоку; toon: контур и ступени тени, иначе мягкая дымка ----
static inline F wor(F x,F y,int s,F t){int X=(int)floorf(x),Y=(int)floorf(y);F m=4;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint32_t h=hs((uint32_t)((X+i)*73856093)^(uint32_t)((Y+j)*19349663)^(uint32_t)(s*83492791));F a=(h&0xffff)*(1.f/65536),b=(h>>16)*(1.f/65536);F dx=X+i+.15f+.7f*a+.13f*sinf(t+a*40)-x,dy=Y+j+.15f+.7f*b+.13f*cosf(t+b*40)-y;F d=dx*dx+dy*dy;m=d<m?d:m;}m=1-m*1.15f;return m>0?m:0;}
static F fbm(F x,F y,int s,int o,F t){F v=wor(x,y,s,t)*.60f+wor(x*2.1f+3.7f,y*2.1f,s+1,t*1.4f)*.27f;if(o>3)v+=fabsf(2*vn(x*4.3f,y*4.3f,s+2)-1)*.13f;else v+=.05f;return v;}
static void smoke(uint8_t*RE o,int w,int h,const F*RE b,int n,const F*RE q){const F T=q[0],amp=q[1],fr=q[2],toon=q[3],lx=q[4],ly=q[5],op=q[6],ol=q[7],wa=q[8],ri=q[9];const F*c0=q+10,*c1=q+13,*c2=q+16,*c3=q+19;size_t N=(size_t)w*h;F*D=al(N+w*2+8);memset(o,0,N*4);
 for(int y=0;y<h;y++){F*d=D+(size_t)y*w;for(int i=0;i<n;i++){const F bx=b[i*3],by=b[i*3+1],r=b[i*3+2]*1.5f;F dy=y-by;if(fabsf(dy)>=r)continue;F hw=sqrtf(r*r-dy*dy);int x0=(int)(bx-hw),x1=(int)(bx+hw)+1;x0=x0<0?0:x0;x1=x1>w?w:x1;F ir=1/(r*r);for(int x=x0;x<x1;x++){F dx=x-bx;F v=1-(dx*dx+dy*dy)*ir;v=v>0?v:0;d[x]+=v*v*1.62f;}}
  for(int x=0;x<w;x++)if(d[x]>.02f){F X=x*fr,Y=y*fr;F u=vn(X*1.1f+T*.31f,Y*1.1f+T*.5f,71)-.5f,v=vn(X*1.1f-T*.27f,Y*1.1f+T*.44f,72)-.5f;F m=fbm(X*1.5f+u*wa,Y*1.5f+v*wa+T*ri,81,toon>.5f?3:4,T*1.2f)-.56f;F g=d[x];g=g>1.25f?1.25f+(g-1.25f)*.25f:g;d[x]=g+m*amp*(.55f+.45f*cl(g*1.3f,0,1))*ss(.02f,.2f,g);}}
 const int s1=(int)(w*.010f)+2,s2=(int)(w*.024f)+4,s3=(int)(w*.052f)+8;
 for(int y=1;y<h-1;y++)for(int x=1;x<w-1;x++){size_t i=(size_t)y*w+x;F d=D[i];if(d<=.05f)continue;F gx=D[i+1]-D[i-1],gy=D[i+w]-D[i-w];
#define DS(k) ({int X=(int)(x+lx*k),Y=(int)(y+ly*k);X=X<0?0:X>w-1?w-1:X;Y=Y<0?0:Y>h-1?h-1:Y;D[(size_t)Y*w+X];})
  F oc=cl(DS(s1),0,2)*.5f+cl(DS(s2),0,2)*.3f+cl(DS(s3),0,2)*.2f;F li=cl(.47f+(d-oc)*q[22]+(1.12f-oc)*.34f,0,1);F al2,r,g,bb;
  if(toon>.5f){F gm=sqrtf(gx*gx+gy*gy)*.5f+.004f;F ds=(d-.5f)/gm;al2=ss(-ol-.9f,-ol+.9f,ds);F in=ss(-.8f,.8f,ds);F a1=ss(.34f,.42f,li),a2=ss(.66f,.73f,li);F rm=ss(ol*3.2f,ol*1.2f,ds)*ss(.5f,.62f,li);r=c0[0]+(c1[0]-c0[0])*a1;g=c0[1]+(c1[1]-c0[1])*a1;bb=c0[2]+(c1[2]-c0[2])*a1;r+=(c2[0]-r)*a2;g+=(c2[1]-g)*a2;bb+=(c2[2]-bb)*a2;r+=(c3[0]-r)*rm*.65f;g+=(c3[1]-g)*rm*.65f;bb+=(c3[2]-bb)*rm*.65f;r=.07f+(r-.07f)*in;g=.05f+(g-.05f)*in;bb=.09f+(bb-.09f)*in;}
  else{al2=ss(.16f,.78f,d);F a1=ss(.12f,.55f,li),a2=ss(.5f,1.0f,li);r=c0[0]+(c1[0]-c0[0])*a1;g=c0[1]+(c1[1]-c0[1])*a1;bb=c0[2]+(c1[2]-c0[2])*a1;r+=(c2[0]-r)*a2;g+=(c2[1]-g)*a2;bb+=(c2[2]-bb)*a2;F rm=(1-ss(.3f,.95f,d))*ss(.45f,.9f,li);r+=(c3[0]-r)*rm*.7f;g+=(c3[1]-g)*rm*.7f;bb+=(c3[2]-bb)*rm*.7f;}
  al2*=op;uint8_t*p=o+i*4;p[0]=(uint8_t)(cl(r,0,1)*255);p[1]=(uint8_t)(cl(g,0,1)*255);p[2]=(uint8_t)(cl(bb,0,1)*255);p[3]=(uint8_t)(cl(al2,0,1)*255);}
 free(D);}
// ---- обёртка ----
static void*buf(napi_env e,napi_value v,size_t*n){void*p=0;bool is=0;napi_is_buffer(e,v,&is);if(is){napi_get_buffer_info(e,v,&p,n);return p;}napi_typedarray_type t;napi_value ab;size_t off;napi_get_typedarray_info(e,v,&t,n,&p,&ab,&off);return p;}
static double num(napi_env e,napi_value v){double d=0;napi_get_value_double(e,v,&d);return d;}
static napi_value jsFrame(napi_env e,napi_callback_info i){size_t n=7,s[6];napi_value a[7];napi_get_cb_info(e,i,&n,a,0,0);uint8_t*b=buf(e,a[0],s),*f=buf(e,a[1],s+1),*o=buf(e,a[2],s+2),*l=buf(e,a[3],s+3);F*p=buf(e,a[4],s+4);uint8_t*d=buf(e,a[5],s+5);if(s[0]<W*H*4||s[1]<W*H*4||s[2]<W*H*4||s[3]<W4*H4*4||s[4]<NP||s[5]<(size_t)(W*H*3/2)){napi_throw_error(e,0,"fx.frame: размеры");return 0;}frame(b,f,o,l,p,d,(int)num(e,a[6]));return 0;}
static napi_value jsBake(napi_env e,napi_callback_info i){size_t n=8,s;napi_value a[8];napi_get_cb_info(e,i,&n,a,0,0);uint8_t*p=buf(e,a[0],&s);int w=num(e,a[1]),h=num(e,a[2]);if(s<(size_t)w*h*4||w>4090){napi_throw_error(e,0,"fx.bake: размеры");return 0;}bake(p,w,h,num(e,a[3]),num(e,a[4]),num(e,a[5]),num(e,a[6]),num(e,a[7]));return 0;}
static napi_value jsSmoke(napi_env e,napi_callback_info i){size_t n=6,s0,s1,s2;napi_value a[6];napi_get_cb_info(e,i,&n,a,0,0);uint8_t*o=buf(e,a[0],&s0);int w=num(e,a[1]),h=num(e,a[2]);F*b=buf(e,a[3],&s1);int k=num(e,a[4]);F*q=buf(e,a[5],&s2);if(s0<(size_t)w*h*4||s1<(size_t)k*3||s2<23){napi_throw_error(e,0,"fx.smoke: размеры");return 0;}smoke(o,w,h,b,k,q);return 0;}
static napi_value reg(napi_env e,napi_value x){napi_value f;napi_create_function(e,"frame",NAPI_AUTO_LENGTH,jsFrame,0,&f);napi_set_named_property(e,x,"frame",f);napi_create_function(e,"bake",NAPI_AUTO_LENGTH,jsBake,0,&f);napi_set_named_property(e,x,"bake",f);napi_create_function(e,"smoke",NAPI_AUTO_LENGTH,jsSmoke,0,&f);napi_set_named_property(e,x,"smoke",f);return x;}
NAPI_MODULE(fx,reg)
