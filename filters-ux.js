/* Category filters, selection chips and the compact-screen dialog. */
function filterResultLabel(n){
 const word=n%10===1 && n%100!==11?'товар':n%10>=2 && n%10<=4 && !(n%100>=12 && n%100<=14)?'товара':'товаров';
 return 'Показать '+n.toLocaleString('ru-RU')+' '+word;
}

function renderFacetControls(total){
 const panel=document.querySelector('#category-filters');
 const sheet=document.querySelector('#filter-sheet');
 const apply=sheet.querySelector('.sheet-apply');
 const pressed=Object.entries(selected).filter(([,value])=>value);
 const chips=pressed.map(([key,value])=>[key,facets[key]+' · '+value]);
 if(minPrice!==null)chips.push(['min','От '+money(minPrice)]);
 if(maxPrice!==null)chips.push(['max','До '+money(maxPrice)]);
 const tray=document.querySelector('#filter-chips');
 tray.hidden=!chips.length;
 tray.innerHTML=chips.map(([key,label])=>'<button type="button" data-filter-remove="'+esc(key)+'" aria-label="Убрать '+esc(label)+'">'+esc(label)+' <span aria-hidden="true">×</span></button>').join('');
 document.querySelector('.filter-toggle').textContent=chips.length?'Фильтры ('+chips.length+')':'Фильтры';
 apply.textContent=filterResultLabel(total??filteredProducts().length);
 const extraOpen=panel.querySelector('details')?.open;
 const focused=document.activeElement?.dataset.facet;
 const order=Object.entries(facets).sort(([a],[b])=>specPriority(active,a)-specPriority(active,b));
 panel.hidden=!order.length;
 function control([key,label]){
  const other=pressed.filter(([k])=>k!==key);
  const domain=other.length?new Set(categoryItems.filter(p=>other.every(([k,v])=>facetValue(p,k)===v)).map(p=>facetValue(p,key)).filter(Boolean)):uniqueFacetValues.get(key);
  const values=[...domain].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}));
  return '<label>'+esc(label)+'<select data-facet="'+esc(key)+'"><option value="">Все</option>'+values.map(v=>'<option '+(selected[key]===v?'selected ':'')+'value="'+esc(v)+'">'+esc(v.replace('.',','))+'</option>').join('')+'</select></label>';
 }
 // Give distinct technical criteria the first slots even when suppliers
 // use different labels for the same measure.
 const firstByRank=new Map();
 for(const entry of order){
  const rank=specPriority(active,entry[0]);
  if(rank<100 && !firstByRank.has(rank))firstByRank.set(rank,entry);
 }
 const priority=[...firstByRank.values()];
 const brandEntry=order.find(([key])=>key==='brand');
 if(brandEntry)priority.push(brandEntry);
 const grouped=[...new Set([...priority,...order])];
 const primary=grouped.slice(0,4);
 const extra=grouped.slice(4);
 panel.innerHTML=primary.map(control).join('')+(extra.length?'<details class="other-facets" '+(extraOpen?'open':'')+'><summary>Все характеристики</summary>'+extra.map(control).join('')+'</details>':'');
 if(focused)panel.querySelector('[data-facet="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true});
 panel.onchange=e=>{selected[e.target.dataset.facet]=e.target.value;currentPage=1;renderProducts();updateUrl()};
}

function initFilterSheet(compact,sidebar,toggle){
 const sheet=document.querySelector('#filter-sheet');
 const results=document.querySelector('#products');
 const tray=document.querySelector('#filter-chips');
 const lower=document.querySelector('#price-min');
 const upper=document.querySelector('#price-max');
 const slider=document.querySelector('.price-slider');
 const apply=sheet.querySelector('.sheet-apply');
 function refresh(){
  currentPage=1;
  renderProducts();
  updateUrl();
 }
 function syncPriceFields(){
  lower.value=minPrice??'';
  upper.value=maxPrice??'';
  upper.dispatchEvent(new Event('input'));
 }
 function place(){
  if(compact.matches)sheet.querySelector('.sheet-body').append(sidebar);
  else{
   if(sheet.open)sheet.close();
   results.before(sidebar);
  }
 }
 place();
 compact.addEventListener('change',place);
 toggle.onclick=()=>{
  sheet.showModal();
  toggle.setAttribute('aria-expanded','true');
  document.body.classList.add('filter-sheet-open');
 };
 sheet.querySelector('[data-sheet-close]').onclick=()=>sheet.close();
 sheet.addEventListener('click',e=>{if(e.target===sheet){const bounds=sheet.getBoundingClientRect();if(e.clientY<bounds.top||e.clientX<bounds.left||e.clientX>bounds.right)sheet.close()}});
 sheet.addEventListener('close',()=>{
  toggle.setAttribute('aria-expanded','false');
  document.body.classList.remove('filter-sheet-open');
  syncPriceFields();
  if(apply.disabled){apply.disabled=false;apply.textContent=filterResultLabel(filteredProducts().length)}
  if(compact.matches)toggle.focus({preventScroll:true});
 });
 function setMobilePrice(){
  if(!sheet.open)return;
  const min=positive(lower.value),max=positive(upper.value);
  const invalid=!lower.validity.valid||!upper.validity.valid||(min!==null&&max!==null&&min>max);
  apply.disabled=invalid;
  if(invalid){apply.textContent='Проверьте диапазон цен';return}
  minPrice=min;maxPrice=max;refresh();
 }
 lower.addEventListener('input',setMobilePrice);
 upper.addEventListener('input',setMobilePrice);
 slider.addEventListener('input',setMobilePrice);
 apply.onclick=()=>sheet.close();
 document.querySelector('#reset-filters').onclick=()=>{
  for(const key of Object.keys(selected))selected[key]='';
  minPrice=maxPrice=null;
  syncPriceFields();
  refresh();
 };
 tray.onclick=e=>{
  const button=e.target.closest('[data-filter-remove]');if(!button)return;
  const key=button.dataset.filterRemove;
  if(key==='min')minPrice=null;
  else if(key==='max')maxPrice=null;
  else selected[key]='';
  syncPriceFields();refresh();
  const next=tray.querySelector('button')||(compact.matches?toggle:document.querySelector('#sort'));
  next.focus({preventScroll:true});
 };
}
