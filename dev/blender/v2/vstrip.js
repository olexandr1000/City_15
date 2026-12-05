// build the strip for REF (or a pose / extra) and write pos/idx plus a hole-membership file for the plots
const VV=require('./vulva.js'),A=require('./anat.js'),fs=require('fs');
const [,,out,pose='{}',extra='{}',res='1']=process.argv;
const P=Object.assign({},A.REF,{fat:27,abd:10},JSON.parse(extra));let t=Date.now();const V=VV.make(P,JSON.parse(pose));const B=VV.build(V,+res,A.REF);
const used=B.Lo.used,map=new Int32Array(B.Lo.nv).fill(-1);let n=0;for(let i=0;i<B.Lo.nv;i++)if(used[i])map[i]=n++;
const P2=new Float32Array(n*3);for(let i=0;i<B.Lo.nv;i++)if(map[i]>=0)P2.set(B.pos.subarray(3*i,3*i+3),3*map[i]);
const I2=Uint32Array.from(B.Lo.idx,i=>map[i]);fs.writeFileSync(out+'_pos.bin',Buffer.from(P2.buffer));fs.writeFileSync(out+'_idx.bin',Buffer.from(I2.buffer));
const part=new Uint8Array(n);B.Lo.holes.forEach((h,k)=>{const m=h.rings*h.rim.length+(h.pole?1:0);for(let v=h.v0;v<h.v0+m;v++)if(map[v]>=0)part[map[v]]=k+1;});fs.writeFileSync(out+'_part.bin',Buffer.from(part.buffer));
{const h=B.Lo.holes.find(h=>h.name==='canal'),Lr=h.rim.length,rim=h.rim.map(i=>[B.pos[3*i],B.pos[3*i+1],B.pos[3*i+2]]),c=[0,1,2].map(a=>rim.reduce((q,p)=>q+p[a],0)/Lr),t=V.path.frame(0).t;
const wall=new Uint8Array(n);for(let i=0;i<Lr;i++){const q=[rim[i][0]-c[0],rim[i][1]-c[1],rim[i][2]-c[2]],ph=Math.atan2(q[0]*t[0]+q[1]*t[1]+q[2]*t[2],q[0]);for(let k=1;k<=h.rings;k++){const v=h.v0+(k-1)*Lr+i;if(map[v]>=0)wall[map[v]]=Math.sin(ph)>0?1:2;}}fs.writeFileSync(out+'_wall.bin',Buffer.from(wall.buffer));}
console.log('built',Date.now()-t,'ms verts',n,'tris',I2.length/3,'grid',B.Lo.NR,'x',B.Lo.NC, B.Lo.holes.map(h=>h.name+':'+h.rim.length+'x'+h.rings).join(' '));
