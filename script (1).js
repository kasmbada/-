/* ============ البيانات الأولية ============ */
const DEFAULT_CITIES = [
  {id:'c1', name:'دبي', region:'الإمارات', desc:'مدينة العجائب الحديثة، ناطحات سحاب وأسواق ذهب وسط الصحراء.', img:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=500', lat:25.2048, lng:55.2708},
  {id:'c2', name:'إسطنبول', region:'تركيا', desc:'مدينة تجمع بين قارتين، مليئة بالتاريخ والمعالم العثمانية.', img:'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=500', lat:41.0082, lng:28.9784},
  {id:'c3', name:'القاهرة', region:'مصر', desc:'موطن الأهرامات وأقدم الحضارات في العالم.', img:'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?w=500', lat:30.0444, lng:31.2357},
  {id:'c4', name:'مراكش', region:'المغرب', desc:'مدينة حمراء ساحرة بأسواقها التقليدية وحدائقها.', img:'https://images.unsplash.com/photo-1489493887464-892be6d1daae?w=500', lat:31.6295, lng:-7.9811},
  {id:'c5', name:'بترا', region:'الأردن', desc:'المدينة الوردية المنحوتة في الصخر، إحدى عجائب الدنيا السبع.', img:'https://images.unsplash.com/photo-1563177978-6d1d2c9e5b1a?w=500', lat:30.3285, lng:35.4444},
  {id:'c6', name:'مسقط', region:'عُمان', desc:'عاصمة ساحلية هادئة تجمع بين الجبال والبحر.', img:'https://images.unsplash.com/photo-1580835239664-1e56a10e91cf?w=500', lat:23.5880, lng:58.3829}
];

function loadDB(key, fallback){
  const raw = localStorage.getItem(key);
  if(raw) return JSON.parse(raw);
  localStorage.setItem(key, JSON.stringify(fallback));
  return fallback;
}
function saveDB(key, data){ localStorage.setItem(key, JSON.stringify(data)); }

let cities = loadDB('td_cities', DEFAULT_CITIES);
let users  = loadDB('td_users', []);
let guides = loadDB('td_guides', []); // ملفات تعريف المرشدين (معلومات إضافية)
let currentUser = JSON.parse(localStorage.getItem('td_currentUser') || 'null');

/* ============ أدوات مساعدة ============ */
function toast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2200);
}
function uid(){ return 'id'+Date.now()+Math.floor(Math.random()*1000); }

/* ============ التنقل ============ */
function goto(page){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+page).classList.add('active');
  document.querySelectorAll('#mainNav button').forEach(b=>b.classList.remove('active'));
  const navBtn = document.querySelector(`#mainNav button[data-page="${page}"]`);
  if(navBtn) navBtn.classList.add('active');

  if(page==='home') renderHome();
  if(page==='cities') renderCities();
  if(page==='guides') renderGuides();
  if(page==='guideDash') renderGuideDash();
  window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('#mainNav button[data-page]').forEach(btn=>{
  btn.addEventListener('click', ()=>goto(btn.dataset.page));
});

/* ============ المصادقة ============ */
function doRegister(){
  const role = document.querySelector('input[name="regRole"]:checked').value;
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const password = document.getElementById('regPassword').value;

  if(!name || !email || !password){ toast('يرجى تعبئة جميع الحقول'); return; }
  if(users.some(u=>u.email===email)){ toast('هذا البريد مسجل مسبقاً'); return; }

  const newUser = {id:uid(), name, email, password, role};
  users.push(newUser);
  saveDB('td_users', users);

  if(role==='guide'){
    guides.push({
      id: uid(), userId:newUser.id, name, email,
      city:'', specialty:'', experience:'', price:'', phone:'',
      bio:'', languages:'', img:'', images:[], lat:null, lng:null
    });
    saveDB('td_guides', guides);
  }

  toast('تم إنشاء الحساب بنجاح!');
  loginUser(newUser);
}

function doLogin(){
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const user = users.find(u=>u.email===email && u.password===password);
  if(!user){ toast('البريد أو كلمة المرور غير صحيحة'); return; }
  loginUser(user);
}

function loginUser(user){
  currentUser = user;
  localStorage.setItem('td_currentUser', JSON.stringify(user));
  renderUserBox();
  toast('مرحباً ' + user.name + ' 👋');
  goto(user.role==='guide' ? 'guideDash' : 'home');
}

function doResetPassword(){
  const email = document.getElementById('forgotEmail').value.trim().toLowerCase();
  const pass1 = document.getElementById('forgotNewPassword').value;
  const pass2 = document.getElementById('forgotConfirmPassword').value;

  if(!email || !pass1 || !pass2){ toast('يرجى تعبئة جميع الحقول'); return; }
  const idx = users.findIndex(u=>u.email===email);
  if(idx===-1){ toast('لا يوجد حساب بهذا البريد الإلكتروني'); return; }
  if(pass1.length < 4){ toast('كلمة السر قصيرة جداً (4 أحرف على الأقل)'); return; }
  if(pass1 !== pass2){ toast('كلمتا السر غير متطابقتين'); return; }

  users[idx].password = pass1;
  saveDB('td_users', users);
  toast('تم تحديث كلمة السر بنجاح، يمكنك الآن الدخول');
  document.getElementById('forgotEmail').value='';
  document.getElementById('forgotNewPassword').value='';
  document.getElementById('forgotConfirmPassword').value='';
  goto('login');
}

function logout(){
  currentUser = null;
  localStorage.removeItem('td_currentUser');
  renderUserBox();
  toast('تم تسجيل الخروج');
  goto('home');
}

function renderUserBox(){
  const box = document.getElementById('userBox');
  const guideNav = document.getElementById('navGuideDash');
  if(currentUser){
    box.innerHTML = `
      <span>${currentUser.name} <span class="badge-role">${currentUser.role==='guide'?'مرشد':'سائح'}</span></span>
      <button onclick="logout()">خروج</button>`;
    guideNav.style.display = currentUser.role==='guide' ? 'inline-block' : 'none';
  } else {
    box.innerHTML = `<button onclick="goto('login')">تسجيل الدخول</button>`;
    guideNav.style.display = 'none';
  }
}

/* ============ عرض المدن ============ */
function cityCard(city){
  return `
    <div class="card">
      <div class="img" style="background-image:url('${city.img}')"><span>${city.name}</span></div>
      <div class="body">
        <h3>${city.name} <span class="tag">${city.region}</span></h3>
        <p>${city.desc}</p>
      </div>
      <div class="footer">
        <span style="font-size:12px;color:var(--muted)">
          ${guides.filter(g=>g.city===city.name && g.specialty).length} مرشد متاح
        </span>
        <button class="btn small" onclick="goto('guides');document.getElementById('guideCityFilter').value='${city.name}';filterGuides();">عرض المرشدين</button>
      </div>
    </div>`;
}
let citiesMapInstance = null;
function renderCitiesMap(list){
  if(typeof L === 'undefined') return; // مكتبة الخريطة غير متاحة (بدون اتصال إنترنت)
  if(!citiesMapInstance){
    citiesMapInstance = L.map('citiesMap').setView([28, 35], 3);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:'© OpenStreetMap'
    }).addTo(citiesMapInstance);
    citiesMapInstance._cityMarkers = [];
  }
  citiesMapInstance._cityMarkers.forEach(m=>citiesMapInstance.removeLayer(m));
  citiesMapInstance._cityMarkers = list.filter(c=>c.lat && c.lng).map(c=>
    L.marker([c.lat, c.lng]).addTo(citiesMapInstance).bindPopup(`<b>${c.name}</b><br>${c.region}`)
  );
  setTimeout(()=>citiesMapInstance.invalidateSize(), 150);
}
function renderCities(){
  const grid = document.getElementById('citiesGrid');
  const q = (document.getElementById('citySearch').value || '').trim();
  const filtered = cities.filter(c => (c.name+c.region).includes(q));
  grid.innerHTML = filtered.map(cityCard).join('') || `<div class="empty-state">لا توجد نتائج</div>`;
  renderCitiesMap(filtered);
}
document.getElementById('citySearch').addEventListener('input', renderCities);

function renderHome(){
  document.getElementById('homeCitiesGrid').innerHTML = cities.slice(0,3).map(cityCard).join('');
  const topGuides = guides.filter(g=>g.specialty).slice(0,3);
  document.getElementById('homeGuidesGrid').innerHTML = topGuides.length
    ? topGuides.map(guideCard).join('')
    : `<div class="empty-state">لا يوجد مرشدون مسجلون بعد</div>`;
}

/* ============ عرض المرشدين ============ */
function guideCard(g){
  const initial = g.name ? g.name.trim().charAt(0) : '؟';
  const imgStyle = g.img ? `background-image:url('${g.img}')` : `background:linear-gradient(135deg,var(--primary),var(--accent));`;
  return `
    <div class="card">
      <div class="img" style="${imgStyle}"><span>${g.name || 'مرشد سياحي'}</span></div>
      <div class="body">
        <h3>${g.name}${g.city?` <span class="tag">${g.city}</span>`:''}</h3>
        <p>${g.specialty ? '🎯 '+g.specialty : ''}</p>
        <p>${(g.bio||'').slice(0,80)}${g.bio && g.bio.length>80?'...':''}</p>
      </div>
      <div class="footer">
        <span style="font-size:12px;color:var(--muted)">${g.experience? g.experience+' سنوات خبرة':''}</span>
        <button class="btn small" onclick="openGuideModal('${g.id}')">التفاصيل</button>
      </div>
    </div>`;
}
function populateCityFilter(){
  const sel = document.getElementById('guideCityFilter');
  const current = sel.value;
  const cityNames = [...new Set(guides.map(g=>g.city).filter(Boolean))];
  sel.innerHTML = '<option value="">كل المدن</option>' + cityNames.map(c=>`<option value="${c}">${c}</option>`).join('');
  sel.value = current;
}
function filterGuides(){
  const q = (document.getElementById('guideSearch').value || '').trim();
  const cityF = document.getElementById('guideCityFilter').value;
  const filtered = guides.filter(g=>{
    if(!g.specialty && !g.city && !g.bio) return false; // لم يكمل ملفه بعد
    const matchQ = (g.name+g.specialty).includes(q);
    const matchCity = !cityF || g.city===cityF;
    return matchQ && matchCity;
  });
  document.getElementById('guidesGrid').innerHTML = filtered.map(guideCard).join('') || `<div class="empty-state"><div class="icon">🧑‍✈️</div>لا يوجد مرشدون مطابقون</div>`;
}
function renderGuides(){
  populateCityFilter();
  filterGuides();
}
document.getElementById('guideSearch').addEventListener('input', filterGuides);
document.getElementById('guideCityFilter').addEventListener('change', filterGuides);

function openGuideModal(id){
  const g = guides.find(x=>x.id===id);
  if(!g) return;
  const gallery = Array.isArray(g.images) ? g.images : (g.img ? [g.img] : []);
  const hasLocation = g.lat && g.lng;
  document.getElementById('guideModalBody').innerHTML = `
    <button class="close-x" onclick="closeGuideModal()">✕</button>
    <h2>${g.name}</h2>
    <div class="meta-line">
      ${g.city?`<span class="tag">📍 ${g.city}</span>`:''}
      ${g.specialty?`<span class="tag">🎯 ${g.specialty}</span>`:''}
      ${g.experience?`<span class="tag">⭐ ${g.experience} سنوات خبرة</span>`:''}
      ${g.languages?`<span class="tag">🗣 ${g.languages}</span>`:''}
    </div>
    ${gallery.length ? `<div class="gallery-view">${gallery.map(src=>`<img src="${src}">`).join('')}</div>` : ''}
    <p class="desc">${g.bio || 'لا يوجد وصف بعد.'}</p>
    <div class="contact-box">
      📞 ${g.phone || 'غير متوفر'} <br>
      ✉️ ${g.email || 'غير متوفر'} <br>
      💰 السعر التقريبي: ${g.price ? g.price+' / اليوم' : 'غير محدد'}
    </div>
    ${hasLocation ? `<div id="guideDetailMap"></div>` : ''}`;
  document.getElementById('guideModal').classList.add('active');

  if(hasLocation){
    setTimeout(()=>{
      const map = L.map('guideDetailMap', {zoomControl:false, dragging:false, scrollWheelZoom:false}).setView([g.lat, g.lng], 11);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {attribution:'© OpenStreetMap'}).addTo(map);
      L.marker([g.lat, g.lng]).addTo(map);
      setTimeout(()=>map.invalidateSize(), 100);
    }, 50);
  }
}
function closeGuideModal(){ document.getElementById('guideModal').classList.remove('active'); }
document.getElementById('guideModal').addEventListener('click', e=>{
  if(e.target.id==='guideModal') closeGuideModal();
});

/* ============ لوحة تحكم المرشد ============ */
function renderGuideDash(){
  const el = document.getElementById('guideDashContent');
  if(!currentUser || currentUser.role!=='guide'){
    el.innerHTML = `<div class="empty-state"><div class="icon">🔒</div>يجب تسجيل الدخول كمرشد سياحي للوصول لهذه الصفحة.</div>`;
    return;
  }
  let profile = guides.find(g=>g.userId===currentUser.id);
  if(!profile){
    profile = {id:uid(), userId:currentUser.id, name:currentUser.name, email:currentUser.email,
      city:'', specialty:'', experience:'', price:'', phone:'', bio:'', languages:'', img:'', images:[], lat:null, lng:null};
    guides.push(profile);
    saveDB('td_guides', guides);
  }

  el.innerHTML = `
    <div class="form-box" style="max-width:600px;">
      <h2>معلوماتي كمرشد سياحي</h2>
      <div class="form-group">
        <label>الاسم الكامل</label>
        <input type="text" id="gName" value="${profile.name||''}">
      </div>
      <div class="form-group">
        <label>المدينة / المنطقة التي تعمل بها</label>
        <input type="text" id="gCity" list="cityList" value="${profile.city||''}" placeholder="مثال: دبي">
        <datalist id="cityList">${cities.map(c=>`<option value="${c.name}">`).join('')}</datalist>
      </div>
      <div class="form-group">
        <label>التخصص / نوع الجولات</label>
        <input type="text" id="gSpecialty" value="${profile.specialty||''}" placeholder="جولات تاريخية، سفاري، غوص...">
      </div>
      <div class="form-group">
        <label>سنوات الخبرة</label>
        <input type="number" id="gExperience" value="${profile.experience||''}" min="0">
      </div>
      <div class="form-group">
        <label>اللغات التي تتحدثها</label>
        <input type="text" id="gLanguages" value="${profile.languages||''}" placeholder="العربية، الإنجليزية...">
      </div>
      <div class="form-group">
        <label>السعر التقريبي لليوم</label>
        <input type="text" id="gPrice" value="${profile.price||''}" placeholder="مثال: 100$">
      </div>
      <div class="form-group">
        <label>رقم الهاتف / واتساب</label>
        <input type="text" id="gPhone" value="${profile.phone||''}">
      </div>
      <div class="form-group">
        <label>صور شخصية / صور من جولاتك</label>
        <div class="upload-box" onclick="document.getElementById('gImgInput').click()">
          📷 اضغط هنا لاختيار صورة أو أكثر
          <input type="file" id="gImgInput" accept="image/*" multiple onchange="handleGuideImageUpload(event)">
        </div>
        <div class="img-gallery" id="gImgGallery"></div>
      </div>
      <div class="form-group">
        <label>نبذة عنك</label>
        <textarea id="gBio" placeholder="اكتب نبذة عن خبرتك وخدماتك...">${profile.bio||''}</textarea>
      </div>
      <div class="form-group">
        <label>موقعك على الخريطة (اضغط لتحديد المكان بدقة)</label>
        <div id="guideLocationMap"></div>
        <div class="map-hint">انقر في أي مكان على الخريطة لتثبيت موقعك الحالي أو منطقة عملك.</div>
      </div>
      <button class="btn accent" onclick="saveGuideProfile('${profile.id}')">حفظ المعلومات</button>
    </div>

    <div class="form-box" style="max-width:600px;text-align:center;">
      <h2>معاينة ملفك كما يظهر للسياح</h2>
      <div class="grid" style="grid-template-columns:1fr;">${guideCard(profile)}</div>
    </div>
  `;

  // تهيئة معرض الصور
  guideUploadedImages = Array.isArray(profile.images) ? [...profile.images] : (profile.img ? [profile.img] : []);
  renderGuideImgGallery();

  // تهيئة خريطة تحديد الموقع
  guidePickedLatLng = (profile.lat && profile.lng) ? {lat:profile.lat, lng:profile.lng} : null;
  setTimeout(()=>initGuideLocationMap(profile), 50);
}

/* ---- رفع صور المرشد ---- */
let guideUploadedImages = [];
function handleGuideImageUpload(event){
  const files = Array.from(event.target.files || []);
  files.forEach(file=>{
    const reader = new FileReader();
    reader.onload = e=>{
      guideUploadedImages.push(e.target.result);
      renderGuideImgGallery();
    };
    reader.readAsDataURL(file);
  });
  event.target.value = '';
}
function removeGuideImage(idx){
  guideUploadedImages.splice(idx,1);
  renderGuideImgGallery();
}
function renderGuideImgGallery(){
  const box = document.getElementById('gImgGallery');
  if(!box) return;
  box.innerHTML = guideUploadedImages.map((src,i)=>`
    <div class="thumb">
      <img src="${src}">
      <button onclick="removeGuideImage(${i})" title="حذف">✕</button>
    </div>`).join('') || `<span style="font-size:12px;color:var(--muted)">لم تتم إضافة صور بعد</span>`;
}

/* ---- خريطة تحديد موقع المرشد ---- */
let guideLocationMapInstance = null;
let guideLocationMarker = null;
let guidePickedLatLng = null;
function initGuideLocationMap(profile){
  const el = document.getElementById('guideLocationMap');
  if(!el || typeof L === 'undefined') return;
  const startLat = guidePickedLatLng ? guidePickedLatLng.lat : 25.0;
  const startLng = guidePickedLatLng ? guidePickedLatLng.lng : 45.0;

  if(guideLocationMapInstance){ guideLocationMapInstance.remove(); }
  guideLocationMapInstance = L.map('guideLocationMap').setView([startLat, startLng], guidePickedLatLng ? 10 : 3);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {attribution:'© OpenStreetMap'}).addTo(guideLocationMapInstance);

  if(guidePickedLatLng){
    guideLocationMarker = L.marker([guidePickedLatLng.lat, guidePickedLatLng.lng]).addTo(guideLocationMapInstance);
  }

  guideLocationMapInstance.on('click', e=>{
    guidePickedLatLng = {lat:e.latlng.lat, lng:e.latlng.lng};
    if(guideLocationMarker){
      guideLocationMarker.setLatLng(e.latlng);
    } else {
      guideLocationMarker = L.marker(e.latlng).addTo(guideLocationMapInstance);
    }
    toast('تم تحديد موقعك، لا تنسَ الضغط على "حفظ المعلومات"');
  });

  setTimeout(()=>guideLocationMapInstance.invalidateSize(), 150);
}

function saveGuideProfile(id){
  const idx = guides.findIndex(g=>g.id===id);
  if(idx===-1) return;
  guides[idx] = {
    ...guides[idx],
    name: document.getElementById('gName').value.trim(),
    city: document.getElementById('gCity').value.trim(),
    specialty: document.getElementById('gSpecialty').value.trim(),
    experience: document.getElementById('gExperience').value.trim(),
    languages: document.getElementById('gLanguages').value.trim(),
    price: document.getElementById('gPrice').value.trim(),
    phone: document.getElementById('gPhone').value.trim(),
    images: [...guideUploadedImages],
    img: guideUploadedImages[0] || '',
    lat: guidePickedLatLng ? guidePickedLatLng.lat : (guides[idx].lat || null),
    lng: guidePickedLatLng ? guidePickedLatLng.lng : (guides[idx].lng || null),
    bio: document.getElementById('gBio').value.trim()
  };
  saveDB('td_guides', guides);
  toast('تم حفظ معلوماتك بنجاح ✅');
  renderGuideDash();
}

/* ============ التشغيل الأولي ============ */
renderUserBox();
renderHome();
if(currentUser && currentUser.role==='guide'){
  document.getElementById('navGuideDash').style.display='inline-block';
}
