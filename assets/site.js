(function(){
  var nav=document.querySelector('.nav');
  var onScroll=function(){nav&&nav.classList.toggle('scrolled',window.scrollY>24)};
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});

  var burger=document.querySelector('.burger');
  if(burger){burger.addEventListener('click',function(){
    var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)});}

  // reveal on scroll
  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){io.observe(el)});
  }else{els.forEach(function(el){el.classList.add('in')})}

  // count-up stats
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-count]').forEach(function(el){
    if(reduce)return;
    var end=parseFloat(el.dataset.count),dec=(el.dataset.count.split('.')[1]||'').length,suf=el.dataset.suffix||'',start=null;
    var run=function(t){if(!start)start=t;var p=Math.min((t-start)/1400,1),e=1-Math.pow(1-p,3);el.textContent=(end*e).toFixed(dec)+suf;if(p<1)requestAnimationFrame(run)};
    var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){requestAnimationFrame(run);o.disconnect()}});o.observe(el);
  });

  // faq
  document.querySelectorAll('.qa button').forEach(function(b){
    b.addEventListener('click',function(){
      var qa=b.parentElement,open=qa.classList.contains('open');
      qa.parentElement.querySelectorAll('.qa.open').forEach(function(x){x.classList.remove('open');x.querySelector('button').setAttribute('aria-expanded','false')});
      if(!open){qa.classList.add('open');b.setAttribute('aria-expanded','true')}
    });
  });

  // gallery filters + lightbox
  var grid=document.querySelector('.masonry');
  if(grid){
    var figs=[].slice.call(grid.querySelectorAll('figure'));
    document.querySelectorAll('.filters button').forEach(function(btn){
      btn.addEventListener('click',function(){
        document.querySelectorAll('.filters button').forEach(function(b){b.classList.remove('on');b.setAttribute('aria-pressed','false')});
        btn.classList.add('on');btn.setAttribute('aria-pressed','true');
        var f=btn.dataset.f;figs.forEach(function(fg){fg.classList.toggle('hide',f!=='all'&&fg.dataset.cat!==f)});
      });
    });
    var lb=document.querySelector('.lightbox'),lbImg=lb.querySelector('img'),lbCap=lb.querySelector('p'),cur=0;
    var visible=function(){return figs.filter(function(f){return !f.classList.contains('hide')})};
    var show=function(i){var v=visible();cur=(i+v.length)%v.length;var im=v[cur].querySelector('img');lbImg.src=im.src;lbImg.alt=im.alt;lbCap.textContent=v[cur].querySelector('figcaption').textContent;lb.classList.add('on')};
    figs.forEach(function(f){f.addEventListener('click',function(){show(visible().indexOf(f))});f.tabIndex=0;f.addEventListener('keydown',function(e){if(e.key==='Enter')show(visible().indexOf(f))})});
    lb.querySelector('.lb-x').onclick=function(){lb.classList.remove('on')};
    lb.querySelector('.lb-prev').onclick=function(e){e.stopPropagation();show(cur-1)};
    lb.querySelector('.lb-next').onclick=function(e){e.stopPropagation();show(cur+1)};
    lb.addEventListener('click',function(e){if(e.target===lb)lb.classList.remove('on')});
    document.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')lb.classList.remove('on');if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)});
  }

  // quote estimate
  var qf=document.getElementById('quote-form');
  if(qf){
    var rates={dedicated:32000,flex:18000,studio:26000,virtual:6000,meeting:2500};
    var size=qf.querySelector('#team'),sizeOut=document.getElementById('team-out'),est=document.getElementById('est'),estNote=document.getElementById('est-note');
    var calc=function(){
      var t=(qf.querySelector('input[name=space]:checked')||{}).value||'dedicated',n=+size.value;
      sizeOut.textContent=n+(n===1?' person':' people');
      var total,note;
      if(t==='meeting'){total=rates.meeting*n;note='Rs 2,500 per hour · estimate shown for '+n+' hour'+(n>1?'s':'')}
      else if(t==='virtual'){total=rates.virtual;note='Flat monthly fee for address, mail and courier handling'}
      else{total=rates[t]*n;note='Per month, tax inclusive · '+n+' × Rs '+rates[t].toLocaleString('en-PK')}
      est.textContent='Rs '+total.toLocaleString('en-PK');estNote.textContent=note;
      document.getElementById('team-label').textContent=t==='meeting'?'Hours':'Team size';
    };
    var pre=new URLSearchParams(location.search).get('plan');
    if(pre){var r=qf.querySelector('input[name=space][value="'+pre+'"]');if(r)r.checked=true}
    qf.addEventListener('input',calc);calc();
  }

  // forms → compose email (static site, no backend)
  document.querySelectorAll('form[data-mail]').forEach(function(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      if(!form.reportValidity())return;
      var fd=new FormData(form),lines=[];
      fd.forEach(function(v,k){if(v)lines.push(k.charAt(0).toUpperCase()+k.slice(1)+': '+v)});
      var est=document.getElementById('est');if(est&&form.id==='quote-form')lines.push('Estimate shown: '+est.textContent);
      var href='mailto:'+form.dataset.mail+'?subject='+encodeURIComponent(form.dataset.subject||'Station120 enquiry')+'&body='+encodeURIComponent(lines.join('\n'));
      window.location.href=href;
      var s=form.querySelector('.sent');if(s)s.classList.add('on');
    });
  });

  var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
})();
