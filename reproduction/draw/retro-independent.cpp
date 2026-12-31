// Geometry-only, independent 4-piece W/L/D retrograde closure checker.
// A state is (mover K, mover X, opponent k, opponent x), row-major a8..h1.
#include <cstdio>
#include <cstdint>
#include <vector>
#include <algorithm>
#include <array>
#include <cstdlib>
using U=uint32_t;
static const int SIZE=1<<24;
static std::vector<unsigned char> outcome(SIZE);
static int distances[64][64];
static int rays[64][8][8],rlen[64][8];
static int adjacent[64][8],alen[64];
static int D[8][2]={{-1,-1},{-1,0},{-1,1},{0,-1},{0,1},{1,-1},{1,0},{1,1}};
static U id(int K,int X,int k,int x){return (((K*64u+X)*64u+k)*64u+x);}
struct Pos{int K,X,k,x;};
static Pos decode(U s){return {(int)(s>>18),(int)((s>>12)&63),(int)((s>>6)&63),(int)(s&63)};}
static bool valid(Pos a){return a.K!=a.X&&a.K!=a.k&&a.K!=a.x&&a.X!=a.k&&a.X!=a.x&&a.k!=a.x&&distances[a.K][a.k]>1;}
static int succ(Pos a,U* out){int n=0;for(int i=0;i<alen[a.K];i++){int q=adjacent[a.K][i];if(q!=a.X&&q!=a.x&&distances[q][a.k]>1)out[n++]=id(a.k,a.x,q,a.X);}
for(int j=0;j<8;j++)for(int i=0;i<rlen[a.X][j];i++){int q=rays[a.X][j][i];if(q==a.K||q==a.k||q==a.x)break;out[n++]=id(a.k,a.x,a.K,q);}return n;}
int main(){for(int a=0;a<64;a++){for(int b=0;b<64;b++)distances[a][b]=std::max(std::abs(a/8-b/8),std::abs(a%8-b%8));
for(int j=0;j<8;j++){int y=a/8,x=a%8;while(true){y+=D[j][0];x+=D[j][1];if(y<0||y>7||x<0||x>7)break;rays[a][j][rlen[a][j]++]=8*y+x;}if(rlen[a][j])adjacent[a][alen[a]++]=rays[a][j][0];}}
long long c[5]={};U children[40];
for(U s=0;s<SIZE;s++){Pos a=decode(s);if(valid(a)){outcome[s]=distances[a.K][a.x]==1?1:4;}}
for(U s=0;s<SIZE;s++)if(outcome[s]==4){Pos a=decode(s);if(distances[a.x][a.K]==1)std::abort();if(distances[a.X][a.k]!=1)continue;int n=succ(a,children);bool all=n>0;for(int i=0;i<n;i++)if(outcome[children[i]]!=1){all=false;break;}if(all)outcome[s]=2;}
for(U s=0;s<SIZE;s++)if(outcome[s]==4){int n=succ(decode(s),children);for(int i=0;i<n;i++)if(outcome[children[i]]==2){outcome[s]=3;break;}}
long long edges=0,dead=0;for(U s=0;s<SIZE;s++){int t=outcome[s];c[t]++;if(t!=4)continue;
int n=succ(decode(s),children);edges+=n;bool draw=false;for(int i=0;i<n;i++){int e=outcome[children[i]];if(e==0||e==2)std::abort();if(e==4)draw=true;}
if(n==0)dead++;else if(!draw)std::abort();}
int a=id(37,29,17,62); // f4, f5, b6, g1
printf("win1=%lld loss2=%lld win3=%lld draw=%lld valid=%lld draw_edges=%lld stalemate=%lld reachable_sample_class=%u\n",c[1],c[2],c[3],c[4],c[1]+c[2]+c[3]+c[4],edges,dead,outcome[a]);
return 0;}
