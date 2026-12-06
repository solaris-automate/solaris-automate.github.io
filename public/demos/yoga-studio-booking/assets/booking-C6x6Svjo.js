import{s as H,r as B}from"./supabase-Adxg6gXF.js";import{l as ie,t as J,r as E,b as se,e as z}from"./format-BKGmNgrt.js";import{O as U,w as F,K as R,B as re,I as le,J as ce,q as N,p as G,l as Q,n as K,F as de,d as q,E as ue,M as pe,N as me,W as be,D as he}from"./inputs-xHFHineZ.js";import{t,e,a as r,$ as u,l as fe,r as ve}from"./main-DHQAGiyD.js";import"./account-CBBYDdpH.js";import"./index-DbIub33U.js";import"./strings-DEtjmjM8.js";const $=u("flowDialog"),w=u("flowBody");let T=null,P=null;const X=(a,s={})=>`<div class="warn-box" role="note"><b>${e(pe(r.lang))}</b><ul>${me(a,r.lang,s).map(o=>`<li>${e(o)}</li>`).join("")}</ul></div>`,Oe=()=>{P&&P()};function Y(){$.open||($.showModal(),requestAnimationFrame(()=>$.classList.add("is-open")),document.body.style.overflow="hidden")}function W(){var s;if(!$.open)return;$.classList.remove("is-open"),P=null,(s=$.querySelector(".claim-pop"))==null||s.remove();const a=()=>{var o;$.close(),document.body.style.overflow="",(o=T==null?void 0:T.focus)==null||o.call(T,{preventScroll:!0})};ve()?a():setTimeout(a,260)}$.addEventListener("cancel",a=>{a.preventDefault(),W()});$.addEventListener("click",a=>{a.target===$&&W()});$.querySelector("[data-close]").addEventListener("click",W);async function Te(a,s){T=s||document.activeElement;const o=await U();!o||o.role!=="customer"?C(a):Z(a,o),Y()}function Z(a,s){a.kind==="book"?ge(a.sessionId,s):$e(a.packageId,s)}function C(a,s="login",o={}){var L,k,f;P=()=>C(a,s,p());const i=a?t("auth.title"):t("auth.titlePlain");w.innerHTML=`
    <h2 id="flowTitle">${e(i)}</h2>
    <div class="tabs" role="tablist">
      <button type="button" role="tab" data-mode="login" aria-selected="${s==="login"}">${e(t("auth.login"))}</button>
      <button type="button" role="tab" data-mode="register" aria-selected="${s==="register"}">${e(t("auth.register"))}</button>
    </div>
    <form id="authForm" novalidate>
      ${s==="register"?`<label for="aName">${e(t("auth.name"))}</label><input id="aName" autocomplete="name" maxlength="80" value="${e(o.aName)}" required>`:""}
      <label for="aPhone">${e(t("auth.phone"))}</label>
      <input id="aPhone" maxlength="20" type="tel" inputmode="tel" autocomplete="tel" placeholder="081234567890" value="${e(o.aPhone)}" required>
      <label for="aPin">${e(t("auth.pin"))}</label>
      <input id="aPin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="${s==="login"?"current-password":"new-password"}" required>
      ${s==="register"?`
        <label for="aPin2">${e(t("auth.pin2"))}</label>
        <input id="aPin2" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password" required>
        <label for="aIg">${e(t("auth.ig"))}</label>
        <input id="aIg" placeholder="@username" autocapitalize="off" maxlength="40" value="${e(o.aIg)}">
        <label class="check"><input type="checkbox" id="aConsent"><span>${t("auth.consent")}</span></label>`:""}
      <div id="captchaBox" class="captcha"></div>
      <p class="form-error" id="aError" role="alert"></p>
      <button type="submit" class="btn-solid submit">${t(s==="login"?"auth.submitLogin":"auth.submitRegister")}</button>
      ${s==="login"?`<p class="form-hint center"><a href="${e(F(r.settings.admin_wa,R("-")))}" id="forgotPin" target="_blank" rel="noopener">${e(t("auth.forgot"))}</a></p>`:""}
    </form>`;function p(){const c=l=>{var d;return((d=document.getElementById(l))==null?void 0:d.value)||""};return{aName:c("aName"),aPhone:c("aPhone"),aIg:c("aIg")}}(L=w.querySelector("#aName"))==null||L.addEventListener("input",c=>V(c.target,Q)),(k=w.querySelector("#aPhone"))==null||k.addEventListener("input",c=>V(c.target,G)),w.querySelectorAll("[data-mode]").forEach(c=>c.addEventListener("click",()=>C(a,c.dataset.mode,p())));const y=re(u("captchaBox")),v=document.getElementById("forgotPin"),m=()=>{v&&(v.href=F(r.settings.admin_wa,R(u("aPhone").value.trim()||"-")))};v==null||v.addEventListener("click",m),(f=u("aPhone"))==null||f.addEventListener("input",m);const n=u("authForm");n.addEventListener("submit",async c=>{c.preventDefault();const l=n.querySelector('button[type="submit"]');l.disabled=!0,u("aError").textContent="";try{const d=await(await y).get(),b=I=>{var x;return((x=document.getElementById(I))==null?void 0:x.value)||""};s==="login"?await le(b("aPhone"),b("aPin"),d):await ce({name:b("aName"),phone:b("aPhone"),pin:b("aPin"),pin2:b("aPin2"),instagram:b("aIg"),consent:document.getElementById("aConsent").checked,locale:r.lang,captchaToken:d});const _=await U();if(!_)throw new Error("UNKNOWN");if(_.role!=="customer"){location.href="/demos/yoga-studio-booking/admin/";return}a?Z(a,_):location.href="/demos/yoga-studio-booking/akun/"}catch(d){u("aError").textContent=N(d,r.lang),l.disabled=!1}}),setTimeout(()=>{var c;return(c=w.querySelector("input"))==null?void 0:c.focus({preventScroll:!0})},60)}async function Ne(a){const{data:s}=await H.auth.getSession();if(s.session){location.href="/demos/yoga-studio-booking/akun/";return}T=a,C(null),Y()}function ee(){return`<div class="pay-box">
    <p>${e(t("bk.transferTo"))} <strong>${e(r.settings.bank_name)} ${e(r.settings.bank_account)}</strong>
      <button type="button" class="copy" id="copyAcc">${e(t("bk.copy"))}</button><br>a.n. ${e(r.settings.bank_holder)}</p>
    <p class="form-hint">${e(t("bk.receiptHint"))}</p>
  </div>`}function te(){var a;(a=u("copyAcc"))==null||a.addEventListener("click",async s=>{const o=s.currentTarget;try{await navigator.clipboard.writeText(r.settings.bank_account),o.textContent=t("bk.copied")}catch{}setTimeout(()=>{o.textContent=t("bk.copy")},1600)})}function ne(a){return`<p class="signed-as">${e(t("bk.signedAs",{name:a.full_name}))} · <a href="#" id="notMe">${e(t("bk.notMe"))}</a></p>`}function ae(a){var s;(s=u("notMe"))==null||s.addEventListener("click",async o=>{o.preventDefault(),await he(),C(a)})}async function ge(a,s){const{data:o}=await H.from("session_availability").select("*").eq("id",a).maybeSingle();if(!o){w.innerHTML=`<p class="form-error">${e(N(new Error("SESSION_NOT_FOUND"),r.lang))}</p>`;return}const i=o,{data:p}=await H.from("membership_balance").select("*").eq("status","active"),y=p||[],v=r.packages.find(f=>f.is_dropin),m=(v==null?void 0:v.price)||0,n={method:"dropin",mat:null,friends:[],voucher:"",discount:0,voucherOk:!1,error:""},L=f=>y.filter(c=>{const l=r.packages.find(b=>b.id===c.package_id);return(!(l!=null&&l.allowed_class_type_ids)||l.allowed_class_type_ids.includes(i.class_type_id))&&i.day>=c.starts_on&&i.day<=c.ends_on&&c.credits_remaining>=f}).sort((c,l)=>c.ends_on.localeCompare(l.ends_on)),k=()=>{var I,x;const f=1+n.friends.length,c=L(f);n.method==="credit"&&!c.length&&(n.method="dropin");const l=c[0],d=m*f,b=Math.max(d-(n.voucherOk?n.discount:0),0);w.innerHTML=`
      <h2 id="flowTitle">${e(i.class_name)}</h2>
      <p class="meta">${e(ie(i.starts_at,r.lang))} · ${J(i.starts_at,r.lang)} · ${i.duration_min} ${e(t("sch.min"))}<br>
        ${e(i.coach_name||"-")} · ${e(i.room_name)} · ${e(t("sch.left",{n:i.seats_left}))}</p>
      ${i.pending_seats>0&&i.pending_seats>=i.seats_left&&n.method==="dropin"?`<p class="form-hint pay-first">${e(t("bk.pendingWarn",{n:i.pending_seats,left:i.seats_left}))}</p>`:""}
      ${ne(s)}
      <form id="bookForm" novalidate>
        <fieldset class="choice">
          <legend>${e(t("bk.method"))}</legend>
          <label><input type="radio" name="method" value="dropin" ${n.method==="dropin"?"checked":""}>
            <span>${e(t("bk.dropin"))}<small>${e(t("bk.dropinNote",{price:E(m)}))}</small></span></label>
          <label class="${c.length?"":"is-disabled"}"><input type="radio" name="method" value="credit" ${n.method==="credit"?"checked":""} ${c.length?"":"disabled"}>
            <span>${e(t("bk.credit"))}<small>${c.length?e(t("bk.creditNote",{n:l.credits_remaining,date:se(l.ends_on,r.lang)})):e(t("bk.noCredit"))}</small></span></label>
        </fieldset>

        <fieldset class="choice">
          <legend>${e(t("bk.mat"))}</legend>
          <label><input type="radio" name="mat" value="own" ${n.mat==="own"?"checked":""}><span>${e(t("bk.matOwn"))}</span></label>
          <label><input type="radio" name="mat" value="borrow" ${n.mat==="borrow"?"checked":""}><span>${e(t("bk.matBorrow"))}</span></label>
        </fieldset>

        <fieldset class="friends">
          <legend>${e(t("bk.friends"))}</legend>
          ${n.friends.map((g,h)=>`
            <div class="friend-row">
              <input aria-label="${e(t("bk.friendName"))}" placeholder="${e(t("bk.friendName"))}" maxlength="80" data-f="${h}" data-k="name" value="${e(g.name)}">
              <input aria-label="${e(t("bk.friendPhone"))}" placeholder="08xx" type="tel" inputmode="tel" maxlength="20" data-f="${h}" data-k="phone" value="${e(g.phone)}">
              <button type="button" class="link-btn" data-remove="${h}">${e(t("bk.remove"))}</button>
            </div>`).join("")}
          ${n.friends.length<r.settings.max_friends?`<button type="button" class="link-btn" id="addFriend">${e(t("bk.addFriend"))}</button>`:""}
          ${n.friends.length?`<p class="form-hint">${e(t("bk.friendNote"))}</p>`:""}
        </fieldset>

        ${n.method==="dropin"?`
          <label for="bVoucher">${e(t("bk.voucher"))}</label>
          <div class="inline-row">
            <input id="bVoucher" maxlength="30" value="${e(n.voucher)}" autocapitalize="characters" autocomplete="off">
            <button type="button" class="btn" id="applyVoucher">${e(t("bk.apply"))}</button>
          </div>
          ${n.voucherOk?`<p class="form-ok">${e(t("bk.voucherOk",{amount:E(n.discount)}))}</p>`:""}
          <div class="sum">
            <div><span>${e(t("bk.seats"))}</span><span>${f} × ${E(m)}</span></div>
            ${n.voucherOk?`<div><span>${e(t("bk.discount"))}</span><span>−${E(n.discount)}</span></div>`:""}
          </div>
          <div class="total"><span>${e(t("bk.total"))}</span><strong>${E(b)}</strong></div>
          <p class="form-hint pay-first">${e(t("bk.payFirst"))}</p>
          ${ee()}`:`
          <div class="total"><span>${e(t("bk.credits"))}</span><strong>${f}</strong></div>`}

        ${X(n.method==="dropin"?"dropin":"credit",{hours:r.settings.cancel_cutoff_hours,holdMinutes:r.settings.hold_minutes})}
        <p class="form-error" id="bError" role="alert">${e(n.error)}</p>
        <button type="submit" class="btn-solid submit">${n.method==="dropin"?A():""}${e(t(n.method==="dropin"?"bk.submitWa":"bk.submitCredit"))}</button>
      </form>`,te(),ae({kind:"book",sessionId:a});const _=u("bookForm");_.addEventListener("change",g=>{const h=g.target;h.name==="method"&&(n.method=h.value,n.error="",k()),h.name==="mat"&&(n.mat=h.value,n.error="",u("bError").textContent="")}),_.addEventListener("input",g=>{const h=g.target;if(h.dataset.f){const M=h.dataset.k;V(h,M==="phone"?G:Q),n.friends[+h.dataset.f][M]=h.value}h.id==="bVoucher"&&(n.voucher=h.value,n.voucherOk=!1,n.discount=0)}),(I=u("addFriend"))==null||I.addEventListener("click",()=>{n.friends.push({name:"",phone:""}),n.voucherOk=!1,k()}),w.querySelectorAll("[data-remove]").forEach(g=>g.addEventListener("click",()=>{n.friends.splice(+g.dataset.remove,1),n.voucherOk=!1,k()})),(x=u("applyVoucher"))==null||x.addEventListener("click",async()=>{n.error="";try{const g=await B("preview_price",{p_code:n.voucher,p_package_id:null,p_seats:1+n.friends.length});n.discount=g.discount,n.voucherOk=!0}catch(g){n.voucherOk=!1,n.discount=0,n.error=N(g,r.lang)}k()}),_.addEventListener("submit",async g=>{if(g.preventDefault(),!n.mat){n.error=t("bk.matRequired"),u("bError").textContent=n.error;return}const h=_.querySelector('button[type="submit"]');h.disabled=!0;try{const M=n.friends.map(S=>({name:S.name.trim(),phone:K(S.phone)})),O=await B("book_session",{p_session_id:a,p_method:n.method,p_friends:M,p_voucher:n.method==="dropin"&&n.voucher||null,p_mat:n.mat});let j="";n.method==="dropin"&&(j=F(r.settings.admin_wa,de({name:s.full_name,wa:q(s.phone),session:i,seats:O.seats,mat:n.mat,friends:n.friends.map(S=>({name:S.name.trim(),phone:q(K(S.phone))})),discount:O.discount,total:O.total}))),oe(O.code,j,n.method==="credit",O.hold_until,n.method==="credit"?void 0:{bookingId:O.booking_id,total:O.total}),fe()}catch(M){n.error=N(M,r.lang),k()}})};P=k,k()}const D=new Map;function oe(a,s,o,i,p){P=()=>oe(a,s,o,i,p),w.innerHTML=`
    <div class="done">
      <div class="done-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <h2 id="flowTitle">${e(t(o?"bk.doneCreditTitle":"bk.done"))}</h2>
      <p class="done-code">${e(t("bk.code"))}: <strong>${e(a)}</strong></p>
      <p>${e(o?t("bk.doneCredit"):i?t("bk.doneWa",{time:J(i,r.lang)}):t("bk.doneWaNoHold"))}</p>
      ${s?`<a class="btn-solid submit" href="${e(s)}" target="_blank" rel="noopener">${A()}${e(t("bk.openWa"))}</a>`:""}
      ${p?'<div id="claimBox" class="claim-box"></div>':""}
      <a class="btn-outline submit" href="/demos/yoga-studio-booking/akun/">${e(t("bk.toAccount"))}</a>
    </div>`,p&&ke(u("claimBox"),{...p,holdUntil:i})}function ke(a,s){let o=D.has(s.bookingId)?D.get(s.bookingId)?"held":"full":"idle",i="";const p=r.settings.hold_minutes,y=()=>s.holdUntil?new Date(s.holdUntil).getTime()-Date.now():null,v=()=>{const l=y();return l===null||l>0},m=()=>$.open&&document.body.contains(a);let n=0;async function L(){i="";try{const l=await B("claim_paid",{p_booking_id:s.bookingId});D.set(s.bookingId,l.held),o=l.held?"held":"full"}catch(l){i=N(l,r.lang),o="idle"}k(!1),f()}function k(l){var _;if((_=$.querySelector(".claim-pop"))==null||_.remove(),!l)return;const d=y(),b=document.createElement("div");b.className="claim-pop",b.setAttribute("role","alertdialog"),b.setAttribute("aria-label",t("claim.popTitle")),b.innerHTML=`<div class="claim-pop-card"><b>${e(t("claim.popTitle"))}</b>
      <p>${e(t("claim.popBody"))}${d!==null&&d>0?` <span class="claim-left">${e(t("claim.left",{t:z(d)}))}</span>`:""}</p>
      <div class="claim-actions"><button type="button" class="btn-solid" data-pop="yes">${e(t("claim.btn"))}</button>
      <button type="button" class="btn-outline" data-pop="later">${e(t("claim.popLater"))}</button></div></div>`,b.addEventListener("click",I=>{const x=I.target.closest("[data-pop]");x&&(x.dataset.pop==="yes"?L():k(!1))}),$.appendChild(b)}function f(){if(!m()){clearInterval(n);return}const l=y();if(o==="held"||o==="full"){a.innerHTML=`<p class="form-ok">${e(t(o==="held"?"claim.held":"claim.full"))}</p>`,clearInterval(n);return}if(o==="confirm"){a.innerHTML=`<p><b>${e(t("claim.confirm",{total:E(s.total),bank:`${r.settings.bank_name} ${r.settings.bank_account} a.n. ${r.settings.bank_holder}`}))}</b></p>
        <div class="claim-actions"><button type="button" class="btn-solid" data-claim="yes">${e(t("claim.yes"))}</button>
        <button type="button" class="btn-outline" data-claim="no">${e(t("claim.no"))}</button></div>`;return}const d=l!==null&&l<=0;a.innerHTML=`<p class="claim-hint">${e(d?t("claim.expired"):p>0?t("claim.hint.timed",{m:p}):t("claim.hint.open"))}</p>
      ${l!==null&&l>0?`<p class="claim-left">${e(t("claim.left",{t:z(l)}))}</p>`:""}
      <button type="button" class="btn-solid submit" data-claim="ask">${e(t("claim.btn"))}</button>
      ${i?`<p class="form-error" role="alert">${e(i)}</p>`:""}`}a.addEventListener("click",l=>{const d=l.target.closest("[data-claim]");d&&(d.dataset.claim==="ask"?(o="confirm",f()):d.dataset.claim==="no"?(o="idle",f()):d.dataset.claim==="yes"&&L())});const c=()=>{if(!m()){document.removeEventListener("visibilitychange",c);return}document.visibilityState==="visible"&&o==="idle"&&v()&&k(!0)};document.addEventListener("visibilitychange",c),f(),n=window.setInterval(()=>{o==="idle"?f():m()||clearInterval(n)},1e3)}function $e(a,s){const o=r.packages.find(v=>v.id===a);if(!o)return;const i={voucher:"",discount:0,voucherOk:!1,error:""},p=o.name,y=()=>{const v=Math.max(o.price-(i.voucherOk?i.discount:0),0);w.innerHTML=`
      <h2 id="flowTitle">${e(t("buy.title"))}</h2>
      <p class="meta">${e(p)} · ${e(t("buy.credits",{n:o.credits,d:o.validity_days}))}</p>
      ${ne(s)}
      <form id="buyForm" novalidate>
        <label for="bVoucher">${e(t("bk.voucher"))}</label>
        <div class="inline-row">
          <input id="bVoucher" maxlength="30" value="${e(i.voucher)}" autocapitalize="characters" autocomplete="off">
          <button type="button" class="btn" id="applyVoucher">${e(t("bk.apply"))}</button>
        </div>
        ${i.voucherOk?`<p class="form-ok">${e(t("bk.voucherOk",{amount:E(i.discount)}))}</p>`:""}
        <div class="sum"><div><span>${e(p)}</span><span>${E(o.price)}</span></div>
          ${i.voucherOk?`<div><span>${e(t("bk.discount"))}</span><span>−${E(i.discount)}</span></div>`:""}</div>
        <div class="total"><span>${e(t("bk.total"))}</span><strong>${E(v)}</strong></div>
        ${ee()}
        ${X("package",{days:o.validity_days,expiryDays:r.settings.package_order_expiry_days})}
        <p class="form-error" id="bError" role="alert">${e(i.error)}</p>
        <button type="submit" class="btn-solid submit">${A()}${e(t("buy.submit"))}</button>
      </form>`,te(),ae({kind:"buy",packageId:a}),u("bVoucher").addEventListener("input",m=>{i.voucher=m.target.value,i.voucherOk=!1}),u("applyVoucher").addEventListener("click",async()=>{i.error="";try{const m=await B("preview_price",{p_code:i.voucher,p_package_id:o.id,p_seats:1});i.discount=m.discount,i.voucherOk=!0}catch(m){i.voucherOk=!1,i.error=N(m,r.lang)}y()}),u("buyForm").addEventListener("submit",async m=>{m.preventDefault();try{const n=await B("create_package_order",{p_package_id:o.id,p_voucher:i.voucher||null}),L=F(r.settings.admin_wa,ue({code:n.code,name:s.full_name,wa:q(s.phone),renewal:n.is_renewal,package_name:o.name,credits:o.credits,validity_days:o.validity_days,voucher:n.discount?i.voucher:null,discount:n.discount,total:n.total,bank:r.settings}));P=null,w.innerHTML=`<div class="done">
          <div class="done-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
          <h2 id="flowTitle">${e(t("buy.done"))}</h2>
          <p class="done-code">${e(t("bk.code"))}: <strong>${e(n.code)}</strong></p>
          <p>${e(t("buy.doneP"))}</p>
          <a class="btn-solid submit" href="${e(L)}" target="_blank" rel="noopener">${A()}${e(t("bk.openWa"))}</a>
          <a class="btn-outline submit" href="/demos/yoga-studio-booking/akun/">${e(t("bk.toAccount"))}</a></div>`}catch(n){i.error=N(n,r.lang),y()}})};P=y,y()}function A(){return`<svg class="whatsapp-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${be}"/></svg>`}function V(a,s){const o=s(a.value);if(o===a.value)return;const i=a.value.length-(a.selectionStart??a.value.length);a.value=o;const p=Math.max(0,o.length-i);try{a.setSelectionRange(p,p)}catch{}}export{Ne as openAccount,Te as openFlow,Oe as rerenderFlow};
