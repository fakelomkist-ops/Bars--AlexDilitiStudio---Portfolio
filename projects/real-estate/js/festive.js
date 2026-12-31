/* Святкове оформлення: гірлянда, сніг, Санта, подарунки. Без залежностей. */
(function(){
  if (window.thFestive) return;
  var d=document, html=d.documentElement, NS='http://www.w3.org/2000/svg';
  var isEN=(html.lang||'').toLowerCase().indexOf('en')===0;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dark=function(){return html.getAttribute('data-theme')==='dark';};
  var mob=function(){return window.innerWidth<=900;};
  var CALM=window.TH_FX_VARIANT==='calm';
  var COL=CALM?['#FFE7A3','#F7C23C','#FFF4D8','#F2B632']:['#E5483B','#F7C23C','#3DB26E','#4FB3EA','#FFF1C2','#FF8A3D'];

  /* ---------- сніг на картках ---------- */
  function capImg(isDark){
    var top=isDark?'#eef4f9':'#ffffff', bot=isDark?'#c9d6e2':'#e2ebf3';
    var s='<svg xmlns="http://www.w3.org/2000/svg" width="72" height="22" viewBox="0 0 72 22"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="'+top+'"/><stop offset="1" stop-color="'+bot+'"/></linearGradient></defs>'+
      '<path d="M0,9 C9,3.2 27,3.2 36,8.2 C45,3.2 63,3.2 72,9 L72,15.5 C64,19.5 55,19.5 48,16.6 C40,20.6 30,20.6 23,16.6 C15,19.5 7,19.5 0,15.5 Z" fill="url(#g)"/>'+
      '<path d="M4,8 C12,4.6 24,4.6 32,7.4 M40,7.4 C48,4.6 60,4.6 68,8" stroke="#fff" stroke-width="1.2" fill="none" opacity=".9"/></svg>';
    return 'url("data:image/svg+xml,'+encodeURIComponent(s)+'")';
  }
  function setCapVar(){ html.style.setProperty('--fx-cap-img',capImg(dark())); }

  function addCap(target,mode,box){
    var c=d.createElement('div'); c.className='fx-cap fx-cap--'+mode; c.setAttribute('aria-hidden','true');
    if(box){ c.style.left=box.left+'px'; c.style.width=box.width+'px'; c.style.right='auto'; c.style.top=(box.top-11)+'px'; }
    target.appendChild(c); return c;
  }
  function cardCaps(){ d.querySelectorAll('.house-card').forEach(function(c){ if(c.querySelector(':scope > .fx-cap')) return; c.classList.add('fx-rel'); addCap(c,'in'); }); }
  function caps(){
    var p=d.querySelector('.aerial__panel'); if(p){ p.classList.add('fx-rel'); addCap(p,'out'); }
    d.querySelectorAll('.perks__bar').forEach(function(bar){ var host=bar.parentElement;
      if(getComputedStyle(host).position==='static') host.style.position='relative';
      addCap(host,'out',{left:bar.offsetLeft-2,width:bar.offsetWidth+4,top:bar.offsetTop}); });
    cardCaps();
    ['.house__panel','.contacts__form','.announce__box','.gp-legend','.queue-head'].forEach(function(s){
      d.querySelectorAll(s).forEach(function(e){ if(getComputedStyle(e).position==='static') e.style.position='relative'; addCap(e,getComputedStyle(e).overflow==='hidden'?'in':'out'); }); });
  }

  /* ---------- гірлянда ---------- */
  function q(p0,p1,p2,t){var a=1-t;return [a*a*p0[0]+2*a*t*p1[0]+t*t*p2[0], a*a*p0[1]+2*a*t*p1[1]+t*t*p2[1]];}
  function orn(type,x,y,L,i){
    var g='<g class="fx-orn" style="transform-origin:'+x+'px '+y+'px;animation-delay:-'+(i*0.7%3.8).toFixed(2)+'s"><g transform="translate('+x+','+y+') scale('+(mob()?1:(d.querySelector('.aerial')?1.3:1.15))+')">';
    var th='<line x1="0" y1="0" x2="0" y2="'+L+'" stroke="#8b7a5c" stroke-width="1"/>';
    if(type==='bauble'||type==='bauble2'){ var gid=type==='bauble'?'fxBR':'fxBG';
      g+=th+'<rect x="-3.2" y="'+L+'" width="6.4" height="4.4" rx="1" fill="#C9A23A"/><circle cx="0" cy="'+(L+13)+'" r="9.5" fill="url(#'+gid+')"/>'+
         '<path d="M-9,'+(L+12)+' q9,4 18,0" stroke="#fff" stroke-width="1.2" fill="none" opacity=".55"/><ellipse cx="-3.4" cy="'+(L+9)+'" rx="2" ry="3" fill="#fff" opacity=".7"/>';
    } else if(type==='star'){ var cy=L+10, pts=[];
      for(var k=0;k<10;k++){var r=k%2?4.4:10.5, a=-Math.PI/2+k*Math.PI/5; pts.push((r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1));}
      g+=th+'<polygon points="'+pts.join(' ')+'" fill="#F7C23C" stroke="#D99A10" stroke-width="1" stroke-linejoin="round"/><circle cx="-2.5" cy="'+(cy-2.5)+'" r="1.6" fill="#fff" opacity=".8"/>';
    } else if(type==='cane'){
      var p='M-7,8 A7,7 0 0 1 7,8 L7,'+(L+22);
      g+='<path d="'+p+'" stroke="#fff" stroke-width="5.6" fill="none" stroke-linecap="round"/><path d="'+p+'" stroke="#E5483B" stroke-width="5.6" fill="none" stroke-dasharray="4.5 4.5" stroke-linecap="butt"/>';
    } else if(type==='mittens'){
      g+='<path d="M0,0 L-11,'+L+' M0,0 L11,'+L+'" stroke="#8b7a5c" stroke-width="1" fill="none"/>'+mitten(-11,L,'#E5483B',-12)+mitten(11,L,'#2E5E3E',12,true);
    } else if(type==='gift'){
      g+=th+'<rect x="-9" y="'+(L+4)+'" width="18" height="15" rx="2" fill="#3DB26E"/><rect x="-1.8" y="'+(L+4)+'" width="3.6" height="15" fill="#F7C23C"/><rect x="-9" y="'+(L+9)+'" width="18" height="3.2" fill="#F7C23C"/>'+
         '<ellipse cx="-4" cy="'+(L+2.5)+'" rx="4.2" ry="2.6" fill="#F7C23C" transform="rotate(-25 -4 '+(L+2.5)+')"/><ellipse cx="4" cy="'+(L+2.5)+'" rx="4.2" ry="2.6" fill="#F7C23C" transform="rotate(25 4 '+(L+2.5)+')"/>';
    } else if(type==='flake'){ var c=L+10, s='';
      for(var k2=0;k2<6;k2++){ var a2=k2*60; s+='<g transform="rotate('+a2+' 0 '+c+')"><line x1="0" y1="'+c+'" x2="0" y2="'+(c-10)+'"/><line x1="0" y1="'+(c-6)+'" x2="-3" y2="'+(c-9)+'"/><line x1="0" y1="'+(c-6)+'" x2="3" y2="'+(c-9)+'"/></g>'; }
      g+=th+'<g stroke="#7fb8e0" stroke-width="2" stroke-linecap="round">'+s+'</g><g stroke="#fff" stroke-width=".8" stroke-linecap="round">'+s+'</g>';
    }
    return g+'</g></g>';
  }
  function mitten(x,y,col,rot,flip){
    var f=flip?-1:1;
    return '<g transform="translate('+x+','+y+') rotate('+rot+') scale('+f+',1)">'+
      '<rect x="-7" y="4" width="14" height="19" rx="7" fill="'+col+'"/><ellipse cx="-7.5" cy="12" rx="3.3" ry="5.4" transform="rotate(-28 -7.5 12)" fill="'+col+'"/>'+
      '<rect x="-7.8" y="0" width="15.6" height="6.5" rx="2.4" fill="#fff"/><circle cx="1" cy="15" r="1.6" fill="#fff" opacity=".85"/><circle cx="-2.5" cy="19" r="1.1" fill="#fff" opacity=".7"/><circle cx="3.5" cy="19.5" r="1.1" fill="#fff" opacity=".7"/></g>';
  }
  function garland(){
    var h=d.querySelector('.site-header'); if(!h) return;
    var old=h.querySelector('.fx-garland'); if(old) old.remove();
    var W=h.getBoundingClientRect().width, m=mob(), seg=m?66:108, sag=m?11:17, y0=2, BS=m?1:1.3;
    var defs='<defs>';
    COL.forEach(function(c,i){ defs+='<radialGradient id="fxH'+i+'"><stop offset="0" stop-color="'+c+'" stop-opacity=".85"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>'; });
    defs+='<radialGradient id="fxBR" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ff8a7a"/><stop offset="1" stop-color="#b8241b"/></radialGradient>'+
          '<radialGradient id="fxBG" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#c98a0a"/></radialGradient></defs>';
    var wire='', bulbs='', orns='', n=Math.ceil(W/seg)+2, ci=0;
    var types=m?['bauble','cane','mittens','star']:['bauble','star','cane','mittens','gift','bauble2','flake','cane','star','mittens'];
    if(CALM) types=['bauble2','star','flake','bauble2','star','flake','bauble2','star','flake','bauble2'];
    var lens=m?[30,40,34,38]:[46,64,42,58,70,50,62,44,66,52];
    if(!d.querySelector('.aerial')){ lens=m?[8,12,8,10]:[8,13,6,11,15,9,13,7,14,10]; }
    for(var k=0;k<n;k++){
      var x0=-seg/2+k*seg, x1=x0+seg, p0=[x0,y0], p1=[x0+seg/2,y0+2*sag], p2=[x1,y0];
      wire+=(k?'':'M'+x0+','+y0)+' Q'+p1[0]+','+p1[1]+' '+x1+','+y0;
      [0.2,0.5,0.8].forEach(function(t,j){ var a=q(p0,p1,p2,t), b=q(p0,p1,p2,t+0.01), ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI*0.45, c=ci%COL.length;
        bulbs+='<g class="fx-b'+(ci%3)+'" transform="translate('+a[0].toFixed(1)+','+(a[1]-1).toFixed(1)+') rotate('+ang.toFixed(1)+') scale('+BS+')">'+
          '<circle class="fx-halo" cx="0" cy="15" r="'+(m?13:17)+'" fill="url(#fxH'+c+')"/><rect x="-3.4" y="-1" width="6.8" height="6" rx="1.4" fill="#2b3a30"/>'+
          '<path class="fx-bulb" d="M0,4 C5.5,4 7.5,10 6.6,15 C5.8,20 2.4,24.5 0,26 C-2.4,24.5 -5.8,20 -6.6,15 C-7.5,10 -5.5,4 0,4 Z" fill="'+COL[c]+'"/>'+
          '<ellipse cx="-2.2" cy="11" rx="1.5" ry="3.6" fill="#fff" opacity=".65"/></g>'; ci++; });
      var every=m?3:2;
      if(k%every===1){ var oi=Math.floor(k/every)%types.length; orns+=orn(types[oi],x1,y0+1,lens[oi],k); }
    }
    var GH=m?80:140; var svg='<svg xmlns="'+NS+'" width="'+W+'" height="'+GH+'" viewBox="0 0 '+W+' '+GH+'">'+defs+
      '<path d="'+wire+'" fill="none" stroke="var(--fx-wire)" stroke-width="'+(m?1.6:2)+'" stroke-linecap="round"/>'+orns+bulbs+'</svg>';
    var box=d.createElement('div'); box.className='fx-garland'; box.setAttribute('aria-hidden','true'); box.innerHTML=svg; h.appendChild(box);
  }

  /* ---------- подарунки з мішком ---------- */
  var GIFTS='<svg viewBox="0 0 190 122" xmlns="'+NS+'" aria-hidden="true">'+
   '<defs><linearGradient id="fxSack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b0683c"/><stop offset="1" stop-color="#7a3f22"/></linearGradient></defs>'+
   /* мішок */
   '<rect x="44" y="20" width="22" height="22" rx="2" fill="#3DB26E" transform="rotate(-14 55 31)"/><rect x="52" y="20" width="5" height="22" fill="#F7C23C" transform="rotate(-14 55 31)"/>'+
   '<rect x="70" y="14" width="20" height="26" rx="2" fill="#E5483B" transform="rotate(9 80 27)"/><rect x="77.5" y="14" width="5" height="26" fill="#fff" transform="rotate(9 80 27)"/>'+
   '<path d="M90,8 a6,6 0 0 1 12,0 v28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M90,8 a6,6 0 0 1 12,0 v28" stroke="#E5483B" stroke-width="5" fill="none" stroke-dasharray="4 4"/>'+
   '<path d="M30,118 C18,96 22,64 42,48 C52,40 92,38 104,48 C122,64 124,98 112,118 Z" fill="url(#fxSack)"/>'+
   '<path d="M40,50 C56,42 88,40 104,50 C96,58 52,60 40,50 Z" fill="#6a3519"/>'+
   '<path d="M44,52 C58,60 88,60 100,52" stroke="#e8c27a" stroke-width="3" fill="none" stroke-linecap="round"/>'+
   '<path d="M52,70 C50,84 52,98 58,110" stroke="#c98455" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>'+
   /* коробки спереду */
   '<rect x="98" y="66" width="50" height="52" rx="3" fill="#E5483B"/><rect x="94" y="58" width="58" height="13" rx="3" fill="#cf3a2e"/>'+
   '<rect x="119" y="58" width="8" height="60" fill="#F7C23C"/><ellipse cx="114" cy="54" rx="10" ry="6" fill="#F7C23C" transform="rotate(-20 114 54)"/><ellipse cx="132" cy="54" rx="10" ry="6" fill="#F7C23C" transform="rotate(20 132 54)"/><circle cx="123" cy="57" r="4.6" fill="#D99A10"/>'+
   '<rect x="146" y="84" width="38" height="34" rx="3" fill="#2E5E3E"/><rect x="143" y="78" width="44" height="10" rx="3" fill="#24492f"/>'+
   '<rect x="161" y="78" width="7" height="40" fill="#E5483B"/><ellipse cx="158" cy="75" rx="7.5" ry="4.6" fill="#E5483B" transform="rotate(-20 158 75)"/><ellipse cx="171" cy="75" rx="7.5" ry="4.6" fill="#E5483B" transform="rotate(20 171 75)"/>'+
   '<rect x="8" y="96" width="30" height="22" rx="3" fill="#F7C23C"/><rect x="20" y="96" width="6" height="22" fill="#2E5E3E"/><rect x="8" y="104" width="30" height="5" fill="#2E5E3E"/>'+
   /* сніг під ними */
   '<path d="M0,122 C10,114 30,113 46,118 C70,111 110,111 134,117 C152,112 176,112 190,118 L190,122 Z" fill="var(--fx-snow)"/></svg>';
  function gifts(){
    var bar=d.querySelector('.perks__bar');
    if(bar){ var host=bar.parentElement, g=d.createElement('div'); g.className='fx-gifts'; g.innerHTML=GIFTS;
      var w=mob()?132:190, hh=mob()?85:122;
      g.style.left=(bar.offsetLeft+bar.offsetWidth-w-(mob()?6:28))+'px'; g.style.top=(bar.offsetTop-hh+6)+'px'; host.appendChild(g); }
  }

  /* ---------- привітання ---------- */
  function greet(){
    var p=d.querySelector('.aerial__panel'); if(!p) return;
    var s=d.createElement('div'); s.className='fx-greet';
    s.innerHTML='<svg width="24" height="22" viewBox="0 0 24 22" aria-hidden="true"><path d="M12,13 C8,6 2,7 1,4 C5,4 5,1 9,2 C9,6 12,8 12,13 Z" fill="#2E5E3E"/><path d="M12,13 C16,6 22,7 23,4 C19,4 19,1 15,2 C15,6 12,8 12,13 Z" fill="#3DB26E"/><circle cx="9.5" cy="15" r="3.2" fill="#E5483B"/><circle cx="14.5" cy="15" r="3.2" fill="#E5483B"/><circle cx="12" cy="18.6" r="3.2" fill="#cf3a2e"/><circle cx="8.6" cy="14" r="1" fill="#fff" opacity=".7"/></svg>'+
      (isEN?'Merry Christmas and Happy New Year!':'З Різдвом і Новим роком!');
    p.appendChild(s);
  }

  /* ---------- Санта ---------- */
  var SANTA='<svg viewBox="0 0 210 196" xmlns="'+NS+'" aria-hidden="true">'+
   '<defs><linearGradient id="fxDrift" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--fx-snow)"/><stop offset="1" stop-color="var(--fx-snow-shade)"/></linearGradient></defs>'+
   /* тулуб */
   '<path d="M36,196 C38,156 62,132 94,132 C126,132 150,156 152,196 Z" fill="#D8443A"/><path d="M118,138 C138,150 150,170 152,196 L128,196 C130,172 126,152 118,138 Z" fill="#b8352d" opacity=".55"/>'+
   '<rect x="88" y="138" width="13" height="58" rx="6" fill="#fff"/>'+
   /* рука, що махає */
   '<g class="fx-arm"><path d="M118,158 C128,138 144,114 155,97 L170,105 C161,123 147,147 136,164 Z" fill="#D8443A"/>'+
     '<ellipse cx="162.5" cy="100" rx="11" ry="6.6" transform="rotate(30 162.5 100)" fill="#fff"/>'+
     '<ellipse cx="171" cy="83" rx="10.5" ry="13.5" transform="rotate(22 171 83)" fill="#2E5E3E"/><ellipse cx="160" cy="88" rx="4" ry="7" transform="rotate(-28 160 88)" fill="#2E5E3E"/>'+
     '<ellipse cx="168" cy="79" rx="2.6" ry="4.4" transform="rotate(22 168 79)" fill="#fff" opacity=".22"/></g>'+
   /* обличчя */
   '<circle cx="94" cy="94" r="28" fill="#F7CFAE"/>'+
   '<path d="M60,98 C56,124 70,150 94,154 C118,150 132,124 128,98 C118,110 106,116 94,116 C82,116 70,110 60,98 Z" fill="#fff"/>'+
   '<path d="M76,128 q4,8 8,12 M104,128 q-4,8 -8,12 M94,132 v10" stroke="#e3eaf0" stroke-width="2" fill="none" stroke-linecap="round"/>'+
   '<circle cx="77" cy="100" r="6.2" fill="#F29C8A" opacity=".55"/><circle cx="111" cy="100" r="6.2" fill="#F29C8A" opacity=".55"/>'+
   '<path d="M77,90 q5,-5.5 10,0 M101,90 q5,-5.5 10,0" stroke="#3a2a22" stroke-width="2.6" fill="none" stroke-linecap="round"/>'+
   '<path d="M75,81 q6,-5 13,-1.5 M100,79.5 q7,-3.5 13,1.5" stroke="#fff" stroke-width="4.2" fill="none" stroke-linecap="round"/>'+
   '<ellipse cx="94" cy="102" rx="6.4" ry="5.2" fill="#EE9C80"/>'+
   '<path d="M94,107 C86,100 73,102 69,110 C77,115 88,114 94,109 C100,114 111,115 119,110 C115,102 102,100 94,107 Z" fill="#fff" stroke="#dfe7ee" stroke-width="1"/>'+
   '<path d="M88,117 q6,5 12,0" stroke="#c0564a" stroke-width="2.2" fill="none" stroke-linecap="round"/>'+
   /* шапка */
   '<path d="M126,74 C128,48 110,30 86,30 C62,30 42,46 34,70 L30,82 C36,74 43,68 51,64 C56,62 60,66 62,74 Z" fill="#D8443A"/>'+
   '<path d="M68,34 C50,40 38,54 32,74 L38,70 C42,58 52,46 68,38 Z" fill="#b8352d" opacity=".5"/>'+
   '<circle cx="30" cy="84" r="9.5" fill="#fff"/><circle cx="27" cy="81" r="3" fill="#eef3f7"/>'+
   '<rect x="58" y="66" width="72" height="17" rx="8.5" fill="#fff"/><path d="M62,80 C80,84 108,84 126,80" stroke="#e1e8ee" stroke-width="2" fill="none"/>'+
   /* замет спереду */
   '<path d="M0,196 L0,170 C18,156 40,158 58,166 C76,152 104,150 124,162 C142,152 168,150 186,160 C196,156 204,158 210,162 L210,196 Z" fill="url(#fxDrift)"/>'+
   '<path d="M8,168 C22,160 38,160 52,166 M70,160 C86,154 104,154 118,160 M134,158 C148,154 164,154 178,158" stroke="#fff" stroke-width="2" fill="none" opacity=".9"/></svg>';
  var santaEl=null, santaTimer=null;
  function santa(){
    santaEl=d.createElement('div'); santaEl.className='fx-santa'; santaEl.innerHTML='<div class="fx-santa__in">'+SANTA+'</div>';
    var pan=d.querySelector('.aerial__panel'); if(pan){ santaEl.classList.add('fx-santa--panel'); pan.appendChild(santaEl); } else d.body.appendChild(santaEl);
    if(reduce) return;
    var cycle=function(){ santaEl.classList.add('is-up'); santaTimer=setTimeout(function(){ santaEl.classList.remove('is-up'); santaTimer=setTimeout(cycle,santaEl.classList.contains('fx-santa--panel')?16000:35000); },6500); };
    santaTimer=setTimeout(cycle,2500);
  }

  /* ---------- сніг, що падає ---------- */
  var cv=null, ctx=null, flakes=[], raf=0;
  function snow(){
    cv=d.createElement('canvas'); cv.className='fx-snowfall'; cv.setAttribute('aria-hidden','true'); d.body.appendChild(cv); ctx=cv.getContext('2d');
    var dpr=Math.min(window.devicePixelRatio||1,2);
    function size(){ cv.width=innerWidth*dpr; cv.height=innerHeight*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
      var n=Math.round(innerWidth*innerHeight/(mob()?14000:19000)); flakes=[];
      for(var i=0;i<n;i++){ var crystal=Math.random()<.16; flakes.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:crystal?4+Math.random()*3:1.2+Math.random()*2.2,c:crystal,v:.35+Math.random()*.7,s:Math.random()*6.28,o:.6+Math.random()*.4}); } }
    size(); window.addEventListener('resize',size);
    /* сніжинки не малюємо поверх тексту і карток: вони ніби пролітають за ними */
    var SEL='.aerial__panel,.perks__bar,.house-card,.house__panel,.contacts__form,.site-main h1,.site-main h2,.site-main h3,.site-main p,.site-main li,.site-main label,.site-main table,.site-main form,.site-main .btn,.announce__box,.fx-greet,.site-footer';
    var rects=[], rt=0;
    function measure(){ rects=[]; var vh=innerHeight; d.querySelectorAll(SEL).forEach(function(e){ var r=e.getBoundingClientRect(); if(r.bottom>0&&r.top<vh&&r.width>0) rects.push([r.left-3,r.top-3,r.right+3,r.bottom+3]); }); }
    function hidden(x,y){ for(var i=0;i<rects.length;i++){ var r=rects[i]; if(x>r[0]&&x<r[2]&&y>r[1]&&y<r[3]) return true; } return false; }
    measure(); window.addEventListener('scroll',function(){ clearTimeout(rt); rt=setTimeout(measure,60); },{passive:true}); window.addEventListener('resize',function(){ setTimeout(measure,250); });
    snow.measure=measure;
    function frame(move){ ctx.clearRect(0,0,innerWidth,innerHeight);
      ctx.shadowColor=dark()?'rgba(0,0,0,0)':'rgba(70,105,140,.45)'; ctx.shadowBlur=dark()?0:2;
      for(var i=0;i<flakes.length;i++){ var f=flakes[i];
        if(move){ f.y+=f.v; f.s+=.012; f.x+=Math.sin(f.s)*.35; if(f.y>innerHeight+8){f.y=-8;f.x=Math.random()*innerWidth;} }
        if(hidden(f.x,f.y)) continue;
        ctx.globalAlpha=f.o; ctx.fillStyle='#fff'; ctx.strokeStyle='#fff';
        if(f.c){ ctx.lineWidth=1.2; ctx.beginPath(); for(var k=0;k<6;k++){ var a=k*Math.PI/3+f.s*.2; ctx.moveTo(f.x,f.y); ctx.lineTo(f.x+Math.cos(a)*f.r,f.y+Math.sin(a)*f.r); } ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,6.283); ctx.fill(); } }
      ctx.globalAlpha=1; }
    if(reduce){ frame(false); return; }
    (function loop(){ frame(true); raf=requestAnimationFrame(loop); })();
    snow.frame=frame;
  }

  function init(){
    if(!d.querySelector('.aerial')) html.classList.add('fx-inner');
    setCapVar(); caps(); garland(); greet(); gifts(); if(!CALM) santa(); snow();
    new MutationObserver(function(){ setCapVar(); }).observe(html,{attributes:true,attributeFilter:['data-theme']});
    var mt; new MutationObserver(function(){ clearTimeout(mt); mt=setTimeout(cardCaps,150); }).observe(d.querySelector('.site-main')||d.body,{childList:true,subtree:true});
    var t; window.addEventListener('resize',function(){ clearTimeout(t); t=setTimeout(garland,200); });
    var sc=function(){ html.classList.toggle('fx-scrolled',(window.scrollY||0)>60); }; sc(); window.addEventListener('scroll',sc,{passive:true});
  }
  window.thFestive={ freeze:function(){ cancelAnimationFrame(raf); if(snow.measure) snow.measure(); if(snow.frame) snow.frame(false); if(santaEl){ clearTimeout(santaTimer); santaEl.classList.add('is-up','is-frozen'); } html.classList.add('fx-shot'); html.classList.toggle('fx-scrolled',(window.scrollY||0)>60); } };
  if(d.readyState==='loading') d.addEventListener('DOMContentLoaded',init); else init();
})();
