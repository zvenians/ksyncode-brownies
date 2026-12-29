const $=s=>document.querySelector(s),dlg=$('dialog'),bodyEl=$('#body')
const items=[
 ['Classic Fudge',24,'Lapisan atasnya retak tipis, tengahnya padat dengan potongan dark chocolate.'],
 ['Strawberry Cloud',38,'Sponge vanila, krim lembut, dan stroberi segar yang sedikit asam.'],
 ['Salted Caramel',27,'Brownies cokelat dengan karamel mentega dan sejumput garam laut.'],
 ['Choco Ganache',42,'Cake cokelat berlapis ganache dengan serutan cokelat di atasnya.']
]
const money=v=>'Rp'+(v*1000).toLocaleString('id-ID'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const read=k=>JSON.parse(localStorage.getItem('bake1'+k)||'[]')
let cart=read('cart'),fav=read('fav'),orders=read('orders'),filter=0,slideNo=0
function save(){
 for(const [key,value] of Object.entries({cart,fav,orders}))localStorage.setItem('bake1'+key,JSON.stringify(value))
 $('#count').textContent=cart.reduce((a,b)=>a+b.qty,0)
}
function show(title,html){bodyEl.onchange=null;
 $('#title').textContent=title;bodyEl.innerHTML=html
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0;$('.close').focus()
}
function nav(){show('ksyncode',[['Menu','dlg.close();location.hash=\'menu\''],['Cari kue','openSearch()'],['Racik Box','box()'],['Pesananku','historyView()'],['FAQ','dlg.close();location.hash=\'faq\'']].map(([n,a])=>`<button class=line onclick="${a}">${n}</button>`).join(''))}
const slides=[['hero','Classic Fudge'],['extra1','Strawberry Cloud'],['extra0','Racik Box']]
function slide(d){
 slideNo=(slideNo+d+3)%3
 const [src,name]=slides[slideNo]
 $('#mainpic').src=src+'.webp';$('#mainpic').alt=name;$('#caption').textContent=name
}
function featured(){slideNo===2?box():product(slideNo,slideNo)}
function render(f=filter){
 filter=f
 $('#filters').innerHTML=['Semua','Brownies','Cake'].map((n,i)=>`<button class="${i===f?'on':''}" aria-pressed="${i===f}" onclick="render(${i})">${n}</button>`).join('')
 $('#products').innerHTML=items.map(([n,p],i)=>f&&f!==1+i%2?'':`<div class=tile><button onclick="product(${i})"><i><img src=p${i}.webp alt=""></i><h4>${n}</h4>${money(p)} / potong</button><button aria-label="Favorit ${n}" class=like aria-pressed="${fav.includes(i)}" onclick="toggleFav(${i},this)"><svg><use href="#heart"/></svg></button></div>`).join('')
}
function toggleFav(i,btn){fav=fav.includes(i)?fav.filter(x=>x!==i):[...fav,i];save();btn.setAttribute('aria-pressed',fav.includes(i))}
const browse='<button class=primary onclick="dlg.close();location.hash=\'menu\'">Lihat menu</button>'
function list(ids){return ids.map(i=>`<button class="line row" onclick="product(${i})"><img src=p${i}.webp alt="">${items[i][0]}<small>${money(items[i][1])}</small></button>`).join('')}
function favorites(){show('Favorit',fav.length?list(fav):'Ketuk ikon hati di menu untuk menyimpan kue favorit.'+browse)}
function openSearch(){show('Cari kue','<input type=search aria-label="Cari kue" placeholder="Coba cokelat atau stroberi" oninput="results(this.value)"><div id=results></div>');results('');$('input').focus()}
function results(q){$('#results').innerHTML=list([0,1,2,3].filter(i=>(items[i].join(' ')+(i%2?' cake':' brownies')).toLowerCase().includes(q.trim().toLowerCase())))||'Belum ketemu. Coba nama rasa lain.'}
const note='<small>Mengandung gandum, telur, susu. Dapur juga mengolah kedelai dan kacang.</small><label>Kartu ucapan gratis<textarea id=note maxlength=120 rows=2 placeholder="Opsional, maksimal 120 karakter"></textarea></label>'
function product(i,v=0){
 const [name,p,desc]=items[i],cake=i%2
 const sizes=cake?['1 potong','Utuh 15 cm (6–8 porsi)','Utuh 20 cm (10–12 porsi)']:['1 potong','Box isi 4','Box isi 8']
 const prices=cake?[p,p*7,p*10]:[p,p*4,p*8]
 show(name,`<img class=wide src=p${i}.webp alt="${name}"><p>${desc}</p><label>Ukuran<select id=size>${sizes.map((x,j)=>`<option value=${j}>${x} · ${money(prices[j])}</option>`).join('')}</select></label>${cake?'<label>Tambahan<select id=candle><option value=0>Tanpa lilin</option><option value=5>Lilin ulang tahun (+Rp5.000)</option></select></label>':''}${note}<small id=lead></small><button class=primary id=add></button>`)
 $('#size').value=v
 function update(){
 let j=+$('#size').value,c=+($('#candle')?.value||0),price=prices[j]+c,days=cake&&j?2:1
 $('#lead').textContent='Pesan minimal H−'+days
 $('#add').textContent='Tambah · '+money(price)
 $('#add').onclick=()=>add({name,variant:sizes[j]+(c?' + lilin':''),price,days})
 }
 bodyEl.onchange=update;update()
}
function box(){
 show('Racik box',`<img class=wide src=extra0.webp alt="Contoh box"><label>Isi box<select id=capacity><option value=4>4 potong</option><option value=8>8 potong</option></select></label><div id=flavors></div><p id=remaining aria-live=polite></p>${note}<button class=primary id=add></button>`)
 let a=[2,2]
 function update(){
 const left=+$('#capacity').value-a[0]-a[1],price=a[0]*24+a[1]*27
 $('#flavors').innerHTML=a.map((n,i)=>`<div class="line row"><div><b>${items[i*2][0]}</b><small>${money(items[i*2][1])}</small></div><div class=step><button aria-label="Kurangi ${items[i*2][0]}" ${n?'':'disabled'}>−</button>${n}<button aria-label="Tambah ${items[i*2][0]}" ${left?'':'disabled'}>+</button></div></div>`).join('')
 document.querySelectorAll('.step button').forEach((b,i)=>b.onclick=()=>{a[Math.floor(i/2)]+=i%2?1:-1;update()})
 $('#remaining').textContent=left?'Pilih '+left+' potong lagi.':'Box penuh. Kurangi satu rasa untuk menambah yang lain.'
 $('#add').disabled=!!left;$('#add').textContent='Tambah · '+money(price)
 $('#add').onclick=()=>add({name:'Mix Box',variant:a[0]+' Classic Fudge + '+a[1]+' Salted Caramel',price,days:1})
 }
 $("#capacity").onchange=()=>{a=[1,1].map(()=>+$('#capacity').value/2);update()};update()
}
function add(item){cart.push({...item,msg:$('#note').value.trim(),qty:1});save();cartView()}
function total(){return cart.reduce((s,x)=>s+x.qty*x.price,0)}
function lines(arr,edit=false){return arr.map((x,i)=>`<div class="line row"><div><b>${edit?'':x.qty+' × '}${esc(x.name)}</b><small>${esc(x.variant)}</small>${x.msg?'<small>“'+esc(x.msg)+'”</small>':''}${money(x.price*x.qty)}</div>${edit?`<div class=step><button aria-label="Kurangi ${esc(x.name)}" onclick="adjust(${i},-1)">−</button>${x.qty}<button aria-label="Tambah ${esc(x.name)}" onclick="adjust(${i},1)">+</button></div>`:''}</div>`).join('')}
function adjust(i,d){cart[i].qty+=d;if(!cart[i].qty)cart.splice(i,1);save();cartView()}
function cartView(){show('Keranjang',cart.length?lines(cart,true)+`<p class=row>Subtotal <b>${money(total())}</b></p><button class=primary onclick="checkout()">Lanjut checkout</button>${browse}`:'Belum ada kue di keranjang.'+browse)}
const day=n=>new Date(Date.now()+(n*24+8)*3600000).toISOString().slice(0,10)
function checkout(){
 const min=day(Math.max(...cart.map(x=>x.days)))
 show('Checkout',`<form><div class=notice>Simulasi portofolio. Gunakan data contoh. Tidak ada pembayaran atau pengiriman sungguhan.</div>
 <label>Nama penerima<input required maxlength=50 pattern=".*\\S.*" name=recipient></label>
 <label>Pengambilan<select name=zone>${['Ambil di Balikpapan Kota','Antar · Balikpapan Kota','Antar · Balikpapan Selatan','Antar · Balikpapan Tengah','Antar · Balikpapan Utara','Antar · Balikpapan Barat','Antar · Balikpapan Timur'].map((n,i)=>`<option value=${[0,15,15,15,20,25,30][i]}>${n}</option>`).join('')}</select></label>
 <label hidden id=address>Alamat penerima<input name=street maxlength=150 pattern=".*\\S.*"></label>
 <label>Tanggal<input type=date name=date required min=${min} value=${min} max=${day(30)}></label>
 <label>Jam (WITA)<select name=slot><option>09.00–12.00</option><option>12.00–15.00</option><option>15.00–18.00</option></select></label>
 <details><summary>Rincian kue · ${money(total())}</summary>${lines(cart)}</details><p id=fee></p>
 <button class=primary id=submit></button></form><button class=line onclick="cartView()">Kembali ke keranjang</button>`)
 const f=$('form')
 function update(){const fee=+f.zone.value;$('#address').hidden=!fee;f.street.required=!!fee;$('#fee').textContent='Ongkir '+money(fee);$('#submit').textContent='Simulasikan pesanan · '+money(total()+fee)}
 bodyEl.onchange=update;update()
 f.onsubmit=e=>{e.preventDefault();if(!cart.length)return
 orders.unshift({id:Date.now().toString(36).toUpperCase(),items:cart,amount:total()+Number(f.zone.value),delivery:f.zone.selectedOptions[0].textContent,date:f.date.value,slot:f.slot.value});cart=[];save();historyView()}
}
function historyView(){
 show('Pesananku',orders.length?'<small>Riwayat simulasi di perangkat ini. Nama dan alamat tidak disimpan.</small>'+orders.map((o,i)=>`<section class=line><b>#${o.id} · ${o.cancel?'Dibatalkan':'Simulasi berhasil'}</b><p>${esc(o.delivery)}<br>${esc(o.date)} · ${esc(o.slot)} WITA</p><details><summary>Total ${money(o.amount)} termasuk ongkir</summary>${lines(o.items)}</details><div class=row><button class=line onclick="repeatOrder(${i})">Pesan lagi</button>${o.cancel?'':`<button class=line onclick="cancelOrder(${i})">Batalkan</button>`}</div></section>`).join('')+'<button class=line onclick="clearOrders()">Hapus riwayat</button>':'Belum ada pesanan.'+browse)
}
function repeatOrder(i){cart.push(...structuredClone(orders[i].items));save();cartView()}
function cancelOrder(i){if(confirm('Batalkan simulasi ini?')){orders[i].cancel=true;save();historyView()}}
function clearOrders(){if(confirm('Hapus semua riwayat simulasi?')){orders=[];save();historyView()}}
save();render()
