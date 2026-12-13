const $ = s => document.querySelector(s)
const main=$('main'), dialog=$('dialog')
const paths={
 catalog:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 compare:'M5 20V10m7 10V4m7 16V7',
 calculator:'M5 2h14v20H5z M8 6h8v3H8z M9 13h.5m5 0h.5M9 17h.5m5 0h.5',
 checklist:'M8 5H4v17h16V5h-4M8 3h8v4H8z M8 14l3 3 5-6',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6',
 arrow:'M3 12h17m-6-6 6 6-6 6',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
 fuel:'M3 21V3h11v18M1 21h15M3 10h11m0 4h2q2 0 2 2v2a2 2 0 0 0 4 0V8l-4-4',
 gear:'M5 5v14m7-14v14m7-14v7H5M3 5h4m3 0h4m3 0h4M3 19h4m3 0h4',
 car:'M2 17v-6l3-6h14l3 6v6zM3 11h18M5 17v2m14-2v2M6 14h1m10 0h1',
 done:'M4 13l5 5L21 5'
}
const icon=(name,size=19)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='compare'?2.8:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
const rub=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽'
const price=c=>rub(c.price*1000)
const quick=c=>c.litres*100+40000
const photo=(c,extra='')=>`<div class="photo" style="--pos:${c.id%2*100}% ${Math.floor(c.id/2)*50}%">${extra}</div>`
const options=(id,exclude=[])=>cars.map(c=>`<option value="${c.id}" ${c.id===id?'selected':exclude.includes(c.id)?'disabled':''}>${c.name}</option>`).join('')
const pages={catalog:'Каталог',compare:'Сравнение',calculator:'Калькулятор',checklist:'Чек-лист'}
function read(key){
 try{return JSON.parse(localStorage.getItem('carpick-'+key))||[]}catch{return []}
}
function save(key,value){
 try{localStorage.setItem('carpick-'+key,JSON.stringify(value))}catch{}
}
let selected=read('compare'), answers=read('check'), timer, page
function nav(){
 $('nav').innerHTML=Object.entries(pages).map(([k,v])=>`<a href="#${k}" class="${k===page?'active':''}">${icon(k)}${v}${k==='compare'&&selected.length?'<span class="badge">'+selected.length+'</span>':''}</a>`).join('')
}
function notify(msg){
 clearTimeout(timer)
 $('#toast').innerHTML=msg+' · <a href="#compare">К сравнению →</a>'
 timer=setTimeout(()=>$('#toast').textContent='',3200)
}
const filters={q:'',body:'',gear:'',limit:'',sort:''}
function catalog(){
 const filter=(key,title)=>`<select name="${key}" aria-label="${title}"><option value="">${title}</option>${[...new Set(cars.map(c=>c[key]))].map(v=>'<option>'+v+'</option>').join('')}</select>`
 main.innerHTML=`<div class="row title"><h1>Каталог автомобилей</h1><select aria-label="Сортировка" name="sort"><option value="">По умолчанию</option><option value="low">Сначала дешевле</option><option value="high">Сначала дороже</option><option value="year">Сначала новее</option></select></div>
 <p>Выберите до трёх моделей для сравнения характеристик и расходов.</p>
 <div class="tools"><label class="search">${icon('search')}<input type="search" name="q" aria-label="Поиск" placeholder="Марка или модель"></label>
 ${filter('body','Все кузова')}${filter('gear','Все коробки')}
 <select name="limit" aria-label="Бюджет"><option value="">Любая цена</option>${[5,6,7,8,10].map(n=>`<option value="${n*1000}">До ${n} млн ₽</option>`).join('')}</select>
 <button class="link">${icon('reset',17)}Сбросить</button></div><div class="grid"></div>`
 for(const key in filters){
  const el=$('[name='+key+']')
  el.value=filters[key]
  el.oninput=()=>{filters[key]=el.value; renderCars()}
 }
 $('.tools button').onclick=()=>{for(const key in filters)filters[key]='';catalog()}
 renderCars()
}
function renderCars(){
 const {q,body,gear,limit,sort}=filters
 const norm=s=>s.toLowerCase().replace(/[-\s]/g,'')
 const list=cars.filter(c=>norm(c.name).includes(norm(q))&&(!body||body===c.body)&&(!gear||gear===c.gear)&&(!limit||c.price<=+limit))
 if(sort)list.sort((a,b)=>sort==='year'?b.year-a.year:sort==='low'?a.price-b.price:b.price-a.price)
 $('.grid').innerHTML=list.map(c=>{
  const on=selected.includes(c.id)
  const title=on?'Убрать из сравнения':'Добавить к сравнению'
  const toggle=`<button title="${title}" aria-label="${title} · ${c.name}" aria-pressed="${on}" class="${on?'selected':''}" onclick="toggleCar(${c.id})">${icon(on?'done':'compare',22)}</button>`
  return `<article>${photo(c,toggle)}<div class="info"><div class="row"><h2>${c.name}</h2><small>${c.year}</small></div>
  <div class="meta"><span>${icon('car',16)}${c.body}</span><span>${icon('gear',16)}${c.gear}</span><span>${icon('fuel',16)}${c.type}</span></div>
  <div class="row price">${price(c)}<button class="link" onclick="details(${c.id})">Подробнее ${icon('arrow',17)}</button></div></div></article>`
 }).join('')||'<p>Ничего не найдено. Измените фильтры или нажмите «Сбросить».</p>'
}
function toggleCar(id){
 const on=selected.includes(id)
 if(!on&&selected.length===3)return notify('Уже выбраны три модели')
 selected=on?selected.filter(v=>v!==id):[...selected,id]
 save('compare',selected);nav();renderCars()
 notify(on?'Модель убрана':'Добавлено · '+selected.length+' из 3')
}
function details(id){
 const c=cars[id]
 dialog.innerHTML=photo(c,'<button class="round" aria-label="Закрыть" onclick="dialog.close()">✕</button>')+`<div class="info"><h2>${c.name} · ${c.year}</h2>
 <p>${price(c)} · ${c.type} · ${c.fuel} л/100 км</p>
 <h3>Плюсы</h3>${c.plus}<h3>Минусы</h3>${c.minus}
 <h3>На что обратить внимание</h3>${c.check}.<p>Передние колодки ≈ ${rub(c.parts*1000)}</p>
 <a href="#calculator/${id}" class="action primary">Рассчитать расходы ${icon('arrow')}</a></div>`
 dialog.showModal()
}
dialog.onclick=e=>{if(e.target===dialog&&e.target.getBoundingClientRect().top>e.clientY)dialog.close()}
function compare(){
 const list=selected.map(id=>cars[id])
 const rows=[['Модель',c=>photo(c)+c.name],['Год',c=>c.year],['Цена',price],['Кузов',c=>c.body],['Коробка',c=>c.gear],['Тип двигателя',c=>c.type],['Расход, л/100 км',c=>c.fuel],['Быстрый расчёт',c=>`<a class="link" href="#calculator/${c.id}">${rub(quick(c))} →</a>`],['Передние колодки',c=>rub(c.parts*1000)],['Плюсы',c=>c.plus],['Минусы',c=>c.minus],['Что проверить',c=>c.check]]
 main.innerHTML=`<h1>Сравнение моделей</h1><p>Выберите два или три автомобиля. Нажмите на сумму быстрого расчёта, чтобы открыть калькулятор.</p>
 <div class="panel"><div class="grid slots">${[0,1,2].map(i=>`<select aria-label="Автомобиль ${i+1}"><option value="">Выбрать модель</option>${options(selected[i],selected)}</select>`).join('')}</div>
 ${list.length<2?'<p>Для сравнения выберите ещё '+(2-list.length)+' авто.</p>':'<div class="scroll"><table>'+rows.map(([name,fn])=>'<tr><th>'+name+'</th>'+list.map(c=>'<td>'+fn(c)+'</td>').join('')+'</tr>').join('')+'</table></div>'}
 <button class="link">Очистить сравнение</button></div>`
 const update=ids=>{selected=ids;save('compare',ids);nav();compare()}
 $('.slots').onchange=()=>update([...document.querySelectorAll('.slots select')].filter(e=>e.value!=='').map(e=>+e.value))
 $('.panel button').onclick=()=>update([])
}

let expanded=false
function calculator(){
 const c=cars[Number(location.hash.split('/')[1])]||cars[0]
 const fields=[['Расход, л/100 км',c.fuel],['Цена литра, ₽',100],['Пробег за месяц, км',1000],['ТО за год, ₽',40000],['Страховка за год, ₽',30000],['Налог за год, ₽',20000],['Шины за год, ₽',15000],['Цена автомобиля, ₽',c.price*1000],['Срок, лет',3]]
 main.innerHTML=`<h1>Стоимость владения</h1><div class="split"><div class="panel">
 <label>Автомобиль<select id="model">${options(c.id)}</select></label>
 <div class="tabs"><button class="${expanded?'':'primary'}">Быстрый</button><button class="${expanded?'primary':''}">Подробный</button></div>
 ${expanded?'<div class="fields">'+fields.map(([title,value],i)=>`<label>${title}<input type="number" step="${i===8?1:'any'}" min="${[2,8].includes(i)?1:0}" max="${i===8?10:1e9}" value="${value}" required></label>`).join('')+'</div><p>Амортизация составляет 10% от начальной цены ежегодно. Срок от 1 до 10 лет.</p>':
 '<p>Условная заправка и одно годовое ТО. Для оценки с учётом пробега и других расходов выберите подробный режим.</p>'}
 </div><div class="panel">${photo(c)}<h3>${c.name}</h3><div id="result" aria-live="polite"></div></div></div>`
 $('#model').onchange=e=>location.hash='calculator/'+e.target.value
 document.querySelectorAll('.tabs button').forEach((b,i)=>b.onclick=()=>{expanded=!!i;calculator()})
 const result=$('#result')
 if(!expanded){
  result.innerHTML=`<p>${c.litres} л × 100 ₽/л + 40 000 ₽ за ТО</p><div class="total">${rub(quick(c))}</div>`
  return
 }
 function calculate(){
  const inputs=[...document.querySelectorAll('.fields input')]
  if(inputs.some(el=>!el.validity.valid)){
   result.textContent='Проверьте выделенные поля. Пробег должен быть от 1 км, срок от 1 до 10 полных лет, остальные значения от нуля.'
   return
  }
  const [fuel,cost,km,to,insurance,tax,tyres,car,years]=inputs.map(el=>el.valueAsNumber)
  const monthly=fuel/100*km*cost+(to+insurance+tax+tyres+car*.1)/12
  result.innerHTML=`<div class="total">${rub(monthly)} / мес.</div><p>За год · ${rub(monthly*12)}</p><p>На километр · ${rub(monthly/km)}</p><p>За весь срок · ${rub(monthly*12*years)}</p>`
 }
 $('.fields').oninput=calculate
 calculate()
}
const questions=[
 'VIN на кузове совпадает с документами?', 'Продавец подтвердил право на продажу?', 'Проверили отсутствие ограничений и залога?', 'Пробег согласуется с историей обслуживания?', 'Есть подтверждение последнего ТО?', 'Кузов без следов серьёзного ремонта и коррозии?', 'Стёкла и оптика целы?', 'Двигатель запускается без посторонних шумов?', 'Нет следов утечек масла и других жидкостей?', 'Коробка работает плавно?', 'Подвеска без стуков?', 'Электрика исправна, на панели нет ошибок?', 'На тест-драйве машина тормозит ровно и держит курс?'
]
function checklist(){
 main.innerHTML=`<h1>Чек-лист осмотра</h1><p>Отмечайте результаты проверки одной машины. Перед следующим осмотром сбросьте ответы.</p><div class="panel">
 <progress max="13"></progress><h2 aria-live="polite"></h2>
 ${questions.map((q,i)=>`<div class="row question"><span>${i+1}. ${q}</span><div class="row">${['Да','Нет'].map(v=>`<label><input type="radio" name="q${i}" value="${v}" ${answers[i]===v?'checked':''}>${v}</label>`).join('')}</div></div>`).join('')}
 <div class="tabs"><button class="primary" onclick="window.print()">Распечатать</button><button id="clear">Сбросить ответы</button></div><p>Результат основан на ваших отметках. Перед покупкой проведите независимую диагностику.</p></div>`
 function verdict(){
  const n=answers.filter(Boolean).length, bad=answers.filter(v=>v==='Нет').length
  $('progress').value=n
  $('.panel h2').textContent=n+' из 13 · '+(bad?'Требуют проверки: '+bad:n===13?'По списку замечаний нет':'Осмотр не завершён')
 }
 $('.panel').onchange=e=>{answers[+e.target.name.slice(1)]=e.target.value;save('check',answers);verdict()}
 $('#clear').onclick=()=>{if(confirm('Удалить все отметки осмотра?')){answers=[];save('check',[]);checklist()}}
 verdict()
}
function route(){
 dialog.close()
 $('#toast').textContent=''
 const key=location.hash.slice(1).split('/')[0]
 page=Object.hasOwn(pages,key)?key:'catalog'
 document.title=pages[page]+' · CarPick'
 nav()
 const render={catalog,compare,calculator,checklist}
 render[page]()
 window.scrollTo(0,0)
}
window.onhashchange=route
route()
if(location.protocol==='file:')document.querySelectorAll('a[href="guide.html"]').forEach(a=>a.href='https://vlad2mosh.github.io/project/guide.html')
