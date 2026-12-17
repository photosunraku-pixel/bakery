const $ = s => document.querySelector(s);
const products = [
 ['Bagel with Seeds','seed',12],['Sliced Piece Bread','bread',14],['Cookies Glucose','cookies',16],
 ['Bagel Buns','buns',16],['Wheat Baked Items','wheat',16],['Chocolate Cookies','stack',12],
 ['Fresh Pastries','rolls',14],['Plain Cake','rolls',27],['Bretzel','seed',8],['Apple Pie','rolls',18],['Croissant','buns',10]
];
const categories = {
 Cookies:[12,'#d6c5c1','#40100f',2,5],Cake:[27,'#a0cdd2','#005866',7],
 Bretzel:[8,'#dfc6fa','#301441',8],Pastries:[23,'#e8e8e8','#272726',6,9],
 Croissant:[21,'#f9e327','#481900',10],Bagel:[13,'#ffc9af','#682300',0,3]
};
let active='';
for(const [cat,[count,bg,fg]] of Object.entries(categories)){
 $('.filters').insertAdjacentHTML('beforeend',`<button data-cat="${cat}" style="--bg:${bg};--fg:${fg}" aria-pressed="false">${cat}<span>${count}</span></button>`);
}
for(const [label,cat] of Object.entries({'Plain cake':'Cake',Croissant:'Croissant','Loaf bread':'',Cookies:'Cookies',Bretzel:'Bretzel','Apple pie':'Pastries'})){
 $('.tags').insertAdjacentHTML('beforeend',`<a href="#daily" data-cat="${cat}">${label}</a>`);
}
function render(cat=''){
 active=cat;
 const list=cat?categories[cat].slice(3).map(i=>products[i]):products;
 $('.track').innerHTML=list.map(([name,pic])=>`<button data-product="${name}"><span class="pic ${pic}"></span>${name}</button>`).join('');
 $('.track').scrollLeft=0;
 document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===cat));
 document.querySelectorAll('.slider>button').forEach(b=>b.hidden=$('.track').scrollWidth<=$('.track').clientWidth);
}
render();
function move(sign){
 const t=$('.track'),end=t.scrollWidth-t.clientWidth;
 t.scrollTo({left:sign===1&&t.scrollLeft>=end-2?0:sign===-1&&t.scrollLeft<2?end:t.scrollLeft+sign*304*parseFloat(getComputedStyle(document.documentElement).fontSize),behavior:'smooth'});
}
$('.prev').onclick=()=>move(-1);
$('.next').onclick=()=>move(1);
const modal=$('dialog');
function show(html){$('article').innerHTML=html;if(!modal.open)modal.showModal()}
$('.close').onclick=()=>modal.close();
let cart={};
try{cart=JSON.parse(localStorage.getItem('rollin-bag'))||{}}catch{}
function save(){
 try{localStorage.setItem('rollin-bag',JSON.stringify(cart))}catch{}
 $('.bag small').textContent=Object.values(cart).reduce((a,b)=>a+b,0)||'';
}
save();
function bag(){
 let total=0,html='';
 products.forEach(([name,,price],i)=>{
 const qty=cart[i];if(!qty)return;
 total+=price*qty;
 html+=`<div class="line"><span>${name} × ${qty} · $${price*qty}</span><button aria-label="Remove one" data-minus="${i}">−</button><button aria-label="Add one" data-add="${i}">+</button></div>`;
 });
 show('<h3>Your bag</h3>'+(html||'Your bag is empty.')+(total?'<p>Subtotal $'+total+'</p>'+(total>=100?'<p>After 15% off $'+(total*.85).toFixed(2)+'</p>':''):'')+'<button data-shop>Continue shopping</button>');
}
$('.bag').onclick=bag;
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 const d=el.dataset;
 const opened=el.matches('.menu')&&!$('nav').classList.contains('open');
 $('nav').classList.toggle('open',opened);$('.menu').setAttribute('aria-expanded',opened);
 if('cat' in d)render(active===d.cat&&el.matches('.filters button')?'':d.cat);
 else if(el.getAttribute('href')==='#daily')render();
 if(d.product){
 const i=products.findIndex(p=>p[0]===d.product);
 show(`<h3>${d.product}</h3><p>$${products[i][2]}</p><button data-add="${i}">Add to bag</button>`);
 }
 if('add' in d||'minus' in d){
 const key=d.add??d.minus;
 cart[key]=(cart[key]||0)+('add' in d?1:-1);if(!cart[key])delete cart[key];save();bag();
 }
 if('shop' in d){modal.close();$('#daily').scrollIntoView()}
});
const lessons=[
 [$('.copy h2').innerHTML,$('.copy p').textContent,'Shape a loaf','Gently flatten risen dough. Fold the edges toward the center, turn the dough seam-side down, and cup it with both hands. Draw it toward you until the surface feels taut.'],
 ['How do you<br>knead bread?','A few minutes of folding and stretching helps dough hold its shape as it rises.','Kneading dough','Push the dough away with the heel of your hand. Fold it back, turn a quarter turn and repeat until smooth and elastic.'],
 ['What makes<br>cookies chewy?','Brown sugar holds on to moisture. Chilling the dough helps keep the centers thick.','Chewy cookies','Chill the portioned dough for 30 minutes. Bake according to your recipe, then leave the cookies on the warm tray for five minutes before moving them to a rack.']
];
lessons.forEach(([title,desc,name,tip],i)=>{
 const step=document.createElement('button');step.ariaLabel='Baking story '+(i+1);
 $('.steps').append(step);
 step.onclick=()=>{
 $('.steps .selected')?.classList.remove('selected');step.classList.add('selected');
 $('.copy h2').innerHTML=title;$('.copy p').textContent=desc;
 $('.copy button').onclick=()=>show('<h3>'+name+'</h3>'+tip);
 };
 if(!i)step.click();
});
$('.promo a').onclick=e=>{
 e.preventDefault();
 show('<h3>Subscribe & save</h3><p>Newsletter sign-up is unavailable in this preview. The 15% discount applies automatically to bags of $100 or more.</p><button data-shop>Shop now</button>');
};
