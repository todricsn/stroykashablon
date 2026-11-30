const categories=['Все',...new Set(products.map(p=>p.category))];
const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const photo=p=>p.image?'<img loading="lazy" src="'+p.image+'" alt="'+esc(p.name)+'">':'<span class="no-photo">Фото пока нет</span>';
const featured=products.filter(p=>p.image).filter((p,i,all)=>all.findIndex(item=>item.category===p.category)===i).slice(0,6);
const $=s=>document.querySelector(s),money=n=>n==null?'По запросу':new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const page=document.body.dataset.page;
const params=new URLSearchParams(location.search);
const pageSize=24;
let currentPage=Math.max(1,parseInt(params.get('page'),10)||1);
const positive=v=>v!==null&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
const previousCategories={'Газонокосилки Бензиновые':['Газонокосилки','Бензиновая'],'Газонокосилки Электрические':['Газонокосилки','Сетевая'],'Роботы-Газонокосилки':['Газонокосилки','Робот-газонокосилка'],'Мойки':['Мойки высокого давления']};
const redirectedCategory=Object.hasOwn(previousCategories,params.get('category'))?previousCategories[params.get('category')]:null;
if(redirectedCategory){params.set('category',redirectedCategory[0]);if(redirectedCategory[1])params.set('powerType',redirectedCategory[1])}
let active=categories.includes(params.get('category'))?params.get('category'):'Все',query=(params.get('q')||'').slice(0,200).trim().toLocaleLowerCase('ru'),sort=['asc','desc'].includes(params.get('sort'))?params.get('sort'):'popular',minPrice=positive(params.get('min')),maxPrice=positive(params.get('max')),toastTimer;
const facetLabels={
 "wheel": "Диаметр колёс, см", "flow": "Расход воды, л/ч", "variant": "Модель", "powerType": "Тип техники",
 "width": "Ширина кошения, см",
 "bag": "Травосборник, л",
 "drive": "Привод",
 "area": "Площадь кошения, м²",
 "watts": "Мощность, Вт",
 "engine": "Объём двигателя, см³",
 "weight": "Вес, кг",
 "pressure": "Максимальное давление, бар",
 "volume": "Объём, л",
 "mix": "Объём готового замеса, л",
 "load": "Грузоподъёмность, кг",
 "reach": "Ширина захвата, см",
 "pitch": "Шаг, дюймы",
 "gauge": "Толщина звена, мм",
 "links": "Количество звеньев",
 "diam": "Диаметр, мм",
 "length": "Длина, м",
 "shape": "Сечение",
 "size": "Размер",
 "tool": "Тип изделия",
 "model": "Совместимая модель",
 "voltage": "Напряжение серии, В",
 "barLength": "Длина шины, см",
 "motor": "Тип двигателя",
 "thread": "Резьба",
 "series": "Серия",
 "material": "Материал венца",
 "start": "Запуск",
 "kit": "Комплектация"
};
const categoryItems=products.filter(p=>p.category===active);
for(const p of categoryItems)for(const k of Object.keys(p.attrs))if(!Object.hasOwn(facetLabels,k))facetLabels[k]=k;
const facets=Object.fromEntries(Object.entries(facetLabels).filter(([key])=>
 new Set(categoryItems.map(p=>p.attrs[key]).filter(Boolean)).size>1));
const selected=Object.fromEntries(Object.keys(facets).map(key=>{
 const value=params.get(key);
 return [key,categoryItems.some(p=>value && p.attrs[key]===value)?value:''];
}));
const catalogUrl=c=>'catalog.html'+(c&&c!=='Все'?'?category='+encodeURIComponent(c):'');
const basketIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h2l2.5 12h11l3-9H6M9 20h.01M18 20h.01"/></svg>';
let cart={};
// shortcut: корзина хранится в этом браузере, серверное хранение понадобится для реальных заказов.
try{const saved=JSON.parse(localStorage.getItem('villartec-cart-v1'));if(saved&&typeof saved==='object'&&!Array.isArray(saved))for(const p of products)if(Number.isInteger(saved[p.id])&&saved[p.id]>0&&saved[p.id]<=99)cart[p.id]=saved[p.id]}catch{}
const cartQuantity=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const cartTotal=()=>products.reduce((sum,p)=>sum+p.price*(cart[p.id]||0),0);
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2400)}
function persist(){try{localStorage.setItem('villartec-cart-v1',JSON.stringify(cart))}catch{}$('#cart-count').textContent=cartQuantity();if(page==='cart')renderCart();else renderProducts()}
function cards(list){return list.map(p=>`<article class="product-card"><a class="product-image" href="product.html?id=${p.id}" aria-label="Подробнее о ${esc(p.name)}">${photo(p)}</a><a class="product-title" href="product.html?id=${p.id}">${esc(p.name)}<span>${esc(p.spec)}</span></a><span class="product-category">Код: <b>${esc(p.sku||"—")}</b></span><div class="product-bottom"><span class="price">${money(p.price)}<small>/${esc(p.unit)}</small></span><button class="add ${cart[p.id]?'added':''}" data-add="${p.id}" aria-label="Добавить в корзину ${esc(p.name)}">${basketIcon}<span>${cart[p.id]?'В корзине: '+cart[p.id]:'В корзину'}</span></button></div><a class="product-foot" href="product.html?id=${p.id}">Характеристики и описание <span>→</span></a></article>`).join('')}
function filteredProducts(){const list=products.filter(p=>(active==='Все'||p.category===active)&&`${esc(p.name)} ${esc(p.spec)} ${esc(p.category)} ${esc(p.sku||"—")}`.toLocaleLowerCase('ru').includes(query)&&(minPrice===null||(p.price!=null && p.price>=minPrice))&&(maxPrice===null||(p.price!=null && p.price<=maxPrice)));if(Object.keys(facets).length){
 for(let i=list.length-1;i>=0;i--) if(Object.keys(facets).some(k=>selected[k] && selected[k]!==list[i].attrs[k]))list.splice(i,1);
}
if(sort==='popular')list.sort((a,b)=>Number(Boolean(b.image))-Number(Boolean(a.image)));
else list.sort((a,b)=>sort==='asc'?(a.price??Infinity)-(b.price??Infinity):(b.price??-Infinity)-(a.price??-Infinity));return list}
function renderProducts(){if(!$('#product-grid'))return;let list=page==='catalog'?filteredProducts():page==='home'?featured:products.filter(p=>p.id!==Number(params.get('id'))).slice(0,4);const pages=Math.ceil(list.length/pageSize);
if(page==='catalog')currentPage=Math.min(currentPage,pages||1);
$('#product-grid').innerHTML=cards(page==='catalog'?list.slice((currentPage-1)*pageSize,currentPage*pageSize):list);if(page==='catalog'){$('#empty').hidden=list.length>0;$('#product-grid').hidden=!list.length;$('#products-title').textContent=query?'Результаты поиска':active==='Все'?'Каталог товаров':active;$('#result-count').textContent=`Найдено товаров: ${list.length} из ${products.length}`;renderCatalogControls(pages);
$('#sidebar-categories').innerHTML=categoryNavigation()}}
function categoryNavigation(){
 const groups=new Map();
 for(const category of categories.slice(1)){
  let group='Техника и оборудование';
  if(category==='Цепи'||category==='Шины'||category==='Бухты'||category.startsWith('Пилы'))group='Пилы, цепи и шины';
  else if(/расходник|ножи|струна|диски|головки|лямки|перчатки|защит|масло|напильник|канистр|снаряжение|режущие/i.test(category))group='Оснастка и принадлежности';
  else if(/газон|триммер|трактор|культиватор|аэратор|ветров|листв|мотоножницы|опрыскиватели|измельчител/i.test(category))group='Садовая техника';
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push(category);
 }
 const link=c=>'<a href="'+catalogUrl(c)+'" '+(c===active?'class="active" aria-current="page"':'')+'>'+esc(c==='Все'?'Весь каталог':c)+'</a>';
 return link('Все')+['Пилы, цепи и шины','Садовая техника','Техника и оборудование','Оснастка и принадлежности'].filter(g=>groups.has(g)).map(g=>{
  const children=groups.get(g).sort((a,b)=>a.localeCompare(b,'ru'));
  return '<details '+(children.includes(active)?'open':'')+'><summary>'+g+'</summary>'+children.map(link).join('')+'</details>';
 }).join('');
}
function renderCatalogControls(pages){
 const nav=$('#pagination');
 nav.innerHTML='';
 if(pages>1){
  const indices=[...new Set([1,currentPage-1,currentPage,currentPage+1,pages])].filter(n=>n>0&&n<=pages).sort((a,b)=>a-b);
  nav.innerHTML=indices.map((n,i)=>(i && n-indices[i-1]>1?' <span>…</span> ':'')+
   '<button type="button" data-page="'+n+'" aria-label="Страница '+n+'" '+(n===currentPage?'aria-current="page"':'')+'>'+n+'</button>').join('');
 }
 nav.onclick=e=>{const b=e.target.closest('[data-page]');if(b){currentPage=Number(b.dataset.page);renderProducts();updateUrl();$('#products').scrollIntoView({block:'start'})}};
 const panel=$('#category-filters');
 panel.hidden=!Object.keys(facets).length;
 if(panel.hidden)return;
 
 panel.innerHTML=Object.entries(facets).map(([key,label])=>{
  const others=categoryItems.filter(p=>Object.keys(facets).every(k=>k===key || !selected[k] || selected[k]===p.attrs[k]));
  const values=[...new Set(others.map(p=>p.attrs[key]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}));
  return '<label>'+esc(label)+'<select data-facet="'+key+'"><option value="">Все</option>'+values.map(v=>'<option '+(selected[key]===v?'selected ':'')+'value="'+esc(v)+'">'+esc(v.replace('.',','))+'</option>').join('')+'</select></label>';
 }).join('');
 panel.onchange=e=>{selected[e.target.dataset.facet]=e.target.value;currentPage=1;renderProducts();updateUrl()};
}
function updateUrl(){const p=new URLSearchParams();if(active!=='Все')p.set('category',active);if(query)p.set('q',query);if(sort!=='popular')p.set('sort',sort);if(minPrice!==null)p.set('min',minPrice);if(maxPrice!==null)p.set('max',maxPrice);if(currentPage>1)p.set('page',currentPage);for(const k of Object.keys(facets))if(selected[k])p.set(k,selected[k]);history.replaceState(null,'','catalog.html'+(p.size?'?'+p:''))}
function add(id){if(!products.some(p=>p.id===id))return;if((cart[id]||0)>=99){toast('В прототипе можно добавить до 99 единиц');return}cart[id]=(cart[id]||0)+1;persist();toast('Товар добавлен в корзину')}
function renderCart(){$('#cart-body').innerHTML=cartQuantity()?'<div class="cart-table-head"><span>Товар</span><span>Количество и сумма</span></div>'+products.filter(p=>cart[p.id]).map(p=>`<article class="cart-item"><a href="product.html?id=${p.id}">${photo(p)}</a><div><a href="product.html?id=${p.id}"><h3>${esc(p.name)}</h3></a><p class="small">Код: ${esc(p.sku||"—")} · ${money(p.price)} / шт.</p><div class="qty"><button data-qty="${p.id}" data-delta="-1" aria-label="Уменьшить количество ${esc(p.name)}">−</button><span>${cart[p.id]}</span><button data-qty="${p.id}" data-delta="1" aria-label="Увеличить количество ${esc(p.name)}">+</button><b>${money(p.price==null?null:p.price*cart[p.id])}</b></div></div><button class="remove" data-remove="${p.id}" aria-label="Удалить ${esc(p.name)}">×</button></article>`).join(''):'<div class="empty"><h2>В корзине пока пусто</h2><p>Откройте каталог и выберите товары.</p><a class="primary" href="catalog.html">Перейти в каталог</a></div>';$('#checkout-area').hidden=!cartQuantity();$('#cart-total').textContent=products.some(p=>cart[p.id]&&p.price==null)?'Уточняется':money(cartTotal())}
function renderProduct(){const id=params.get('id'),p=id!==null&&/^\d+$/.test(id)?products.find(p=>p.id===Number(id)):null;if(!p){$('#product-page').innerHTML='<div class="empty"><h1>Товар не найден</h1><p>Проверьте ссылку или вернитесь к списку товаров.</p><a class="primary" href="catalog.html">Весь каталог</a></div>';return}document.title=p.name+' — ШОПТУЛС';$('#crumb-product').textContent=p.name;$('#product-page').innerHTML=`<h1 class="page-title">${esc(p.name)}</h1><div class="product-meta">Код товара: ${esc(p.sku||"—")}</div><div class="product-page-grid"><div class="large-product-image">${photo(p)}</div><div class="product-buy"><div class="price">${money(p.price)}<small>/${esc(p.unit)}</small></div><p class="small">${p.source?'Цена Utake на 30.11.2026':'Розничный прайс от 01.11.2026'}</p><button class="primary" data-add="${p.id}">${basketIcon} В корзину</button><h3>Без онлайн оплаты</h3><p>Добавьте товар в корзину и оставьте заявку. Менеджер подтвердит наличие, цену и условия получения.</p><a href="cart.html">Перейти в корзину →</a></div></div><section class="specifications"><h2>Характеристики и комплектация</h2><dl><div><dt>Наименование</dt><dd>${esc(p.name)}</dd></div><div><dt>Категория</dt><dd><a href="${catalogUrl(p.category)}">${esc(p.category)}</a></dd></div><div><dt>Основные данные</dt><dd>${esc(p.spec)}</dd></div><div><dt>Код товара</dt><dd>${esc(p.sku||"—")}</dd></div>${Object.entries(p.attrs).map(([k,v])=>'<div><dt>'+esc(facetLabels[k]||k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl><p class="small"></p></section>`}
const info={delivery:['Самовывоз','с. Быково, ул. Театральная, д. 3, стр. 7, «Ярмарка на Театральной», пав. 45.<br>ТК «ЭСТАКАДА», пав. Ж-6 и Ж-34.'],business:['Для организаций','В комментарии к заявке можно указать компанию и требования к документам. Условия работы с юридическими лицами согласуем с магазином.'],contacts:['Контакты ШОПТУЛС','<a href="mailto:shoptools@yandex.ru">shoptools@yandex.ru</a><br><br><strong>Самовывоз</strong><br>с. Быково, ул. Театральная, д. 3, стр. 7, «Ярмарка на Театральной», пав. 45.<br>ТК «ЭСТАКАДА», пав. Ж-6 и Ж-34.'],success:['Заявка проверена','Демонстрация завершена: данные никуда не отправлялись. После подключения заявка с составом корзины будет поступать менеджеру. Товары остались в корзине для дальнейшей проверки.']};
function showInfo(key){const [title,text]=info[key];$('#info-content').innerHTML=`<h2>${title}</h2><p>${text}</p>`;$('#info-dialog').showModal()}
$('#category-menu').innerHTML=categories.map(c=>`<a href="${catalogUrl(c)}">${c==='Все'?'Весь каталог':esc(c)}<span>→</span></a>`).join('');
$('#catalog-toggle').onclick=()=>{const open=$('#catalog-menu').hidden;$('#catalog-menu').hidden=!open;$('#catalog-toggle').setAttribute('aria-expanded',String(open))};
$('#cart-toggle').onclick=()=>location.href='cart.html';if($('#banner-cart'))$('#banner-cart').onclick=()=>location.href='cart.html';
$('#search').value=query;
$('#search-form').onsubmit=e=>{e.preventDefault();const q=$('#search').value.trim().slice(0,200);location.href='catalog.html'+(q?'?q='+encodeURIComponent(q):'')};
if(page==='catalog'){$('#search').oninput=()=>{currentPage=1;query=$('#search').value.trim().toLocaleLowerCase('ru');renderProducts();updateUrl()};$('#sort').value=sort;$('#sort').onchange=e=>{currentPage=1;sort=e.target.value;renderProducts();updateUrl()};$('#price-min').value=minPrice??'';$('#price-max').value=maxPrice??'';$('#apply-price').onclick=()=>{const min=positive($('#price-min').value),max=positive($('#price-max').value);if(min!==null&&max!==null&&min>max){toast('Минимальная цена больше максимальной');return}currentPage=1;minPrice=min;maxPrice=max;renderProducts();updateUrl()};const reset=()=>location.href='catalog.html';$('#reset').onclick=reset;$('#reset-filters').onclick=reset}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b){if(b.hasAttribute('data-category'))location.href=catalogUrl(b.dataset.category);if(b.hasAttribute('data-add'))add(Number(b.dataset.add));if(b.hasAttribute('data-info'))showInfo(b.dataset.info);if(b.hasAttribute('data-close'))b.closest('dialog').close();if(b.hasAttribute('data-remove')){delete cart[b.dataset.remove];persist()}if(b.hasAttribute('data-qty')){const id=b.dataset.qty,n=(cart[id]||0)+Number(b.dataset.delta);if(n>99){toast('Максимум 99 единиц');return}if(n<=0)delete cart[id];else cart[id]=n;persist()}}if(!e.target.closest('header')){$('#catalog-menu').hidden=true;$('#catalog-toggle').setAttribute('aria-expanded','false')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#catalog-menu').hidden=true;$('#catalog-toggle').setAttribute('aria-expanded','false')}});
const dialog=$('#info-dialog');dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()});
if($('#checkout'))$('#checkout').onsubmit=e=>{e.preventDefault();if(!cartQuantity())return;const f=new FormData(e.target),name=String(f.get('name')).trim(),digits=String(f.get('phone')).replace(/\D/g,'');if(!name||digits.length<10||digits.length>15){toast('Укажите имя и телефон от 10 до 15 цифр');return}e.target.reset();showInfo('success')};
window.addEventListener('storage',e=>{if(e.key==='villartec-cart-v1')location.reload()});
if(page==='product')renderProduct();persist();
