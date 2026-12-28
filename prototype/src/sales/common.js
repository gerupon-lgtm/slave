'use strict';
const {options:opts,send,people,atlas,coat,drawEmployee,drawVisitor,drawOffice,drawWFH,drawCaller,tracks}=frameElement.desk;
const main=document.getElementById('main'),$=id=>document.getElementById(id);
const btn=(action,title,cls='',attr='')=>'<button type="button" data-action="'+action+'" class="'+cls+'" '+attr+'>'+title+'</button>';
const orderQty=[1000,1500,2000].includes(opts.order?.qty)?opts.order.qty:0;
const singleQty=opts.order?.shop===2?1500:1000;
const bakery=(['小麦堂','麦の家','麦日和'][opts.order?.shop]||'小麦堂')+(orderQty>singleQty?'　本店・駅前店':'　駅前店');
const remote=!!opts.home;
const catName=String(opts.name||'ねこ');
const escapeText=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let whoTag='<div class="who">'+escapeText(catName)+'<small>'+(opts.trial?'試遊':Number(opts.day)+'日目')+'</small></div>';
const signed=n=>n>0?'＋'+n:n<0?'−'+(-n):'±０';
const start=Math.floor(opts.start);
// All decisions are local to this request. Reloading or changing pace never rerolls it.
let randomState=opts.seed>>>0;
function drawRandom(){
 randomState=(Math.imul(randomState,1664525)+1013904223)>>>0;
 return randomState/4294967296
}
const saved=opts.saved?.id===opts.id&&opts.saved.v===1?opts.saved:null;
let phase='ready',paused=false,closed=false,current,game,redrawArt,frameRequest=0;
let visited=!!saved?.visited,visiting=null;
let lockUntil=0;
const deskRoom=document.createElement('canvas');
deskRoom.width=deskRoom.height=360;
const soundKey=()=>btn('sound',workSound.enabled?'音 ON':'音 OFF','audioToggle','aria-pressed="'+workSound.enabled+'"');
