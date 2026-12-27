/* V2.13 — calendar and multi-session drafting with editable starter technique/recovery doses. */
const TR_PERIOD_DAYS=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
const TR_PERIOD_MODES={end:'Sampai tanggal akhir',count:'Berdasarkan jumlah sesi',target:'Sebelum tanggal target / evaluasi'};
const TR_PERIOD_MAX_SESSIONS=120,TR_PERIOD_MAX_DAYS=366;
let trainingPeriodPreview=null,trainingPeriodSelected='';
// Automatic planning windows, not a prescribed load progression.
function trPhaseRanges(level,n){
 if(level==='beginner'||n<4)return [{phase:level==='beginner'?'skill':'general',from:1,to:n,label:level==='beginner'?'Pembentukan keterampilan':'Persiapan umum'}];
 let a=Math.max(1,Math.floor(n*4/10)),b=Math.max(1,Math.floor(n*3/10)),c=Math.max(1,Math.floor(n*2/10));
 return [{phase:'general',from:1,to:a,label:'Persiapan umum'},{phase:'specific',from:a+1,to:a+b,label:'Persiapan khusus'},{phase:'race',from:a+b+1,to:a+b+c,label:'Pra pertandingan'},{phase:'taper',from:a+b+c+1,to:n,label:'Pertandingan utama · persiapan akhir'}];
}
function trPhaseFor(level,n,i){return trPhaseRanges(level,n).find(r=>i>=r.from&&i<=r.to)}
function trPhaseEnergy(level,r,i,event='mixed'){
 if(r.phase==='skill')return 'TEK';
 if(r.phase==='general')return (event==='sprint'?i%2===1:i%3===1)?'TEK':'A1';
 if(r.phase==='specific')return event==='sprint'?(i===r.to?'RP':i%2===1?'TEK':'A2'):i===r.to?'AT':'A2';
 if(r.phase==='race')return i%2?'RP':event==='distance'?'A2':'TEK';
 return i===r.to?'REC':'TEK';
}
function trPeriodGate(p,s){
 if(!p?.auto_phase)return true;let r=trPhaseRanges(p.level,p.planned_count),ix=r.findIndex(x=>s.series_no>=x.from&&s.series_no<=x.to);
 return ix<=0||!!p.phase_reviews?.[r[ix-1].phase];
}
function trPeriodVolume(rows){
 let meters=0,target=0,pending=0,unplanned=0,special=0,focusCount=0;
 for(let r of rows){let sets=r.sets||[];if(trainingNeedsVolume(r))unplanned++;else{let t=trainingTotals(sets);meters+=t.meters;target+=r.generator_meta?.volume_target_m||t.meters;special+=r.generator_meta?.volume_special_m||0;}if(TRAINING_HIGH.includes(r.generator_meta?.energy))focusCount++;pending+=sets.filter(x=>(TRAINING_HIGH.includes(x.zone)&&(!trainingSetDistance(x)||!trainingHasInterval(x)||!(x.target||trainingTargetCS(x))))||(!trainingSetDistance(x)&&!trainingNum(x.minutes))).length;}
 return {meters,target,pending,unplanned,special,focusCount};
}
function trPeriodVolumeLabel(rows){if(!rows.length)return 'Belum ada sesi';let {meters,target,pending,unplanned}=trPeriodVolume(rows);return (target?trainingFormatM(target)+' target · '+trainingFormatM(meters)+' dirinci':meters?trainingFormatM(meters):'Volume belum ditetapkan')+(unplanned?' · '+unplanned+' sesi tanpa target volume':'')+(pending?' · '+pending+' blok perlu ditinjau':'');}
function trPhaseStrip(p,preview=false,forPrint=false,rows=[]){
 if(!p.auto_phase)return '';
 let ranges=trPhaseRanges(p.level,p.planned_count);
 return '<div class="phase-strip">'+ranges.map((r,i)=>{
  let done=!!p.phase_reviews?.[r.phase],blocked=i>0&&!p.phase_reviews?.[ranges[i-1].phase];
  let desc={skill:'Adaptasi · drill · koordinasi',general:'TEK · A1',specific:'TEK · A2 / rencana zona khusus',race:'TEK · A2 / rencana RP',taper:'TEK · REC / evaluasi'}[r.phase];
  return '<div class="phase-window phase-'+r.phase+'"><small>Sesi '+r.from+(r.to!==r.from?'–'+r.to:'')+'</small><b>'+esc(r.label)+'</b><small>'+desc+'</small><small class="phase-volume">'+esc(trPeriodVolumeLabel(rows.filter(s=>s.series_no>=r.from&&s.series_no<=r.to)))+'</small>'+(!preview&&!forPrint?'<span class="pill '+(done?'':blocked?'amber':'gray')+'">'+(done?'Ditinjau':blocked?'Menunggu fase sebelumnya':'Tinjau fase')+'</span>'+(!done&&!blocked?'<button type="button" class="small" onclick="trReviewPhase(\''+p.id+'\',\''+r.phase+'\')">Catat evaluasi</button>':''):'')+'</div>'
 }).join('')+'</div>';
}
function trReviewPhase(id,phase){
 let p=byId('training_periods',id);if(!p?.auto_phase)return;
 let r=trPhaseRanges(p.level,p.planned_count).find(x=>x.phase===phase);if(!r)return;
 form('Evaluasi '+r.label,field('Catatan evaluasi pelatih','<textarea name="note" required minlength="5" maxlength="1000" rows="4" placeholder="Catat perkembangan teknik, kesiapan, dan keputusan pelatih."></textarea>','span2')+'<label class="span2 review-confirm"><input name="confirmed" type="checkbox" required> Pelatih telah menilai kesiapan dan menyetujui peninjauan fase berikutnya.</label>',async f=>{if(!f.get('confirmed'))throw Error('Konfirmasi evaluasi diperlukan.');await rpc('review_period_phase_v212',{p_id:id,p_phase:phase,p_note:f.get('note').trim()});},'Simpan evaluasi');
}

function trDayAdd(date,n){let d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function trDayOf(date){return (new Date(date+'T00:00:00Z').getUTCDay()+6)%7+1}
function trDateDiff(a,b){return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000)}
function trWeekStart(date){return trDayAdd(date,1-trDayOf(date))}
function trPeriodSchedule(p){
 if(!validISODate(p.start_date)||!TR_PERIOD_MODES[p.mode])throw Error('Isi tanggal mulai dan jenis periode.');
 let days=p.weekdays;
 if(!Array.isArray(days)||days.length<1||days.length>5||new Set(days).size!==days.length||days.some(n=>!Number.isInteger(n)||n<1||n>7))throw Error('Pilih 1–5 hari latihan yang berbeda.');
 if(p.mode==='target'&&!validISODate(p.target_date))throw Error('Isi tanggal target.');
 let limit=p.mode==='count'?trDayAdd(p.start_date,TR_PERIOD_MAX_DAYS-1):p.mode==='target'?trDayAdd(p.target_date,-1):p.end_date;
 if(!validISODate(limit)||limit<p.start_date||trDateDiff(p.start_date,limit)>=TR_PERIOD_MAX_DAYS)throw Error('Tanggal akhir harus pada/setelah tanggal mulai, dengan rentang maksimal 366 hari. Hari target tidak termasuk.');
 if(p.mode==='count'&&(!Number.isInteger(p.planned_count)||p.planned_count<1||p.planned_count>TR_PERIOD_MAX_SESSIONS))throw Error('Jumlah sesi harus 1–120.');
 let dates=[];
 for(let d=p.start_date;d<=limit;d=trDayAdd(d,1)){
  if(days.includes(trDayOf(d)))dates.push(d);
  if(p.mode==='count'&&dates.length===p.planned_count)break;
  if(dates.length>TR_PERIOD_MAX_SESSIONS)throw Error('Periode melebihi 120 sesi; pendekkan rentang atau buat periode terpisah.');
 }
 if(!dates.length)throw Error('Tidak ada hari latihan yang cocok dalam rentang ini.');
 if(p.mode==='count'&&dates.length!==p.planned_count)throw Error('Jumlah sesi tidak tercapai dalam 366 hari; ubah periode.');
 return {dates,end_date:p.mode==='count'?dates.at(-1):limit,first:dates[0],last:dates.at(-1)};
}
function trPeriodValidate(p,sessions,data){
 let cal=trPeriodSchedule(p);
 if(!p.title?.trim()||p.title.length>120||!p.goal?.trim()||p.goal.length>800||!TRAINING_LEVELS[p.level]||!data.branches.some(b=>b.id===p.branch_id&&b.active))throw Error('Lengkapi cabang, judul, tingkat dan tujuan periode.');
 if(p.end_date!==cal.end_date||p.planned_count!==cal.dates.length||!Array.isArray(sessions)||sessions.length!==cal.dates.length)throw Error('Kalender sesi tidak sesuai dengan rencana periode.');
 sessions.forEach((s,i)=>{
  if(s.p_id!==null||s.p_branch!==p.branch_id||s.p_level!==p.level||s.p_date!==cal.dates[i]||s.p_status!=='draft'||(p.auto_phase&&s.p_phase!==trPhaseFor(p.level,p.planned_count,i+1).phase))throw Error('Identitas sesi tidak sesuai periode.');
  validateTrainingPayload(s,data);
 });
 return cal;
}
function trPeriodField(id,label,v,type='text',extra=''){return field(label,inp(id,v,'id="'+id+'" type="'+type+'" '+extra))}
function trPeriodForm(level='beginner'){
 let b=db.branches.find(x=>x.active&&(branch==='all'||x.id===branch));if(!b)return toast('Pilih cabang aktif.',true);
 if(!TRAINING_LEVELS[level])level='beginner';trainingPeriodPreview=null;
 let start=dateNow();
 let html='<section class="span2 tr-period-banner"><h3>1. Identitas program</h3></section>'+
 field('Cabang','<select id="tpBranch" required onchange="trPeriodBranch()">'+branchOptions(b.id,false,true)+'</select>')+
 field('Tingkat','<select id="tpLevel" onchange="trPeriodLevel()">'+trainingOptions(TRAINING_LEVELS,level)+'</select>')+
 field('Kelas / kelompok','<select id="tpPlan" onchange="trSmartScopeChanged(&quot;tp&quot;)">'+trainingPlanOptions(b.id,level,'')+'</select>')+
 field('Pelatih','<select id="tpCoach">'+trainingCoachOptions(b.id,'')+'</select>')+
 field('Nama program periode',inp('title','','id="tpTitle" required maxlength="120" placeholder="Contoh: Pembinaan teknik Januari"'),'span2')+
 field('Tujuan / target evaluasi','<textarea id="tpGoal" required rows="2" maxlength="800" placeholder="Contoh: meninjau penguasaan teknik dan konsistensi gerak."></textarea>','span2')+
 '<section class="span2 tr-period-banner"><h3>2. Kalender</h3></section>'+
 trPeriodField('tpStart','Tanggal mulai',start,'date','required')+
 field('Akhir program','<select id="tpMode" onchange="trPeriodMode()">'+trainingOptions(TR_PERIOD_MODES,'end')+'</select>')+
 '<div id="tpEndWrap">'+trPeriodField('tpEnd','Tanggal akhir (termasuk)',trDayAdd(start,27),'date','required')+'</div>'+
 '<div id="tpCountWrap" hidden>'+trPeriodField('tpCount','Jumlah sesi',8,'number','min="1" max="120" step="1"')+'</div>'+
 '<div id="tpTargetWrap" hidden>'+trPeriodField('tpTarget','Tanggal target / evaluasi',trDayAdd(start,28),'date')+'</div>'+
 field('Frekuensi latihan','<select id="tpFrequency" onchange="trPeriodFrequency()">'+[1,2,3,4,5].map(n=>'<option value="'+n+'" '+(n===2?'selected':'')+'>'+n+' kali / minggu</option>').join('')+'</select>')+
 '<div class="span2 field"><label>Hari latihan (pilih sesuai frekuensi)</label><div class="tp-days">'+TR_PERIOD_DAYS.map((n,i)=>'<label><input type="checkbox" name="tpDay" value="'+(i+1)+'" '+([1,4].includes(i+1)?'checked':'')+'><span>'+n+'</span></label>').join('')+'</div><small class="muted" id="tpDayHint">Pilih 2 hari.</small></div>'+
 '<section class="span2 tr-period-banner"><h3>3. Parameter sesi</h3></section>'+
 field('Panjang kolam','<select id="tpPool" onchange="trSmartScopeChanged(&quot;tp&quot;)">'+[12,25,50,0].map(n=>'<option value="'+n+'" '+(n===25?'selected':'')+'>'+(n?n+' meter':'Area belajar')+'</option>').join('')+'</select>')+
 field('Alokasi durasi tiap sesi','<select id="tpDuration" onchange="trSmartScopeChanged(&quot;tp&quot;)">'+TR_GENERATOR_DURATIONS.map(n=>'<option value="'+n+'" '+(n===(level==='performance'?90:45)?'selected':'')+'>'+n+' menit</option>').join('')+'</select>')+
 field('Spesialisasi nomor','<select id="tpEvent" onchange="trSmartScopeChanged(&quot;tp&quot;)">'+trainingOptions(TR_SMART_EVENTS,'mixed')+'</select>')+
 field('Gaya utama','<select id="tpStroke" onchange="trSmartScopeChanged(&quot;tp&quot;)">'+trainingOptions(Object.fromEntries(TRAINING_MAIN_STROKES.map(x=>[x,x])),'Campuran')+'</select>')+
 field('Variasi sesi','<select id="tpVariation"><option value="rotate">Otomatis: kaki, tangan, koordinasi, seimbang</option>'+trainingOptions(TR_GENERATOR_VARIATIONS,'')+'</select>')+
 '<div class="span2" id="tpSmart"></div><div class="span2 auto-phase-notice"><b>Fase dan susunan latihan otomatis</b><small>Acuan fase digunakan untuk seluruh kalender sesuai batas mingguan. Mode tanggal target berakhir sebelum pertandingan; buat sesi pemulihan terpisah setelah target. Blok zona khusus dan target pace tetap perlu ditinjau. Sesi tanpa acuan tetap draf.</small></div>'+
 '<div class="span2 tr-generate-bar"><div><b>4. Buat dan tinjau kalender</b><small>Setelah Generate, klik Lihat rincian pada sesi yang diinginkan.</small></div><button type="button" class="primary" onclick="trPeriodGenerate()">Generate Periode</button></div>'+
 '<div class="span2" id="tpPreview">'+empty('Kalender belum dibuat.')+'</div>';
 form('Generator Program Periode',html,async()=>{
  if(!trainingPeriodPreview)throw Error('Klik Generate Periode terlebih dahulu.');
  let sig=JSON.stringify(trPeriodRead());if(sig!==trainingPeriodPreview.signature)throw Error('Parameter berubah. Generate ulang kalender sebelum menyimpan.');
  const {period,sessions}=trainingPeriodPreview;
  trPeriodValidate(period,sessions,db);
  let id=await rpc('save_training_period_v212',{p_period:period,p_sessions:sessions});
  trainingPeriodSelected=id;month=months(period.start_date);trainingFilter='all';trainingPeriodPreview=null;
 },'Simpan seluruh sesi sebagai draf');
 $('dialog').classList.add('training-modal');
 $('dialog').querySelector('form').addEventListener('change',e=>{if(e.target?.id!=='tpPreview')trPeriodDirty()});
 $('dialog').querySelector('form').addEventListener('input',e=>{if(e.target?.id==='tpTitle'||e.target?.id==='tpGoal')trPeriodDirty()});
 trPeriodMode();trSmartRender('tp');
}
function trPeriodDirty(){if(trainingPeriodPreview){trainingPeriodPreview=null;let p=$('tpPreview');if(p)p.innerHTML=empty('Parameter berubah. Klik Generate Periode untuk memperbarui kalender.');}}
function trPeriodBranch(){let level=$('tpLevel').value,b=$('tpBranch').value;$('tpPlan').innerHTML=trainingPlanOptions(b,level,'');$('tpCoach').innerHTML=trainingCoachOptions(b,'');trSmartRenderIfChanged('tp');trPeriodDirty()}
function trPeriodLevel(reset=true){let level=$('tpLevel').value;if(reset)trPeriodBranch();}
function trPeriodMode(){let mode=$('tpMode').value;for(let [m,id] of [['end','tpEnd'],['count','tpCount'],['target','tpTarget']]){$(id+'Wrap').hidden=mode!==m;$(id).disabled=mode!==m;$(id).required=mode===m;}trPeriodDirty()}
function trPeriodFrequency(){
 let n=Number($('tpFrequency').value),choices={1:[1],2:[1,4],3:[1,3,5],4:[1,2,4,6],5:[1,2,3,5,6]};
 $('dialog').querySelectorAll('[name=tpDay]').forEach(c=>c.checked=choices[n].includes(Number(c.value)));$('tpDayHint').textContent='Pilih '+n+' hari; pola awal dapat diubah.';trPeriodDirty()
}
function trPeriodRead(){
 let v=id=>$(id).value,mode=v('tpMode'),weekdays=Array.from($('dialog').querySelectorAll('[name=tpDay]:checked')).map(x=>Number(x.value));
 return {branch_id:v('tpBranch'),level:v('tpLevel'),plan_id:v('tpPlan')||null,coach_id:v('tpCoach')||null,title:v('tpTitle').trim(),goal:v('tpGoal').trim(),start_date:v('tpStart'),mode,end_date:mode==='end'?v('tpEnd'):null,target_date:mode==='target'?v('tpTarget'):null,planned_count:mode==='count'?Number(v('tpCount')):null,frequency:Number(v('tpFrequency')),weekdays,pool:Number(v('tpPool')),stroke:v('tpStroke'),duration:Number(v('tpDuration')),variation:v('tpVariation'),event:v('tpEvent')||'mixed',smart_profile:trSmartLoad(trSmartScope('tp'))};
}
function trPeriodBuild(input,data,id=U()){
 if(input.weekdays.length!==input.frequency)throw Error('Jumlah hari yang dicentang harus sama dengan frekuensi.');
 if(!input.title.trim()||!input.goal.trim())throw Error('Isi nama dan tujuan periode.');
 let cal=trPeriodSchedule(input),period={id,branch_id:input.branch_id,level:input.level,title:input.title,goal:input.goal,start_date:input.start_date,end_date:cal.end_date,target_date:input.target_date,mode:input.mode,weekdays:input.weekdays,planned_count:cal.dates.length,auto_phase:true,phase_reviews:{}};
 let scope={branch_id:input.branch_id,plan_id:input.plan_id||null,level:input.level,pool:input.pool,duration:input.duration,stroke:input.stroke,event:input.event||'mixed'};
 let ref=input.smart_profile||null;if(ref)trSmartValidateProfile(ref,scope);
 let weeklyAdded=new Map();
 let sessions=cal.dates.map((date,i)=>{
  let variation=input.variation==='rotate'?['kick','pull','coordination','balanced'][i%4]:input.variation;
  let r=trPhaseFor(input.level,cal.dates.length,i+1),phase=r.phase,energy=trPhaseEnergy(input.level,r,i+1,scope.event);
  let week=trWeekStart(date),added=weeklyAdded.get(week)||0,picked=input.level==='beginner'?{volume:{target:0,reviewed:0,special:0},reason:'Fokus adaptasi dan teknik.'}:trSmartPick(scope,ref,phase,energy,date,data,added);
  let smart=trSmartSafeGenerate({level:input.level,phase,energy,stroke:input.stroke,variation,duration:input.duration,pool:input.pool,volume:picked.volume}),gen=smart.gen;
  weeklyAdded.set(week,added+(gen.meta.volume_target_m||0));
  let source=smart.reason||picked.reason;
  let sets=gen.sets.map(r=>TRAINING_HIGH.includes(r.zone)
    ? {...r,reps:null,distance:null,rest_seconds:null,sendoff_seconds:null,target_time_cs:null,target:'',mode:'ready',interval:'',cue:'Perlu ditetapkan pelatih: dosis, target, jeda dan kesiapan individu.'}
    : {...r});
  return {p_id:null,p_branch:input.branch_id,p_plan:input.plan_id,p_coach:input.coach_id,p_level:input.level,p_date:date,p_pool:input.pool,p_title:('Sesi '+(i+1)+' · '+energy+' · '+TR_GENERATOR_VARIATIONS[variation]+' · '+input.stroke).slice(0,120),p_goal:gen.goal,p_focus:gen.focus,p_phase:phase,p_main_stroke:input.stroke,p_pb:[],p_sets:cleanTrainingSets(sets),p_notes:('Spesialisasi: '+TR_SMART_EVENTS[scope.event]+'.\nSumber V2.15: '+source+'\n'+(i+1===r.to?'Evaluasi akhir fase.':'')),p_status:'draft',p_generator:gen.meta}
 });
 trPeriodValidate(period,sessions,data);return {period,sessions,signature:JSON.stringify(input)};
}
function trPeriodGenerate(){try{
 trainingPeriodPreview=trPeriodBuild(trPeriodRead(),db);
 let p=trainingPeriodPreview.period,ss=trainingPeriodPreview.sessions;
 $('tpPreview').innerHTML=trPeriodSummary(p,ss.map(trPeriodDraftRow),true)+
 '<div class="tp-preview-details" id="tpDetail"></div>';
 $('tpPreview').scrollIntoView({behavior:'smooth',block:'start'});
 }catch(e){trainingPeriodPreview=null;fail(e)}}
function trPeriodDraftRow(s,i){return {id:'',series_no:i+1,session_date:s.p_date,title:s.p_title,focus:s.p_focus,phase:s.p_phase,level:s.p_level,status:'draft',sets:s.p_sets,generator_meta:s.p_generator,main_stroke:s.p_main_stroke,pool_length:s.p_pool,pb_records:[],notes:s.p_notes}}
function trPeriodPreviewSession(i){let s=trainingPeriodPreview?.sessions[i];if(!s)return;let r=trPeriodDraftRow(s,i);$('tpDetail').innerHTML='<div class="card"><h3>'+esc(r.title)+' · '+dateFmt(r.session_date)+'</h3>'+trainingVolumeNotice(r)+(r.notes?'<p class="tr-smart-caption">'+esc(r.notes)+'</p>':'')+trainingCompactPlan(r)+trainingBudgetSummary(r)+trainingZoneSummary(r)+'<p class="muted">Volume rancangan: '+esc(trPeriodVolumeLabel([r]))+'. Setelah disimpan, pilih Edit untuk menyesuaikan dosis. Alokasi waktu meliputi istirahat dan umpan balik.</p></div>';$('tpDetail').scrollIntoView({behavior:'smooth',block:'start'})}
function trPeriodRows(id){return db.training_sessions.filter(s=>s.series_id===id).sort((a,b)=>a.session_date.localeCompare(b.session_date)||a.series_no-b.series_no)}
function trPeriodSummary(p,rows,preview=false,forPrint=false){
 let weeks=new Map();rows.forEach(r=>{let key=trWeekStart(r.session_date);if(!weeks.has(key))weeks.set(key,[]);weeks.get(key).push(r)});
 let ready=rows.filter(r=>r.status==='ready').length,volume=trPeriodVolume(rows),total=volume.target;
 let weekHtml=Array.from(weeks.entries()).map(([w,rr])=>{
  let m=trPeriodVolumeLabel(rr);
  return '<section class="tp-week"><div class="tp-week-head"><h3>'+dateFmt(w)+' – '+dateFmt(trDayAdd(w,6))+'</h3><span>'+rr.length+' sesi · '+esc(m)+'</span></div>'+
  table(['Sesi / tanggal','Fokus / fase','Jarak · durasi','Status',...(!forPrint?['Tindakan']:[])],rr.map(r=>'<tr><td><b>Sesi '+r.series_no+'</b><small>'+TR_PERIOD_DAYS[trDayOf(r.session_date)-1]+', '+dateFmt(r.session_date)+'</small></td><td><b>'+esc(r.title)+'</b><small>'+esc(TRAINING_PHASES[r.phase])+'</small>'+(trainingNeedsVolume(r)&&r.notes?'<small>'+esc(r.notes.split('\n').find(x=>x.startsWith('Sumber V2.15: '))?.replace('Sumber V2.15: ','')||'')+'</small>':'')+'</td><td>'+esc(trPeriodVolumeLabel([r]))+'<small>'+esc(r.generator_meta?.duration||'—')+' menit rencana</small></td><td>'+trainingStatus(r)+'</td>'+(!forPrint?'<td><div class="actions">'+(preview? '<button type="button" class="small" onclick="trPeriodPreviewSession('+(r.series_no-1)+')">Lihat rincian</button>' :button('Lihat',"viewTraining('"+r.id+"')",'small')+button('Edit',"openTraining('"+r.id+"')",'small')+button('PDF',"printTraining('"+r.id+"')",'small')+button('Hapus',"deleteTraining('"+r.id+"')",'small danger'))+'</div></td>':'')+'</tr>'))+'</section>'
 }).join('');
 return '<div class="tp-summary"><div class="tp-summary-title"><h2>'+esc(p.title)+'</h2><p>'+esc(p.goal)+'</p><small>'+esc(bname(p.branch_id))+' · '+esc(TRAINING_LEVELS[p.level])+' · '+dateFmt(p.start_date)+' – '+dateFmt(p.end_date)+(p.target_date?' · Target '+dateFmt(p.target_date):'')+'</small></div>'+trPhaseStrip(p,preview,forPrint,rows)+'<div class="tp-metrics"><div><small>Sesi direncanakan</small><b>'+p.planned_count+'</b></div><div><small>Sesi tersedia</small><b>'+rows.length+'</b></div><div><small>Ditinjau / siap</small><b>'+ready+'</b></div><div><small>Total target volume</small><b>'+(total?trainingFormatM(total):'Belum ada target')+'</b><small>'+ (trainingFormatM(volume.meters)+' dirinci · '+(volume.unplanned?volume.unplanned+' sesi tanpa target':volume.pending?volume.pending+' blok perlu ditinjau':'Tinjau sebelum digunakan'))+'</small></div></div><p class="muted">'+p.weekdays.length+' hari/minggu: '+p.weekdays.map(n=>TR_PERIOD_DAYS[n-1]).join(', ')+'. Jumlah sesi berdasarkan tanggal kalender, termasuk minggu parsial. '+(preview?'Rancangan draf; belum disimpan.':'Jadwal awal tetap tersimpan meskipun sesi diedit atau dihapus.')+'</p>'+trSmartWeeklyChart(weeks)+weekHtml+'</div>'
}
function trPeriodCards(){
 let all=(db.training_periods||[]).filter(selected).sort((a,b)=>b.start_date.localeCompare(a.start_date)||b.created_at.localeCompare(a.created_at));
 let chosen=all.find(p=>p.id===trainingPeriodSelected);
 let cards=all.map(p=>{let rows=trPeriodRows(p.id);return '<div class="tp-card"><div><h3>'+esc(p.title)+'</h3><p>'+esc(bname(p.branch_id))+' · '+esc(TRAINING_LEVELS[p.level])+'</p><small>'+dateFmt(p.start_date)+' – '+dateFmt(p.end_date)+' · '+p.weekdays.length+'x/minggu</small></div><div><strong>'+rows.length+' / '+p.planned_count+'</strong><small>sesi tersimpan</small></div><div class="actions">'+button(chosen?.id===p.id?'Sedang dibuka':'Buka periode',"trPeriodSelect('"+p.id+"')",'small primary')+button('Cetak jadwal',"trPeriodPrint('"+p.id+"')",'small')+'</div></div>'}).join('');
 return '<div class="card tp-panel"><div class="cardhead"><div><h2>Program periode</h2><p class="muted">Semua periode lintas bulan yang dapat diakses.</p></div>'+button('+ Buat periode','trPeriodForm()','primary')+'</div>'+(cards||empty('Belum ada program periode. Buat kalender untuk beberapa sesi sekaligus.'))+'</div>'+
 (chosen?'<div class="card tp-panel" id="tpSelected"><div class="cardhead"><h2>Rincian periode</h2><div class="actions">'+button('Cetak kalender',"trPeriodPrint('"+chosen.id+"')",'primary')+button('Cetak semua sesi',"trPeriodPrintAll('"+chosen.id+"')")+button('Tutup periode','trPeriodSelect(\'\')')+'</div></div>'+trPeriodSummary(chosen,trPeriodRows(chosen.id))+'</div>':'');
}
function trPeriodSelect(id){trainingPeriodSelected=id;render();if(id)$('tpSelected')?.scrollIntoView({behavior:'smooth',block:'start'})}
function trPeriodPrint(id){let p=byId('training_periods',id);if(p)printDoc('Kalender Program Latihan',trPeriodSummary(p,trPeriodRows(id),false,true),p.title)}
function trPeriodPrintAll(id){let p=byId('training_periods',id);if(!p)return;let rows=trPeriodRows(id);if(!rows.length)return toast('Tidak ada sesi untuk dicetak.',true);if(rows.length>20&&!confirm('Cetak '+rows.length+' sesi? Dokumen bisa panjang.'))return;printDoc('Program Latihan Periode',trPeriodSummary(p,rows,false,true)+rows.map(r=>'<div class="tp-print-session"><div class="tp-session-label">Sesi '+r.series_no+' · '+dateFmt(r.session_date)+'</div>'+trainingDoc(r)+'</div>').join(''),p.title)}

function trSmartWeeklyChart(weeks){
 let rows=Array.from(weeks,([w,rr])=>({w,n:rr.length,...trPeriodVolume(rr)})),max=Math.max(1,...rows.map(r=>Math.max(r.target,r.meters)));
 return '<section class="tr-smart-chart"><h3>Profil volume dan fokus latihan mingguan</h3><div class="tr-smart-legend"><span><i></i> Jarak sudah dirinci</span><span><i></i> Target belum dirinci</span></div>'+rows.map(r=>{
  let total=Math.max(r.target,r.meters),draw=100*r.meters/max,gap=Math.max(0,100*(total-r.meters)/max);
  return '<div class="tr-smart-week"><div><b>'+dateFmt(r.w)+'</b><small>'+r.n+' sesi</small></div><div><div class="tr-smart-meter"><i style="width:'+draw+'%"></i><i style="width:'+gap+'%"></i></div><small>'+esc(r.target?trainingFormatM(r.target)+' target · '+trainingFormatM(r.meters)+' dirinci':'Target belum ditetapkan')+(r.unplanned?' · '+r.unplanned+' sesi tanpa target':'')+'</small></div><div><b>'+r.focusCount+' / '+r.n+'</b><small>Fokus zona khusus</small></div></div>'
 }).join('')+'<p class="subtle">Meter mengacu pada rancangan, bukan jarak yang telah ditempuh. Jumlah sesi fokus khusus menunjukkan pilihan zona, bukan ukuran intensitas fisiologis. Draf tanpa target tidak dianggap nol beban.</p></section>';
}
