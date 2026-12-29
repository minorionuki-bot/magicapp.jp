/* MagicApp website analytics, consent-gated. No app or spectator tracking. */
(function () {
  "use strict";
  const id = "G-NN7X2KSC9T";
  const key = "magicapp_website_analytics_v1";
  const days = 180;
  const paths = new Set(["/","/en/","/magicnumber/","/en/magicnumber/","/magicphoto/","/en/magicphoto/","/magicportal/","/en/magicportal/","/onecue/","/en/onecue/","/en/guides/","/en/guides/solo-magic-show-music/","/en/guides/choose-calculator-magic-app/",
    "/en/guides/bluetooth-remote-show-audio/",
    "/en/guides/magic-photo-souvenir/",
    "/en/guides/phone-to-object-magic/",
    "/en/guides/walk-on-music-sound-cues/",
    "/en/guides/why-i-built-onecue/",
    "/en/guides/calculator-magic-for-close-up-and-stage/"]);
  const path = location.pathname.replace(/index\.html$/,"").replace(/\/?$/,"/");
  if (!paths.has(path) || !["magicapp.jp","www.magicapp.jp"].includes(location.hostname)) return;
  const apps = {"6780728531":"magic_number","6787856429":"onecue","6822973749":"magic_photo","6765619689":"magic_portal"};
  const isEnglish = path.startsWith("/en/");
  const t = isEnglish ? {
    heading:"Help us improve MagicApp", desc:"Optional analytics measure page visits and App Store clicks. They are off unless you allow them.", accept:"Allow analytics", reject:"No thanks", settings:"Analytics settings", privacy:"Website privacy"
  } : {
    heading:"MagicAppの改善にご協力ください", desc:"任意のアクセス解析で、ページ閲覧とApp Storeへのクリックを計測します。同意しない限り計測しません。", accept:"解析を許可", reject:"許可しない", settings:"アクセス解析の設定", privacy:"ウェブサイトのプライバシー"
  };
  let choice = "", loaded = false, panel;
  try {
    const record=JSON.parse(localStorage.getItem(key)||"null");
    if(record && ["granted","denied"].includes(record.choice) && Date.now()-record.at < days*86400000) choice=record.choice;
  } catch (_) {}
  window["ga-disable-"+id] = choice !== "granted";

  function cleanLocation() {
    const u = new URL(location.origin+path);
    const q = new URL(location.href).searchParams;
    const source = q.get("utm_source"), medium = q.get("utm_medium");
    if (["google","youtube","meta","facebook","instagram","newsletter"].includes(source) && ["cpc","paid_social","organic","social","referral","email"].includes(medium)) {
      u.searchParams.set("utm_source",source); u.searchParams.set("utm_medium",medium);
      // Only explicitly named, non-personal MagicApp campaign labels are allowed.
      for(const k of ["utm_campaign","utm_content"]){
        const v=q.get(k);
        if(v && /^magicapp[-_a-z0-9]{0,48}$/.test(v)) u.searchParams.set(k,v);
      }
    }
    return u.href;
  }
  function cleanReferrer() {
    try {
      const r=new URL(document.referrer);
      if (!["http:","https:"].includes(r.protocol)) return "";
      if (r.hostname===location.hostname) {
        const p=r.pathname.replace(/index\.html$/,"").replace(/\/?$/,"/");
        return paths.has(p)?r.origin+p:"";
      }
      return r.origin+"/";
    } catch (_) {return "";}
  }
  function start() {
    if (loaded || choice!=="granted") return;
    loaded=true;
    window["ga-disable-"+id]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    window.gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    window.gtag("js",new Date());
    window.gtag("config",id,{
      send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
      cookie_expires:days*86400,cookie_update:false,page_location:cleanLocation(),page_referrer:cleanReferrer(),page_title:document.title
    });
    window.gtag("event","page_view",{send_to:id,page_location:cleanLocation(),page_referrer:cleanReferrer(),page_title:document.title});
    const script=document.createElement("script"); script.async=true;
    script.src="https://www.googletagmanager.com/gtag/js?id="+id; document.head.appendChild(script);
  }
  function clearAnalyticsCookies() {
    for (const n of ["_ga","_ga_"+id.slice(2)]) {
      for (const domain of ["","; domain=magicapp.jp","; domain=.magicapp.jp","; domain="+location.hostname]) {
        document.cookie=n+"=; max-age=0; path=/"+domain+"; SameSite=Lax; Secure";
      }
    }
  }
  function setChoice(v) {
    const wasLoaded=loaded;
    choice=v;
    try {localStorage.setItem(key,JSON.stringify({choice:v,at:Date.now()}));} catch (_) {}
    if (panel) {panel.remove(); panel=null;}
    if (v==="granted") start();
    else {
      window["ga-disable-"+id]=true;
      clearAnalyticsCookies();
      if(wasLoaded) location.reload();
    }
  }
  function el(tag, text, cls) {
    const e=document.createElement(tag);
    if(text) e.textContent=text;
    if(cls) e.className=cls;
    return e;
  }
  function showPanel(fromSettings) {
    if(panel){if(fromSettings)panel.querySelector("button").focus();return;}
    panel=el("aside","","mg-analytics-consent");
    panel.setAttribute("role","region");panel.setAttribute("aria-label",t.heading);
    const h=el("strong",t.heading), p=el("p",t.desc), link=el("a",t.privacy);
    link.href="/website-privacy/";
    const controls=el("div","","mg-analytics-actions");
    for(const pair of [[t.accept,"granted"],[t.reject,"denied"]]){
      const b=el("button",pair[0]);b.type="button"; b.addEventListener("click",()=>setChoice(pair[1]));controls.appendChild(b);
    }
    panel.append(h,p,link,controls);document.body.appendChild(panel);
    if(fromSettings)controls.firstChild.focus();
  }
  function storeId(a) {
    try{
      const u=new URL(a.href);
      if(u.protocol!=="https:"||u.hostname!=="apps.apple.com")return null;
      const match=u.pathname.match(/(?:^|\/)id(\d+)(?:\/|$)/);
      return match&&Object.prototype.hasOwnProperty.call(apps,match[1])?match[1]:null;
    } catch(_){return null;}
  }
  document.addEventListener("click",function(e){
    if(choice!=="granted"||!loaded||typeof window.gtag!=="function")return;
    const a=e.target instanceof Element?e.target.closest("a[href]"):null;
    if(!a)return;
    const sid=storeId(a);
    if(!sid)return;
    const candidates=Array.from(document.querySelectorAll("a[href]")).filter(x=>storeId(x)===sid);
    const idx=candidates.indexOf(a);
    const pageType=path==="/"||path==="/en/"?"app_hub":path.startsWith("/en/guides/")?"guide":"product";
    window.gtag("event","app_store_click",{
      send_to:id,app_id:apps[sid],store_app_id:"id"+sid,page_type:pageType,cta_position:idx<=0?"primary":"secondary",page_path:path
    });
  },true);
  const css=el("style");
  css.textContent=".mg-analytics-consent{position:fixed;z-index:10000;right:16px;bottom:16px;width:min(380px,calc(100% - 32px));padding:16px;border:1px solid #45454a;border-radius:12px;background:#202023;color:#f2f2f2;box-shadow:0 8px 30px #0008;font:14px/1.45 -apple-system,BlinkMacSystemFont,Arial,sans-serif;text-align:left;box-sizing:border-box}.mg-analytics-consent strong{font-size:15px;display:block;margin:0 0 5px}.mg-analytics-consent p{font-size:13px;color:#d1d1d6;margin:0 0 5px}.mg-analytics-consent a{color:#ddd;text-decoration:underline;font-size:12px}.mg-analytics-actions{display:flex;gap:8px;margin-top:11px}.mg-analytics-actions button{flex:1;min-height:42px;border:1px solid #727277;border-radius:7px;background:#f2f2f2;color:#191919;font:600 13px/1.3 -apple-system,BlinkMacSystemFont,Arial,sans-serif;padding:8px;cursor:pointer}.mg-analytics-actions button:focus-visible,.mg-analytics-settings:focus-visible{outline:2px solid #f2b564;outline-offset:3px}.mg-analytics-settings{background:transparent;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer;margin:4px 12px 4px 0;display:inline-block}@media(max-width:500px){.mg-analytics-consent{bottom:max(12px,env(safe-area-inset-bottom));right:12px;width:calc(100% - 24px);padding:13px}.mg-analytics-actions button{min-height:44px}}";
  document.head.appendChild(css);
  const settings=el("button",t.settings,"mg-analytics-settings");settings.type="button";
  settings.addEventListener("click",()=>showPanel(true));
  (document.querySelector("footer")||document.body).appendChild(settings);
  if(choice==="granted")start();
  else if(!choice)showPanel(false);
})();
