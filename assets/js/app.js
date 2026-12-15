"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const config=window.KEFA_CONFIG||{};

/* ---------- 페이지 전환 ---------- */
const PAGES=["home","method","field","team","cert","faq","instructor"];
function showPage(){
  let page=(location.hash||"#home").slice(1);
  // 구글 로그인 후 토큰 해시가 붙어 돌아온 경우 강사전용 화면으로 취급
  if(page.includes("access_token=")) page="instructor";
  if(!PAGES.includes(page)) page="home";
  $$(".page").forEach(p=>p.hidden=p.dataset.page!==page);
  $$("[data-nav]").forEach(a=>a.classList.toggle("active",a.dataset.nav===page));
  window.scrollTo({top:0});
}
addEventListener("hashchange",showPage);

/* ---------- 햄버거 메뉴 ---------- */
function bindMenu(){
  const btn=$("#menuBtn"), nav=$("#mainNav");
  if(!btn||!nav) return;
  const desktop=matchMedia("(min-width:900px)");
  const setOpen=open=>{
    nav.hidden=!open;
    btn.setAttribute("aria-expanded",String(open));
    btn.setAttribute("aria-label",open?"메뉴 닫기":"메뉴 열기");
  };
  // PC는 메뉴를 항상 펼쳐서 보여주고, 모바일은 더보기 버튼으로 열고 닫습니다.
  const sync=()=>{ if(desktop.matches){ nav.hidden=false; btn.setAttribute("aria-expanded","false"); } else setOpen(false); };
  desktop.addEventListener("change",sync); sync();
  btn.addEventListener("click",()=>setOpen(nav.hidden));
  nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{ if(!desktop.matches) setOpen(false); }));
}

/* ---------- 교육 현장 월별 기록 (기존 홈페이지 내용) ---------- */
// [월, [[날짜, 기관, 지역, 강사]], ...] 강사가 비어 있으면 기존 홈페이지에 강사 표기가 없던 기록
const RECORDS=[
["2026년 12월 · 1회",[["12.10","강원중학교","","임종원 · 김미해 · 김옥경 · 유솔잎 · 이은진 · 주효서"]]],
["2026년 11월 · 11회",[
["11.2","평택","경기 평택","임종원 · 김옥경"],["11.6","수봉도서관","인천","임종원 · 김옥경 · 유솔잎"],
["11.7","천안청소년","충남 천안","임종원 · 김미해 · 김옥경 · 이은진"],["11.7","숭의누리도서관","인천","임종원"],
["11.10","삼산도서관","인천",""],["11.11","홍원연수원","경기 파주","임종원 · 김미해 · 유솔잎 · 주효서"],
["11.13","서창도서관","인천","임종원 · 김옥경 · 이지혜 · 주효서"],["11.18","홍원연수원","경기 파주","임종원 · 김옥경 · 유솔잎 · 주효서"],
["11.24","양덕중학교","강원 홍천","임종원"],["11.25","홍원연수원","경기 파주","임종원 · 김미해 · 유솔잎 · 주효서"],
["11.27","문막중학교","강원 원주","임종원"]]],
["2026년 10월 · 10회",[
["10.13","대구 3회차","대구","임종원 · 주효서"],["10.14","율목도서관","인천","임종원 · 김옥경 · 유솔잎"],
["10.14","서운도서관","인천","임종원 · 김옥경 · 유솔잎"],["10.16","홍원연수원","경기 파주","임종원 · 김옥경 · 유솔잎"],
["10.19","평택","경기 평택","임종원 · 김옥경"],["10.20","대구 4회차","대구","임종원 · 주효서"],
["10.21","홍원연수원","경기 파주","임종원 · 김옥경 · 유솔잎 · 주효서"],["10.26","평택","경기 평택","임종원 · 김옥경"],
["10.27","대구 5회차","대구","임종원 · 주효서"],["10.29","논산","충남 논산","임종원 · 김미해 · 김옥경 · 유솔잎 · 이지혜 · 정해영"]]],
["2026년 9월 · 8회",[
["9.3","검암도서관","인천","임종원 · 김옥경 · 유솔잎 · 주효서"],["9.8","삼산도서관","인천","임종원 · 이은진 · 정해영 · 주효서"],
["9.10","수봉도서관","인천","임종원 · 김옥경 · 유솔잎 · 주효서"],["9.11","파주","경기 파주","임종원 · 김옥경 · 유솔잎 · 주효서"],
["9.15","대구 1회차","대구","임종원 · 주효서"],["9.16","국제송도도서관","인천","임종원 · 김미해 · 김옥경 · 유솔잎"],
["9.16","화도진도서관","인천","임종원 · 김미해 · 김옥경 · 유솔잎"],["9.29","대구 2회차","대구","임종원 · 주효서"]]],
["2026년 7월 · 4회",[
["7.6","인천생활과학고","인천",""],["7.7","서창도서관","인천",""],["7.11","숭의누리도서관","인천",""],["7.13","인천금융고","인천",""]]],
["2026년 6월 · 3회",[
["6.11","검암도서관","인천",""],["6.19","인천뷰티예술고","인천",""],["6.23","청라국제도서관","인천",""]]],
["2026년 5월 · 4회",[
["5.22","서운도서관","인천",""],["5.22","화도진도서관","인천",""],["5.26","인천비즈니스고","인천",""],["5.26","남동논현도서관","인천",""]]],
["2026년 3월 · 1회",[["3.6","36사단","강원 원주","임종원"]]],
["2025년 12월 · 1회",[["12.12","홍원연수원","경기 파주","임종원"]]],
["2025년 11월 · 1회",[["11.28","송도국제도시도서관","인천 · 일반시민","임종원 · 김미해 · 정해영 · 황유진"]]],
["2025년 10월 · 3회",[
["10.2","인천해사고","인천 · 기관과 2학년",""],["10.20","재능대학교 (부평어울림센터)","인천 · 청년","임종원 · 김미해 · 정해영 · 주효서"],
["10.30","인천해사고","인천 · 항해과 2학년",""]]],
["2025년 8월 · 3회",[
["8.4","성공회원주나눔의집 햇살지역아동센터","강원 원주","임종원"],
["8.11","청년일자리센터 (제물포스마트타운)","인천",""],
["8.28","인천고용복지플러스센터 (제물포스마트타운)","인천","임종원 · 김미해 · 김재용 · 정해영"]]],
["2025년 7월 · 3회",[
["7.21","인천생활과학고","인천 · 3학년","임종원 · 김미해 · 정해영 · 주효서"],
["7.23","서원지역아동센터","","임종원"],["7.24","서원지역아동센터","","임종원"]]],
["2025년 6월 · 2회",[
["6.13","한국폴리텍대학 인천캠퍼스","인천 · 성인","임종원 · 김미해 · 신현정"],
["6.20","한국폴리텍대학 인천캠퍼스","인천 · 성인","임종원 · 주효서"]]],
["2025년 5월 · 2회",[
["5.30","한국폴리텍대학 인천캠퍼스","인천 · 성인",""],
["5.30","청년일자리센터 (제물포스마트타운)","인천 · 청년",""]]],
["2025년 4월 · 3회",[
["4.3","사내중학교","","임종원"],["4.21","새하늘지역아동센터","","임종원"],
["4.21","원주고등학교 위탁학생반","강원 원주","임종원"]]],
["2025년 2월 · 1회",[["2.19","한국청소년활동진흥원 전문연수","부산","임종원"]]],
["2023년 11월 · 1회",[["11월","횡성중학교","강원 횡성","임종원"]]],
["2023년 5월 · 1회",[["5.13","충북 단재교육연수원","충북","임종원"]]]
];
function renderRecords(){
  const box=$("#monthlyRecords"); if(!box) return;
  box.innerHTML=RECORDS.map(([month,items],i)=>`
    <details class="month" ${i===0?"open":""}>
      <summary>${month}</summary>
      <ul>${items.map(([date,place,region,teachers])=>`
        <li><span class="date">${date}</span><span class="place">${place}</span>
        ${region?`<span class="region">${region}</span>`:""}
        ${teachers?`<button type="button" class="teacher-btn" aria-expanded="false">강사 보기</button>
        <span class="teachers" hidden>${teachers}</span>`:""}
        </li>`).join("")}</ul>
    </details>`).join("");
  $$(".teacher-btn",box).forEach(btn=>btn.addEventListener("click",()=>{
    const t=btn.parentElement.querySelector(".teachers");
    const open=t.hidden; t.hidden=!open;
    btn.textContent=open?"접기":"강사 보기";
    btn.setAttribute("aria-expanded",String(open));
  }));
}

/* ---------- FAQ (기존 홈페이지 내용) ---------- */
const FAQ=[
["정식 등록된 교육기관인가요?","네, 한국경제금융교육원은 2021년에 설립된 사업자 등록 교육기관입니다. 경제교육과 강사 양성, 보드게임 기반 교육 콘텐츠 개발, 온라인 교육 서비스를 제공하는 교육 전문 기관입니다."],
["민간자격이면 국가 공인 자격과 다른가요?","민간자격은 국가가 직접 인정하는 자격과는 다릅니다. 다만 한국직업능력연구원에 등록된 민간자격은 법적 근거를 갖추고 있으며, 교육 현장에서 전문성을 보여 주는 자료로 활용할 수 있습니다. 한국경제금융교육원의 경제교육지도사는 민간자격 등록을 마쳤습니다(등록번호 2026-002819)."],
["지금 바로 자격을 취득할 수 있나요?","1기 2급 과정은 진행을 마쳤고, 2기는 2027년 1월에 진행할 예정입니다. 자세한 일정은 별도로 안내해 드립니다. 카카오톡 채널로 문의해 주시면 우선 안내받으실 수 있습니다."],
["경제교육지도사가 되면 어디서 활동할 수 있나요?","유아 교육기관과 초·중·고등학교, 평생교육원, 지역 문화센터, 기업 교육 프로그램 등 다양한 현장에서 경제교육 강사로 활동할 수 있습니다. 다만 자격 취득 자체가 채용을 보장하지는 않으며, 실제 채용은 개인의 역량과 기관의 방침에 따라 달라질 수 있습니다."],
["경제나 교육 전공이 아니어도 가능한가요?","전공과 관계없이 경제교육에 관심과 학습 의지가 있다면 누구나 도전할 수 있도록 과정을 설계하고 있습니다. 다만 교육 현장 경험과 기초 경제 이해도에 따라 학습 난이도는 달라질 수 있습니다."],
["2급과 1급 중 어떤 것부터 취득해야 하나요?","원칙적으로 2급부터 시작하시기를 권장합니다. 1급은 2급 취득자나 이에 준하는 교육 경력이 있는 분을 대상으로 하며, 교육 설계와 컨설팅 역량을 더 깊이 다룹니다. 1급 과정은 2급 과정을 이수한 분을 대상으로 개설할 예정입니다."],
["이 자격증이 있으면 재테크나 투자 조언을 할 수 있나요?","아닙니다. 경제교육지도사는 교육 전문 자격으로, 금융상품 판매나 투자 자문 자격과는 다릅니다. 특정 금융상품을 추천하거나 개인 재무설계를 대행하려면 별도의 법적 자격이 필요합니다."],
["교육 과정 비용은 어떻게 되나요?","1기 2급 과정은 30만원으로 진행했고, 2기 2급 과정도 30만원으로 예정되어 있습니다. 1급 과정 비용은 추후 공지를 통해 안내해 드리겠습니다."],
["자격 갱신이나 보수 교육이 필요한가요?","네, 교육 품질을 유지하기 위해 보수 교육을 연 2회, 상반기와 하반기에 각 1회 실시합니다."],
["온라인으로도 수강이 가능한가요?","교육 방식(대면·온라인·블렌디드)은 교육과정 설계 과정에서 결정합니다. 체험형 교육의 특성상 일부 과정은 대면이 필요할 수 있으며, 이론 과정 등은 온라인 병행을 검토하고 있습니다."],
["자격을 취득하면 바로 강사로 취업이 보장되나요?","자격 취득이 취업을 보장하지는 않습니다. 경제교육지도사는 교육 현장에서의 전문성을 보여 주는 자격이며, 실제 채용 여부는 개인의 역량과 경력, 해당 기관의 채용 방침에 따라 달라집니다."]
];
function renderFaq(){
  const box=$("#faqList"); if(!box) return;
  box.innerHTML=FAQ.map(([q,a])=>`<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join("");
}

/* ---------- Supabase (설정했을 때만 로드) ---------- */
let supabaseClient=null, supabasePromise=null;
function supabaseConfigured(){return Boolean(config.supabaseUrl&&config.supabaseAnonKey);}
// 여러 곳에서 동시에 불러도 스크립트와 클라이언트를 한 번만 만듭니다.
function getSupabase(){
  if(supabaseClient) return Promise.resolve(supabaseClient);
  if(!supabaseConfigured()) return Promise.resolve(null);
  if(!supabasePromise){
    supabasePromise=(async()=>{
      if(!window.supabase){
        await new Promise((resolve,reject)=>{
          const s=document.createElement("script");
          s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js";
          s.integrity="sha384-52qrr4g2otI6DO3GY9aVkrMvpcIQmZsUFXzMF3SqV/x7cWDxfdXmNBaNj1lio1MV";
          s.crossOrigin="anonymous";
          s.onload=resolve; s.onerror=reject; document.head.appendChild(s);
        });
      }
      supabaseClient=window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey);
      return supabaseClient;
    })().catch(err=>{supabasePromise=null;throw err;});
  }
  return supabasePromise;
}

/* ---------- 문의 ---------- */
async function submitInquiry(e){
  e.preventDefault();
  const status=$("#inquiryStatus"), data=Object.fromEntries(new FormData(e.target).entries());
  if(data.website) return; // 스팸 봇이 숨은 칸을 채운 경우 무시
  const sb=await getSupabase().catch(()=>null);
  if(sb){
    const {error}=await sb.from("inquiries").insert({
      name:data.name, phone:data.phone, org:data.org||null,
      type:data.type, message:data.message
    });
    status.textContent=error?"문의 저장에 실패했습니다. 카카오톡으로 문의해 주세요.":"문의가 접수되었습니다. 감사합니다.";
    if(!error) e.target.reset();
  }else{
    // 설정 전에는 접수된 것처럼 속이지 않고, 카카오톡 안내와 함께 이 브라우저에만 임시 저장
    const drafts=JSON.parse(localStorage.getItem("kefa_inquiry_drafts")||"[]");
    drafts.push({...data,at:new Date().toISOString()});
    localStorage.setItem("kefa_inquiry_drafts",JSON.stringify(drafts));
    status.textContent="아직 문의 저장 연결 전이라 이 브라우저에만 임시 저장했습니다. 빠른 상담은 카카오톡으로 문의해 주세요.";
  }
}

/* ---------- 강사 로그인: Supabase Auth + Google OAuth + 관리자 승인 ---------- */
let currentUser=null, currentIsAdmin=false, currentApplication=null, previewMode=false;

async function googleLogin(){
  const status=$("#loginStatus");
  const sb=await getSupabase().catch(()=>null);
  if(!sb){
    status.textContent="아직 구글 로그인 연결 전입니다. config.js에 Supabase 값을 넣으면 실제 구글 로그인이 됩니다. (README 참고)";
    return;
  }
  // redirect_to에 #instructor 해시를 넣으면 Supabase가 인증 토큰 해시를
  // 그 뒤에 붙여(#instructor%23access_token=...) 세션을 인식하지 못합니다.
  // 해시 없이 현재 주소(경로까지만)로 돌아오게 하고, 돌아온 뒤
  // checkInstructorAccess가 강사전용 화면으로 이동시킵니다.
  let redirectTo=config.authRedirectTo||(location.origin+location.pathname);
  redirectTo=redirectTo.split("#")[0];
  const {error}=await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo}});
  if(error) status.textContent="구글 로그인을 시작하지 못했습니다: "+error.message;
}

/* 로그인 후 주소에 붙어 온 인증 토큰을 세션으로 처리하고 주소를 정리합니다.
   정상 형태(#access_token=...)와 예전 오류 형태
   (#instructor%23access_token=...)를 모두 처리합니다. */
async function consumeAuthHash(sb){
  const raw=location.hash||"";
  if(!raw.includes("access_token=")) return false;
  const decoded=decodeURIComponent(raw);
  const params=new URLSearchParams(decoded.slice(decoded.indexOf("access_token=")));
  const accessToken=params.get("access_token");
  const refreshToken=params.get("refresh_token");
  if(accessToken&&refreshToken){
    await sb.auth.setSession({access_token:accessToken,refresh_token:refreshToken}).catch(()=>null);
  }
  // 토큰이 주소에 남지 않게 강사전용 해시로 깨끗이 교체
  history.replaceState(null,"",location.pathname+location.search+"#instructor");
  showPage();
  return true;
}

async function checkInstructorAccess(){
  const sb=await getSupabase().catch(()=>null);
  if(!sb) return;
  const returnedFromLogin=await consumeAuthHash(sb);
  const {data:{session}}=await sb.auth.getSession();
  if(!session) return;
  // 로그인 직후 돌아왔거나 이미 로그인된 상태로 강사전용에 들어온 경우
  // 강사전용 화면에서 신청/대기/공지 중 맞는 화면을 보여줍니다.
  if(returnedFromLogin||location.hash==="#instructor"){
    if(location.hash!=="#instructor"){
      history.replaceState(null,"",location.pathname+location.search+"#instructor");
    }
    showPage();
  }
  currentUser=session.user;
  const email=currentUser.email||"";

  // 1) 관리자 여부: admins 테이블에 로그인 이메일이 있으면 관리자
  const adminRes=await sb.from("admins").select("email,name").eq("email",email).maybeSingle();
  if(!adminRes.error&&adminRes.data){
    currentIsAdmin=true;
    enterInstructor(`${adminRes.data.name||email} 관리자님`,true);
    loadNotices(); loadInquiries(); loadPhotos(); loadVods(); loadApplications(); loadPublicGallery(); loadMyProfile(); loadTeam();
    return;
  }
  currentIsAdmin=false;

  // 2) 일반 강사: 본인 승인 신청 상태 확인
  const appRes=await sb.from("instructor_applications")
    .select("*").eq("user_id",currentUser.id).maybeSingle();
  if(appRes.error){
    showApplicationPanel(null);
    $("#applicationStatus").textContent="신청 상태를 불러오지 못했습니다. 잠시 후 다시 로그인해 주세요.";
    return;
  }
  currentApplication=appRes.data||null;
  if(currentApplication&&currentApplication.status==="approved"){
    enterInstructor(`${currentApplication.name||email} 강사님`,false);
    loadNotices(); loadInquiries(); loadPhotos(); loadVods(); loadMyProfile();
    return;
  }
  // 미신청/대기 중/거절: 강사 화면 대신 승인 신청 화면
  showApplicationPanel(currentApplication);
}

function showApplicationPanel(application){
  $("#loginPanel").hidden=true;
  $("#instructorApp").hidden=true;
  $("#applicationPanel").hidden=false;
  const email=currentUser?.email||application?.email||"";
  $("#applicationEmail").textContent=email?`로그인 계정: ${email}`:"";
  const nameInput=$("#applicationName"), phoneInput=$("#applicationPhone"),
        messageInput=$("#applicationMessage"), submitBtn=$("#applicationSubmitBtn"),
        intro=$("#applicationIntro"), status=$("#applicationStatus");
  if(application){
    nameInput.value=application.name||"";
    phoneInput.value=application.phone||"";
    messageInput.value=application.message||"";
  }else{
    const meta=currentUser?.user_metadata||{};
    nameInput.value=meta.full_name||meta.name||"";
  }
  submitBtn.disabled=false;
  status.classList.remove("error");
  if(application&&application.status==="pending"){
    intro.textContent="승인 신청이 접수되어 관리자 확인을 기다리고 있습니다. 승인되면 강사 화면이 열립니다.";
    status.textContent="현재 상태: 승인 대기 중";
    submitBtn.textContent="신청 내용 수정하기";
  }else if(application&&application.status==="rejected"){
    intro.textContent="이전 신청이 승인되지 않았습니다. 내용을 고쳐 다시 신청할 수 있습니다.";
    status.textContent="현재 상태: 승인되지 않음";
    submitBtn.textContent="다시 신청하기";
  }else{
    intro.textContent="구글 로그인이 확인됐습니다. 이름만 입력하면 신청할 수 있습니다. 연락처와 신청 메시지는 선택입니다.";
    status.textContent="";
    submitBtn.textContent="승인 신청하기";
  }
}

async function submitApplication(e){
  e.preventDefault();
  const status=$("#applicationStatus"), btn=$("#applicationSubmitBtn");
  const nameInput=$("#applicationName");
  const showError=msg=>{
    status.textContent=msg;
    status.classList.add("error");
    status.scrollIntoView({behavior:"smooth",block:"center"});
  };
  status.classList.remove("error");
  const name=nameInput.value.trim();
  if(!name){
    showError("이름을 입력해 주세요. 이름만 입력하면 신청할 수 있습니다.");
    nameInput.focus();
    return;
  }
  const originalText=btn.textContent;
  btn.disabled=true;
  btn.textContent="신청 중...";
  status.textContent="신청을 저장하고 있습니다...";
  try{
    const sb=await getSupabase().catch(()=>null);
    if(!sb) throw new Error("아직 로그인 연결 전이라 신청을 저장할 수 없습니다.");
    // 세션이 늦게 잡힌 경우를 대비해 현재 로그인 사용자를 다시 확인합니다.
    if(!currentUser){
      const {data:{session}}=await sb.auth.getSession();
      currentUser=session?.user||null;
    }
    if(!currentUser) throw new Error("로그인 상태가 확인되지 않았습니다. 로그아웃 후 다시 로그인해 주세요.");
    const payload={
      user_id:currentUser.id,
      email:currentUser.email,
      name,
      phone:$("#applicationPhone").value.trim()||null,
      message:$("#applicationMessage").value.trim()||null,
      status:"pending",
      reviewed_by:null,
      reviewed_at:null,
      updated_at:new Date().toISOString()
    };
    let result;
    if(currentApplication){
      result=await sb.from("instructor_applications")
        .update(payload).eq("id",currentApplication.id).select("*").maybeSingle();
    }else{
      result=await sb.from("instructor_applications")
        .insert(payload).select("*").maybeSingle();
    }
    if(result.error) throw new Error("신청 저장에 실패했습니다: "+result.error.message);
    currentApplication=result.data||{...payload,id:currentApplication?.id};
    showApplicationPanel(currentApplication);
    $("#applicationStatus").textContent="승인 신청이 접수됐습니다. 관리자 승인 후 강사 화면을 사용할 수 있습니다.";
  }catch(err){
    showError(err?.message||"신청 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
  }finally{
    btn.disabled=false;
    if(btn.textContent==="신청 중...") btn.textContent=originalText;
  }
}

/* ---------- 관리자: 승인 신청 목록 ---------- */
const APPLICATION_STATUS_LABEL={pending:"승인 대기 중",approved:"승인됨",rejected:"거절됨"};
async function loadApplications(){
  const box=$("#applicationList"); if(!box) return;
  const sb=previewMode?null:await getSupabase().catch(()=>null);
  if(!sb){
    // 배포 전 미리보기에서만 보이는 예시 (실제 데이터 아님)
    box.innerHTML=`<article class="card application-card">
      <h3>예시 신청 · 홍길동</h3>
      <p class="status">승인 대기 중</p>
      <p>teacher@example.com · 010-0000-0000</p>
      <p>경제교육지도사 수료, 수업 가능합니다.</p>
      <p class="note">미리보기 예시입니다. 실제 신청은 Supabase 연결 후 표시됩니다.</p></article>`;
    return;
  }
  if(!currentIsAdmin) return;
  const {data,error}=await sb.from("instructor_applications")
    .select("*").order("created_at",{ascending:false});
  if(error){box.innerHTML="<p class='note'>신청 목록을 불러오지 못했습니다.</p>";return;}
  if(!data||!data.length){box.innerHTML="<p class='note'>아직 승인 신청이 없습니다.</p>";return;}
  box.innerHTML=data.map(a=>`
    <article class="card application-card">
      <h3>${escapeHtml(a.name||"이름 없음")}</h3>
      <p class="status">${APPLICATION_STATUS_LABEL[a.status]||escapeHtml(a.status)}</p>
      <p>${escapeHtml(a.email||"")}${a.phone?" · "+escapeHtml(a.phone):""}</p>
      ${a.message?`<p>${escapeHtml(a.message)}</p>`:""}
      <p class="note">신청일 ${new Date(a.created_at).toLocaleString("ko-KR")}${
        a.reviewed_at?` · 처리일 ${new Date(a.reviewed_at).toLocaleString("ko-KR")}`:""}</p>
      <div class="btn-row">
        <button class="btn primary small" type="button" data-review-id="${a.id}" data-review-status="approved" ${a.status==="approved"?"disabled":""}>승인</button>
        <button class="btn ghost small" type="button" data-review-id="${a.id}" data-review-status="rejected" ${a.status==="rejected"?"disabled":""}>거절</button>
      </div>
    </article>`).join("");
  $$("[data-review-id]",box).forEach(btn=>btn.addEventListener("click",()=>
    reviewApplication(btn.dataset.reviewId,btn.dataset.reviewStatus)));
}
async function reviewApplication(id,status){
  const note=$("#applicationsStatus");
  const sb=await getSupabase().catch(()=>null);
  if(previewMode||!sb||!currentIsAdmin){note.textContent="미리보기에서는 승인/거절할 수 없습니다. 실제 관리자 로그인 후 처리하세요.";return;}
  const {error}=await sb.from("instructor_applications").update({
    status,
    reviewed_by:currentUser?.email||null,
    reviewed_at:new Date().toISOString(),
    updated_at:new Date().toISOString()
  }).eq("id",id);
  note.textContent=error
    ?"처리하지 못했습니다. 잠시 후 다시 시도해 주세요."
    :(status==="approved"?"승인했습니다. 해당 강사가 강사 화면을 사용할 수 있습니다.":"거절했습니다. 해당 강사는 다시 신청할 수 있습니다.");
  if(!error) loadApplications();
}

function enterInstructor(who,isAdmin=false){
  $("#loginPanel").hidden=true;
  $("#applicationPanel").hidden=true;
  $("#instructorApp").hidden=false;
  $("#instructorWho").textContent=who;
  const tab=$("#applicationsTabBtn");
  if(tab) tab.hidden=!isAdmin;
}
async function logout(){
  const sb=await getSupabase().catch(()=>null);
  if(sb) await sb.auth.signOut();
  currentUser=null; currentIsAdmin=false; currentApplication=null; previewMode=false; myProfile=null;
  $("#instructorApp").hidden=true;
  $("#applicationPanel").hidden=true;
  $("#loginPanel").hidden=false;
  ["#vodList","#inquiryList","#instructorGallery","#applicationList"].forEach(id=>{const el=$(id); if(el) el.innerHTML="";});
  $("#profileForm")?.reset(); profCropper.clear();
  const pv=$("#profPhotoPreview"); if(pv) pv.hidden=true;
  loadPublicGallery(); loadTeam();
}

/* ---------- 강사 데이터 (Supabase 연결 시) ---------- */
async function loadNotices(){
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  const {data}=await sb.from("notices").select("*").order("created_at",{ascending:false});
  if(data&&data.length) $("#noticeList").innerHTML=data.map(n=>
    `<article class="card"><h3>${escapeHtml(n.title)}</h3><p>${escapeHtml(n.body||"")}</p>
     <p class="note">${new Date(n.created_at).toLocaleDateString("ko-KR")}</p></article>`).join("");
}
async function loadInquiries(){
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  const box=$("#inquiryList");
  if(currentIsAdmin){
    const {data}=await sb.from("inquiries").select("*").order("created_at",{ascending:false});
    if(data) box.innerHTML=data.length?data.map(q=>
      `<article class="card"><h3>${escapeHtml(q.type||"문의")} · ${escapeHtml(q.name)}</h3>
       <p>${escapeHtml(q.org||"")} ${escapeHtml(q.phone||"")}</p><p>${escapeHtml(q.message||"")}</p>
       <p class="note">${new Date(q.created_at).toLocaleString("ko-KR")}</p></article>`).join("")
      :"<p class='note'>아직 문의가 없습니다.</p>";
    return;
  }
  // 일반 강사: 이름·연락처는 가져오지 않습니다 (DB 뷰도 두 항목을 제공하지 않음)
  const {data,error}=await sb.from("inquiries_for_instructors")
    .select("id,type,org,message,created_at").order("created_at",{ascending:false});
  if(error){box.innerHTML="<p class='note'>문의 내역을 불러오지 못했습니다.</p>";return;}
  const head="<p class='note'>고객 이름과 연락처는 개인정보 보호를 위해 관리자만 볼 수 있습니다.</p>";
  box.innerHTML=head+(data.length?data.map(q=>
    `<article class="card"><h3>${escapeHtml(q.type||"문의")}${q.org?" · "+escapeHtml(q.org):""}</h3>
     <p>${escapeHtml(q.message||"")}</p>
     <p class="note">${new Date(q.created_at).toLocaleString("ko-KR")}</p></article>`).join("")
    :"<p class='note'>아직 문의가 없습니다.</p>");
}
async function loadPhotos(){
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  const {data}=await sb.from("lecture_photos").select("*").order("created_at",{ascending:false});
  if(!data) return;
  // 사진 저장소는 비공개입니다. 승인 강사(관리자 포함)로 로그인한
  // 상태에서만 1시간짜리 서명된 주소를 만들어 강사 화면에 보여줍니다.
  // 강사 업로드 사진은 공개 갤러리에 직접 노출하지 않습니다.
  const paths=data.map(p=>p.storage_path).filter(Boolean);
  const signed=new Map();
  if(paths.length){
    const {data:signedData}=await sb.storage.from("lecture-photos").createSignedUrls(paths,3600);
    (signedData||[]).forEach(item=>{
      if(item&&item.signedUrl&&!item.error) signed.set(item.path,item.signedUrl);
    });
  }
  const byId=new Map(data.map(p=>[String(p.id),p]));
  // 이미 홈페이지에 공개된 사진은 버튼 대신 '공개됨'으로 표시합니다.
  const publishedIds=new Set();
  if(currentIsAdmin){
    const {data:pub}=await sb.from("public_gallery").select("source_photo_id");
    (pub||[]).forEach(g=>{ if(g.source_photo_id) publishedIds.add(String(g.source_photo_id)); });
  }
  const card=p=>{
    const url=signed.get(p.storage_path);
    const media=!url
      ?`<p class="note">사진을 불러올 수 없습니다. 다시 로그인해 주세요.</p>`
      :p.media_type==="video"
        ?`<video src="${escapeHtml(url)}" controls playsinline preload="metadata"></video>`
        :`<img src="${escapeHtml(url)}" alt="${escapeHtml(p.title||"강의 현장 사진")}">`;
    const publish=(currentIsAdmin&&p.media_type!=="video"&&url)
      ?(publishedIds.has(String(p.id))
        ?`<span class="pub-badge">✓ 공개됨</span>`
        :`<button type="button" class="btn ghost small" data-publish-id="${escapeHtml(String(p.id))}">홈페이지에 공개하기</button>`):"";
    const edit=currentIsAdmin
      ?`<button type="button" class="btn ghost small" data-edit-id="${escapeHtml(String(p.id))}">정보 수정</button>`:"";
    const actions=[edit,publish].filter(Boolean).join(" ");
    return `<figure>${media}<figcaption>${[p.title,p.lecture_date,p.place,p.target,p.teacher].filter(Boolean).map(escapeHtml).join(" · ")}${actions?"<br>"+actions:""}</figcaption></figure>`;
  };
  const gal=$("#instructorGallery");
  gal.innerHTML=data.map(card).join("");
  $$("[data-publish-id]",gal).forEach(btn=>btn.addEventListener("click",()=>publishPhoto(byId.get(btn.dataset.publishId),btn)));
  $$("[data-edit-id]",gal).forEach(btn=>btn.addEventListener("click",()=>openEdit("photo",byId.get(btn.dataset.editId))));
}

/* ---------- 공개 현장 갤러리 (홈페이지 교육 현장) ---------- */
async function loadPublicGallery(){
  const box=$("#publicGallery"); if(!box) return;
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  const {data,error}=await sb.from("public_gallery").select("*")
    .order("lecture_date",{ascending:false,nullsFirst:false}).order("created_at",{ascending:false}).limit(60);
  if(error||!data||!data.length){box.innerHTML="";const e=$("#galleryEmpty");if(e)e.hidden=false;return;}
  const e=$("#galleryEmpty"); if(e) e.hidden=true;
  const tints=["a","b","c","d"];
  box.innerHTML=data.map((g,i)=>{
    const {data:u}=sb.storage.from("public-gallery").getPublicUrl(g.storage_path);
    const label=[g.place,g.title].filter(Boolean);
    return `<figure class="field-card tint-${tints[i%4]}">
      <img src="${escapeHtml(u.publicUrl)}" alt="${escapeHtml(label.join(" "))} 경제교육 현장" loading="lazy">
      <figcaption><strong>${label.map(t=>`<span>${escapeHtml(t)}</span>`).join("")}</strong><i></i>
      ${g.target?`<span class="field-target">대상자 : ${escapeHtml(g.target)}</span>`:""}
      <small>한국경제금융교육원</small></figcaption>
      ${currentIsAdmin?`<button type="button" class="gal-edit btn small" data-pubedit-id="${escapeHtml(String(g.id))}">수정</button>`:""}
      ${currentIsAdmin?`<button type="button" class="gal-del btn small" data-unpublish-id="${escapeHtml(String(g.id))}" data-path="${escapeHtml(g.storage_path)}">내리기</button>`:""}
    </figure>`;
  }).join("");
  const pubById=new Map(data.map(g=>[String(g.id),g]));
  $$("[data-pubedit-id]",box).forEach(btn=>btn.addEventListener("click",()=>openEdit("public",pubById.get(btn.dataset.pubeditId))));
  $$("[data-unpublish-id]",box).forEach(btn=>btn.addEventListener("click",()=>unpublishPhoto(btn.dataset.unpublishId,btn.dataset.path)));
}
/* ---------- 사진 정보 수정 (관리자) ---------- */
let editState=null;
function openEdit(kind,item){
  if(!currentIsAdmin||!item) return;
  editState={kind,id:item.id};
  $("#editHeading").textContent=kind==="public"?"공개 사진 정보 수정":"사진 정보 수정";
  $("#editName").value=item.title||"";
  $("#editPlace").value=item.place||"";
  $("#editDate").value=item.lecture_date||"";
  $("#editTeacher").value=item.teacher||"";
  $("#editTarget").value=item.target||"";
  $("#editTeacherRow").hidden=kind!=="photo";
  $("#editTargetRow").hidden=false;
  $("#editStatus").textContent="";
  $("#editDialog").showModal();
}
async function saveEdit(e){
  e.preventDefault();
  if(!currentIsAdmin||!editState) return;
  const status=$("#editStatus"), btn=$("#editSave");
  const title=$("#editName").value.trim();
  if(!title){status.textContent="제목을 입력해 주세요.";return;}
  const base={title,place:$("#editPlace").value.trim()||null,lecture_date:$("#editDate").value||null,target:$("#editTarget").value.trim()||null};
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  btn.disabled=true; status.textContent="저장하는 중입니다...";
  const isPublic=editState.kind==="public";
  const patch=isPublic?base:{...base,teacher:$("#editTeacher").value.trim()||null};
  const {data,error}=await sb.from(isPublic?"public_gallery":"lecture_photos")
    .update(patch).eq("id",editState.id).select("id");
  btn.disabled=false;
  if(error||!data||!data.length){status.textContent="저장하지 못했습니다. 관리자 계정으로 로그인했는지 확인해 주세요.";return;}
  $("#editDialog").close(); editState=null;
  if(isPublic) loadPublicGallery(); else loadPhotos();
}

async function publishPhoto(p,btn){
  const note=$("#photoStatus");
  if(!p||!currentIsAdmin) return;
  if(!confirm("이 사진을 홈페이지에 공개합니다.\n촬영된 분(아동 포함)과 기관·보호자의 사진 게시 동의를 확인하셨나요?")) return;
  let target=(p.target||"").trim();
  if(!target) target=(prompt("대상자를 입력해 주세요. 예: 초등학생, 일반 성인 (비우면 표시하지 않음)","")||"").trim();
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  btn.disabled=true; note.textContent="공개 갤러리에 올리는 중입니다...";
  const dl=await sb.storage.from("lecture-photos").download(p.storage_path);
  if(dl.error){note.textContent="원본 사진을 불러오지 못했습니다.";btn.disabled=false;return;}
  const ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[dl.data.type];
  if(!ext){note.textContent="공개는 JPG·PNG·WebP 사진만 가능합니다. (영상·HEIC 제외)";btn.disabled=false;return;}
  // 원본 파일명(이름이 들어 있을 수 있음)은 쓰지 않고 새 이름으로 올립니다.
  const path=`${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
  const up=await sb.storage.from("public-gallery").upload(path,dl.data,{contentType:dl.data.type});
  if(up.error){note.textContent="공개 업로드 실패: "+up.error.message;btn.disabled=false;return;}
  const {error}=await sb.from("public_gallery").insert({
    title:p.title,place:p.place||null,target:target||null,lecture_date:p.lecture_date||null,storage_path:path,
    source_photo_id:String(p.id)});
  if(error){await sb.storage.from("public-gallery").remove([path]);note.textContent="공개 정보 저장 실패: "+error.message;btn.disabled=false;return;}
  note.textContent="홈페이지 교육 현장에 공개했습니다.";
  loadPublicGallery(); loadPhotos();
}
async function unpublishPhoto(id,path){
  if(!currentIsAdmin||!confirm("이 사진을 홈페이지에서 내릴까요? (강사 공유용 원본은 그대로 남습니다)")) return;
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  const {error}=await sb.from("public_gallery").delete().eq("id",id);
  if(!error) await sb.storage.from("public-gallery").remove([path]);
  loadPublicGallery(); loadPhotos();
}

/* ---------- VOD (승인된 강사만: DB에서 불러옴) ---------- */
async function loadVods(){
  const box=$("#vodList"); if(!box) return;
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  const {data,error}=await sb.from("vods").select("*").order("sort_order",{ascending:true});
  if(error){box.innerHTML="<p class='note'>VOD 목록을 불러오지 못했습니다.</p>";return;}
  if(!data.length){box.innerHTML="<p class='note'>등록된 VOD가 없습니다.</p>";return;}
  const ok=/^https:\/\/(drive\.google\.com\/file\/d\/[\w-]+\/preview|www\.youtube\.com\/embed\/[\w-]+)/;
  box.innerHTML=data.filter(v=>ok.test(v.embed_url||"")).map(v=>{
    const open=v.embed_url.replace(/\/preview.*$/,"/view");
    return `<article class="card"><h3>${escapeHtml(v.title)}</h3>
      <div class="video-box"><iframe title="${escapeHtml(v.title)}" src="${escapeHtml(v.embed_url)}" allow="autoplay" allowfullscreen loading="lazy"></iframe></div>
      ${v.embed_url.includes("drive.google.com")?`<p class="note">재생이 안 되면 <a href="${escapeHtml(open)}" target="_blank" rel="noopener">드라이브에서 열기</a></p>`:""}</article>`;
  }).join("")||"<p class='note'>등록된 VOD가 없습니다.</p>";
}
async function uploadPhoto(e){
  e.preventDefault();
  const status=$("#photoStatus"), orig=$("#photoFile").files[0], btn=e.submitter;
  if(!orig) return;
  const sb=await getSupabase().catch(()=>null);
  if(!sb){status.textContent="아직 사진 저장 연결 전입니다. Supabase 연결 후 업로드됩니다.";return;}
  let file=orig;
  if(shareCropper.active&&!$("#shareNoCrop").checked){
    try{ file=new File([await shareCropper.toBlob(1280)],"photo.jpg",{type:"image/jpeg"}); }
    catch{status.textContent="사진을 자르지 못했습니다. '자르지 않고 올리기'를 체크해 다시 시도해 주세요.";return;}
  }
  if(btn) btn.disabled=true; status.textContent="업로드하는 중입니다...";
  const path=`${Date.now()}-${file.name.replace(/[^\w.\-가-힣]/g,"_")}`;
  const up=await sb.storage.from("lecture-photos").upload(path,file);
  if(up.error){status.textContent="업로드 실패: "+up.error.message;if(btn)btn.disabled=false;return;}
  const {error}=await sb.from("lecture_photos").insert({
    title:$("#photoTitle").value.trim(), lecture_date:$("#photoDate").value||null,
    place:$("#photoPlace").value.trim(), target:$("#photoTarget").value.trim()||null,
    teacher:$("#photoTeacher").value.trim(),
    visibility:"instructors",
    media_type:file.type.startsWith("video")?"video":"photo", storage_path:path
  });
  if(btn) btn.disabled=false;
  status.textContent=error?"사진 정보 저장 실패: "+error.message:"업로드되었습니다.";
  if(!error){e.target.reset();shareCropper.clear();clearShareVideo();loadPhotos();}
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

/* ---------- 강사 소개 (강사 본인이 직접 등록) ---------- */
let myProfile=null;
const PROFILE_BUCKET="profile-photos";
function profilePhotoUrl(sb,path){return path?sb.storage.from(PROFILE_BUCKET).getPublicUrl(path).data.publicUrl:"";}

async function loadTeam(){
  const box=$("#teamList"); if(!box) return;
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  const cols=currentIsAdmin?"user_id,name,headline,career,photo_path,admin_hidden":"name,headline,career,photo_path";
  let q=sb.from("instructor_profiles").select(cols).eq("published",true).order("name");
  if(!currentIsAdmin) q=q.eq("admin_hidden",false);
  const {data,error}=await q;
  if(error||!data) return;
  $("#teamEmpty").hidden=data.length>0;
  box.innerHTML=data.map(p=>{
    const photo=p.photo_path
      ?`<img src="${escapeHtml(profilePhotoUrl(sb,p.photo_path))}" alt="${escapeHtml(p.name)} 강사 사진" width="240" height="240" loading="lazy">`
      :`<div class="team-ph" aria-hidden="true">${escapeHtml([...p.name][0]||"")}</div>`;
    const adm=currentIsAdmin
      ?`<button type="button" class="btn ghost small" data-hide-uid="${escapeHtml(p.user_id)}" data-hide="${p.admin_hidden?"0":"1"}">${p.admin_hidden?"다시 보이기":"숨기기"}</button>`:"";
    return `<article class="card team-card${p.admin_hidden?" is-hidden":""}">${photo}
      <h3>${escapeHtml(p.name)}</h3>
      ${p.headline?`<p class="team-head">${escapeHtml(p.headline)}</p>`:""}
      ${p.career?`<p class="team-career">${escapeHtml(p.career)}</p>`:""}
      ${p.admin_hidden?`<p class="note">숨김 처리됨 · 관리자에게만 보입니다</p>`:""}${adm}</article>`;
  }).join("");
  $$("[data-hide-uid]",box).forEach(btn=>btn.addEventListener("click",async()=>{
    btn.disabled=true;
    const {error}=await sb.rpc("set_profile_hidden",{target:btn.dataset.hideUid,hide:btn.dataset.hide==="1"});
    if(error){btn.disabled=false;alert("처리하지 못했습니다. 관리자 계정으로 로그인했는지 확인해 주세요.");return;}
    loadTeam();
  }));
}

async function loadMyProfile(){
  if(!currentUser) return;
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  const {data}=await sb.from("instructor_profiles")
    .select("name,headline,career,photo_path,published").eq("user_id",currentUser.id).maybeSingle();
  myProfile=data||null;
  $("#profName").value=(data&&data.name)||(currentApplication&&currentApplication.name)||"";
  $("#profHeadline").value=(data&&data.headline)||"";
  $("#profCareer").value=(data&&data.career)||"";
  $("#profPublish").checked=!!(data&&data.published);
  const pv=$("#profPhotoPreview");
  if(data&&data.photo_path){pv.src=profilePhotoUrl(sb,data.photo_path);pv.hidden=false;}
  else pv.hidden=true;
}

// 사진을 가운데 기준 정사각형으로 잘라 작게 줄입니다(용량 절약).
async function resizeSquare(file,size){
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url;});
    const side=Math.min(img.naturalWidth,img.naturalHeight);
    const c=document.createElement("canvas"); c.width=c.height=size;
    c.getContext("2d").drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,size,size);
    return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error("toBlob")),"image/jpeg",0.85));
  }finally{URL.revokeObjectURL(url);}
}

/* 사진 고르면 바로 미리보기 + 끌어서 위치·확대 조절 (프로필·강의 현장 공유 공용) */
function makeCropper(o){
  const W=o.W, H=o.H; let st=null;
  const geom=()=>{
    const {img,zoom}=st, s=Math.max(W/img.naturalWidth,H/img.naturalHeight)*zoom;
    const w=img.naturalWidth*s, h=img.naturalHeight*s;
    st.ox=Math.min(0,Math.max(W-w,st.ox)); st.oy=Math.min(0,Math.max(H-h,st.oy));
    return {s,w,h};
  };
  const draw=()=>{
    const c=$(o.canvas); if(!c||!st) return;
    const {w,h}=geom(), g=c.getContext("2d");
    g.clearRect(0,0,W,H); g.drawImage(st.img,st.ox,st.oy,w,h);
    g.strokeStyle="#fff"; g.lineWidth=2;
    if(o.round){
      const r=Math.min(W,H)/2-6;
      g.fillStyle="rgba(10,42,71,.55)"; g.beginPath(); g.rect(0,0,W,H); g.arc(W/2,H/2,r,0,Math.PI*2,true); g.fill("evenodd");
      g.beginPath(); g.arc(W/2,H/2,r,0,Math.PI*2); g.stroke();
    }else g.strokeRect(3,3,W-6,H-6);
  };
  const clear=()=>{
    st=null;
    const box=$(o.box); if(box) box.hidden=true;
    const z=$(o.zoom); if(z) z.value="1";
  };
  const toBlob=async outW=>{
    const {w,h}=geom(), k=outW/W;
    const c=document.createElement("canvas"); c.width=outW; c.height=Math.round(H*k);
    c.getContext("2d").drawImage(st.img,st.ox*k,st.oy*k,w*k,h*k);
    return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error("toBlob")),"image/jpeg",0.85));
  };
  const bind=()=>{
    const input=$(o.input), c=$(o.canvas), z=$(o.zoom); if(!input||!c||!z) return;
    const say=m=>{const el=$(o.status); if(el) el.textContent=m;};
    input.addEventListener("change",async()=>{
      const f=input.files[0]; clear();
      if(!f) return;
      if(o.strict&&!/^image\/(jpeg|png|webp)$/.test(f.type)){ input.value=""; say("사진은 JPG, PNG, WEBP 파일만 올릴 수 있습니다."); return; }
      if(!f.type.startsWith("image/")) return; // 영상은 따로 미리보기
      const url=URL.createObjectURL(f);
      try{
        const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url;});
        st={img,zoom:1,ox:0,oy:0};
        const {w,h}=geom(); st.ox=(W-w)/2; st.oy=(H-h)/2;
        $(o.box).hidden=false; say(""); draw();
      }catch{
        if(o.strict){ input.value=""; say("사진을 읽지 못했습니다. 다른 사진으로 시도해 주세요."); }
        else say("이 사진은 미리 볼 수 없어 원본 그대로 올라갑니다.");
      }finally{URL.revokeObjectURL(url);}
    });
    z.addEventListener("input",()=>{
      if(!st) return;
      // 화면 가운데에 보이던 지점이 확대 후에도 가운데에 남도록 맞춥니다.
      const old=geom().s, cx=(W/2-st.ox)/old, cy=(H/2-st.oy)/old;
      st.zoom=Number(z.value);
      const s=geom().s; st.ox=W/2-cx*s; st.oy=H/2-cy*s; draw();
    });
    let drag=null;
    c.addEventListener("pointerdown",e=>{ if(!st) return; c.setPointerCapture(e.pointerId); drag={x:e.clientX,y:e.clientY,ox:st.ox,oy:st.oy}; });
    c.addEventListener("pointermove",e=>{
      if(!drag||!st) return;
      const k=W/c.getBoundingClientRect().width;
      st.ox=drag.ox+(e.clientX-drag.x)*k; st.oy=drag.oy+(e.clientY-drag.y)*k; draw();
    });
    ["pointerup","pointercancel"].forEach(t=>c.addEventListener(t,()=>{drag=null;}));
  };
  return {get active(){return !!st}, toBlob, clear, bind};
}
const profCropper=makeCropper({input:"#profPhoto",canvas:"#cropCanvas",zoom:"#cropZoom",box:"#cropBox",status:"#profileStatus",W:280,H:280,round:true,strict:true});
const shareCropper=makeCropper({input:"#photoFile",canvas:"#shareCanvas",zoom:"#shareZoom",box:"#shareCropBox",status:"#photoStatus",W:320,H:240,round:false,strict:false});

// 강의 현장 공유: 영상은 재생 미리보기
let shareVideoUrl=null;
function clearShareVideo(){
  if(shareVideoUrl){URL.revokeObjectURL(shareVideoUrl);shareVideoUrl=null;}
  const box=$("#shareVideoBox"); if(box) box.hidden=true;
  const v=$("#shareVideo"); if(v) v.removeAttribute("src");
}
function bindShareVideo(){
  const input=$("#photoFile"); if(!input) return;
  input.addEventListener("change",()=>{
    clearShareVideo();
    const f=input.files[0];
    if(f&&f.type.startsWith("video/")){ shareVideoUrl=URL.createObjectURL(f); $("#shareVideo").src=shareVideoUrl; $("#shareVideoBox").hidden=false; }
  });
}

async function saveProfile(e){
  e.preventDefault();
  if(!currentUser) return;
  const status=$("#profileStatus"), btn=$("#profileSave");
  const name=$("#profName").value.trim();
  if(!name){status.textContent="이름을 입력해 주세요.";return;}
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  btn.disabled=true; status.textContent="저장하는 중입니다...";
  let photoPath=myProfile?myProfile.photo_path:null, oldPath=null, newPath=null;
  const file=$("#profPhoto").files[0];
  if(file){
    if(!/^image\/(jpeg|png|webp)$/.test(file.type)){btn.disabled=false;status.textContent="사진은 JPG, PNG, WEBP 파일만 올릴 수 있습니다.";return;}
    let blob;
    try{blob=profCropper.active?await profCropper.toBlob(480):await resizeSquare(file,480);}catch{btn.disabled=false;status.textContent="사진을 읽지 못했습니다. 다른 사진으로 시도해 주세요.";return;}
    newPath=`${currentUser.id}/${Date.now()}.jpg`;
    const up=await sb.storage.from(PROFILE_BUCKET).upload(newPath,blob,{contentType:"image/jpeg"});
    if(up.error){btn.disabled=false;status.textContent="사진 업로드에 실패했습니다. 승인된 강사로 로그인했는지 확인해 주세요.";return;}
    oldPath=photoPath; photoPath=newPath;
  }
  const row={name,headline:$("#profHeadline").value.trim()||null,career:$("#profCareer").value.trim()||null,
    photo_path:photoPath,published:$("#profPublish").checked,updated_at:new Date().toISOString()};
  const res=myProfile
    ?await sb.from("instructor_profiles").update(row).eq("user_id",currentUser.id).select("user_id")
    :await sb.from("instructor_profiles").insert({user_id:currentUser.id,...row}).select("user_id");
  btn.disabled=false;
  if(res.error||!res.data||!res.data.length){
    // 새로 올린 사진은 아직 어디에도 연결되지 않았으므로 정리해도 안전합니다.
    if(newPath) await sb.storage.from(PROFILE_BUCKET).remove([newPath]).catch(()=>{});
    status.textContent="저장하지 못했습니다. 승인된 강사로 로그인했는지 확인해 주세요.";
    return;
  }
  if(oldPath) sb.storage.from(PROFILE_BUCKET).remove([oldPath]).catch(()=>{});
  $("#profPhoto").value=""; profCropper.clear();
  status.textContent=row.published?"저장했습니다. 홈페이지 강사 소개에 공개 중입니다.":"저장했습니다. 공개에 동의하기 전까지는 홈페이지에 나타나지 않습니다.";
  await loadMyProfile(); loadTeam();
}

/* ---------- 강사 탭 ---------- */
function bindTabs(){
  $$("[data-tab]").forEach(btn=>btn.addEventListener("click",()=>{
    $$("[data-tab]").forEach(b=>b.classList.toggle("active",b===btn));
    $$("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==btn.dataset.tab);
  }));
}

/* ---------- 시작 ---------- */
document.addEventListener("DOMContentLoaded",()=>{
  showPage(); bindMenu(); renderRecords(); renderFaq(); bindTabs();
  $("#inquiryForm")?.addEventListener("submit",submitInquiry);
  $("#photoForm")?.addEventListener("submit",uploadPhoto);
  $("#googleLoginBtn")?.addEventListener("click",googleLogin);
  $("#logoutBtn")?.addEventListener("click",logout);
  $("#editForm")?.addEventListener("submit",saveEdit);
  $("#profileForm")?.addEventListener("submit",saveProfile);
  profCropper.bind(); shareCropper.bind(); bindShareVideo();
  loadTeam();
  $("#editCancel")?.addEventListener("click",()=>$("#editDialog").close());
  $("#applicationLogoutBtn")?.addEventListener("click",logout);
  $("#applicationForm")?.addEventListener("submit",submitApplication);
  const preview=$("#previewBtn");
  if(preview){
    if(config.demoPreview===false) preview.hidden=true;
    preview.addEventListener("click",()=>{
      // 미리보기에서는 관리자 화면(승인 신청 탭 포함)을 확인할 수 있게 합니다.
      previewMode=true; currentIsAdmin=true;
      enterInstructor("미리보기 (배포 전 확인용)",true);
      loadApplications();
    });
  }
  loadPublicGallery();
  checkInstructorAccess();
});
