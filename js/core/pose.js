/* Party Time — camera + on-device multi-person pose tracking (MediaPipe PoseLandmarker, numPoses 4, model cached for offline).
   Nothing is uploaded: frames go from the camera straight into the on-device model. A synthetic source can stand in for tests. */
const PTPose=(()=>{
 const MP=new URL('mp',document.baseURI).href,MODEL=new URL('mp/pose_landmarker_lite.task',document.baseURI).href;
 let landmarker=null,loading=null,stream=null,video=null,raf=0,cb=null,running=false,synth=null,lastVT=-1,poses=[],fps=0,fpsN=0,fpsT=0,detMs=0,numPoses=4;
 function loadModel(n){
  if(landmarker&&n===numPoses)return Promise.resolve(landmarker);
  if(landmarker&&n!==numPoses){numPoses=n;return landmarker.setOptions({numPoses:n}).then(()=>landmarker)}
  numPoses=n;if(loading)return loading;
  loading=import(MP+'/vision_bundle.mjs').then(V=>V.FilesetResolver.forVisionTasks(MP+'/wasm').then(fs=>{
   const o=d=>({baseOptions:{modelAssetPath:MODEL,delegate:d},runningMode:'VIDEO',numPoses:numPoses,minPoseDetectionConfidence:.45,minPosePresenceConfidence:.45,minTrackingConfidence:.45});
   return V.PoseLandmarker.createFromOptions(fs,o('GPU')).catch(()=>V.PoseLandmarker.createFromOptions(fs,o('CPU')))})).then(l=>{landmarker=l;return l});
  loading.catch(()=>{loading=null});return loading}
 function camError(e){const n=e&&e.name;
  return n==='NotAllowedError'||n==='SecurityError'?'Camera permission was denied. Allow the camera for this page in the browser settings, then try again.':
   n==='NotFoundError'||n==='OverconstrainedError'?'No camera was found on this device.':
   n==='NotReadableError'?'The camera is busy in another app. Close it and try again.':(e&&e.message)||'The camera could not start.'}
 async function openCamera(v){
  if(!window.isSecureContext||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('The camera needs a secure (https) page and a supported browser.');
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false});
  v.srcObject=stream;v.muted=true;v.setAttribute('playsinline','');try{await v.play()}catch(e){}
  await new Promise(r=>{if(v.videoWidth)return r();v.onloadedmetadata=()=>r();setTimeout(r,3000)})}
 function loop(){if(!running)return;raf=requestAnimationFrame(loop);const t=performance.now();
  if(synth){poses=synth(t)||[];count(t)}
  else if(landmarker&&video&&video.readyState>=2&&video.currentTime!==lastVT){lastVT=video.currentTime;
   const a=performance.now();try{const r=landmarker.detectForVideo(video,t);poses=r&&r.landmarks?r.landmarks:[]}catch(e){poses=[]}detMs=detMs*.9+(performance.now()-a)*.1;count(t)}
  cb&&cb({t,poses,vw:synth?1280:(video&&video.videoWidth)||1280,vh:synth?720:(video&&video.videoHeight)||720,video:synth?null:video,fps,detMs,synth:!!synth})}
 function count(t){fpsN++;if(t-fpsT>=1000){fps=fpsN*1000/(t-fpsT);fpsN=0;fpsT=t}}
 return {
  /* start({video, onFrame, numPoses, synth:fn(t)->poses}) */
  async start(o){cb=o.onFrame;video=o.video;synth=o.synth||null;
   if(running){if(!synth&&landmarker)await loadModel(o.numPoses||4);return}
   if(!synth){await openCamera(video);await loadModel(o.numPoses||4)}
   running=true;fpsT=performance.now();fpsN=0;loop()},
  setFrame(fn){cb=fn},setNumPoses(n){if(landmarker&&n!==numPoses){numPoses=n;try{landmarker.setOptions({numPoses:n})}catch(e){}}},
  setSynth(fn){synth=fn},
  stop(){running=false;cancelAnimationFrame(raf);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}if(video)video.srcObject=null;poses=[]},
  get running(){return running},get fps(){return fps},camError,warm(){return loadModel(numPoses).catch(()=>{})}};
})();
