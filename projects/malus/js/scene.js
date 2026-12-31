// Graceful local fallback: the original MALUS 3D scene/model assets were not included in the uploaded project.
export function createScene(canvas) {
  const ctx = canvas?.getContext?.("2d");
  let raf = 0, width = 0, height = 0, active = false;
  const S = {stage:0,anat:0,sel:0,yaw:0,pitch:0,px:0,py:0,snap:false};
  function resize(){ if(!canvas||!ctx)return; const d=Math.min(devicePixelRatio||1,2); width=canvas.clientWidth; height=canvas.clientHeight; canvas.width=Math.max(1,width*d); canvas.height=Math.max(1,height*d); ctx.setTransform(d,0,0,d,0,0); draw(); }
  function draw(){
    if(!ctx||!width||!height)return;
    ctx.clearRect(0,0,width,height);
    const x=width*.5+(S.px||0)*12, y=height*.48+(S.py||0)*8, r=Math.min(width,height)*.19;
    const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r);
    g.addColorStop(0,"#fafafa");g.addColorStop(.24,"#b9bec5");g.addColorStop(.58,"#555b65");g.addColorStop(1,"#17191e");
    ctx.save();ctx.shadowColor="rgba(255,138,76,.25)";ctx.shadowBlur=34;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore();
    ctx.strokeStyle="rgba(255,255,255,.25)";ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y,r*.82,r*.98,-.25,0,Math.PI*2);ctx.stroke();
  }
  const onMove=()=>{width=canvas?.clientWidth||0;height=canvas?.clientHeight||0;draw()};
  if(canvas){new ResizeObserver(resize).observe(canvas);resize();addEventListener("pointermove",onMove,{passive:true});}
  return {S,first:Promise.resolve(),progress(fn){fn?.(1)},start(){active=true;draw()},setColor(){draw()},stop(){active=false;cancelAnimationFrame(raf)}};
}
