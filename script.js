/* =============================================
   YKS Music — SPA Platform Engine v2.0
   ============================================= */
(function(){
'use strict';

const ADMIN_CODE='17102011Yarkusik';
const K={users:'yks_u',tracks:'yks_t',session:'yks_s'};
const GRADS=['linear-gradient(135deg,#667eea,#764ba2)','linear-gradient(135deg,#f093fb,#f5576c)','linear-gradient(135deg,#4facfe,#00f2fe)','linear-gradient(135deg,#43e97b,#38f9d7)','linear-gradient(135deg,#fa709a,#fee140)','linear-gradient(135deg,#a18cd1,#fbc2eb)','linear-gradient(135deg,#ffecd2,#fcb69f)','linear-gradient(135deg,#ff9a9e,#fad0c4)'];
const BOT_NAMES=['xDarkAngelx','NeonVibe','YKS_Fan2007','Кибер_Рэпер','EmoQueen','Бас_Гитарист','Панк_Рокер','Тёмный_Призрак','Неоновая_Звезда','Рэп_Мастер','Волчара','Музыка_Души','БитМейкер','RockStar_YKS','Лунный_Свет','Огненный_Дракон','Электро_Диджей','Мелодия_Ночи','Фанат_ЯрКу','Музыкальный_Маньяк'];
const BOT_COMMENTS=['ЯрКуСиК, это разрыв! 🔥','YKS рулит! Лучший на сцене!','Поставил на репит, не могу остановиться','Этот бит сносит крышу!','Когда выход трека? Жду!','ЯрКуСиК — король рэпа! 🔥🔥🔥','Лучший артист нашего поколения','Эта мелодия преследует меня (в хорошем смысле)','YKS FOREVER! Навсегда в сердце','Неоновый пурпур зашёл на ура','Эмо-рок в чистом виде!','Кибер-пурпур — трек года!','Спасибо ЯрКуСиК за музыку!','Кто слушает в 3 часа ночи? Я. 🔥','Предыдущий трек был хорош, этот ещё лучше!','ЯрКуСиК, ты слышишь этот крик толпы?','Жизнь — это повод сойти с ума!','Поставил 10 раз подряд, не судите','Лучший сингл этого лета','Неоновые слёзы — это шедевр','YKS — это не просто группа, это движение','Слушаю каждое утро, Never gets old 🔥','Этот трек — моя терапия','Когда будет клип? Нужен клип!','ЯрКуСиК если читаешь это — ты лучший!'];

let S={user:null,page:'home',adminAuth:false,uploadType:'single'};
const audio=document.getElementById('audioElement');
let qIdx=-1,queue=[],playing=false,shuffleOn=false,repeatMode=0;

const $=s=>document.querySelector(s);
const $$=s=>document.querySelectorAll(s);
const $id=s=>document.getElementById(s);

// ── Storage ──
function load(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch{return[]}}
function save(k,d){localStorage.setItem(k,JSON.stringify(d))}
function loadS(){try{return JSON.parse(localStorage.getItem(K.session))}catch{return null}}
function saveS(u){localStorage.setItem(K.session,JSON.stringify(u))}
function clearS(){localStorage.removeItem(K.session)}
function genId(){return Date.now().toString(36)+Math.random().toString(36).substr(2,9)}
function isRU(s){return /[а-яёА-ЯЁ]/.test(s)&&!/^[a-zA-Z]/.test(s)}
function esc(t){const d=document.createElement('div');d.textContent=t;return d.innerHTML}
function fTime(s){if(!s||isNaN(s))return'0:00';const m=Math.floor(s/60),sec=Math.floor(s%60);return m+':'+(sec<10?'0':'')+sec}
function fPlays(n){if(n>=1e6)return(n/1e6).toFixed(1)+'M';if(n>=1e3)return(n/1e3).toFixed(1)+'K';return n.toString()}
function hashS(s){let h=0;for(let i=0;i<s.length;i++){h=((h<<5)-h)+s.charCodeAt(i);h|=0}return h}
function coverStyle(url,id){if(url)return`background-image:url('${esc(url)}');background-size:cover;background-position:center`;return`background:${GRADS[Math.abs(hashS(id||'0'))%GRADS.length]}`}
function initials(n){if(!n)return'?';const p=n.split(/\s+/);return p.length>=2?(p[0][0]+p[1][0]).toUpperCase():n.substring(0,2).toUpperCase()}

// ── Toast ──
function toast(msg,type='info'){
  const icons={success:'fa-check-circle',error:'fa-exclamation-circle',info:'fa-info-circle'};
  const el=document.createElement('div');el.className='toast '+type;
  el.innerHTML=`<i class="fas ${icons[type]||icons.info}"></i><span>${esc(msg)}</span>`;
  $id('toastContainer').appendChild(el);
  setTimeout(()=>{el.style.opacity='0';el.style.transform='translateX(40px)';el.style.transition='all .3s ease';setTimeout(()=>el.remove(),300)},3500);
}

// ── Initialize Data ──
function initData(){
  let users=load(K.users);
  // Superadmin
  if(!users.find(u=>u.id==='admin-yks')){
    users.push({id:'admin-yks',username:'ЯрКуСиК',email:'yarkusik@yks.com',password:ADMIN_CODE,isRussian:true,status:'active',isVerified:true,isPremium:true,role:'admin',avatarUrl:'',bannerUrl:'',followers:[],following:[],joinDate:'2021-01-01'});
    save(K.users,users);
  }
  // Ensure superadmin has premium + followers array
  let ai=users.findIndex(u=>u.id==='admin-yks');
  if(ai!==-1){
    if(!users[ai].isPremium)users[ai].isPremium=true;
    if(!users[ai].followers)users[ai].followers=[];
    if(!users[ai].following)users[ai].following=[];
    save(K.users,users);
  }
  // Default tracks
  let tracks=load(K.tracks);
  if(!tracks.some(t=>t.userId==='admin-yks')){
    [{t:'Последняя любовь',g:'Эмо-рок',p:15420},{t:'Жизнь — это повод сойти с ума',g:'Рэп-рок',p:12380},{t:'Кибер-пурпур',g:'Электро-панк',p:9850},{t:'YKS FOREVER',g:'Эмо-рок',p:21100}].forEach((d,i)=>{
      tracks.push({id:'def-'+(i+1),title:d.t,artist:'ЯрКуСиК',genre:d.g,type:i%2===0?'single':'album',audioUrl:'',coverUrl:'',status:'approved',userId:'admin-yks',plays:d.p,likes:Math.floor(d.p*0.1),comments:[],reactions:{fire:Math.floor(Math.random()*50),boom:Math.floor(Math.random()*30),heart:Math.floor(Math.random()*80),crown:Math.floor(Math.random()*20)},createdAt:`2024-0${i+1}-15`});
    });
    save(K.tracks,tracks);
  }
  // Ensure all tracks have new fields
  let changed=false;
  tracks.forEach(t=>{
    if(!t.comments){t.comments=[];changed=true}
    if(!t.reactions){t.reactions={fire:0,boom:0,heart:0,crown:0};changed=true}
    if(t.likes===undefined){t.likes=0;changed=true}
  });
  if(changed)save(K.tracks,tracks);
}

// ── Auth ──
function switchAuthTab(tab){
  $$('.auth-tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===tab));
  $$('#loginForm')[0].classList.toggle('active',tab==='login');
  $$('#registerForm')[0].classList.toggle('active',tab==='register');
  $$('.auth-error').forEach(e=>e.classList.remove('show'));
}
function authErr(id,msg){const el=$id(id);el.textContent=msg;el.classList.add('show')}

function handleLogin(e){
  e.preventDefault();
  const email=$id('loginEmail').value.trim(),pw=$id('loginPassword').value;
  const users=load(K.users);
  const user=users.find(u=>u.email===email&&u.password===pw);
  if(!user){authErr('loginError','Неверный email или пароль');return}
  if(user.status==='pending'){authErr('loginError','Аккаунт ожидает одобрения модератором');return}
  if(user.status==='blocked'){authErr('loginError','Аккаунт заблокирован');return}
  S.user=user;saveS(user);enterApp();toast(`Добро пожаловать, ${user.username}!`,'success');
}

function handleRegister(e){
  e.preventDefault();
  const username=$id('regUsername').value.trim(),email=$id('regEmail').value.trim(),pw=$id('regPassword').value;
  if(username.length<2){authErr('registerError','Никнейм: минимум 2 символа');return}
  if(pw.length<4){authErr('registerError','Пароль: минимум 4 символа');return}
  const users=load(K.users);
  if(users.find(u=>u.email===email)){authErr('registerError','Email уже зарегистрирован');return}
  if(users.find(u=>u.username.toLowerCase()===username.toLowerCase())){authErr('registerError','Никнейм занят');return}
  const ru=isRU(username);
  const nu={id:genId(),username,email,password:pw,isRussian:ru,status:ru?'active':'pending',isVerified:false,isPremium:false,role:'user',avatarUrl:'',bannerUrl:'',followers:[],following:[],joinDate:new Date().toISOString().split('T')[0]};
  users.push(nu);save(K.users,users);
  if(!ru){toast('Аккаунт создан! Ожидает одобрения модератором.','info');$('#registerForm').reset();switchAuthTab('login')}
  else{S.user=nu;saveS(nu);enterApp();toast(`Добро пожаловать, ${username}!`,'success')}
}

function logout(){
  S.user=null;S.adminAuth=false;clearS();audio.pause();playing=false;qIdx=-1;queue=[];
  $id('authOverlay').classList.remove('hidden');$id('app').classList.remove('active');
  updatePlayerUI();toast('Вы вышли из аккаунта','info');
}

function enterApp(){
  $id('authOverlay').classList.add('hidden');$id('app').classList.add('active');
  updateSidebar();renderPage();buildQueue();
}

function updateSidebar(){
  const u=S.user;if(!u)return;
  $id('sidebarAvatar').textContent=initials(u.username);
  let badges='';
  if(u.isVerified)badges+=' <span class="verified-badge" title="Верифицирован"><i class="fas fa-check"></i></span>';
  if(u.isPremium)badges+=' <span class="premium-badge"><i class="fas fa-crown"></i> PREMIUM</span>';
  $id('sidebarUsername').innerHTML=esc(u.username)+badges;
  $id('sidebarStatus').textContent=u.status==='active'?'Онлайн':u.status==='pending'?'На модерации':'Заблокирован';
}

// ── SPA Navigation ──
function navTo(page){
  S.page=page;
  $$('.nav-item').forEach(i=>i.classList.toggle('active',i.dataset.page===page));
  $$('.page').forEach(p=>p.classList.remove('active'));
  const t=$id('page-'+page);if(t)t.classList.add('active');
  renderPage();
  $('#sidebar').classList.remove('open');$('#mobileOverlay').classList.remove('show');
  $id('mainContent').scrollTop=0;
}

function renderPage(){
  switch(S.page){
    case'home':renderHome();break;
    case'profile':renderProfile();break;
    case'upload':renderUpload();break;
    case'admin':renderAdmin();break;
  }
}

// ── USER DATA HELPERS ──
function getUsers(){return load(K.users)}
function getUserById(id){return getUsers().find(u=>u.id===id)}
function saveUsers(u){save(K.users,u)}
function getTracks(){return load(K.tracks)}
function saveTracks(t){save(K.tracks,t)}
function refreshUser(){if(!S.user)return;const u=getUserById(S.user.id);if(u)S.user=u}

// ── HOME ──
function renderHome(filter=''){
  const tracks=getTracks().filter(t=>t.status==='approved');
  const f=filter?tracks.filter(t=>t.title.toLowerCase().includes(filter.toLowerCase())||t.artist.toLowerCase().includes(filter.toLowerCase())):tracks;
  const featured=[...f].sort((a,b)=>(b.plays||0)-(a.plays||0)).slice(0,6);

  $id('homeGrid').innerHTML=featured.length?featured.map(t=>`
    <div class="track-card" onclick="window.YKS.play('${t.id}')">
      <div class="track-card-cover"><div class="track-card-cover-img" style="${coverStyle(t.coverUrl,t.id)};width:100%;height:100%"></div>
        <button class="track-card-play" onclick="event.stopPropagation();window.YKS.play('${t.id}')"><i class="fas fa-play" style="margin-left:2px"></i></button>
      </div>
      <div class="track-card-title">${esc(t.title)}</div>
      <div class="track-card-artist" onclick="event.stopPropagation();window.YKS.viewProfile('${t.userId}')">${esc(t.artist)}${badgeHTML(t.userId)}</div>
      <div class="track-card-meta"><span class="track-card-plays"><i class="fas fa-play"></i> ${fPlays(t.plays||0)}</span><span class="tag tag-${t.type}">${t.type==='single'?'Сингл':'Альбом'}</span></div>
    </div>`).join(''):'<div class="empty-state"><i class="fas fa-music"></i><h3>Треков пока нет</h3></div>';

  $id('homeTrackList').innerHTML=f.length?f.map((t,i)=>`
    <div class="track-row ${queue[qIdx]?.id===t.id?'playing':''}" onclick="window.YKS.play('${t.id}')">
      <span class="track-row-num">${queue[qIdx]?.id===t.id&&playing?'<i class="fas fa-volume-high" style="color:var(--purple)"></i>':(i+1)}</span>
      <div class="track-row-cover"><div style="${coverStyle(t.coverUrl,t.id)}"></div></div>
      <div class="track-row-info"><div class="track-row-name">${esc(t.title)}</div><div class="track-row-artist" onclick="event.stopPropagation();window.YKS.viewProfile('${t.userId}')">${esc(t.artist)}${badgeHTML(t.userId,true)}</div></div>
      <span class="track-row-album"><span class="tag tag-${t.type}">${t.type==='single'?'Сингл':'Альбом'}</span></span>
      <span class="track-row-duration">${fPlays(t.plays||0)}</span>
      <div class="track-row-actions"><button onclick="event.stopPropagation();window.YKS.play('${t.id}')"><i class="fas ${queue[qIdx]?.id===t.id&&playing?'fa-pause':'fa-play'}"></i></button></div>
    </div>`).join(''):'<div class="empty-state"><i class="fas fa-music"></i><h3>${filter?"Ничего не найдено":"Треков пока нет"}</h3></div>';
}

function badgeHTML(uid,small){
  const u=getUserById(uid);if(!u||(!u.isVerified&&!u.isPremium))return'';
  let b='';
  if(u.isVerified)b+=`<span class="verified-badge" style="${small?'width:16px;height:16px;font-size:.5rem':''}"><i class="fas fa-check"></i></span>`;
  if(u.isPremium)b+=`<span class="premium-badge" style="${small?'font-size:.55rem;padding:2px 6px':''}"><i class="fas fa-crown"></i></span>`;
  return b;
}

// ── PROFILE ──
function renderProfile(userId){
  refreshUser();
  const uid=userId||S.user?.id;
  const u=getUserById(uid);
  if(!u){$id('profileContent').innerHTML='<div class="empty-state"><i class="fas fa-user"></i><h3>Пользователь не найден</h3></div>';return}
  const isSelf=S.user&&S.user.id===u.id;
  const tracks=getTracks().filter(t=>t.userId===u.id&&t.status==='approved');
  const totalPlays=tracks.reduce((s,t)=>s+(t.plays||0),0);
  const followers=u.followers||[];
  const following=u.following||[];
  const isFollowing=S.user&&followers.includes(S.user.id);

  $id('profileContent').innerHTML=`
    <div class="profile-banner" style="${u.bannerUrl?`background-image:url('${esc(u.bannerUrl)}');background-size:cover;background-position:center`:''}"></div>
    <div class="profile-header">
      <div class="profile-avatar" style="${u.avatarUrl?`background-image:url('${esc(u.avatarUrl)}');background-size:cover;background-position:center`:''}">${u.avatarUrl?'':initials(u.username)}</div>
      <div>
        <div class="profile-name">
          ${esc(u.username)}
          ${u.isVerified?'<span class="verified-badge"><i class="fas fa-check"></i></span>':''}
          ${u.isPremium?'<span class="premium-badge"><i class="fas fa-crown"></i> PREMIUM</span>':''}
        </div>
        <div class="profile-meta">${esc(u.email)} · На платформе с ${u.joinDate}${u.status==='pending'?' · <span class="tag tag-pending">На модерации</span>':''}</div>
        <div class="profile-stats">
          <div class="profile-stat"><div class="profile-stat-num">${tracks.length}</div><div class="profile-stat-label">Треков</div></div>
          <div class="profile-stat"><div class="profile-stat-num">${fPlays(totalPlays)}</div><div class="profile-stat-label">Прослушиваний</div></div>
          <div class="profile-stat"><div class="profile-stat-num">${followers.length}</div><div class="profile-stat-label">Подписчиков</div></div>
          <div class="profile-stat"><div class="profile-stat-num">${following.length}</div><div class="profile-stat-label">Подписок</div></div>
        </div>
      </div>
      <div class="profile-actions">
        ${isSelf?`
          <button class="btn btn-ghost btn-sm" onclick="window.YKS.editBanner()"><i class="fas fa-image"></i> Баннер</button>
          ${!S.user.isVerified?'<button class="btn btn-primary btn-sm" onclick="window.YKS.reqVerify()"><i class="fas fa-badge-check"></i> Заявка на галочку</button>':''}
          ${!S.user.isPremium?`<a href="https://t.me/business_barif_support_bot" target="_blank" class="btn-premium"><i class="fas fa-crown"></i> Купить Premium</a>`:''}
        `:`<button class="btn-follow ${isFollowing?'unfollow':'follow'}" onclick="window.YKS.toggleFollow('${u.id}')">${isFollowing?'Отписаться':'Подписаться'}</button>`}
      </div>
    </div>
    <div class="section-header mt-24"><h2 class="section-title">Треки</h2></div>
    ${tracks.length?tracks.map((t,i)=>`
      <div class="track-row ${queue[qIdx]?.id===t.id?'playing':''}" onclick="window.YKS.play('${t.id}')" style="margin-bottom:4px">
        <span class="track-row-num">${queue[qIdx]?.id===t.id&&playing?'<i class="fas fa-volume-high" style="color:var(--purple)"></i>':(i+1)}</span>
        <div class="track-row-cover"><div style="${coverStyle(t.coverUrl,t.id)}"></div></div>
        <div class="track-row-info"><div class="track-row-name">${esc(t.title)}</div><div class="track-row-artist">${esc(t.artist)}</div></div>
        <span class="track-row-album"><span class="tag tag-approved">Одобрен</span></span>
        <span class="track-row-duration">${fPlays(t.plays||0)}</span>
        <div class="track-row-actions"><button onclick="event.stopPropagation();window.YKS.play('${t.id}')"><i class="fas ${queue[qIdx]?.id===t.id&&playing?'fa-pause':'fa-play'}"></i></button></div>
      </div>`).join(''):'<div class="empty-state"><i class="fas fa-music"></i><h3>Нет треков</h3></div>'}`;
}

function toggleFollow(targetId){
  if(!S.user||targetId===S.user.id)return;
  let users=getUsers();
  const ui=users.findIndex(u=>u.id===S.user.id);
  const ti=users.findIndex(u=>u.id===targetId);
  if(ui===-1||ti===-1)return;
  const my=users[ui],them=users[ti];
  if(!my.following)my.following=[];
  if(!them.followers)them.followers=[];
  if(my.following.includes(targetId)){
    my.following=my.following.filter(id=>id!==targetId);
    them.followers=them.followers.filter(id=>id!==S.user.id);
    toast('Вы отписались','info');
  }else{
    my.following.push(targetId);
    them.followers.push(S.user.id);
    toast('Вы подписались!','success');
  }
  saveUsers(users);S.user=users[ui];
  // Refresh current view
  if(S.page==='profile')renderProfile();
  if(S.page==='home')renderHome();
}

function editBanner(){
  const url=prompt('Введите URL баннера:');
  if(!url)return;
  let users=getUsers();
  const i=users.findIndex(u=>u.id===S.user.id);
  if(i!==-1){users[i].bannerUrl=url;saveUsers(users);S.user=users[i];renderProfile();toast('Баннер обновлён!','success')}
}

function reqVerify(){
  toast('Заявка на верификацию отправлена!','success');
}

// ── UPLOAD ──
function renderUpload(){
  refreshUser();
  const u=S.user;
  if(!u||u.status==='pending'){
    $id('uploadFormWrap').innerHTML='<div class="empty-state"><i class="fas fa-lock"></i><h3>Аккаунт на модерации</h3><p>Загрузка станет доступна после одобрения.</p></div>';return;
  }
  if(!$id('upTitle')){
    $id('uploadFormWrap').innerHTML=`<form id="upForm">
      <div class="form-field"><label>Название трека</label><input type="text" id="upTitle" placeholder="Название" required maxlength="80"></div>
      <div class="mt-16"><label style="font-size:.75rem;font-weight:600;text-transform:uppercase;letter-spacing:1.5px;color:#52525b;display:block;margin-bottom:8px">Тип</label>
        <div class="upload-type-group"><button type="button" class="upload-type-btn active" data-type="single">Сингл</button><button type="button" class="upload-type-btn" data-type="album">Альбом</button></div>
      </div>
      <div class="mt-16 form-field"><label>Ссылка на аудио (.mp3)</label><input type="url" id="upAudio" placeholder="https://example.com/track.mp3" required></div>
      <div class="mt-16 form-field"><label>Ссылка на обложку</label><input type="url" id="upCover" placeholder="https://example.com/cover.jpg"></div>
      <div class="mt-24"><button type="submit" class="btn btn-primary" style="width:100%;justify-content:center"><i class="fas fa-cloud-arrow-up"></i> Отправить на модерацию</button></div>
    </form>`;
    $id('upForm').addEventListener('submit',e=>{e.preventDefault();doUpload()});
    $$('.upload-type-btn').forEach(b=>b.addEventListener('click',()=>{$$('.upload-type-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');S.uploadType=b.dataset.type}));
  }
}

function doUpload(){
  const title=$id('upTitle').value.trim(),audioUrl=$id('upAudio').value.trim(),coverUrl=$id('upCover').value.trim();
  if(!title||!audioUrl){toast('Заполните обязательные поля','error');return}
  let tracks=getTracks();
  tracks.push({id:genId(),title,artist:S.user.username,genre:'',type:S.uploadType,audioUrl,coverUrl,status:'pending',userId:S.user.id,plays:0,likes:0,comments:[],reactions:{fire:0,boom:0,heart:0,crown:0},createdAt:new Date().toISOString().split('T')[0]});
  saveTracks(tracks);toast('Трек отправлен на модерацию!','success');$id('upForm').reset();
}

// ── ADMIN ──
function renderAdmin(){
  const c=$id('adminContent');
  if(!S.adminAuth){
    c.innerHTML=`<div class="admin-gate">
      <div class="admin-gate-icon"><i class="fas fa-shield-halved"></i></div>
      <h2>Панель администратора</h2>
      <p>Введите секретный код доступа.</p>
      <form id="adminGate" style="display:flex;flex-direction:column;gap:12px">
        <div class="form-field"><input type="password" id="adminCodeIn" placeholder="Секретный код" style="padding:13px 16px;border-radius:var(--r);background:var(--inp);border:1px solid var(--brd);font-size:.9rem;color:var(--txt);outline:none;width:100%" autocomplete="off"></div>
        <div id="adminGateErr" style="color:var(--red);font-size:.82rem;display:none;text-align:center"></div>
        <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center"><i class="fas fa-right-to-bracket"></i> Войти</button>
      </form>
    </div>`;
    $id('adminGate').addEventListener('submit',e=>{
      e.preventDefault();
      if($id('adminCodeIn').value===ADMIN_CODE){S.adminAuth=true;renderAdmin();toast('Добро пожаловать, ЯрКуСиК!','success')}
      else{$id('adminGateErr').textContent='Неверный код';$id('adminGateErr').style.display='block'}
    });
    return;
  }

  const tracks=getTracks(),users=getUsers();
  const pt=tracks.filter(t=>t.status==='pending'),pn=users.filter(u=>u.status==='pending');

  c.innerHTML=`
    <div class="admin-tabs">
      <button class="admin-tab active" data-tab="moderation" onclick="window.YKS.atab('moderation')">Модерация (${pt.length+pn.length})</button>
      <button class="admin-tab" data-tab="boost" onclick="window.YKS.atab('boost')">Накрутка</button>
      <button class="admin-tab" data-tab="users" onclick="window.YKS.atab('users')">Пользователи (${users.length})</button>
    </div>
    <div id="adminTabC"></div>`;
  renderATab('moderation');
}

function renderATab(tab){
  $$('.admin-tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===tab));
  const c=$id('adminTabC');
  const tracks=getTracks(),users=getUsers();

  if(tab==='moderation'){
    const pt=tracks.filter(t=>t.status==='pending'),pn=users.filter(u=>u.status==='pending');
    let h='';
    if(pt.length){
      h+='<div class="admin-section-title"><i class="fas fa-music"></i> Треки на модерации</div>';
      h+=pt.map(t=>`<div class="admin-card">
        <div class="admin-card-cover"><div style="${coverStyle(t.coverUrl,t.id)};width:100%;height:100%"></div></div>
        <div class="admin-card-info"><div class="admin-card-name">${esc(t.title)}</div><div class="admin-card-detail">${esc(t.artist)} · ${t.type==='single'?'Сингл':'Альбом'} · ${t.createdAt}</div></div>
        <div class="admin-card-actions">
          <button class="btn btn-success btn-sm" onclick="window.YKS.modTrack('${t.id}','approved')"><i class="fas fa-check"></i> Ок</button>
          <button class="btn btn-danger btn-sm" onclick="window.YKS.modTrack('${t.id}','rejected')"><i class="fas fa-times"></i></button>
        </div>
      </div>`).join('');
    }
    if(pn.length){
      h+='<div class="admin-section-title"><i class="fas fa-user"></i> Никнеймы на модерации</div>';
      h+=pn.map(u=>`<div class="admin-card">
        <div class="admin-card-avatar">${initials(u.username)}</div>
        <div class="admin-card-info"><div class="admin-card-name">${esc(u.username)}</div><div class="admin-card-detail">${esc(u.email)} · ${u.joinDate}</div></div>
        <div class="admin-card-actions">
          <button class="btn btn-success btn-sm" onclick="window.YKS.modNick('${u.id}','active')"><i class="fas fa-check"></i> Разрешить</button>
          <button class="btn btn-danger btn-sm" onclick="window.YKS.modNick('${u.id}','blocked')"><i class="fas fa-ban"></i></button>
        </div>
      </div>`).join('');
    }
    if(!pt.length&&!pn.length)h='<div class="admin-empty"><i class="fas fa-check-circle"></i>Всё одобрено!</div>';
    c.innerHTML=h;
  }

  else if(tab==='boost'){
    const approved=tracks.filter(t=>t.status==='approved');
    let h='<div class="admin-section-title"><i class="fas fa-chart-line"></i> Управление треками</div>';
    h+=approved.map(t=>`<div class="admin-card">
      <div class="admin-card-cover"><div style="${coverStyle(t.coverUrl,t.id)};width:100%;height:100%"></div></div>
      <div class="admin-card-info"><div class="admin-card-name">${esc(t.title)}</div><div class="admin-card-detail">plays: ${fPlays(t.plays||0)} · likes: ${t.likes||0} · 💥${t.reactions?.boom||0} 🔥${t.reactions?.fire||0} 💜${t.reactions?.heart||0} 👑${t.reactions?.crown||0} · comments: ${(t.comments||[]).length}</div></div>
      <div class="boost-controls">
        <input type="number" class="boost-input" id="bval-${t.id}" value="1000" min="1">
        <button class="btn btn-ghost btn-sm" onclick="window.YKS.boost('${t.id}','plays')"><i class="fas fa-plus"></i> Plays</button>
        <button class="btn btn-ghost btn-sm" onclick="window.YKS.boost('${t.id}','likes')"><i class="fas fa-heart"></i> Likes</button>
        <button class="btn btn-ghost btn-sm" onclick="window.YKS.boost('${t.id}','comments')"><i class="fas fa-comment"></i> Комменты</button>
        <button class="btn btn-danger btn-sm" onclick="window.YKS.unboost('${t.id}','plays')"><i class="fas fa-minus"></i> Plays</button>
      </div>
    </div>`).join('');

    h+='<div class="admin-section-title"><i class="fas fa-users"></i> Управление подписчиками</div>';
    h+=users.map(u=>`<div class="admin-card">
      <div class="admin-card-avatar" style="${u.isVerified?'border:2px solid var(--blue);box-shadow:0 0 12px var(--blue-g)':''}">${initials(u.username)}</div>
      <div class="admin-card-info"><div class="admin-card-name">${esc(u.username)}${u.isVerified?' <span class="verified-badge" style="width:18px;height:18px;font-size:.55rem"><i class="fas fa-check"></i></span>':''}${u.isPremium?' <span class="premium-badge" style="font-size:.55rem;padding:2px 6px"><i class="fas fa-crown"></i></span>':''}
        <div class="admin-card-detail">followers: ${(u.followers||[]).length} · following: ${(u.following||[]).length}${u.id==='admin-yks'?' · <span class="tag tag-single" style="font-size:.55rem">Основатель</span>':''}</div>
      </div>
      <div class="boost-controls">
        <input type="number" class="boost-input" id="fval-${u.id}" value="100" min="1">
        <button class="btn btn-ghost btn-sm" onclick="window.YKS.boostFollow('${u.id}')"><i class="fas fa-plus"></i> Followers</button>
        <button class="btn btn-danger btn-sm" onclick="window.YKS.unboostFollow('${u.id}')"><i class="fas fa-minus"></i> Followers</button>
        <button class="btn btn-ghost btn-sm" onclick="window.YKS.togglePremium('${u.id}')">${u.isPremium?'<i class="fas fa-crown"></i> Снять Premium':'<i class="fas fa-crown"></i> Дать Premium'}</button>
      </div>
    </div>`).join('');
    c.innerHTML=h;
  }

  else if(tab==='users'){
    c.innerHTML=users.map(u=>`<div class="admin-card">
      <div class="admin-card-avatar" style="${u.isVerified?'border:2px solid var(--blue)':''}">${initials(u.username)}</div>
      <div class="admin-card-info">
        <div class="admin-card-name">${esc(u.username)}${u.isVerified?' <span class="verified-badge" style="width:18px;height:18px;font-size:.55rem"><i class="fas fa-check"></i></span>':''}${u.isPremium?' <span class="premium-badge" style="font-size:.55rem;padding:2px 6px"><i class="fas fa-crown"></i></span>':''}
         <div class="admin-card-detail">${esc(u.email)} · ${(u.followers||[]).length} подписчиков · ${u.status==='active'?'<span class="tag tag-approved" style="font-size:.55rem">Активен</span>':'<span class="tag tag-pending" style="font-size:.55rem">'+u.status+'</span>'}${u.id==='admin-yks'?' · <span class="tag tag-single" style="font-size:.55rem">Основатель</span>':''}</div>
      </div>
    </div>`).join('');
  }
}

function modTrack(id,status){let t=getTracks();const i=t.findIndex(x=>x.id===id);if(i!==-1){t[i].status=status;saveTracks(t);toast(status==='approved'?'Трек опубликован!':'Трек отклонён',status==='approved'?'success':'info');renderAdmin()}}
function modNick(id,status){let u=getUsers();const i=u.findIndex(x=>x.id===id);if(i!==-1){u[i].status=status;saveUsers(u);toast(status==='active'?'Никнейм одобрен!':'Пользователь заблокирован',status==='active'?'success':'info');renderAdmin()}}
function boost(trackId,field){
  const v=parseInt($id('bval-'+trackId)?.value)||1000;
  let t=getTracks();const i=t.findIndex(x=>x.id===trackId);if(i===-1)return;
  if(field==='plays')t[i].plays=(t[i].plays||0)+v;
  else if(field==='likes')t[i].likes=(t[i].likes||0)+v;
  else if(field==='comments'){
    for(let j=0;j<Math.min(v,50);j++){
      t[i].comments=t[i].comments||[];
      t[i].comments.push({author:BOT_NAMES[Math.floor(Math.random()*BOT_NAMES.length)],text:BOT_COMMENTS[Math.floor(Math.random()*BOT_COMMENTS.length)]});
    }
  }
  saveTracks(t);toast(`+${v} ${field} добавлено!`,'success');renderAdmin();
}
function unboost(trackId,field){
  const v=parseInt($id('bval-'+trackId)?.value)||1000;
  let t=getTracks();const i=t.findIndex(x=>x.id===trackId);if(i===-1)return;
  if(field==='plays')t[i].plays=Math.max(0,(t[i].plays||0)-v);
  saveTracks(t);toast(`-${v} plays`,'info');renderAdmin();
}
function boostFollow(userId){
  const v=parseInt($id('fval-'+userId)?.value)||100;
  let u=getUsers();const i=u.findIndex(x=>x.id===userId);if(i===-1)return;
  if(!u[i].followers)u[i].followers=[];
  for(let j=0;j<v;j++)u[i].followers.push('fake-'+genId());
  saveUsers(u);toast(`+${v} подписчиков!`,'success');renderAdmin();
}
function unboostFollow(userId){
  const v=parseInt($id('fval-'+userId)?.value)||100;
  let u=getUsers();const i=u.findIndex(x=>x.id===userId);if(i===-1)return;
  if(u[i].followers)u[i].followers=u[i].followers.slice(0,Math.max(0,u[i].followers.length-v));
  saveUsers(u);toast(`-${v} подписчиков`,'info');renderAdmin();
}
function togglePremium(userId){
  let u=getUsers();const i=u.findIndex(x=>x.id===userId);if(i===-1)return;
  u[i].isPremium=!u[i].isPremium;saveUsers(u);
  if(S.user&&S.user.id===userId){S.user=u[i];updateSidebar()}
  toast(u[i].isPremium?'PREMIUM выдан!':'PREMIUM снят',u[i].isPremium?'success':'info');renderAdmin();
}

// ── PROFILE MODAL ──
function viewProfile(userId){
  if(!userId||userId===(S.user?.id)){navTo('profile');return}
  const u=getUserById(userId);if(!u)return;
  const tracks=getTracks().filter(t=>t.userId===u.id&&t.status==='approved');
  const followers=u.followers||[],following=u.following||[];
  const isFollowing=S.user&&followers.includes(S.user.id);
  const isSelf=S.user&&S.user.id===u.id;

  $id('profileModalContent').innerHTML=`
    <button class="modal-close" onclick="window.YKS.closeModal()"><i class="fas fa-times"></i></button>
    <div style="height:140px;border-radius:var(--rxl) var(--rxl) 0 0;overflow:hidden;${u.bannerUrl?`background-image:url('${esc(u.bannerUrl)}');background-size:cover;background-position:center`:''}"></div>
    <div style="padding:24px;margin-top:-48px;position:relative">
      <div style="display:flex;align-items:flex-end;gap:20px;flex-wrap:wrap">
        <div class="profile-avatar" style="width:80px;height:80px;font-size:1.5rem;border-width:2px;margin:0">${u.avatarUrl?`<img src="${esc(u.avatarUrl)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`:initials(u.username)}</div>
        <div style="flex:1;min-width:200px">
          <div style="font-size:1.3rem;font-weight:800;display:flex;align-items:center;gap:8px">${esc(u.username)}${u.isVerified?'<span class="verified-badge"><i class="fas fa-check"></i></span>':''}${u.isPremium?'<span class="premium-badge"><i class="fas fa-crown"></i> PREMIUM</span>':''}</div>
          <div style="font-size:.82rem;color:var(--txtm);margin-top:4px">${tracks.length} треков · ${followers.length} подписчиков · ${following.length} подписок</div>
        </div>
        ${!isSelf?`<button class="btn-follow ${isFollowing?'unfollow':'follow'}" onclick="window.YKS.toggleFollow('${u.id}');window.YKS.viewProfile('${u.id}')">${isFollowing?'Отписаться':'Подписаться'}</button>`:''}
      </div>
      ${tracks.length?`<div style="margin-top:24px">${tracks.slice(0,5).map((t,i)=>`
        <div style="display:flex;align-items:center;gap:12px;padding:10px;border-radius:var(--r);cursor:pointer;transition:background .2s" onmouseover="this.style.background='var(--bg2)'" onmouseout="this.style.background=''" onclick="window.YKS.play('${t.id}');window.YKS.closeModal()">
          <div style="width:40px;height:40px;border-radius:6px;overflow:hidden;flex-shrink:0"><div style="${coverStyle(t.coverUrl,t.id)};width:100%;height:100%"></div></div>
          <div style="flex:1;min-width:0"><div style="font-size:.85rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.title)}</div><div style="font-size:.75rem;color:var(--txtm)">${fPlays(t.plays||0)} прослушиваний</div></div>
          <i class="fas fa-play" style="color:var(--txtm);font-size:.8rem"></i>
        </div>`).join('')}</div>`:'<div style="text-align:center;padding:24px;color:var(--txtm);margin-top:16px">Нет треков</div>'}
    </div>`;
  $id('profileModal').classList.add('active');
}
function closeModal(){$id('profileModal').classList.remove('active')}

// ── PLAYER ENGINE ──
function buildQueue(){const t=getTracks().filter(t=>t.status==='approved');queue=shuffleOn?[...t].sort(()=>Math.random()-.5):[...t]}
function playTrack(index){
  if(index<0||index>=queue.length)return;qIdx=index;const t=queue[index];
  if(t.audioUrl){audio.src=t.audioUrl;audio.play().catch(()=>{})}
  playing=true;incPlays(t.id);updatePlayerUI();refreshPageHighlight();
}
function togglePlayT(tid){
  const i=queue.findIndex(t=>t.id===tid);
  if(i!==-1){if(qIdx===i&&playing)pause();else if(qIdx===i&&!playing)resume();else playTrack(i)}
  else{buildQueue();const ni=queue.findIndex(t=>t.id===tid);if(ni!==-1)playTrack(ni)}
}
function pause(){audio.pause();playing=false;updatePlayerUI();refreshPageHighlight()}
function resume(){audio.play().catch(()=>{});playing=true;updatePlayerUI();refreshPageHighlight()}
function togglePlay(){if(qIdx===-1&&queue.length>0){playTrack(0);return}if(playing)pause();else resume()}
function nextT(){
  if(!queue.length)return;if(repeatMode===2){audio.currentTime=0;audio.play().catch(()=>{});return}
  let n=qIdx+1;if(n>=queue.length){if(repeatMode===1)n=0;else{pause();return}}playTrack(n);
}
function prevT(){if(!queue.length)return;if(audio.currentTime>3){audio.currentTime=0;return}let p=qIdx-1;if(p<0)p=queue.length-1;playTrack(p)}
function incPlays(id){let t=getTracks();const i=t.findIndex(x=>x.id===id);if(i!==-1){t[i].plays=(t[i].plays||0)+1;saveTracks(t)}}
function refreshPageHighlight(){if(S.page==='home')renderHome($id('searchInput')?.value||'');else if(S.page==='profile')renderProfile()}

function updatePlayerUI(){
  const t=qIdx>=0?queue[qIdx]:null;
  const icon=$id('playBtn').querySelector('i'),cov=$id('playerCover');
  if(t){
    $id('playerTitle').textContent=t.title;$id('playerArtist').textContent=t.artist;
    if(t.coverUrl)cov.innerHTML=`<img src="${esc(t.coverUrl)}" style="width:100%;height:100%;object-fit:cover">`;
    else cov.innerHTML=`<div style="width:100%;height:100%;${GRADS[Math.abs(hashS(t.id))%GRADS.length]};display:flex;align-items:center;justify-content:center"><i class="fas fa-music" style="color:rgba(255,255,255,.5);font-size:1.1rem"></i></div>`;
    playing?cov.classList.add('spin'):cov.classList.remove('spin');
  }else{$id('playerTitle').textContent='Выберите трек';$id('playerArtist').textContent='YKS Music';cov.classList.remove('spin')}
  icon.className=playing?'fas fa-pause':'fas fa-play';
  $id('shuffleBtn').classList.toggle('active',shuffleOn);
  const rb=$id('repeatBtn');rb.classList.toggle('active',repeatMode>0);
  if(repeatMode===2){rb.innerHTML='<i class="fas fa-repeat"></i><span style="position:absolute;font-size:.5rem;font-weight:800">1</span>';rb.style.position='relative'}
  else{rb.innerHTML='<i class="fas fa-repeat"></i>';}
}

// ── REACTIONS ──
function sendReaction(trackId,type){
  if(!S.user){toast('Войдите, чтобы реагировать','error');return}
  if(!S.user.isPremium){toast('Реакции доступны только для PREMIUM','error');return}
  let t=getTracks();const i=t.findIndex(x=>x.id===trackId);if(i===-1)return;
  t[i].reactions=t[i].reactions||{fire:0,boom:0,heart:0,crown:0};
  t[i].reactions[type]=(t[i].reactions[type]||0)+1;saveTracks(t);
  spawnParticles(type);toast(`${type==='fire'?'🔥':type==='boom'?'💥':type==='heart'?'💜':'👑'} +1`,'success');
}

function spawnParticles(type){
  const colors={fire:['#ef4444','#f97316','#fbbf24','#ff6b6b'],boom:['#a855f7','#3b82f6','#06b6d4','#ec4899'],heart:['#ec4899','#f472b6','#fb7185','#a855f7'],crown:['#fbbf24','#f59e0b','#d97706','#fcd34d']};
  const shapes={fire:'50%',boom:'50%',heart:'50%',crown:'50%'};
  const c=$id('particleContainer');
  for(let i=0;i<20;i++){
    const p=document.createElement('div');p.className='particle';
    const sz=4+Math.random()*8;
    const cx=window.innerWidth/2+Math.random()*200-100;
    const cy=window.innerHeight/2+Math.random()*200-100;
    const tx=(Math.random()-.5)*600;
    const ty=(Math.random()-.5)*600;
    const cl=colors[type]||colors.fire;
    p.style.cssText=`width:${sz}px;height:${sz}px;left:${cx}px;top:${cy}px;background:${cl[Math.floor(Math.random()*cl.length)]};--tx:${tx}px;--ty:${ty}px;border-radius:${shapes[type]};animation-duration:${.6+Math.random()*.6}s;box-shadow:0 0 ${sz*2}px ${cl[0]}`;
    c.appendChild(p);setTimeout(()=>p.remove(),1200);
  }
}

// ── COMMENTS DISPLAY ──
function getCommentsHTML(trackId){
  const t=getTracks().find(x=>x.id===trackId);
  if(!t||!t.comments||!t.comments.length)return'';
  return`<div class="comments-section"><div class="comments-title"><i class="fas fa-comments"></i> Комментарии (${t.comments.length})</div>${t.comments.slice(0,10).map(c=>`<div class="comment-item"><div class="comment-avatar">${initials(c.author)}</div><div class="comment-body"><div class="comment-author">${esc(c.author)}</div><div class="comment-text">${esc(c.text)}</div></div></div>`).join('')}${t.comments.length>10?`<div style="text-align:center;padding-top:8px;font-size:.8rem;color:var(--txtm)">и ещё ${t.comments.length-10} комментариев...</div>`:''}</div>`;
}

// ── EVENTS ──
audio.addEventListener('timeupdate',()=>{if(audio.duration){$id('progressFill').style.width=(audio.currentTime/audio.duration)*100+'%';$id('currentTime').textContent=fTime(audio.currentTime);$id('totalTime').textContent=fTime(audio.duration)}});
audio.addEventListener('ended',nextT);
audio.addEventListener('pause',()=>{playing=false;updatePlayerUI()});
audio.addEventListener('play',()=>{playing=true;updatePlayerUI()});
audio.addEventListener('error',()=>{if(audio.src&&audio.src!==location.href)toast('Ошибка воспроизведения','error')});
$id('progressBar').addEventListener('click',e=>{if(!audio.duration)return;audio.currentTime=(e.currentTarget.getBoundingClientRect().left?((e.clientX-e.currentTarget.getBoundingClientRect().left)/e.currentTarget.getBoundingClientRect().width):0)*audio.duration});
$id('volumeBar').addEventListener('click',e=>{const r=Math.max(0,Math.min(1,(e.clientX-e.currentTarget.getBoundingClientRect().left)/e.currentTarget.getBoundingClientRect().width));audio.volume=r;$id('volumeFill').style.width=r*100+'%';$id('volumeIcon').className=r===0?'fas fa-volume-xmark':r<.5?'fas fa-volume-low':'fas fa-volume-high'});
$id('playBtn').addEventListener('click',togglePlay);
$id('nextBtn').addEventListener('click',nextT);
$id('prevBtn').addEventListener('click',prevT);
$id('shuffleBtn').addEventListener('click',()=>{shuffleOn=!shuffleOn;buildQueue();updatePlayerUI();toast(shuffleOn?'Shuffle включён':'Shuffle выключен','info')});
$id('repeatBtn').addEventListener('click',()=>{repeatMode=(repeatMode+1)%3;updatePlayerUI();toast(['Повтор выключен','Повтор всех','Повтор одного'][repeatMode],'info')});

$$('.auth-tab').forEach(t=>t.addEventListener('click',()=>switchAuthTab(t.dataset.tab)));
$id('loginForm').addEventListener('submit',handleLogin);
$id('registerForm').addEventListener('submit',handleRegister);
$id('logoutBtn').addEventListener('click',logout);
$$('.nav-item').forEach(i=>i.addEventListener('click',e=>{e.preventDefault();navTo(i.dataset.page)}));
$id('mobileToggle').addEventListener('click',()=>{$id('sidebar').classList.toggle('open');$id('mobileOverlay').classList.toggle('show')});
$id('mobileOverlay').addEventListener('click',()=>{$id('sidebar').classList.remove('open');$id('mobileOverlay').classList.remove('show')});

let sTO;$id('searchInput').addEventListener('input',e=>{clearTimeout(sTO);sTO=setTimeout(()=>renderHome(e.target.value),300)});

$id('profileModal').addEventListener('click',e=>{if(e.target===$id('profileModal'))closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

document.addEventListener('click',e=>{
  if(e.target.closest('.upload-type-btn')){
    $$('.upload-type-btn').forEach(b=>b.classList.remove('active'));e.target.closest('.upload-type-btn').classList.add('active');S.uploadType=e.target.closest('.upload-type-btn').dataset.type;
  }
});
document.addEventListener('submit',e=>{if(e.target.id==='upForm'){e.preventDefault();doUpload()}});
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;if(e.code==='Space'){e.preventDefault();togglePlay()}});

// ── PUBLIC API ──
window.YKS={
  play:tid=>{buildQueue();const i=queue.findIndex(t=>t.id===tid);if(i!==-1)playTrack(i);else{buildQueue();const ni=queue.findIndex(t=>t.id===tid);if(ni!==-1)playTrack(ni)}},
  viewProfile,closeModal,toggleFollow,editBanner,reqVerify,
  atab:renderATab,modTrack,modNick,boost,unboost,boostFollow,unboostFollow,togglePremium,
  sendReaction
};

// ── INIT ──
function init(){
  initData();audio.volume=.75;
  const s=loadS();
  if(s){const u=getUserById(s.id);if(u&&u.status==='active'){S.user=u;enterApp();return}}
  $id('authOverlay').classList.remove('hidden');
}
init();

})();
