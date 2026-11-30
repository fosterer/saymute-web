(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s,r){return (r||document).querySelector(s)}
  function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}

  /* Navigation */
  var toggle=$('#menu-toggle'),menu=$('#menu');
  function setMenu(open){toggle.setAttribute('aria-expanded',String(open));toggle.classList.toggle('open',open);menu.classList.toggle('open',open);document.body.classList.toggle('locked',open)}
  toggle.addEventListener('click',function(){setMenu(toggle.getAttribute('aria-expanded')!=='true')});
  $$('#menu a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
  window.addEventListener('resize',function(){if(innerWidth>760)setMenu(false)});
  var navLinks=$$('[data-nav]');
  if('IntersectionObserver' in window){
    var navIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){navLinks.forEach(function(a){a.setAttribute('aria-current',a.dataset.nav===e.target.id?'true':'false')})}})},{rootMargin:'-45% 0px -50% 0px'});
    ['benefits','how','connections','faq'].forEach(function(id){var el=document.getElementById(id);if(el)navIO.observe(el)});
  }

  /* Scroll reveals */
  if('IntersectionObserver' in window){
    var rio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    $$('[data-reveal]').forEach(function(el){if(el.getBoundingClientRect().top>innerHeight*0.92){el.classList.add('will-reveal');rio.observe(el)}});
  }

  /* Hero waveform: the logo, drawn live */
  var cv=$('#wave');
  if(cv&&cv.getContext){
    var ctx=cv.getContext('2d');
    var prof=[29,58,41,87,54,117,71,41,22].map(function(v){return v/117});
    var cols=[[67,146,136],[70,145,126],[77,144,115],[86,144,105],[97,143,96],[109,143,86],[123,142,78],[136,142,70],[151,141,62]];
    var dotc=[[166,142,57],[182,142,53],[196,142,50]],dotf=[0.675,0.756,0.836],dotk=[1.46,1.1,0.87];
    var W=0,H=0,n=0,pitch=14,bw=7,px=-9999,tx=-9999,running=false,seen=true;
    function size(){var d=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*d);cv.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0);pitch=W<640?11:16;bw=Math.round(pitch*0.5);n=Math.max(9,Math.floor(W*0.59/pitch));draw(performance.now()/1000)}
    function interp(f){var x=f*(prof.length-1),i=Math.min(prof.length-2,Math.floor(x)),t=x-i,s=(1-Math.cos(t*Math.PI))/2;return prof[i]*(1-s)+prof[i+1]*s}
    function col(f){var x=f*(cols.length-1),i=Math.min(cols.length-2,Math.floor(x)),t=x-i;return cols[i].map(function(c,k){return Math.round(c+(cols[i+1][k]-c)*t)})}
    function bar(x,cy,w,h,c){var r=w/2;ctx.fillStyle='rgb('+c.join(',')+')';ctx.beginPath();ctx.moveTo(x,cy-h/2+r);ctx.arc(x+r,cy-h/2+r,r,Math.PI,0);ctx.lineTo(x+w,cy+h/2-r);ctx.arc(x+r,cy+h/2-r,r,0,Math.PI);ctx.closePath();ctx.fill()}
    function draw(t){
      ctx.clearRect(0,0,W,H);var cy=H/2;
      for(var i=0;i<n;i++){
        var f=i/(n-1),x=i*pitch;
        var a=interp(f)*(0.72+0.28*Math.sin(t*1.7+i*0.55)*Math.sin(t*0.6+i*0.13));
        a+=0.45*Math.exp(-Math.pow((x+bw/2-px)/110,2));
        a=Math.max(0.06,Math.min(1,a));
        bar(x,cy,bw,Math.max(bw,H*0.84*a),col(f));
      }
      for(var k=0;k<3;k++){ctx.fillStyle='rgb('+dotc[k].join(',')+')';ctx.beginPath();ctx.arc(W*dotf[k],cy,bw/2*dotk[k],0,Math.PI*2);ctx.fill()}
      var gr=bw/2*2.6*(1+0.06*Math.sin(t*2)),hr=gr*4,gx=Math.min(W*0.958,W-hr);
      var g=ctx.createRadialGradient(gx,cy,0,gx,cy,hr);
      g.addColorStop(0,'rgba(202,147,52,0.40)');g.addColorStop(0.25,'rgba(202,147,52,0.30)');g.addColorStop(0.5,'rgba(202,147,52,0.14)');g.addColorStop(0.75,'rgba(202,147,52,0.05)');g.addColorStop(1,'rgba(202,147,52,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(gx,cy,hr,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgb(202,147,52)';ctx.beginPath();ctx.arc(gx,cy,gr,0,Math.PI*2);ctx.fill();
    }
    function frame(){if(!running)return;px+=(tx-px)*0.12;draw(performance.now()/1000);requestAnimationFrame(frame)}
    size();
    window.addEventListener('resize',size);
    if(!reduce){
      window.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect(),dy=Math.abs(e.clientY-(r.top+r.height/2));tx=dy<220?e.clientX-r.left:-9999});
      document.addEventListener('pointerleave',function(){tx=-9999});
      if('IntersectionObserver' in window){new IntersectionObserver(function(es){seen=es[0].isIntersecting;if(seen&&!running){running=true;requestAnimationFrame(frame)}else if(!seen){running=false}}).observe(cv)}else{running=true;requestAnimationFrame(frame)}
    }
  }

  /* Hero app window: a looping demo */
  var winEl=$('.window');
  if(winEl&&!reduce){
    var cT=$('#client-text'),yT=$('#you-text'),aT=$('#answer-text'),chip=$('#q-chip'),lineYou=$('#line-you');
    function split(el){var txt=el.textContent.trim().split(' ');el.textContent='';return txt.map(function(w,i){var s=document.createElement('span');s.className='w off';s.textContent=w;el.appendChild(s);if(i<txt.length-1)el.appendChild(document.createTextNode(' '));return s})}
    var cW=split(cT),yW=split(yT),aW=split(aT);
    async function reveal(list,gap){for(var i=0;i<list.length;i++){list[i].classList.remove('off');await sleep(gap)}}
    function resetAll(){cW.concat(yW,aW).forEach(function(s){s.classList.add('off')});chip.classList.add('off');lineYou.classList.add('off')}
    async function run(){
      resetAll();winEl.classList.remove('reset');await sleep(1200);
      for(;;){
        await reveal(cW,110);await sleep(500);
        chip.classList.remove('off');await sleep(700);
        await reveal(aW,70);await sleep(900);
        lineYou.classList.remove('off');await reveal(yW,90);
        await sleep(4600);
        winEl.classList.add('reset');await sleep(600);
        resetAll();await sleep(150);winEl.classList.remove('reset');await sleep(700);
      }
    }
    run();
  }

  /* Tagline reveal and steps rail, one rAF throttled scroll handler */
  var tw=$('#tag-words');
  if(tw){
    var parts=tw.textContent.trim().split(' ');tw.setAttribute('aria-label',tw.textContent.trim());tw.textContent='';
    parts.forEach(function(w,i){var s=document.createElement('span');s.className='tw';s.setAttribute('aria-hidden','true');s.textContent=w;tw.appendChild(s);if(i<parts.length-1)tw.appendChild(document.createTextNode(' '))});
  }
  var words=$$('.tw'),steps=$('#steps'),fill=$('#rail-fill'),ticking=false;
  function update(){
    ticking=false;
    var line=innerHeight*0.72;
    words.forEach(function(w){w.classList.toggle('on',reduce||w.getBoundingClientRect().top<line)});
    if(steps&&fill){var r=steps.getBoundingClientRect();var p=Math.min(1,Math.max(0,(innerHeight*0.55-r.top)/r.height));fill.style.transform='scaleY('+p+')'}
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  update();

  /* Open a FAQ answer when linked directly */
  function openHash(){try{var el=location.hash&&document.querySelector(location.hash);if(el&&el.tagName==='DETAILS')el.open=true}catch(e){}}
  window.addEventListener('hashchange',openHash);openHash();
  $$('a[href="#faq-audio"]').forEach(function(a){a.addEventListener('click',function(){var d=document.getElementById('faq-audio');if(d)d.open=true})});

})();
