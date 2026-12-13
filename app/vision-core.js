(function(root){
'use strict';
// Class order comes from the ONNX model's embedded `names` metadata, not data.yaml.
const labels=['1m','1p','1s','1z','2m','2p','2s','2z','3m','3p','3s','3z','4m','4p','4s','4z','5m','5p','5s','5z','6m','6p','6s','6z','7m','7p','7s','7z','8m','8p','8s','9m','9p','9s','0m','0p','0s'];
function tile(code){if(!labels.includes(code))throw Error('photoInvalid');const n=Number(code[0]),s=code[1];return {t:s==='z'?26+n:'mps'.indexOf(s)*9+(n||5)-1,red:n===0};}
function letterbox(w,h,size=640){if(!(w>0&&h>0))throw Error('photoInvalid');const scale=Math.min(size/w,size/h),width=Math.round(w*scale),height=Math.round(h*scale);return {scale,width,height,x:Math.floor((size-width)/2),y:Math.floor((size-height)/2),sourceWidth:w,sourceHeight:h,size};}
function iou(a,b){const area=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));return area/(a.w*a.h+b.w*b.h-area||1);}
function decode(data,dims,box,threshold=.35){if(dims.length!==3||dims[0]!==1||dims[1]!==4+labels.length)throw Error('photoModel');const n=dims[2],candidates=[];
 for(let i=0;i<n;i++){let score=0,cls=-1;for(let c=0;c<labels.length;c++){const p=data[(c+4)*n+i];if(p>score){score=p;cls=c;}}if(score<threshold)continue;
 const cx=data[i],cy=data[n+i],w=data[2*n+i],h=data[3*n+i];const x=Math.max(0,(cx-w/2-box.x)/box.scale),y=Math.max(0,(cy-h/2-box.y)/box.scale),right=Math.min(box.sourceWidth,(cx+w/2-box.x)/box.scale),bottom=Math.min(box.sourceHeight,(cy+h/2-box.y)/box.scale);if(right<=x||bottom<=y)continue;candidates.push({code:labels[cls],score,x,y,w:right-x,h:bottom-y});}
 candidates.sort((a,b)=>b.score-a.score);const kept=[];for(const c of candidates){if(!kept.some(k=>iou(c,k)>.45))kept.push(c);if(kept.length>=64)break;}
 // Stable row grouping, then left-to-right; avoid a non-transitive sorting comparator.
 const rows=[];for(const c of kept.sort((a,b)=>a.y+a.h/2-b.y-b.h/2)){const cy=c.y+c.h/2;let row=rows.find(r=>Math.abs(r.cy-cy)<Math.min(r.height,c.h)*.5);if(!row){row={cy,height:c.h,items:[]};rows.push(row);}row.items.push(c);row.cy=row.items.reduce((s,t)=>s+t.y+t.h/2,0)/row.items.length;}
 return rows.flatMap(r=>r.items.sort((a,b)=>a.x-b.x));
}
function acceptsImage(file){return !!file&&Number.isFinite(file.size)&&file.size>0&&file.size<=20*1024*1024&&(typeof file.type==='string'&&file.type.startsWith('image/')||(!file.type||file.type==='application/octet-stream')&&/\.(jpe?g|png|webp|avif|heic|heif)$/i.test(file.name||''));}
function validate(tiles,{limit=14,existing=[],rules={}}={}){if(!Array.isArray(tiles)||tiles.length<1||tiles.length>limit)throw Error('photoCount');const counts=Array(34).fill(0),reds=Array(34).fill(0);for(const x of [...existing,...tiles]){if(!Number.isInteger(x.t)||x.t<0||x.t>33||typeof x.red!=='boolean'||x.red&&(x.t>=27||x.t%9!==4))throw Error('photoInvalid');counts[x.t]++;reds[x.t]+=Number(x.red);}if(counts.some(n=>n>4))throw Error('analysisTooMany');for(let s=0;s<3;s++){const t=s*9+4,limit=rules[['redM','redP','redS'][s]]??1;if(reds[t]>limit||counts[t]-reds[t]>4-limit)throw Error('analysisRedLimit');}return tiles.map(x=>({t:x.t,red:x.red}));}
root.PhotoVision={labels,tile,letterbox,decode,iou,validate,acceptsImage};if(typeof module!=='undefined')module.exports=root.PhotoVision;
})(typeof self!=='undefined'?self:globalThis);
