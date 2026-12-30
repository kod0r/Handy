import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage();
await p.addInitScript(()=>{
  window.__TAURI_OS_PLUGIN_INTERNALS__={os_type:"linux",platform:"linux",family:"unix",eol:"\n",version:"1",arch:"x86_64",exe_extension:""};
  window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};
  const ls={};
  window.__TAURI_INTERNALS__={metadata:{currentWebview:{label:"main"},currentWindow:{label:"main"}},transformCallback(c){const id=Math.floor(Math.random()*1e9);(window.__cb??={})[id]=c;return id},unregisterCallback(){},invoke(cmd,args={}){
    if(cmd==="get_app_settings"||cmd==="get_default_settings")return Promise.resolve({onboarding_completed:true,selected_model:"test-model",square_corners:false,bindings:{},spoken_languages:["en"],overlay_style:"live"});
    if(cmd==="get_available_models")return Promise.resolve([]);
    if(cmd==="get_current_model")return Promise.resolve("test-model");
    if(cmd==="get_active_notices")return Promise.resolve([]);
    if(cmd==="check_custom_sounds")return Promise.resolve({start:false,stop:false});
    if(cmd==="is_update_checks_locked")return Promise.resolve(false);
    if(cmd==="get_retired_models")return Promise.resolve([]);
    if(cmd==="get_secure_input_status")return Promise.resolve({enabled:false,app:null});
    if(cmd==="get_microphone_channels")return Promise.resolve([]);
    if(cmd==="get_transcription_model_status")return Promise.resolve([]);
    if(cmd==="get_available_microphones"||cmd==="get_available_output_devices")return Promise.resolve([{index:"default",name:"Default",is_default:true}]);
    if(String(cmd).startsWith("plugin:event|listen"))return Promise.resolve(1);
    return Promise.resolve(null);
  }};
});
await p.goto("http://localhost:1420/");
await p.waitForTimeout(1500);
const info = await p.evaluate(()=>{
  const btn=document.querySelector("button");
  return {outer:btn?.outerHTML, radius:btn?getComputedStyle(btn).borderRadius:null, cls:btn?.className, all:[...document.querySelectorAll("button")].slice(0,5).map(b=>({cls:b.className.slice(0,80),r:getComputedStyle(b).borderRadius,html:b.outerHTML.slice(0,150)}))};
});
console.log(JSON.stringify(info,null,2));
await b.close();
