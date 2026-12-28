/* V2.12 — role entry, linked parent portal and account provisioning. */
let requestedRole='',parentData={athletes:[],attendance:[],reports:[],invoices:[],schedule:[]},parentTab='overview',parentChild='';
const PARENT_NAV=[['overview','▦','Ringkasan'],['schedule','▤','Jadwal latihan'],['attendance','✓','Kehadiran'],['reports','✎','Rapor'],['invoices','▧','Tagihan']];
function roleCategory(role){return role==='parent'?'parent':role==='coach'?'coach':'admin'}
function selectedLoginRole(){return document.querySelector('[name=loginRole]:checked')?.value||'admin'}
function loginRoleMarkup(){return '<div class="login-roles">'+[['admin','Admin','Kelola klub'],['coach','Pelatih','Pembinaan'],['parent','Orang tua','Informasi anak']].map(([k,n,sub])=>'<label class="login-role"><input name="loginRole" type="radio" value="'+k+'" '+((requestedRole||'admin')===k?'checked':'')+'><span><strong>'+n+'</strong><small>'+sub+'</small></span></label>').join('')+'</div>'}
function renderRoleLogin(message=''){
 stopCam();
 $('app').innerHTML='<div class="auth-wrap"><div class="auth-visual">'+brand()+'<div><h1>Trudgen Swimming Club</h1><p>Management & pembinaan renang</p></div><small>Management Online · V2.18</small></div><div class="auth-panel"><div class="card role-login"><h1>Masuk</h1>'+(message?'<div class="notice warn">'+esc(message)+'</div>':'')+'<form id="loginForm">'+loginRoleMarkup()+field('Email',inp('email','','type="email" required autocomplete="username"'))+field('Kata sandi',inp('password','','type="password" required autocomplete="current-password"'))+(!configOK()?'<div class="notice warn">Konfigurasi Supabase belum diisi.</div>':'')+'<button class="primary" type="submit" '+(!configOK()?'disabled':'')+'>Masuk</button></form><div class="parent-activation-entry"><button type="button" class="text-button" onclick="renderParentInviteActivation()">Aktivasi akun orang tua</button></div></div></div></div>';
 $('loginForm').addEventListener('submit',async e=>{
  e.preventDefault();let btn=e.target.querySelector('button[type=submit]');btn.disabled=true;requestedRole=selectedLoginRole();
  try{
   if(!configOK())return;
   let f=new FormData(e.target),s=await raw('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:f.get('email').trim(),password:f.get('password')})},false);
   saveSession({...s,expires_at:s.expires_at||Math.floor(Date.now()/1000)+Number(s.expires_in||3600)});await refresh();requestedRole='';
  }catch(err){saveSession(null);profile=null;db=emptyDB();renderRoleLogin(err.message)}
  finally{btn.disabled=false}
 });
}
function emptyDB(){return {branches:[],plans:[],profiles:[],athletes:[],coaches:[],registrations:[],attendance:[],invoices:[],payments:[],cash:[],notifications:[],notification_reads:[],club_settings:[],curriculum_config:[],student_reports:[],training_sessions:[],training_periods:[],parent_links:[],parent_invites:[],packages:[]}}
function applyParentData(data,settings=[]){
 parentData={athletes:[],attendance:[],reports:[],invoices:[],schedule:[],packages:[],...data};db=emptyDB();db.club_settings=settings;
 db.branches=Array.from(new Map(parentData.athletes.map(a=>[a.branch_id,{id:a.branch_id,name:a.branch_name,active:true}])).values());
 db.plans=Array.from(new Map(parentData.athletes.map(a=>[a.plan_id,{id:a.plan_id,name:a.plan_name,active:true}])).values());
 db.student_reports=parentData.reports; // only final reports of linked children, for document rendering.
 if(!parentData.athletes.some(a=>a.id===parentChild))parentChild=parentData.athletes[0]?.id||'';
}
function parentChange(tab){if(!PARENT_NAV.some(([k])=>k===tab))return;parentTab=tab;renderParentPortal();window.scrollTo(0,0)}
function parentChoose(id){if(parentData.athletes.some(a=>a.id===id)){parentChild=id;renderParentPortal()}}
function parentRows(k){return (parentData[k]||[]).filter(x=>x.athlete_id===parentChild)}
function parentInvoiceView(id){
 let i=parentRows('invoices').find(x=>x.id===id);if(!i)return;
 let html='<div class="doc-meta">'+[['Nomor invoice',i.invoice_no],['Atlet',i.athlete_name],['Kelas',i.plan_name],['Periode',monthFmt(i.period)],[i.package_sessions?'Masa paket':'Jatuh tempo',i.package_sessions?dateFmt(i.package_start)+' – '+dateFmt(beforeDate(i.package_expires)):dateFmt(i.due_on)],['Total',rp(i.total)],['Dibayar',rp(i.paid)],['Sisa',rp(i.total-i.paid)]].map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>';
 openModal('Invoice','<div class="modal-body">'+kopHTML()+html+'</div>');
}
function parentContent(){
 let a=parentData.athletes.find(x=>x.id===parentChild);if(!a)return empty('Belum ada atlet yang ditautkan ke akun ini. Hubungi admin klub.');
 let at=parentRows('attendance'),rr=parentRows('reports'),iv=parentRows('invoices'),sc=parentRows('schedule');
 if(parentTab==='overview')return '<div class="heading"><div><h1>'+esc(a.name)+'</h1><p>'+esc(a.branch_name)+' · '+esc(a.plan_name)+'</p></div>'+badge(a.active)+'</div><div class="stats">'+metric('Kehadiran bulan ini',at.filter(x=>months(x.attendance_date)===monthNow()).length)+metric('Rapor final',rr.length)+metric('Sisa tagihan',rp(iv.reduce((s,i)=>s+Math.max(0,i.total-i.paid),0)))+metric('Jadwal mendatang',sc.filter(x=>x.session_date>=dateNow()).length)+'</div>'+(parentRows('packages').length?'<div class="card"><h2>Paket pertemuan</h2><div class="billing-cell">'+packageSummaryHTML(parentRows('packages')[0])+'</div></div>':'')+'<div class="card"><h2>Jadwal berikutnya</h2>'+table(['Tanggal','Program','Pelatih'],sc.filter(x=>x.session_date>=dateNow()).sort((a,b)=>a.session_date.localeCompare(b.session_date)).slice(0,5).map(x=>'<tr><td>'+dateFmt(x.session_date)+'</td><td>'+esc(x.title)+'</td><td>'+esc(x.coach_name||'—')+'</td></tr>'))+'</div>';
 if(parentTab==='schedule')return heading('Jadwal latihan','', '')+'<div class="card">'+table(['Tanggal','Program','Fase','Pelatih'],sc.sort((a,b)=>a.session_date.localeCompare(b.session_date)).map(x=>'<tr><td>'+dateFmt(x.session_date)+'</td><td>'+esc(x.title)+'</td><td>'+esc(TRAINING_PHASES[x.phase]||'—')+'</td><td>'+esc(x.coach_name||'—')+'</td></tr>'))+'</div>';
 if(parentTab==='attendance')return heading('Kehadiran','','')+'<div class="card">'+table(['Tanggal','Sesi','Status'],at.sort((a,b)=>b.attendance_date.localeCompare(a.attendance_date)).map(x=>'<tr><td>'+dateFmt(x.attendance_date)+'</td><td>'+esc(x.session)+'</td><td><span class="pill">Hadir</span></td></tr>'))+'</div>';
 if(parentTab==='reports')return heading('Rapor perkembangan','','')+'<div class="card">'+table(['Periode','Kurikulum','Predikat','Tindakan'],rr.map(r=>'<tr><td>'+monthFmt(r.period)+'</td><td>'+esc(CURRICULUM_LABEL[r.curriculum_type]||r.curriculum_type)+'</td><td>'+esc(scoreSummary(r).predicate||'—')+'</td><td>'+button('Lihat rapor',"viewReport('"+r.id+"')",'small primary')+'</td></tr>'))+'</div>';
 return heading('Tagihan','','')+'<div class="card">'+table(['Periode','Nomor','Jatuh tempo / masa paket','Total','Sisa','Status','Tindakan'],iv.map(i=>'<tr><td>'+monthFmt(i.period)+'</td><td>'+esc(i.invoice_no)+'</td><td>'+(i.package_sessions?dateFmt(i.package_start)+' – '+dateFmt(beforeDate(i.package_expires)):dateFmt(i.due_on))+'</td><td>'+rp(i.total)+'</td><td>'+rp(i.total-i.paid)+'</td><td>'+invoiceBadge(i)+'</td><td>'+button('Lihat',"parentInvoiceView('"+i.id+"')",'small')+'</td></tr>'))+'</div>';
}
function renderParentPortal(){
 $('app').innerHTML='<div class="workspace"><button class="nav-scrim" aria-label="Tutup navigasi" onclick="toggleNav(false)"></button><aside class="side" id="clubSidebar"><div class="side-brand">'+brand()+'<button id="navClose" class="nav-close" onclick="toggleNav(false)">×</button></div><nav class="nav"><section class="nav-group">'+PARENT_NAV.map(([k,i,n])=>'<button class="'+(parentTab===k?'active':'')+'" onclick="parentChange(\''+k+'\')"><span class="ico">'+i+'</span><span>'+n+'</span></button>').join('')+'</section></nav><div class="side-foot">'+esc(profile.display_name)+' · Orang tua</div></aside><main class="main"><div class="top"><div class="top-left"><button id="menuToggle" class="menu-toggle" onclick="toggleNav()" aria-label="Buka menu">☰</button><div class="top-brand">'+logoHTML('top-logo')+'<strong>Portal Orang Tua</strong></div></div><div class="top-right">'+(parentData.athletes.length?'<select aria-label="Pilih anak" onchange="parentChoose(this.value)">'+parentData.athletes.map(a=>'<option value="'+esc(a.id)+'" '+(a.id===parentChild?'selected':'')+'>'+esc(a.name)+'</option>').join('')+'</select>':'')+'<button class="small" onclick="refresh().catch(fail)" title="Perbarui">↻</button><button class="small" onclick="changeOwnPassword()">Ganti sandi</button><button class="small" onclick="logout()">Keluar</button></div></div><div class="content">'+(viewError?'<div class="notice warn">'+esc(viewError)+'</div>':'')+parentContent()+'</div></main></div>';
}
function parentLinkChoices(selectedIds=[],activeOnly=false){
 return '<div class="span2 field"><label>Pilih atlet yang terhubung</label><input id="parentSearch" placeholder="Cari nama atlet" oninput="filterParentLinks(this.value)"><div class="parent-link-list" id="parentLinkList">'+db.athletes.filter(a=>!activeOnly||a.active).sort((a,b)=>a.name.localeCompare(b.name,'id')).map(a=>'<label data-search="'+esc((a.name+' '+bname(a.branch_id)).toLowerCase())+'"><input type="checkbox" name="athlete_id" value="'+esc(a.id)+'" '+(selectedIds.includes(a.id)?'checked':'')+'><span><b>'+esc(a.name)+'</b><small>'+esc(bname(a.branch_id))+' · '+esc(pname(a.plan_id))+'</small></span></label>').join('')+'</div></div>';
}
function filterParentLinks(v){$('parentLinkList')?.querySelectorAll('label').forEach(l=>l.hidden=!l.dataset.search.includes(v.toLowerCase()))}
function editParentLinks(uid){if(!owner())return;let p=db.profiles.find(x=>x.user_id===uid&&x.role==='parent');if(!p)return;form('Akses '+p.display_name,parentLinkChoices(db.parent_links.filter(x=>x.parent_user_id===uid).map(x=>x.athlete_id)),async f=>{await rpc('edit_parent_links_v212',{p_user:uid,p_athletes:f.getAll('athlete_id')})},'Simpan akses')}
function coachDashboard(){
 let aa=db.athletes.filter(a=>a.active&&selected(a)),attToday=db.attendance.filter(a=>a.attendance_date===dateNow()&&selected(a)),sessions=db.training_sessions.filter(s=>selected(s)&&s.session_date>=dateNow()).sort((a,b)=>a.session_date.localeCompare(b.session_date));
 return heading('Dashboard Pelatih',bname(profile.branch_id),button('Buka program',"route('training')",'primary'))+'<div class="stats">'+metric('Atlet aktif',aa.length)+metric('Hadir hari ini',attToday.filter(x=>x.person_type==='athlete').length)+metric('Sesi mendatang',sessions.length)+metric('Program siap',sessions.filter(s=>s.status==='ready').length)+'</div><div class="card"><div class="cardhead"><h2>Jadwal latihan</h2>'+button('Absensi',"route('attendance')",'small')+'</div>'+table(['Tanggal','Program','Status'],sessions.slice(0,10).map(s=>'<tr><td>'+dateFmt(s.session_date)+'</td><td>'+esc(s.title)+'</td><td>'+trainingStatus(s)+'</td></tr>'))+'</div>';
}

/* Account provisioning: only the authenticated central admin may call the server function. */
function accountRoleChanged(){
 let isParent=$('accountRole').value==='parent';
 $('accountBranchWrap').hidden=isParent;
 $('accountBranch').disabled=isParent;$('accountBranch').required=!isParent;
 $('accountParentWrap').hidden=!isParent;
 $('accountParentWrap').querySelectorAll('input').forEach(e=>e.disabled=!isParent);
}
function openAccountForm(existing=false){
 if(!owner())return;
 let fields=field('Nama lengkap',inp('name','','required maxlength="100" autocomplete="name"'),'span2')+
 field('Email',inp('email','','type="email" required maxlength="254" autocomplete="off"'),'span2')+
 field('Peran','<select id="accountRole" name="role" onchange="accountRoleChanged()"><option value="admin">Admin cabang</option><option value="manager">Pengelola cabang</option><option value="coach">Pelatih</option>'+(existing?'<option value="parent">Orang tua</option>':'')+'</select>','span2')+
 '<div class="span2" id="accountBranchWrap">'+field('Cabang','<select id="accountBranch" name="branch" required>'+branchOptions('',false,true)+'</select>')+'</div>'+
 '<div class="span2" id="accountParentWrap" hidden>'+parentLinkChoices()+'</div>'+
 (!existing?field('Kata sandi awal',inp('password','','type="password" required minlength="12" maxlength="128" autocomplete="new-password"'))+
 field('Ulangi kata sandi',inp('confirm_password','','type="password" required minlength="12" maxlength="128" autocomplete="new-password"')):'')+
 '<label class="span2 review-confirm"><input name="verified" required type="checkbox"> Email dan hak akses pengguna telah diverifikasi oleh Admin Pusat.</label>';
 form(existing?'Tautkan akun Auth':'Buat akun staf',fields,async f=>{
  let email=f.get('email').trim(),name=f.get('name').trim(),role=f.get('role'),athletes=f.getAll('athlete_id'),branch=f.get('branch')||null;
  if(!f.get('verified')||!name||!email)throw Error('Lengkapi data dan konfirmasi verifikasi.');
  if(role==='parent'&&(!athletes.length||athletes.length>20))throw Error('Pilih 1–20 atlet.');
  if(role!=='parent'&&!branch)throw Error('Pilih cabang.');
  if(existing){
   if(role==='parent')await rpc('assign_parent_v212',{p_email:email,p_name:name,p_athletes:athletes});
   else await rpc('assign_staff',{p_email:email,p_name:name,p_role:role,p_branch:branch});
  }else{
   let password=f.get('password');
   if(password.length<12||password!==f.get('confirm_password'))throw Error('Kata sandi minimal 12 karakter dan harus sama.');
   await ensureSession();
   try{await raw('/functions/v1/tsc-create-account',{method:'POST',body:JSON.stringify({email,name,role,branch,athletes,password,verified:true})});}
   catch(e){if(e.status===404)throw Error('Fungsi pembuatan akun belum dipasang di Supabase. Hubungi Admin Pusat.');throw e;}
  }
 },existing?'Tautkan akun':'Buat akun');
 accountRoleChanged();
}
function changeOwnPassword(){
 if(!profile)return;
 form('Ganti kata sandi',field('Kata sandi baru',inp('password','','type="password" required minlength="12" maxlength="128" autocomplete="new-password"'),'span2')+
 field('Ulangi kata sandi',inp('confirm_password','','type="password" required minlength="12" maxlength="128" autocomplete="new-password"'),'span2'),async f=>{
  let password=f.get('password');if(password.length<12||password!==f.get('confirm_password'))throw Error('Kata sandi minimal 12 karakter dan harus sama.');
  await ensureSession();let user=await raw('/auth/v1/user',{method:'PUT',body:JSON.stringify({password})});
  if(user?.id&&session?.user?.id===user.id)saveSession({...session,user});
 },'Simpan kata sandi');
}

/* V2.14: invitation-only parent activation; no public Auth signup. */
function inviteTokenFrom(v){
 let t=String(v||'').trim();
 if(/^[a-f0-9]{64}$/.test(t))return t;
 try{let u=new URL(t),a=new URLSearchParams(u.hash.slice(1)).get('undangan');return /^[a-f0-9]{64}$/.test(a||'')?a:'';}catch{return '';}
}
function inviteExpiryLabel(v){return v?new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'}).format(new Date(v))+' WIB':'—'}
function parentInvitePanel(){
 let list=(db.parent_invites||[]).slice().sort((a,b)=>b.created_at.localeCompare(a.created_at));
 let labels={open:'Belum dipakai',processing:'Sedang diproses',used:'Digunakan',revoked:'Dibatalkan',expired:'Kedaluwarsa'};
 return '<div class="card parent-invites"><div class="cardhead"><div><h2>Undangan orang tua</h2><p class="muted">Link pribadi sekali pakai, berlaku 3 hari.</p></div></div>'+
 table(['Anak','Dibuat','Berlaku hingga','Status','Tindakan'],list.map(r=>{
 let state=r.status==='open'&&Date.parse(r.expires_at)<=Date.now()?'expired':r.status;
 let people=r.athlete_ids.map(id=>byId('athletes',id)?.name||'Atlet dihapus').join(', ');
 return '<tr><td><b>'+esc(people)+'</b></td><td>'+esc(inviteExpiryLabel(r.created_at))+'</td><td>'+esc(inviteExpiryLabel(r.expires_at))+'</td><td><span class="pill '+(state==='used'?'':state==='revoked'||state==='expired'?'gray':'amber')+'">'+esc(labels[state]||state)+'</span></td><td>'+(['open','processing'].includes(r.status)?button('Batalkan',"revokeParentInvite('"+esc(r.id)+"')",'small danger'):'—')+'</td></tr>';
 }))+'</div>';
}
async function revokeParentInvite(id){
 if(!owner()||!confirm('Batalkan undangan ini? Link tidak dapat digunakan lagi.'))return;
 try{let ok=await rpc('revoke_parent_invite_v214',{p_id:id});if(!ok)throw Error('Undangan sudah tidak dapat dibatalkan.');await refresh();toast('Undangan dibatalkan.');}
 catch(e){fail(e)}
}
function openParentInviteForm(){
 if(!owner())return;
 if(location.protocol!=='https:')return toast('Buka aplikasi melalui alamat HTTPS Netlify untuk membuat link yang dapat dibagikan.',true);
 if(!db.athletes.some(a=>a.active))return toast('Tambahkan data atlet aktif terlebih dahulu.',true);
 let body='<form id="makeParentInvite"><div class="form-grid">'+parentLinkChoices([],true)+
 '<div class="span2 notice">Tautan ini memberi akses ke data anak yang dipilih. Kirim secara pribadi hanya kepada wali yang telah diverifikasi. Jangan bagikan di grup.</div>'+
 '<label class="span2 review-confirm"><input name="verified" type="checkbox" required> Saya telah memverifikasi identitas wali dan hak aksesnya untuk seluruh anak yang dipilih.</label>'+
 '</div>'+footer('Buat undangan')+'</form>';
 openModal('Undangan akun orang tua',body);
 $('makeParentInvite').addEventListener('submit',async e=>{
  e.preventDefault();if(!owner())return;
  let f=new FormData(e.target),ids=f.getAll('athlete_id'),btn=e.target.querySelector('button[type=submit]');
  if(!f.get('verified')||ids.length<1||ids.length>20)return toast('Pilih 1–20 atlet dan konfirmasi verifikasi wali.',true);
  if(btn.disabled)return;btn.disabled=true;
  try{
   const r=await rpc('issue_parent_invite_v214',{p_athletes:ids,p_verified:true});
   if(!r||!inviteTokenFrom(r.token))throw Error('Undangan belum terkonfirmasi. Periksa daftar sebelum mencoba kembali.');
   let u=new URL(location.href);u.search='';u.hash='undangan='+r.token;
   const names=ids.map(id=>byId('athletes',id)?.name||'Atlet').join(', ');
   openModal('Undangan siap dibagikan','<div class="modal-body invite-result"><div class="invite-success"><strong>Undangan berhasil dibuat</strong><small>'+esc(names)+'</small></div>'+
    field('Link aktivasi orang tua','<textarea id="inviteURL" readonly rows="3">'+esc(u.href)+'</textarea>')+
    '<div class="notice">Berlaku hingga '+esc(inviteExpiryLabel(r.expires_at))+'. Salin sekarang dan kirim melalui kontak wali terverifikasi. Link hanya ditampilkan sekali.</div>'+
    '<div class="actions"><button type="button" class="primary" onclick="copyText($(\'inviteURL\').value)">Salin link</button><button type="button" onclick="copyInviteMessage()">Salin pesan WA</button><button type="button" onclick="closeModal()">Selesai</button></div></div>');
   await refresh().catch(()=>toast('Undangan dibuat. Perbarui daftar bila diperlukan.',true));
  }catch(e){fail(e);btn.disabled=false}
 });
}
function copyInviteMessage(){
 let url=$('inviteURL')?.value;if(!url)return;
 copyText('Yth. Orang tua/wali Trudgen Swimming Club, silakan aktivasi akun Anda melalui link pribadi berikut:\n'+url+'\nLink berlaku 3 hari dan hanya dapat digunakan sekali. Gunakan email milik Anda dan buat kata sandi sendiri. Jangan teruskan undangan ini kepada orang lain.');
}
function clearInviteFragment(){
 try{let u=new URL(location.href);u.hash='';history.replaceState(null,'',u.href);}catch{}
}
function exitInvitePage(){
 clearInviteFragment();
 // The form is independent of a signed-in session. Return through normal login/session initialization.
 location.reload();
}
function renderParentInviteActivation(initial=''){
 const fixed=inviteTokenFrom(initial);
 stopCam();
 $('app').innerHTML='<div class="auth-wrap"><div class="auth-visual">'+brand()+'<div><h1>Portal Orang Tua</h1><p>Informasi latihan dan perkembangan anak.</p></div><small>Management Online · V2.18</small></div>'+
 '<div class="auth-panel"><div class="card role-login invite-activation"><h1>Aktivasi akun</h1><p class="muted">'+(fixed?'Undangan diterima. Buat akun orang tua Anda.':'Masukkan kode atau link undangan pribadi dari admin klub.')+'</p>'+
 '<form id="parentActivate">'+(!fixed?field('Kode atau link undangan',inp('invite','','required autocomplete="off" placeholder="Tempel undangan" maxlength="1000"')):'')+
 field('Nama orang tua / wali',inp('name','','required maxlength="100" autocomplete="name"'))+
 field('Email',inp('email','','type="email" required maxlength="254" autocomplete="email"'))+
 field('Ulangi email',inp('email_again','','type="email" required maxlength="254" autocomplete="off"'))+
 field('Kata sandi',inp('password','','type="password" required minlength="12" maxlength="128" autocomplete="new-password"'))+
 field('Ulangi kata sandi',inp('confirm_password','','type="password" required minlength="12" maxlength="128" autocomplete="new-password"'))+
 '<label class="invite-consent"><input name="verified" type="checkbox" required> Saya adalah wali yang menerima undangan pribadi ini dan email di atas adalah milik saya.</label>'+
 '<div id="inviteError" role="alert">'+(!configOK()?'<div class="notice warn">Konfigurasi aplikasi belum diisi.</div>':'')+'</div>'+
 '<button type="submit" class="primary" '+(!configOK()?'disabled':'')+'>Buat akun orang tua</button></form>'+
 '<button type="button" class="text-button" onclick="exitInvitePage()">Kembali ke halaman masuk</button></div></div></div>';
 $('parentActivate').addEventListener('submit',async e=>{
  e.preventDefault();let btn=e.target.querySelector('button[type=submit]');if(btn.disabled)return;
  let f=new FormData(e.target),code=fixed||inviteTokenFrom(f.get('invite')),email=f.get('email').trim().toLowerCase(),emailAgain=f.get('email_again').trim().toLowerCase(),pass=f.get('password');
  let err=$('inviteError');err.innerHTML='';
  const show=t=>{err.innerHTML='<div class="notice warn">'+esc(t)+'</div>'};
  if(!code)return show('Kode undangan tidak valid. Periksa link dari admin.');
  if(email!==emailAgain)return show('Kedua alamat email harus sama.');
  if(pass.length<12||pass!==f.get('confirm_password'))return show('Kata sandi minimal 12 karakter dan pengulangan harus sama.');
  if(!f.get('verified'))return show('Konfirmasi identitas Anda.');
  btn.disabled=true;btn.textContent='Mengaktifkan…';
  try{
   let result=await raw('/functions/v1/tsc-parent-register',{method:'POST',body:JSON.stringify({token:code,name:f.get('name').trim(),email,email_again:emailAgain,password:pass,verified:true})},false);
   if(!result?.success)throw Error('Aktivasi belum terkonfirmasi. Hubungi admin klub.');
   // Clear invite token and any prior local session; no password is retained.
   clearInviteFragment();saveSession(null);profile=null;db=emptyDB();
   requestedRole='parent';renderRoleLogin('Akun orang tua berhasil dibuat. Masuk dengan email dan kata sandi yang baru Anda buat.');
  }catch(err){show(err.status===404?'Fitur aktivasi belum dipasang. Hubungi admin klub.':err instanceof TypeError?'Koneksi belum berhasil. Hubungi admin untuk memeriksa status undangan sebelum mencoba kembali.':err.message||'Aktivasi belum terkonfirmasi. Hubungi admin sebelum mencoba kembali.');}
  finally{if(btn.isConnected){btn.disabled=false;btn.textContent='Buat akun orang tua';}}
 });
}
