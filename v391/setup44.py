def fix_setup(html):
    login_start=html.index('function loginForm(){')
    login_end=html.index('function navigate(t)',login_start)
    html=html[:login_start]+"""function loginForm(){
 setPage(`<div class="login"><section class="hero"><small>ENGLISH ADVENTURE　 /　V44.2</small><h1>英语创世大陆</h1>今日任务、训练营与冒险，使用同一个账户。训练营不限时长，随时可以进入。</section>`+
  card('登录家庭空间',`<form id="login" novalidate>
   ${field('账户名称','name','','text','autocomplete="username"')}
   ${field('密码','pw','','password','autocomplete="current-password"')}
   <p id="loginStatus" class="warn" role="alert"></p>
   <button type="submit" class="on">登录</button></form>
   <p class="dim">请输入创建家庭时填写的登录名。学生忘记密码请联系家长；家长请联系开发者。</p>`)+ '</div>')
 const form=$('login'),submit=form.querySelector('button'),status=$('loginStatus')
 const name=form.elements.namedItem('name'),pw=form.elements.namedItem('pw')
 async function signIn(event){
  event.preventDefault()
  event.stopPropagation()
  if(submit.disabled)return
  const accountName=name.value.trim()
  if(!accountName||!pw.value){
   status.textContent=accountName?'请填写密码。':'请填写账户名称。'
   ;(accountName?pw:name).focus()
   return
  }
  submit.disabled=true
  name.readOnly=pw.readOnly=true
  submit.textContent='正在登录…'
  status.textContent=''
  let timer
  try{
   const u=db.users.find(user=>user.name===accountName)
   if(!u||u.disabled){status.textContent='账户名称或密码不正确，或账户已停用。';return}
   const result=await Promise.race([password(pw.value,u.pass.salt),
    new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('密码验证超时，请重试。')),15000)})])
   if(result.hash!==u.pass.hash){
    status.textContent='账户名称或密码不正确，或账户已停用。'
    return
   }
   if(form.isConnected)login(u)
  }catch(error){
   me=null
   if(!form.isConnected)render()
   $('loginStatus').textContent='登录未完成：'+error.message
  }finally{
   clearTimeout(timer)
   submit.disabled=false
   name.readOnly=pw.readOnly=false
   submit.textContent='登录'
  }
 }
 submit.onclick=signIn
 form.onsubmit=signIn
}
"""+html[login_end:]
    start=html.index('  requireOk(new Set(names.map')
    end=html.index("  const dev=await account",start)
    html=html[:start]+"""  const form=$('setup'),submit=form.querySelector('button.on'),status=$('setupStatus')
  const fields=Array.from(form.querySelectorAll('input'))
  function problem(key,message){
   status.textContent=message
   form.elements.namedItem(key).focus()
   status.scrollIntoView({block:'nearest'})
  }
  const seenNames=new Map(),seenPasswords=new Map()
  for(const [key,label] of names){
   f[key]=f[key].trim()
   if(!validName(f[key]))return problem(key,label+'登录名请用 1～20 个汉字、字母、数字、短横线或下划线。')
   if(seenNames.has(f[key]))return problem(key,label+'和'+seenNames.get(f[key])+'的登录名不能相同。')
   seenNames.set(f[key],label)
   const pw=f[key+'pw'],min=key==='student'?4:8
   if(pw.trim().length<min)return problem(key+'pw',label+'密码至少需要 '+min+' 位，首尾空格不计。')
   if(seenPasswords.has(pw))return problem(key+'pw',label+'和'+seenPasswords.get(pw)+'的密码不能相同，请分别设置。')
   seenPasswords.set(pw,label)
  }
  submit.disabled=true
  fields.forEach(input=>input.readOnly=true)
  let timer
  try{
   submit.textContent='正在检查本机快照…'
   status.textContent=''
   const history=await Promise.race([familyHistory42().catch(()=>null),
    new Promise(resolve=>{timer=setTimeout(()=>resolve(null),4000)})])
   const warning=history===null?'无法检查本机快照。如有旧档案，建议取消并先恢复。':history.length?'本机还有完整家庭快照。建议先选择恢复。':''
   if(warning&&!confirm(warning+'仍要创建新家庭吗？')){
    status.textContent='已取消创建。可以先恢复备份，或重新点击创建。'
    return
   }
   submit.textContent='正在创建家庭，请稍候…'
"""+html[end:]
    return html.replace("},'setup'))","""  }catch(error){
   status.textContent='创建未完成：'+(error.message||'请检查浏览器是否允许本机存储。')
   console.error(error)
  }finally{
   clearTimeout(timer)
   fields.forEach(input=>input.readOnly=false)
   submit.disabled=false
   submit.textContent='创建家庭并登录家长端'
  }
 },'setup'))
 const setupForm=$('setup'),create=setupForm.querySelector('button.on')
 const createFamily=handlers[setupForm.dataset.submit]
 setupForm.noValidate=true
 create.insertAdjacentHTML('beforebegin','<p style="font-weight:bold">V44.2 · 家庭设置 <span id="setupStatus" role="alert" style="color:#992633;background:#fff4dd"></span></p>')
 async function startFamily(event){
  event.preventDefault()
  event.stopPropagation()
  if(create.disabled)return
  const message=$('setupStatus')
  message.textContent='正在核对填写内容…'
  try{
   const values={}
   for(const input of setupForm.querySelectorAll('input'))values[input.name]=input.value
   await createFamily(values)
  }catch(error){
   message.textContent='无法提交：'+error.message
  }
 }
 create.onclick=startFamily
 setupForm.onsubmit=startFamily""",1)
