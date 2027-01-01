function gbyPixel(n){return Math.round(Number(n)*2)/2}
// Shared by the Sketch host and the sidebar. All coordinates are in document points.
function heatDefaults(){
 return {
  width:842,height:418,labels:['欧洲可卡因门户','阿富汗鸦片','叙利亚毒品市场','美国芬太尼死亡人数','越南废除毒品犯罪死刑','氯胺酮查获量暴增 环氯啡流入美国街头','毒品贩运对印尼的国家构成直接威胁'],
  values:[55,35,70,90,56,73,33],primary:'#CF141D',badgeColor:'#FFFFFF',showNumbers:true,secondary:'#B29F8D',dotColor:'#B29F8D',
  labelLayout:2,size:14,weight:2,curve:'smooth',axis:true,grid:true,area:true,labelGradient:true,showValues:false,followText:true,liveType:1
 }
}
function checkHeat(raw){
 var d=heatDefaults();
 if(!raw||!Array.isArray(raw.values)||!Array.isArray(raw.labels)||raw.values.length!==raw.labels.length||raw.values.length<2||raw.values.length>30)throw Error('请填写 2 至 30 组关键词和热度');
 function number(v,min,max,msg){
  if((typeof v!=='number'&&typeof v!=='string')||String(v).trim()===''||!isFinite(Number(v))||Number(v)<min||Number(v)>max)throw Error(msg);
  return Number(v)
 }
 d.width=number(raw.width,120,4096,'宽度应为 120 至 4096 px');
 d.height=number(raw.height,60,3072,'高度应为 60 至 3072 px');
 // v1 stored the font used to measure the capsule. Convert once on input.
 d.size=raw.labelLayout===2?number(raw.size,6,24,'标签字号应为 6 至 24'):number(raw.size,8,24,'标签字号应为 8 至 24')-2;
 d.weight=number(raw.weight,.5,6,'线宽应为 0.5 至 6 px');
 d.labels=raw.labels.map(function(s,i){
  s=typeof s==='string'?s.trim().replace(/\s+/g,' '):'';
  if(!s||s.length>80)throw Error('第 '+(i+1)+' 行需填写 1 至 80 个字符');
  return s
 });
 d.values=raw.values.map(function(n,i){return number(n,0,100,'第 '+(i+1)+' 行热度应为 0 至 100')});
 d.width=gbyPixel(d.width);d.height=gbyPixel(d.height);d.size=gbyPixel(d.size);d.weight=gbyPixel(d.weight);
 ['primary','secondary'].forEach(function(k){
  if(!/^#[0-9a-fA-F]{6}$/.test(raw[k]))throw Error('请输入六位颜色值');
  d[k]=String(raw[k]).toUpperCase()
 });
 if(raw.dotColor!=null&&!/^#[0-9a-fA-F]{6}$/.test(raw.dotColor))throw Error('请检查圆点颜色');
 d.dotColor=raw.dotColor==null?d.secondary:String(raw.dotColor).toUpperCase();
 ['axis','grid','area','showValues','followText'].forEach(function(k){d[k]=!!raw[k]});
 d.labelGradient=raw.labelGradient!==false;
 d.showNumbers=raw.showNumbers!==false;
 if(raw.badgeColor!=null&&!/^#[0-9a-f]{6}$/i.test(raw.badgeColor))throw Error('请检查圆标底色');
 if(raw.badgeColor!=null)d.badgeColor=String(raw.badgeColor).toUpperCase();
 if(raw.curve==='smooth'||raw.curve==='line')d.curve=raw.curve;
 return d
}
function heatScene(raw,measure,legacy,keepOldStyle){
 var d=checkHeat(raw),w=d.width,h=d.height,u=Math.min(w/842,h/418),n=d.values.length,items=[];
 var badgeRadius=gbyPixel(30*d.size/14)/2;
 var left=(d.axis?68:26)*u,right=w-28*u,top=28*u,bottom=h-(d.showNumbers?Math.max(22,badgeRadius):22)*u,step=(right-left)/(n-1);
 var base=Math.min.apply(null,d.values)<10?0:10;
 function y(v){return top+(100-v)*(bottom-top)/(100-base)}
 function num(x){return Math.round(x*10000)/10000}
 function xy(a,b){return num(a)+' '+num(b)}
 function path(section,name,p,col,line,weight){
  items.push({type:'path',section:section,name:name,path:p,color:col,stroke:line,weight:weight})
 }
 function title(section,name,txt,x,mid,size,color,bold,align){
  items.push({type:'text',section:section,name:name,text:txt,x:x,y:mid,size:size,color:color,bold:bold,align:align,badgeType:d.showNumbers&&(section==='关键词'||section==='标签序号')})
 }
 function pill(x,cy,width,r){
  var a=x+r,b=x+width-r,k=.55228475*r,t=cy-r,z=cy+r,end=x+width;
  return 'M'+xy(a,t)+(b>a?' L'+xy(b,t):'')+' C'+xy(b+k,t)+' '+xy(end,cy-k)+' '+xy(end,cy)+' C'+xy(end,cy+k)+' '+xy(b+k,z)+' '+xy(b,z)+(b>a?' L'+xy(a,z):'')+' C'+xy(a-k,z)+' '+xy(x,cy+k)+' '+xy(x,cy)+' C'+xy(x,cy-k)+' '+xy(a-k,t)+' '+xy(a,t)+' Z'
 }
 function mix(hex,white,alpha){
  var s='#';
  for(var j=1;j<=5;j+=2){
   var c=parseInt(hex.substr(j,2),16);
   s+=('0'+Math.round(c+(255-c)*white).toString(16)).slice(-2)
  }
  return s+alpha
 }
 var points=d.values.map(function(v,i){return {x:left+i*step,y:y(v),v:v}});
 if(d.grid)points.forEach(function(p,i){
  path('竖向网格','网格 '+(i+1),'M'+xy(p.x,top-8*u)+' L'+xy(p.x,bottom+6*u),null,'#A4B2C4',.5)
 });
 if(d.axis)for(var a=100;a>=base;a-=10)title('热度刻度',String(a),String(a),29*u,y(a),keepOldStyle?14*u:16*Math.min(w/900,h/600),'#817C76',false,'left');
 var curve='M'+xy(left,points[0].y);
 // Cubic Hermite interpolation. Sign changes have a horizontal tangent.
 // One-third horizontal handles keep x linear and avoid staircase bends.
 var delta=[],tangent=[];
 for(var j=0;j<n-1;j++)delta.push(points[j+1].y-points[j].y);
 function endSlope(a,b){
  if(n===2)return a;
  var t=(3*a-b)/2;
  if(t*a<=0)return 0;
  return Math.abs(t)>3*Math.abs(a)?3*a:t
 }
 tangent[0]=endSlope(delta[0],delta[1]);
 tangent[n-1]=endSlope(delta[n-2],delta[n-3]);
 for(var j=1;j<n-1;j++){
  var before=delta[j-1],after=delta[j];
  tangent[j]=before*after<=0?0:2*before*after/(before+after)
 }
 for(var i=1;i<n;i++){
  var p=points[i-1],q=points[i];
  if(p.y===q.y||d.curve==='line')curve+=' L'+xy(q.x,q.y);
  else curve+=' C'+xy(p.x+step/3,p.y+tangent[i-1]/3)+' '+xy(q.x-step/3,q.y-tangent[i]/3)+' '+xy(q.x,q.y)
 }
 var floor=bottom+7*u;
 if(d.area)path('趋势填充','渐隐底色',curve+' L'+xy(right,floor)+' L'+xy(left,floor)+' Z',
  {horizontal:false,stops:[{position:0,color:mix(d.secondary,.54,'A0')},{position:1,color:mix(d.secondary,.65,'22')}]});
 path('热度曲线','热度走势',curve,null,d.secondary,d.weight);
 // Each chip is centered vertically on its sample, including coincident labels.
 function em(s){
  var units=0;
  for(var a=0;a<s.length;a++){
   var c=s.charAt(a),code=s.charCodeAt(a);
   if(code>=0xdc00&&code<=0xdfff)continue;
   units+=code>255?1.01:(c===' '?.33:(/[WM@%]/.test(c)?.96:(/[A-Z]/.test(c)?.74:.61)))
  }
  return units
 }
 // Keep the dot on the data point. The distances to the text and the end
 // cap mirror when the label opens to the left. Sizes follow the font size.
 // The original height and dot are retained. Only the actual glyph width
 // contributes to the text slot. Resizing an untouched old chart keeps its style.
 var frameSize=d.size+2,fs=(keepOldStyle?frameSize:d.size)*u;
 var r=gbyPixel(frameSize*1.75)*u/2,dot=gbyPixel(frameSize*7/16)*u/2;
 var pad=r,gap=gbyPixel(frameSize*(keepOldStyle?6:4)/16)*u,tail=gbyPixel(frameSize*(keepOldStyle?11:9)/16)*u;
 // The reference is 234 × 30 for a 180 px text run. Its badge is
 // anchored on the sample. Mirror the same insets near the right edge.
 var numberSize=gbyPixel(12*d.size/14)*u;
 if(d.showNumbers){
  r=badgeRadius*u;
  pad=r;dot=gbyPixel(23*d.size/14)*u/2;
  gap=gbyPixel(8*d.size/14)*u;tail=gbyPixel(19.5*d.size/14)*u
 }
 var lead=pad+dot+gap;
 if(legacy){
  // Preserve the original text centers when resizing an older, unmodified chart.
  r=15.5*fs/13;dot=5*fs/13;pad=15*fs/13;lead=26.5*fs/13;tail=11.5*fs/13
 }
 var boxes=points.map(function(pt,i){
  var text=d.labels[i]+(d.showValues?'  '+String(d.values[i]):'');
  var tw=measure?Number(measure(text,fs,i,d.showNumbers)):0;
  if(!isFinite(tw)||tw<=0)tw=em(text)*fs;
  var ww=tw+lead+tail;
  var rev=pt.x-pad+ww>w-4*u&&pt.x+pad-ww>=0;
  var x=rev?pt.x+pad-ww:pt.x-pad;
  return {x:x,y:pt.y,w:ww,r:r,dot:dot,pin:pt.x,tx:x+(rev?tail:lead)+tw/2,size:fs,text:text}
 });
 // Use the selected label color as the middle stop. Area and line colors
 // are intentionally independent of the label finish.
 var labelPaint=d.primary;
 var referenceRed=d.showNumbers&&(d.primary==='#CF141D'||d.primary==='#CE191A');
 if(d.labelGradient&&referenceRed){
  labelPaint={horizontal:true,stops:[{position:0,color:'#B90A12'},{position:1,color:'#E92D3E'}]}
 }else if(d.labelGradient){
  var dark='#';
  for(var channel=1;channel<=5;channel+=2){
   var component=parseInt(d.primary.substr(channel,2),16);
   dark+=('0'+Math.round(component*.73).toString(16)).slice(-2)
  }
  labelPaint={horizontal:true,stops:[
   {position:0,color:dark},
   {position:.55,color:d.primary},
   {position:1,color:mix(d.primary,.175,'')}
  ]}
 }
 boxes.forEach(function(a,i){path('圆角标签','底色 '+(i+1),pill(a.x,a.y,a.w,a.r),labelPaint)});
 boxes.forEach(function(a,i){path('标签圆点','热度 '+d.values[i],pill(a.pin-a.dot,a.y,2*a.dot,a.dot),d.showNumbers?d.badgeColor:d.dotColor)});
 if(d.showNumbers){
  var ink=referenceRed?'#CF141D':d.primary;
  function brightness(hex){return .299*parseInt(hex.slice(1,3),16)+.587*parseInt(hex.slice(3,5),16)+.114*parseInt(hex.slice(5),16)}
  var bg=brightness(d.badgeColor);
  if(Math.abs(brightness(ink)-bg)<78)ink=bg<144?'#FFFFFF':'#292B35';
  boxes.forEach(function(a,i){title('标签序号','序号 '+(i+1),String(i+1),a.pin,a.y,numberSize,ink,true,'center')})
 }
 boxes.forEach(function(a,i){title('关键词',d.labels[i],a.text,a.tx,a.y,a.size,'#FFFFFF',true,'center')});
 return {w:w,h:h,items:items,data:d,points:points,boxes:boxes}
}

// GBY-Keyword Heat. Only groups created by this plugin can be explicitly updated.
var sk=require('sketch/dom'),ui=require('sketch/ui'),store=require('sketch/settings');
var sessionKey='local.gby.sketch.heat.shelf',dataKey='gbyHeat.v1';
function currentHeat(doc){
 if(!doc)return null;
 var layers=doc.selectedLayers.layers;
 if(layers.length!==1||['Group','Artboard','Frame'].indexOf(layers[0].type)<0)return null;
 var g=layers[0],data;
 try{data=store.layerSettingForKey(g,dataKey);if(!data)return null;
 data=checkHeat(data);}catch(e){return null}
 var w=gbyPixel(g.frame.width),h=gbyPixel(g.frame.height);
 if(w>=120&&w<=4096&&h>=60&&h<=3072){data.width=w;data.height=h}
 return {group:g,data:data,key:doc.id+'/'+g.id}
}
function heatText(i){
 return new sk.Text({text:i.text,style:{fontFamily:i.badgeType?'PingFang SC':/[^\x00-\xff]/.test(i.text)?'PingFang SC':'Helvetica Neue',fontSize:i.size,fontWeight:i.badgeType?8:i.section==='热度刻度'?6:i.bold?9:5,textColor:i.color}});
}
function makeHeat(raw,widths){
 var measured=[],labelIndex=0;
 var sc=heatScene(raw,function(text,size,index,badgeType){
  var label=heatText({text:text,size:size,badgeType:badgeType,bold:true,color:'#FFFFFF'});
  if(typeof label.adjustToFit==='function')label.adjustToFit();
  measured.push(label);
  if(widths)widths.push(label.frame.width);
  return label.frame.width
 });
 // Explicitly empty fills keep Sketch from applying a default frame background.
 var result=new sk.Group.Graphic({name:'GBY-Keyword Heat / 关键词热度',frame:{x:0,y:0,width:sc.w,height:sc.h},style:{fills:[],borders:[]}});
 var parts=Object.create(null),order=[];
 function paint(col){
  if(typeof col==='string')return {fillType:'Color',color:col};
  return {fillType:'Gradient',gradient:{gradientType:'Linear',
   from:col.horizontal?{x:0,y:0.5}:{x:0.5,y:0},
   to:col.horizontal?{x:1,y:0.5}:{x:0.5,y:1},
   stops:col.stops}}
 }
 sc.items.forEach(function(i){
  if(!parts[i.section]){
   parts[i.section]=new sk.Group({name:i.section});order.push(i.section)
  }
  var node;
  if(i.type==='text'){
   node=i.section==='关键词'?measured[labelIndex++]:heatText(i);
   if(typeof node.adjustToFit==='function')node.adjustToFit();
   node.frame.x=i.align==='left'?i.x:i.x-node.frame.width/(i.align==='right'?1:2);node.frame.y=i.y-node.frame.height/2;
  }else{
   node=sk.ShapePath.fromSVGPath(i.path);
   if(!node)throw Error('无法生成图形，请检查热度数据');
   node=sk.fromNative(node.sketchObject);
   if(i.stroke){
    var border=paint(i.stroke);border.thickness=i.weight;border.position='Center';
    node.style.fills=[];node.style.borders=[border]
   }else{
    var fill=paint(i.color);node.style.fills=[fill];node.style.borders=[]
   }
  }
  node.name=i.name;node.parent=parts[i.section];
  if(i.type==='text'){
   node.horizontalSizing=sk.FlexSizing.Fit;
   node.verticalSizing=sk.FlexSizing.Fit;
   node.horizontalPins=sk.Pin.None;node.verticalPins=sk.Pin.None
  }
 });
 order.forEach(function(k){var layer=parts[k];layer.adjustToFit();layer.parent=result});
 result.style.fills=[];result.style.borders=[];
 return result
}
function placeHeat(doc,raw,updateKey){
 if(!doc)throw Error('请先打开一个 Sketch 文档');
 var data=checkHeat(raw),widths=[],made=makeHeat(data,widths),page=doc.selectedPage,sel=doc.selectedLayers.layers;
 var item=sel.length===1?sel[0]:null,target=updateKey?currentHeat(doc):null;
 var parent=page,x=0,y=0,zoom=false,index=-1;
 if(updateKey&&(!target||target.key!==updateKey))throw Error('选区已变化，请重新选择要更新的关键词热度表');
 if(item){
  for(var a=item;a&&a.type!=='Page';a=a.parent)if(a.locked)throw Error('请先解锁图层和父级');
 }
 if(target){
  parent=item.parent;index=item.index;
  x=item.frame.x+(item.frame.width-made.frame.width)/2;y=item.frame.y+(item.frame.height-made.frame.height)/2;
  made.name=item.name;made.transform=item.transform
 }else if(item&&item.isFrame&&!item.isGraphicFrame&&!currentHeat(doc)){
  parent=item;x=(item.frame.width-made.frame.width)/2;y=(item.frame.height-made.frame.height)/2;
 }else if(item&&item.parent&&['Page','Group','Artboard','SymbolMaster'].indexOf(item.parent.type)>=0){
  parent=item.parent;x=item.frame.x+item.frame.width+24;y=item.frame.y+(item.frame.height-made.frame.height)/2;
 }else{
  zoom=true;
  page.layers.forEach(function(l){x=Math.max(x,l.frame.x+l.frame.width+24)})
 }
 if(!parent||parent.stackLayout)throw Error('请在普通画框或页面上插入关键词热度表');
 made.frame.x=Math.round(x);made.frame.y=Math.round(y);
 var ctrl=doc.sketchObject.windowControllers().firstObject();
 var undo=doc.sketchObject.undoManager()||(ctrl&&ctrl.window()&&ctrl.window().undoManager());
 if(undo)undo.beginUndoGrouping();
 try{
  made.parent=parent;
  if(!made.parent||made.parent.id!==parent.id)throw Error('无法加入目标图层');
  made.style.fills=[];made.style.borders=[];
  data.labelWidths=widths;
  store.setLayerSettingForKey(made,dataKey,data);
  if(target)made.index=index+1;
  doc.selectedLayers.layers=[made];
  if(undo)undo.setActionName(target?'更新关键词热度表':'生成关键词热度表');
  if(target)item.remove()
 }catch(e){
  if(made.parent)made.remove();
  try{doc.selectedLayers.layers=sel}catch(ignore){}
  throw e
 }finally{if(undo)undo.endUndoGrouping()}
 if(zoom){try{doc.centerOnLayer(made)}catch(ignore){}}
 return made
}

// Layer resize actions change the point size of live labels, never their glyph geometry.
function refitChartLabels(g){
 if(!g||!g.isGraphicFrame||g.locked)return 0;
 var ref=store.layerSettingForKey(g,dataKey);
 if(!ref||ref.liveType!==1||!ref.followText)return 0;
 for(var a=g.parent;a&&a.type!=='Page';a=a.parent)if(a.locked)return 0;
 var width=Number(g.frame.width),height=Number(g.frame.height);
 if(!(width>0&&height>0&&isFinite(width)&&isFinite(height)))return 0;
 var widths=ref.labelWidths;
 // A plain canvas resize must preserve the anchor positions of legacy dots.
 var stored=ref.showNumbers==null?Object.assign({},ref,{showNumbers:false}):ref;
 var sc=heatScene(stored,widths?function(text,size,i){return widths[i]}:null,!widths,ref.labelLayout!==2),ratio=Math.min(width/sc.w,height/sc.h);
 var labels=Object.create(null),count=0;
 sc.items.forEach(function(item){
  if(item.type!=='text')return;
  if(!labels[item.section])labels[item.section]=[];
  labels[item.section].push(item)
 });
 g.layers.forEach(function(section){
  var plan=labels[section.name];
  if(!plan||section.locked||section.type!=='Group'||section.layers.length!==plan.length)return;
  section.layers.forEach(function(label,i){
   if(label.type!=='Text'||label.locked)return;
   var p=plan[i],size=Math.max(.1,Math.round(p.size*ratio*1000)/1000);
   var left=p.x/sc.w*width,mid=p.y/sc.h*height,anchor=p.align==='left'?0:p.align==='right'?1:.5;
   if(Math.abs(label.style.fontSize-size)>.001){
    label.style.fontSize=size;
    if(typeof label.adjustToFit==='function')label.adjustToFit();
    count++
   }
   var x=left-section.frame.x-label.frame.width*anchor;
   var y=mid-section.frame.y-label.frame.height/2;
   if(Math.abs(label.frame.x-x)>.03){label.frame.x=x;count++}
   if(Math.abs(label.frame.y-y)>.03){label.frame.y=y;count++}
  })
 });
 return count
}
function heatResizeAction(context){
 try{
  var ctx=context.actionContext,raw=ctx&&ctx.layers;
  if(!raw)return;
  var len=typeof raw.count==='function'?raw.count():raw.length;
  for(var i=0;i<len;i++){
   var n=typeof raw.objectAtIndex==='function'?raw.objectAtIndex(i):raw[i];
   var g=n&&n.sketchObject?n:sk.fromNative(n);
   refitChartLabels(g)
  }
 }catch(ignore){}
}

// The last expanded GBY panel owns the wide slot. No panel opens a peer.
var ownerKey='local.gby.sidebar.active.v1';
var peerKey='local.iconshelf.sketch.shelf2';
var isoKey='local.gby.sketch.projection25d.shelf';
var chartKey='local.gby.sketch.chart.shelf',splitKey='local.gby.sketch.splitshape.shelf',renameKey='local.gby.sketch.rename.shelf';
var railKey='local.pluginshelf.sketch.panel';
// All GBY panels occupy the same slot. Only the visible frame is limited by
// the current Sketch window. The rail and collapsed tabs never supply a width.
var gbyWidthKey='local.gby.sidebar.preferredWidth.v2';
var gbyPreferredWidth=248;
function gbyClampWidth(n){
 return Math.max(248,Math.min(1000,Math.round(n)))
}
function gbyStoreWidth(dict,width){
 dict.setObject_forKey(NSString.stringWithString(String(width)),gbyWidthKey);
 try{NSUserDefaults.standardUserDefaults().setInteger_forKey(width,gbyWidthKey)}catch(ignore){}
}
function gbyReadWidth(dict){
 var n=Number(dict.objectForKey(gbyWidthKey));
 if(!(n>=248&&n<=1000)){
  try{n=Number(NSUserDefaults.standardUserDefaults().integerForKey(gbyWidthKey))}catch(ignore){}
  if(!(n>=248&&n<=1000)){
   // Migrate once, before changing ownership, preferring the open panel.
   var active=String(dict.objectForKey(ownerKey));
   var view=gbySessions.indexOf(active)>=0?dict.objectForKey(active):null;
   n=view?Number(view.frame().size.width):0;
   if(!(n>=248)){
    try{n=Number(require('sketch/settings').settingForKey('gbyWidth.v1'))}catch(ignore){}
   }
   n=isFinite(n)&&n>0?gbyClampWidth(n):248;
   gbyStoreWidth(dict,n);
  }else{
   dict.setObject_forKey(NSString.stringWithString(String(n)),gbyWidthKey);
  }
 }
 gbyPreferredWidth=gbyClampWidth(n);
}
var gbySessions=["local.iconshelf.sketch.shelf2", "local.gby.sketch.projection25d.shelf", "local.gby.sketch.chart.shelf", "local.gby.sketch.splitshape.shelf", "local.gby.sketch.rename.shelf", "local.gby.sketch.line.shelf", "local.gby.sketch.cloud.shelf", "local.gby.sketch.bar.shelf", "local.gby.sketch.heat.shelf", "local.gby.sketch.thiings.shelf", "local.gby.sketch.chinalogo.shelf", "local.gby.sketch.jelly.shelf"];
function notifyPanels(dict){
  gbySessions.concat(railKey).forEach(function(key){
    if(key===sessionKey)return;
    var view=dict.objectForKey(key);
    if(view&&view.respondsToSelector('evaluateJavaScript:completionHandler:')){
      view.evaluateJavaScript_completionHandler('window.gbyLayoutSync && window.gbyLayoutSync()',null)
    }
  })
}
function setSlot(dict,expanded){
  if(expanded)gbyReadWidth(dict);
  if(expanded)dict.setObject_forKey(NSString.stringWithString(sessionKey),ownerKey);
  else if(String(dict.objectForKey(ownerKey))===sessionKey)dict.removeObjectForKey(ownerKey);
  notifyPanels(dict)
}
// Use the AppKit window and the visible split panes only. Never change a
// divider, Sketch's view constraints, or the size of a document view.
function activeHost(){
  var ctrl=NSDocumentController.sharedDocumentController();
  var doc=ctrl.currentDocument(),docs=ctrl.documents();
  if(!doc&&docs.count()===1)doc=docs.firstObject();
  if(!doc){
    var app=NSApplication.sharedApplication(),ordered=app.orderedWindows();
    for(var j=0;j<ordered.count();j++){
      var candidate=ordered.objectAtIndex(j);
      if(!candidate.isVisible()||!candidate.windowController())continue;
      var source=candidate.windowController().document();
      if(source&&docs.containsObject(source))return candidate;
    }
  }
  if(!doc)return null;
  var ctrls=doc.windowControllers();
  var main=NSApplication.sharedApplication().mainWindow(),visible=null;
  for(var i=0;i<ctrls.count();i++){
    var w=ctrls.objectAtIndex(i).window();
    if(w && w.isVisible()){
      if(main && w.windowNumber()===main.windowNumber())return w;
      if(!visible)visible=w;
    }
  }
  return visible;
}
// The same split can report [sidebar, canvas, inspector] or
// [sidebar, inspector, canvas]. Never infer geometry from subview indices.
function gbyCanvas(root){
  var bounds=root.bounds(),left=Number(bounds.origin.x),right=left+Number(bounds.size.width);
  function box(view){
    var f=view.convertRect_toView(view.bounds(),root);
    var x=Number(f.origin.x),width=Number(f.size.width);
    if(width<15 || x+width<=left || x>=right)return null;
    return {left:Math.max(left,x),right:Math.min(right,x+width)};
  }
  try{
    var host=root.window(),doc=host.windowController().document();
    var view=doc&&doc.contentDrawView();
    if(view&&view.window()&&view.window().isEqual(host)&&!view.isHidden()){
      var canvas=box(view);
      if(canvas)return canvas;
    }
  }catch(ignore){}
  // A document may still be attaching its drawing view during tab switches.
  var subs=root.subviews();
  for(var i=0;i<subs.count();i++){
    var split=subs.objectAtIndex(i);
    if(!split.isKindOfClass(NSSplitView.class())||!split.isVertical()||split.isHidden())continue;
    var items=split.subviews(),visible=[];
    for(var j=0;j<items.count();j++){
      var item=items.objectAtIndex(j);
      if(item.isHidden()||split.isSubviewCollapsed(item))continue;
      var rect=box(item);
      if(rect)visible.push(rect);
    }
    visible.sort(function(a,b){return a.left-b.left});
    if(visible.length===3)return visible[1];
    if(visible.length===2){
      var first=visible[0],last=visible[1];
      return first.right-first.left>last.right-last.left?first:last;
    }
    if(visible.length===1)return visible[0];
  }
  return {left:left,right:right-Math.min(262,(right-left)*.29)};
}

function shelfFrame(root,mini){
  var b=root.bounds(),canvas=gbyCanvas(root),edge=canvas.right,canvasLeft=canvas.left;
  var top=50,dock=NSThread.mainThread().threadDictionary(),rail=dock.objectForKey(railKey);
  var mounted=gbySessions.filter(function(k){return !!dock.objectForKey(k)});
  var room=Math.floor(edge-canvasLeft)-((rail||mounted.length>1)?44:0);
  if(mini){
    var active=String(dock.objectForKey(ownerKey));
    var other=mounted.indexOf(active)>=0?dock.objectForKey(active):null;
    if(other&&other.window()&&other.window().isEqual(root.window()))edge-=Math.max(248,Math.round(other.frame().size.width));
    var tabs=mounted.filter(function(k){return k!==active});
    top+=50*Math.max(0,tabs.indexOf(sessionKey));
    var handleY=b.origin.y+(root.isFlipped()?top:b.size.height-top-44);
    return NSMakeRect(Math.floor(edge-44),Math.round(handleY),44,44);
  }
  var width=gbyClampWidth(Math.min(gbyPreferredWidth,room));
  var y=b.origin.y+(root.isFlipped()?top:0);
  return NSMakeRect(Math.floor(edge-width),Math.round(y),width,Math.max(100,Math.floor(b.size.height-top)));
}
// Paint only the strip behind Sketch's own top controls. The two existing
// panes keep their positions, and the native toolbar stays above the strip.
function backdropHost(root,rect){
  var subs=root.subviews(),point=rect.origin.x+rect.size.width/2;
  var pane=null;
  for(var i=0;i<subs.count();i++){
    var split=subs.objectAtIndex(i);
    if(!split.isKindOfClass(NSSplitView.class())||!split.isVertical()||split.isHidden())continue;
    var sections=split.subviews();
    for(var j=0;j<sections.count();j++){
      var part=sections.objectAtIndex(j),frame=part.convertRect_toView(part.bounds(),root);
      if(!part.isHidden() && frame.origin.x<point && point<frame.origin.x+frame.size.width){pane=part;break}
    }
    break;
  }
  for(var depth=0;pane&&depth<6;depth++){
    var kids=pane.subviews(),base=null,sz=pane.bounds().size;
    for(var k=0;k<kids.count();k++){
      var child=kids.objectAtIndex(k);
      if(child.isHidden()||child.frame().size.width<sz.width*.94||child.frame().size.height<sz.height*.94)continue;
      if(base)return base;
      base=child;
    }
    pane=base;
  }
  return null;
}
// Ask the owning view to release its timers, native handles and layout slot.
// A second close, or closing a folded panel, must never toggle another tool.
function onClose(context){
  var view=NSThread.mainThread().threadDictionary().objectForKey(sessionKey);
  if(!view)return;
  view.evaluateJavaScript_completionHandler("window.webkit.messageHandlers.heatView.postMessage(JSON.stringify({op:'close'}))",null);
}
function onRun(context){
  var dict=NSThread.mainThread().threadDictionary(),old=dict.objectForKey(sessionKey);
  if(old){old.evaluateJavaScript_completionHandler('window.toggleHeat && window.toggleHeat()',null);return}
  var hostWindow=activeHost();
  if(!hostWindow){ui.message('请先打开一个 Sketch 文档');return}
  gbyReadWidth(dict);
  var fiber=require('sketch/async').createFiber();
  var web,bridge,ctl,timer=null,dead=false,busy=false,lastKey=null,ready=false;
  var hostNum=null,prevBox='',mini=false,misses=0,nextPreview=0;
  var cap=null,capEdge=null,capKey='',night=false;
  function dropCap(){
    if(capEdge)capEdge.removeFromSuperview();
    if(cap)cap.removeFromSuperview();
    cap=null;capEdge=null;capKey='';
  }
  function paintStrip(back,frame,color){
    var box=NSBox.alloc().initWithFrame(frame);
    box.setTitlePosition(0);box.setBoxType(4);box.setBorderWidth(0);
    box.setCornerRadius(0);box.setTransparent(false);
    box.setFillColor(color);
    box.setAutoresizingMask(back.isFlipped()?33:9);
    back.addSubview(box);
    box.setFrame(frame);
    return box;
  }
  function updateCap(root,rect,token){
    if(mini){dropCap();return}
    var key=String(root.window().windowNumber())+':'+token+':'+String(night);
    if(cap&&capEdge&&capEdge.window()&&capKey===key&&cap.window()&&cap.window().isEqual(root.window()))return;
    try{
      var back=backdropHost(root,rect);
      if(back&&cap&&capEdge&&cap.superview()&&cap.superview().isEqual(back)&&capKey.split(':').pop()===String(night)){
        var bb=root.bounds(),yy=bb.origin.y+(root.isFlipped()?0:bb.size.height-50);
        cap.setFrame(back.convertRect_fromView(NSMakeRect(rect.origin.x,yy,rect.size.width,50),root));
        capEdge.setFrame(back.convertRect_fromView(NSMakeRect(rect.origin.x,yy,1,50),root));
        capKey=key;return
      }
      dropCap();
      if(!back)return;
      var b=root.bounds(),y=b.origin.y+(root.isFlipped()?0:b.size.height-50);
      var strip=NSMakeRect(rect.origin.x,y,rect.size.width,50);
      var mapped=back.convertRect_fromView(strip,root);
      var tone=night?NSColor.colorWithSRGBRed_green_blue_alpha(35/255,36/255,41/255,1):NSColor.whiteColor();
      cap=paintStrip(back,mapped,tone);
      // Continue the WebView's 1 pt --edge border under the toolbar.
      var line=night?NSColor.colorWithSRGBRed_green_blue_alpha(55/255,57/255,64/255,1):NSColor.colorWithSRGBRed_green_blue_alpha(237/255,237/255,237/255,1);
      capEdge=paintStrip(back,back.convertRect_fromView(NSMakeRect(strip.origin.x,strip.origin.y,1,strip.size.height),root),line);
      capKey=key;
    }catch(ignore){dropCap()}
  }

  function evalPanel(js){if(!dead&&web)web.evaluateJavaScript_completionHandler(js,null)}
  function clean(){
    if(dead)return;
    dead=true;dropCap();
    if(timer!==null){clearInterval(timer);timer=null}
    try{if(ctl)ctl.removeScriptMessageHandlerForName('heatView')}catch(ignore){}
    if(web){web.stopLoading();web.removeFromSuperview()}
    if(dict.objectForKey(sessionKey)){
      dict.removeObjectForKey(sessionKey);setSlot(dict,false)
    }
  }
  function finish(){if(dead)return;clean();setTimeout(function(){fiber.cleanup()},20)}
  function update(force){
    if(dead||mini||!ready||busy)return;
    try{
      var selection=currentHeat(sk.getSelectedDocument()),key=selection?selection.key+'/'+selection.data.width+'x'+selection.data.height:'';
      if(!force&&key===lastKey)return;
      if(selection&&selection.data.followText&&lastKey&&key!==lastKey&&lastKey.indexOf(selection.key+'/')===0){
        try{refitChartLabels(selection.group)}catch(ignore){}
      }
      lastKey=key;
      var info=selection?{key:selection.key,data:selection.data}:null;
      evalPanel('window.heatSelection('+JSON.stringify(info)+')')
    }catch(ignore){}
  }
  // The AppKit backing surface extends beyond the rounded HTML button.
  // Mask its two left corners (minX/minY and minX/maxY) only when folded.
  var clipped=false;
  function clipHandle(){
    if(mini===clipped)return;
    var layer=web.layer();
    if(!layer||!layer.respondsToSelector('setMaskedCorners:'))return;
    layer.setMaskedCorners(mini?5:15);
    layer.setCornerRadius(mini?11:0);
    layer.setMasksToBounds(mini);
    clipped=mini;
  }
  function gbyResize(data){
    if(mini||!web||!web.window()||String(dict.objectForKey(ownerKey))!==sessionKey)return;
    if(typeof data.width!=='number'||!isFinite(data.width))return;
    var requested=gbyClampWidth(data.width);
    if(requested!==gbyPreferredWidth){
      gbyPreferredWidth=requested;
      attach(web.window());
    }
    if(data.commit===true){
      gbyStoreWidth(dict,gbyPreferredWidth);
      notifyPanels(dict);
    }
  }
  function gbyTrackRail(rect,host){
    if(mini||String(dict.objectForKey(ownerKey))!==sessionKey)return;
    var rail=dict.objectForKey(railKey);
    if(!rail||!rail.superview()||!rail.superview().isEqual(host.contentView()))return;
    var f=rail.frame(),x=rect.origin.x-f.size.width;
    if(Number(f.origin.x)!==x)rail.setFrameOrigin(NSMakePoint(x,f.origin.y));
  }
  function attach(host){
    var folded=String(dict.objectForKey(ownerKey))!==sessionKey;
    if(mini!==folded){
      mini=folded;
      nextPreview=0;
      if(ready)evalPanel('window.syncHeat('+String(mini)+')');
    }
    var root=host.contentView(),rect=shelfFrame(root,mini);
    var token=String(NSStringFromRect(rect)),num=host.windowNumber();
    updateCap(root,rect,token);
    if(hostNum!==num || !web.superview() || !web.superview().isEqual(root)){
      web.removeFromSuperview();
      web.setAutoresizingMask(mini?(root.isFlipped()?33:9):17);
      web.setFrame(rect);
      root.addSubview(web);
      hostNum=num;
      prevBox=token;
    }else if(prevBox!==token || String(NSStringFromRect(web.frame()))!==token){
      web.setAutoresizingMask(mini?(root.isFlipped()?33:9):17);
      web.setFrame(rect);prevBox=token;
    }
    if(!mini)gbyTrackRail(rect,host);
    clipHandle();
  }

  function follow(){
    if(dead)return;
    try{
      var host=activeHost();
      if(!host){
        if(++misses>=5&&NSDocumentController.sharedDocumentController().documents().count()===0)finish();
        return;
      }
      attach(host);misses=0;
      if(!mini&&Date.now()>=nextPreview){
        nextPreview=Date.now()+480;
        update(false)
      }
    }catch(e){if(++misses>6)finish()}
  }
  function receive(body){
    if(dead||busy)return;
    var data=JSON.parse(String(body));
    if(data.op==='close'){finish();return}
    if(data.op==='ready'||data.op==='appearance'){
      night=!!data.night;
      if(data.op==='ready')ready=true;
      if(web.window())attach(web.window());
      if(data.op==='ready'){evalPanel('window.syncHeat('+String(mini)+')');update(true)}
      return
    }
    if(data.op==='gbyWidth'){gbyResize(data);return}
    if(data.op==='syncDock'){follow();return}
    if(data.op==='shrink'){
      setSlot(dict,!data.value);
      follow();return
    }
    if(mini||String(dict.objectForKey(ownerKey))!==sessionKey)return;
    if(data.op!=='create')return;
    busy=true;
    try{
      var doc=sk.getSelectedDocument();
      placeHeat(doc,data.data,data.key);
      busy=false;update(true);
      evalPanel('window.completed(true,'+JSON.stringify(data.key?'已更新选中的关键词热度表':'已生成可编辑的关键词热度表')+')')
    }catch(e){
      busy=false;update(false);
      evalPanel('window.completed(false,'+JSON.stringify(String(e.message||'无法生成关键词热度表'))+')')
    }
  }
  try{
    var url=context.plugin.urlForResourceNamed('panel.html');
    if(!url)throw Error('找不到侧栏文件');
    var conf=WKWebViewConfiguration.alloc().init();
    ctl=conf.userContentController();
    var ident='GBYHeatDock'+String(NSUUID.UUID().UUIDString()).split('-').join('');
    var factory=MOClassDescription.allocateDescriptionForClassWithName_superclass(ident,NSObject);
    factory.addInstanceMethodWithSelector_function('userContentController:didReceiveScriptMessage:',function(c,msg){
      if(!dead&&msg.frameInfo().isMainFrame())receive(msg.body())
    });
    factory.registerClass();
    bridge=NSClassFromString(ident).new();
    ctl.addScriptMessageHandler_name(bridge,'heatView');
    web=WKWebView.alloc().initWithFrame_configuration(shelfFrame(hostWindow.contentView(),false),conf);
    dict.setObject_forKey(web,sessionKey);setSlot(dict,true);
    fiber.onCleanup(function(){if(!dead)clean()});
    attach(hostWindow);timer=setInterval(follow,250);
    web.loadFileURL_allowingReadAccessToURL(url,url.URLByDeletingLastPathComponent());
  }catch(e){clean();ui.alert('无法打开 GBY-Keyword Heat',String(e));fiber.cleanup()}
}
