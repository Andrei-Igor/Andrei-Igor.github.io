(function(){
var el=document.getElementById('w');
if(el){var words=['игры','геологию','чертежи','стройку','ИИ','проекты'],i=0;setInterval(function(){i=(i+1)%words.length;el.textContent=words[i];},1700);}
var mq=document.getElementById('mq');
if(mq){var t='<span>Игры</span><span>★</span><span>Геология</span><span>★</span><span>AutoCAD</span><span>★</span><span>Стройка и ремонт</span><span>★</span><span>ИИ</span><span>★</span><span>Вверх, а не на север</span><span>★</span>';mq.innerHTML=t+t+t+t;}
var rv=document.querySelectorAll('.rv');
function count(e){var to=+e.dataset.n,t0=null;function s(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/1400,1);e.textContent=Math.round(to*(1-Math.pow(1-p,3))).toLocaleString('ru-RU');if(p<1)requestAnimationFrame(s);}requestAnimationFrame(s);}
if(!('IntersectionObserver' in window)){rv.forEach(function(e){e.classList.add('in')});document.querySelectorAll('[data-n]').forEach(function(e){e.textContent=Number(e.dataset.n).toLocaleString('ru-RU')});return;}
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);if(x.target.querySelectorAll)x.target.querySelectorAll('[data-n]').forEach(count);}});},{threshold:.12});
rv.forEach(function(e){io.observe(e)});
})();
