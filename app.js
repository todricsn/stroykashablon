const departments=['Автотовары','Котлы и водонагреватели','Все для строительства','Инструменты','Лампы','Насосное оборудование','Расходные материалы','Садовая техника','Сварочное оборудование','Силовая техника','Климатическая техника','Оригинальные запчасти'];
const categoryIcons = {
  "Весь каталог": "catalog.svg",
  "Автотовары": "avto50.ico",
  "Котлы и водонагреватели": "boiler50.ico",
  "Все для строительства": "stroyka50.ico",
  "Инструменты": "instrument50.ico",
  "Лампы": "lampa50.ico",
  "Насосное оборудование": "nasos50.ico",
  "Расходные материалы": "rashod50.ico",
  "Садовая техника": "sad50.ico",
  "Сварочное оборудование": "svarka50.ico",
  "Силовая техника": "silovaya50.ico",
  "Климатическая техника": "climat50.ico",
  "Оригинальные запчасти": "zapchasti50.ico"
};
function categoryIcon(group){
 const file=categoryIcons[group];
 return file ? '<img class="section-icon" width="28" height="28" alt="" src="assets/category-icons/'+file+'">' : '';
}

const departmentCategories=new Map(departments.map(name=>[name,new Set()]));
const pathsOf=p=>p.paths?.length?p.paths:[['Инструменты',p.category]];
for(const product of products){
 for(const [department,category] of pathsOf(product))departmentCategories.get(department)?.add(category);
}
const categories=['Все',...new Set([...departmentCategories.values()].flatMap(group=>[...group]))];
const brandOf=p=>p.brand||p.attrs?.['Бренд']||(!p.source?'VILLARTEC':'');
const catalogBrands=[...new Set(products.map(brandOf).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function missingPhoto(p){
 const group=pathsOf(p)[0]?.[0];
 return '<span class="no-photo">'+categoryIcon(categoryIcons[group]?group:'Весь каталог')+'<span>Фото пока нет</span></span>';
}
const photo=p=>p.image?'<img loading="lazy" src="'+esc(p.image)+'" alt="'+esc(p.name)+'">':missingPhoto(p);
document.addEventListener('error',event=>{
 const img=event.target;
 if(img.tagName!=='IMG'||img.classList.contains('section-icon'))return;
 const container=img.closest('.product-image,.large-product-image');
 if(!container)return;
 const product=products.find(item=>item.id===Number(container.dataset.photoId));
 if(product)container.innerHTML=missingPhoto(product);
},true);
const homeProductIds = [793219642742, 521602291901, 574209836439, 389286075937, 695032707949, 929441500652];
const featured=[];
const featuredCategories=new Set();
for(const p of products){
 if(p.image&&!featuredCategories.has(p.category)){featured.push(p);featuredCategories.add(p.category)}
 if(featured.length===6)break;
}
const $=s=>document.querySelector(s),money=n=>!(n>0)?'Цена не указана':new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const page=document.body.dataset.page;
const params=new URLSearchParams(location.search);
const pageSize=24;
let extraPages=Math.max(0,Number(history.state?.extraPages)||0);
let lastListKey=null;
let currentPage=Math.max(1,parseInt(params.get('page'),10)||1);
const positive=v=>v!==null&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
const previousCategories={'Газонокосилки Бензиновые':['Газонокосилки','Бензиновая'],'Газонокосилки Электрические':['Газонокосилки','Сетевая'],'Роботы-Газонокосилки':['Газонокосилки','Робот-газонокосилка'],'Мойки':['Мойки высокого давления']};
const redirectedCategory=Object.hasOwn(previousCategories,params.get('category'))?previousCategories[params.get('category')]:null;
if(redirectedCategory){params.set('category',redirectedCategory[0]);if(redirectedCategory[1])params.set('powerType',redirectedCategory[1])}
let active=categories.includes(params.get('category'))?params.get('category'):'Все',query=(params.get('q')||'').slice(0,200).trim().toLocaleLowerCase('ru'),sort=['asc','desc'].includes(params.get('sort'))?params.get('sort'):'popular',minPrice=positive(params.get('min')),maxPrice=positive(params.get('max')),toastTimer;
const department=departments.includes(params.get('department'))?params.get('department'):'';
const matchesPath=p=>pathsOf(p).some(([group,category])=>(!department||group===department)&&(active==='Все'||active===category));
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
const categoryItems=products.filter(matchesPath);
const facetValue=(p,key)=>key==='brand'?brandOf(p):String(p.attrs?.[key]??'');
const uniqueFacetValues=new Map();
for(const p of categoryItems){
 const entries=active==='Все'?[['brand',brandOf(p)]]:[['brand',brandOf(p)],...Object.entries(p.attrs||{})];
 for(const [key,value] of entries){
  if(!value||key==='Бренд'||['__proto__','constructor','prototype'].includes(key))continue;
  if(!uniqueFacetValues.has(key))uniqueFacetValues.set(key,new Set());
  const set=uniqueFacetValues.get(key);
  if(set.size<=100)set.add(String(value));
 }
}
const facets=Object.create(null);
for(const [key,values] of uniqueFacetValues){
 if(values.size>=2&&values.size<=100)facets[key]=key==='brand'?'Бренд':(Object.hasOwn(facetLabels,key)?facetLabels[key]:key);
}
const selected=Object.fromEntries(Object.keys(facets).map(key=>{
 const value=params.get(key);
 return [key,uniqueFacetValues.get(key).has(value)?value:''];
}));
const catalogUrl=(category,group='')=>{
 const param=[];
 if(group)param.push('department='+encodeURIComponent(group));
 if(category&&category!=='Все')param.push('category='+encodeURIComponent(category));
 return 'catalog.html'+(param.length?'?'+param.join('&'):'');
};
const basketIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h2l2.5 12h11l3-9H6M9 20h.01M18 20h.01"/></svg>';
let cart={};
// shortcut: корзина хранится в этом браузере, серверное хранение понадобится для реальных заказов.
try{const saved=JSON.parse(localStorage.getItem('villartec-cart-v1'));if(saved&&typeof saved==='object'&&!Array.isArray(saved))for(const p of products)if(Number.isInteger(saved[p.id])&&saved[p.id]>0&&saved[p.id]<=99)cart[p.id]=saved[p.id]}catch{}
const cartQuantity=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const cartTotal=()=>products.reduce((sum,p)=>sum+p.price*(cart[p.id]||0),0);
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2400)}
function persist(){try{localStorage.setItem('villartec-cart-v1',JSON.stringify(cart))}catch{}$('#cart-count').textContent=cartQuantity();if(page==='cart')renderCart();else renderProducts()}
const comparisonRules=[
 [/цеп[ьи]|цепей/i,[/^(pitch|шаг)/i,/^(gauge|толщина звена|ширина паза)/i,/^(links|количество звеньев)/i]],
 [/газонокос/i,[/^(powerType|тип двигателя|тип питания)/i,/^(width|ширина (кошения|среза|скашивания|захвата))/i,/^(drive|привод|bag)/i]],
 [/дрел|шурупов[её]рт/i,[/^(voltage|(номинальное )?напряжение)/i,/^(максимальный )?крутящий момент/i,/^(diam|диаметр патрона|тип патрона)/i]],
 [/насос|мойк/i,[/^(flow|производительность)/i,/^(pressure|максимальный напор|максимальное давление)/i,/^(watts|мощность)/i]],
 [/св[её]рл/i,[/^(diam|диаметр$|диаметр,)/i,/^тип хвостовика/i,/^(рабочая длина|общая длина)/i]]
];
const commonSpecs=[/^(мощность|watts|voltage|напряжение|powerType)/i,/^(diam|диаметр|size|размер|width|ширина)/i,/^(тип изделия|тип двигателя|material|материал|tool|thread|резьба)/i,/^(model|модель|совместим|length|длина|вес, кг)/i];
function specPriority(category,key){
 const specific=comparisonRules.find(([match])=>match.test(category))?.[1]||[];
 const index=[...specific,...commonSpecs].findIndex(rule=>rule.test(key));
 return index<0?100:index;
}
function comparison(p){
 const entries=Object.entries(p.attrs||{}).filter(([key,value])=>specPriority(p.category,key)<100 && /[а-яa-z0-9]/i.test(String(value)) && String(value).length<65);
 entries.sort(([a],[b])=>specPriority(p.category,a)-specPriority(p.category,b));
 const seen=new Set(),rows=[];
 for(const [key,value] of entries){
  const label=facetLabels[key]||key;
  if(seen.has(label))continue;
  seen.add(label);
  rows.push('<div><dt>'+esc(label)+'</dt><dd>'+esc(String(value).replace(/[, ]+$/,''))+'</dd></div>');
  if(rows.length===3)break;
 }
 return rows.length?'<dl class="card-specs">'+rows.join('')+'</dl>':'';
}
function cards(list){return list.map(p=>`<article class="product-card"><a class="product-image" data-photo-id="${p.id}" href="product.html?id=${p.id}" aria-label="Подробнее о ${esc(p.name)}">${photo(p)}</a><a class="product-title" href="product.html?id=${p.id}">${esc(p.name)}<span>${esc(p.spec)}</span></a>${comparison(p)}<span class="product-category">Код: <b>${esc(p.sku||"—")}</b></span><div class="product-bottom"><span class="price">${money(p.price)}${p.price>0?'<small>/'+esc(p.unit)+'</small>':''}</span><button class="add ${cart[p.id]?'added':''}" data-add="${p.id}" aria-label="Добавить в корзину ${esc(p.name)}">${basketIcon}<span>${cart[p.id]?'В корзине: '+cart[p.id]:'В корзину'}</span></button></div><a class="product-foot" href="product.html?id=${p.id}">Характеристики и описание <span>→</span></a></article>`).join('')}
function filteredProducts(){
 const filters=Object.entries(selected).filter(([,value])=>value);
 const list=categoryItems.filter(p=>{
  if(query&&!`${p.name} ${p.sku} ${brandOf(p)} ${p.category} ${p.spec}`.toLocaleLowerCase('ru').includes(query))return false;
  if(minPrice!==null&&(p.price==null||p.price<minPrice))return false;
  if(maxPrice!==null&&(p.price==null||p.price>maxPrice))return false;
  return filters.every(([key,value])=>facetValue(p,key)===value);
 });
if(sort==='popular')list.sort((a,b)=>Number(Boolean(b.image))-Number(Boolean(a.image)));
else list.sort((a,b)=>sort==='asc'?(a.price??Infinity)-(b.price??Infinity):(b.price??-Infinity)-(a.price??-Infinity));if(query){
 const exact=[],rest=[];
 for(const item of list)(String(item.sku).toLocaleLowerCase('ru')===query?exact:rest).push(item);
 return exact.concat(rest);
}
return list}
function renderProducts(){if(!$('#product-grid'))return;let list=page==='catalog'?filteredProducts():page==='home'?homeProductIds.map(id=>products.find(p=>p.id===id)).filter(Boolean):products.filter(p=>p.id!==Number(params.get('id'))).slice(0,4);const pages=Math.ceil(list.length/pageSize);
if(page==='catalog'){
 const key=JSON.stringify([department,active,query,sort,minPrice,maxPrice,selected,currentPage]);
 if(lastListKey!==null && key!==lastListKey)extraPages=0;
 lastListKey=key;
 currentPage=Math.min(currentPage,pages||1);
 extraPages=Math.min(extraPages,Math.max(0,pages-currentPage));
}
$('#product-grid').innerHTML=cards(page==='catalog'?list.slice((currentPage-1)*pageSize,(currentPage+extraPages)*pageSize):list);if(page==='catalog'){$('#empty').hidden=list.length>0;$('#product-grid').hidden=!list.length;$('#products-title').textContent=query?'Результаты поиска':active==='Все'?(department||'Каталог товаров'):active;$('#result-count').textContent=`Найдено товаров: ${list.length} из ${products.length}`;renderCatalogControls(pages,list.length);
$('#sidebar-categories').innerHTML=categoryNavigation()}}
function categoryNavigation(){
 const link=(name,category,group,current)=>'<a href="'+catalogUrl(category,group)+'"'+(current?' class="active" aria-current="page"':'')+'>'+(name===group||name==='Весь каталог'?categoryIcon(name):'')+esc(name)+'</a>';
 let html=link('Весь каталог','Все','',!department&&active==='Все');
 for(const [group,set] of departmentCategories){
  if(!set.size)continue;
  const opened=group===department||(!department&&set.has(active));
  const children=[...set].filter(c=>c!==group).sort((a,b)=>a.localeCompare(b,'ru'));
  if(!children.length){html+=link(group,'Все',group,group===department);continue}
  html+='<details '+(opened?'open':'')+'><summary>'+categoryIcon(group)+esc(group)+'</summary>'+link('Весь раздел','Все',group,group===department&&active==='Все')+
   children.map(c=>link(c,c,group,opened&&c===active)).join('')+'</details>';
 }
 return html;
}
function renderCatalogControls(pages,total){
 const nav=$('#pagination');
 nav.innerHTML='';
 const remaining=Math.max(0,total-(currentPage+extraPages)*pageSize);
 if(remaining){
  const more=document.createElement('button');
  more.type='button';more.className='load-more';
  more.textContent='Показать ещё '+Math.min(pageSize,remaining);
  more.onclick=()=>{
   const before=document.querySelectorAll('#product-grid article').length;
   extraPages++;
   renderProducts();
   history.replaceState({...history.state,extraPages},'');
   document.querySelectorAll('#product-grid article .product-title')[before]?.focus({preventScroll:true});
  };
  nav.append(more);
 }
 renderFacetControls(total);
}
function updateUrl(){const p=new URLSearchParams();if(department)p.set('department',department);if(active!=='Все')p.set('category',active);if(query)p.set('q',query);if(sort!=='popular')p.set('sort',sort);if(minPrice!==null)p.set('min',minPrice);if(maxPrice!==null)p.set('max',maxPrice);if(currentPage>1)p.set('page',currentPage);for(const k of Object.keys(facets))if(selected[k])p.set(k,selected[k]);history.replaceState({extraPages},'','catalog.html'+(p.size?'?'+p:''))}
function add(id){if(!products.some(p=>p.id===id))return;if((cart[id]||0)>=99){toast('В прототипе можно добавить до 99 единиц');return}cart[id]=(cart[id]||0)+1;persist();toast('Товар добавлен в корзину')}
function renderCart(){$('#cart-body').innerHTML=cartQuantity()?'<div class="cart-table-head"><span>Товар</span><span>Количество и сумма</span></div>'+products.filter(p=>cart[p.id]).map(p=>`<article class="cart-item"><a href="product.html?id=${p.id}">${photo(p)}</a><div><a href="product.html?id=${p.id}"><h3>${esc(p.name)}</h3></a><p class="small">Код: ${esc(p.sku||"—")} · ${money(p.price)}${p.price>0?' / шт.':''}</p><div class="qty"><button data-qty="${p.id}" data-delta="-1" aria-label="Уменьшить количество ${esc(p.name)}">−</button><span>${cart[p.id]}</span><button data-qty="${p.id}" data-delta="1" aria-label="Увеличить количество ${esc(p.name)}">+</button><b>${money(p.price==null?null:p.price*cart[p.id])}</b></div></div><button class="remove" data-remove="${p.id}" aria-label="Удалить ${esc(p.name)}">×</button></article>`).join(''):'<div class="empty"><h2>В корзине пока пусто</h2><p>Откройте каталог и выберите товары.</p><a class="primary" href="catalog.html">Перейти в каталог</a></div>';$('#checkout-area').hidden=!cartQuantity();$('#cart-total').textContent=products.some(p=>cart[p.id]&&!(p.price>0))?'Цена не указана':money(cartTotal())}
function renderProduct(){const id=params.get('id'),p=id!==null&&/^\d+$/.test(id)?products.find(p=>p.id===Number(id)):null;if(!p){$('#product-page').innerHTML='<div class="empty"><h1>Товар не найден</h1><p>Проверьте ссылку или вернитесь к списку товаров.</p><a class="primary" href="catalog.html">Весь каталог</a></div>';return}document.title=p.name+' — ШОПТУЛС';$('#crumb-product').textContent=p.name;$('#product-page').innerHTML=`<h1 class="page-title">${esc(p.name)}</h1><div class="product-meta">Код товара: ${esc(p.sku||"—")}</div><div class="product-page-grid"><div class="large-product-image" data-photo-id="${p.id}">${photo(p)}</div><div class="product-buy"><div class="price">${money(p.price)}${p.price>0?'<small>/'+esc(p.unit)+'</small>':''}</div>${p.price>0?'<p class="small">'+(p.source?'Цена Utake на 30.11.2026':'Розничный прайс от 01.11.2026')+'</p>':''}<button class="primary" data-add="${p.id}">${basketIcon} В корзину</button><button type="button" class="pickup-link" data-info="delivery">Две точки самовывоза <span aria-hidden="true">↗</span></button><h3>Без онлайн-оплаты</h3><p>Добавьте товар в корзину и оставьте заявку. Менеджер подтвердит наличие, цену и условия получения.</p><a href="cart.html">Перейти в корзину →</a></div></div><section class="specifications"><h2>Характеристики и комплектация</h2><dl><div><dt>Наименование</dt><dd>${esc(p.name)}</dd></div><div><dt>Категория</dt><dd><a href="${catalogUrl(p.category)}">${esc(p.category)}</a></dd></div><div><dt>Основные данные</dt><dd>${esc(p.spec)}</dd></div><div><dt>Код товара</dt><dd>${esc(p.sku||"—")}</dd></div>${Object.entries(p.attrs).map(([k,v])=>'<div><dt>'+esc(Object.hasOwn(facetLabels,k)?facetLabels[k]:k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl><p class="small"></p></section>`}
const info={delivery:['Самовывоз','с. Быково, ул. Театральная, д. 3, стр. 7, «Ярмарка на Театральной», пав. 45.<br>ТК «ЭСТАКАДА», пав. Ж-6 и Ж-34.'],business:['Для организаций','В комментарии к заявке можно указать компанию и требования к документам. Условия работы с юридическими лицами согласуем с магазином.'],contacts:['Контакты ШОПТУЛС','<a href="mailto:shoptoolss@yandex.ru">shoptoolss@yandex.ru</a><br><br><strong>Самовывоз</strong><br>с. Быково, ул. Театральная, д. 3, стр. 7, «Ярмарка на Театральной», пав. 45.<br>ТК «ЭСТАКАДА», пав. Ж-6 и Ж-34.'],success:['Заявка проверена','Демонстрация завершена: данные никуда не отправлялись. После подключения заявка с составом корзины будет поступать менеджеру. Товары остались в корзине для дальнейшей проверки.']};
function showInfo(key){const [title,text]=info[key];$('#info-content').innerHTML=`<h2>${title}</h2><p>${text}</p>`;$('#info-dialog').showModal()}
$('#category-menu').innerHTML='<a href="catalog.html">'+categoryIcon('Весь каталог')+'Весь каталог<span>→</span></a>'+departments.filter(group=>departmentCategories.get(group).size).map(group=>'<a href="'+catalogUrl('Все',group)+'">'+categoryIcon(group)+esc(group)+'<span>→</span></a>').join('');
const homeBrands=$('.brands > div');
if(homeBrands)homeBrands.innerHTML=catalogBrands.map(brand=>'<a href="catalog.html?brand='+encodeURIComponent(brand)+'">'+esc(brand)+'</a>').join('');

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
if(page==='product'){
 renderProduct();
 const id=Number(params.get('id'));
 const item=products.find(product=>product.id===id);
 if(item?.source?.startsWith('https://instrument.ru/')){
  fetch('assets/instrument-details/'+(id%128)+'.json').then(response=>{
   if(!response.ok)throw new Error('Description unavailable');
   return response.json();
  }).then(details=>{
   const [description,kit]=details[id]||[];
   const section=document.querySelector('.specifications');
   for(const [label,value] of [['Описание',description],['Комплектация',kit]]){
    if(!value)continue;
    const heading=document.createElement('h3'),paragraph=document.createElement('p');
    heading.textContent=label;paragraph.textContent=value;section.append(heading,paragraph);
   }
  }).catch(()=>{});
 }
}
persist();

if(document.querySelector('#sidebar-featured')){
 const picks=featured.filter(p=>p.image && p.price>0).slice(0,3);
 document.querySelector('#sidebar-featured').innerHTML=picks.map(p=>'<a href="product.html?id='+p.id+'"><span>'+esc(p.name)+'<b>'+money(p.price)+'</b></span>'+photo(p)+'</a>').join('');
}
if(page==='catalog' && document.querySelector('.catalog-mast')){
 const sidebar=document.querySelector('.catalog-sidebar');
 const search=document.getElementById('search-form');
 const toggle=document.querySelector('.filter-toggle');
 const slider=document.querySelector('.price-slider');
 const upper=document.querySelector('#price-max');
 const ceiling=categoryItems.reduce((max,item)=>Math.max(max,item.price||0),0);
 slider.max=Math.max(ceiling,Number(upper.value));
 slider.disabled=ceiling===0;
 slider.value=upper.value||slider.max;
 slider.addEventListener('input',()=>{upper.value=slider.value===slider.max?'':slider.value});
 upper.addEventListener('input',()=>{slider.max=Math.max(ceiling,Number(upper.value));slider.value=upper.value||slider.max});
 const compact=matchMedia('(max-width:900px)');
 function positionSearch(){
  if(compact.matches)document.querySelector('.catalog-layout').prepend(search);
  else sidebar.prepend(search);
 }
 compact.addEventListener('change',positionSearch);
 positionSearch();
 initFilterSheet(compact,sidebar,toggle);
}

if(page==='catalog'){
 document.querySelector('#product-grid').addEventListener('click',event=>{
  if(event.target.closest('a[href^="product.html"]'))history.replaceState({...history.state,extraPages,returnY:scrollY},'');
 });
 if(performance.getEntriesByType('navigation')[0]?.type==='back_forward' && Number.isFinite(history.state?.returnY)){
  requestAnimationFrame(()=>scrollTo(0,history.state.returnY));
 }
}
