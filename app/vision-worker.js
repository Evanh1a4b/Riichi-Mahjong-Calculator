'use strict';
importScripts('vision-core.js','vision/ort.wasm.min.js');
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths=new URL('vision/',self.location.href).href;
let sessionPromise;
self.onmessage=async e=>{const {id,pixels,box,threshold}=e.data;let input;try{
 if(!sessionPromise)sessionPromise=ort.InferenceSession.create(new URL('vision/mahjong-nano.onnx',self.location.href).href,{executionProviders:['wasm'],graphOptimizationLevel:'all'}).catch(error=>{sessionPromise=null;throw error;});
 const session=await sessionPromise;input=new ort.Tensor('float32',pixels,[1,3,640,640]);const out=await session.run({[session.inputNames[0]]:input});try{const tensor=out[session.outputNames[0]];self.postMessage({id,rows:PhotoVision.decode(tensor.data,tensor.dims,box,threshold)});}finally{Object.values(out).forEach(t=>t.dispose());}
 }catch(error){self.postMessage({id,error:error.message||'photoModel'});}finally{input?.dispose();}};
