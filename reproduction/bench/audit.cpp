#include <bits/stdc++.h>
using namespace std;
const int S=1<<24;
vector<unsigned char> type(S);
vector<int> neigh[64], rays[64][8];
int dx[8]={0,0,1,-1,1,-1,1,-1},dy[8]={1,-1,0,0,1,1,-1,-1};
int dist(int a,int b){return max(abs(a/8-b/8),abs(a%8-b%8));}
int enc(int a,int b,int c,int d){return a|(b<<6)|(c<<12)|(d<<18);}
int swap_turn(int a,int b,int c,int d){return enc(b,a,d,c);}
void read(const char*f,int t){ifstream in(f);if(!in)throw 1;int x;while(in>>x){assert(type[x]==0);type[x]=t;}}
int main(){
 for(int i=0;i<64;i++){for(int j=0;j<64;j++)if(dist(i,j)==1)neigh[i].push_back(j);for(int k=0;k<8;k++)for(int x=i%8+dx[k],y=i/8+dy[k];x>=0&&x<8&&y>=0&&y<8;x+=dx[k],y+=dy[k])rays[i][k].push_back(y*8+x);}
 read("win3.txt",3);read("loss2.txt",2);
 long long counts[5]={},moves=0,dead=0,draw_with_choices=0,draw_forced=0,draw_bad_choice=0;
 for(int a=0;a<64;a++)for(int b=0;b<64;b++)if(dist(a,b)>1)for(int c=0;c<64;c++)if(c!=a&&c!=b)for(int d=0;d<64;d++)if(d!=a&&d!=b&&d!=c){
 int x=enc(a,b,c,d);if(dist(a,d)==1){assert(type[x]==0);type[x]=1;}else if(!type[x])type[x]=4;counts[type[x]]++;}
 for(int a=0;a<64;a++)for(int b=0;b<64;b++)if(dist(a,b)>1)for(int c=0;c<64;c++)if(c!=a&&c!=b)for(int d=0;d<64;d++)if(d!=a&&d!=b&&d!=c){
 int t=type[enc(a,b,c,d)];if(t==1)continue;
 int out[5]={};
 for(int m:neigh[a])if(m!=c&&m!=d&&dist(m,b)>1){int k=type[swap_turn(m,b,c,d)];assert(k);out[k]++;}
 for(auto &ray:rays[c])for(int m:ray){if(m==a||m==b||m==d)break;int k=type[swap_turn(a,b,m,d)];assert(k);out[k]++;}
 int n=accumulate(out,out+5,0);moves+=n;
 if(!n)dead++;
 if(t==2){assert(n&&out[1]==n);}
 else if(t==3){assert(out[2]>0);}
 else if(t==4){assert(out[2]==0);if(n){assert(out[4]>=1);if(out[4]==1)draw_forced++;else draw_with_choices++;if(out[1]||out[3])draw_bad_choice++;}}
 }
 assert(counts[0]==0);
 for(int i=1;i<5;i++)cout<<i<<": "<<counts[i]<<"\n";
 cout<<"total="<<accumulate(counts,counts+5,0)<<" enumerated_edges_excluding_W1_terminal="<<moves<<" stalemates="<<dead<<" draw_forced_only="<<draw_forced<<" draw_multiple="<<draw_with_choices<<" draw_with_losing_move="<<draw_bad_choice<<'\n';
}
