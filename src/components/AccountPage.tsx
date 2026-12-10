"use client";
import {useEffect,useMemo,useState,type FormEvent} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowRight,Check,ChevronRight,Home,LogOut,MapPin,Package,Pencil,Plus,Trash2,UserRound,X} from "lucide-react";
import {emptyAddress,loadCustomerData,loadCustomerSession,makeCustomerId,saveCustomerData,saveCustomerSession,type CustomerAddress,type CustomerData,type MockCustomer} from "@/src/lib/customers";
import type {CheckoutAddress} from "@/src/lib/checkout";
type Panel="profile"|"addresses"|"orders"; type Mode="login"|"register"|"recover";
const money=(n:number)=>"$"+n.toFixed(2), date=(s:string)=>new Date(s).toLocaleDateString("es-MX",{day:"numeric",month:"long",year:"numeric"});
const blankAddress=():CustomerAddress=>({id:"",label:"",isDefault:false,...emptyAddress()});
const ui = {
  page: "min-h-screen bg-[#fcfcf9] text-[#304136]",
  wrap: "mx-auto w-full max-w-[1128px] px-6 max-sm:px-3",
  loading: "px-8 py-16 text-center text-sm text-[#839083]",
  topbar: "flex h-[82px] items-center justify-between border-b border-[#e9ede6] max-sm:h-[67px]",
  back: "inline-flex items-center gap-2 text-xs font-bold text-[#658064] transition-colors hover:text-[#244f35]",
  intro: "py-11 pb-6 max-sm:py-7",
  title: "my-2 font-[var(--serif)] text-4xl font-medium tracking-tight text-[#304136] max-sm:text-[34px]",
  introCopy: "m-0 text-[13px] leading-relaxed text-[#859086]",
  notice: "mb-4 flex min-h-[43px] items-center gap-2 rounded-lg border border-[#dce9d8] bg-[#f0f6ed] px-3 py-2.5 text-xs text-[#4e744e]",
  authCard: "mx-auto mb-16 grid min-h-[545px] w-full max-w-[980px] grid-cols-[0.82fr_1.18fr] overflow-hidden rounded-xl border border-[#e5eae2] bg-white shadow-[0_16px_42px_#263c2e0d] max-md:grid-cols-1",
  authAside: "relative overflow-hidden bg-gradient-to-br from-[#366b48] to-[#244e36] px-10 py-12 text-white max-sm:px-6 max-sm:py-7",
  authIcon: "mb-7 grid h-12 w-12 place-items-center rounded-2xl border border-white/25 bg-white/10 max-md:mb-4",
  authTitle: "my-3 font-[var(--serif)] text-[32px] font-medium leading-tight max-sm:text-[26px]",
  authCopy: "max-w-[270px] text-[13px] leading-7 text-[#d2dfd0]",
  authPoints: "mt-7 grid gap-3 text-xs font-bold text-[#e3ecdf] max-md:mt-4 max-md:flex max-md:flex-wrap max-md:gap-5",
  authPoint: "inline-flex items-center gap-2",
  authContent: "px-[clamp(28px,5vw,68px)] py-[38px] max-md:px-[30px] max-md:py-7 max-sm:px-[18px] max-sm:py-[22px]",
  tabs: "flex gap-6 border-b border-[#e9ede7]",
  tab: "border-b-2 border-transparent pb-3.5 text-xs font-bold text-[#8a958b] transition-colors",
  tabActive: "border-[#4e8054] text-[#356746]",
  form: "flex flex-col gap-4 pt-7 max-sm:pt-6",
  formTitle: "-mb-2 -mt-1.5 font-[var(--serif)] text-[28px] font-medium text-[#334638]",
  formCopy: "mb-1 text-xs text-[#879187]",
  field: "flex min-w-0 flex-col gap-1.5 text-[11px] font-bold text-[#5b6b5d]",
  input: "min-h-[43px] w-full rounded-md border border-[#e0e7dd] bg-white px-3 py-2 text-xs font-normal text-[#34473a] outline-none transition placeholder:text-[#a3aca1] focus:border-[#89a77f] focus:ring-[3px] focus:ring-[#edf4eb]",
  textarea: "min-h-[70px] w-full resize-y rounded-md border border-[#e0e7dd] bg-white px-3 py-2 text-xs font-normal text-[#34473a] outline-none transition placeholder:text-[#a3aca1] focus:border-[#89a77f] focus:ring-[3px] focus:ring-[#edf4eb]",
  grid: "grid grid-cols-2 gap-3 max-sm:grid-cols-1",
  checkbox: "inline-flex cursor-pointer items-center gap-2 text-[11px] text-[#738073]",
  checkboxInput: "h-4 w-4 accent-[#397049]",
  loginOptions: "flex items-center justify-between gap-3 max-sm:items-start max-sm:flex-col",
  textButton: "p-0 text-[11px] font-bold text-[#47764b] hover:text-[#244f35]",
  mockNote: "text-[10px] leading-relaxed text-[#98a198]",
  error: "rounded-md bg-[#fff1ee] px-3 py-2.5 text-[11px] text-[#a45c54]",
  layout: "mb-16 grid grid-cols-[235px_minmax(0,1fr)] items-start gap-6 max-md:grid-cols-1",
  sidebar: "rounded-lg border border-[#e7ece4] bg-white p-4 shadow-[0_5px_20px_#263c2e06]",
  userChip: "flex items-center gap-2.5 border-b border-[#edf0eb] px-1 pb-4",
  avatar: "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#edf4e9] font-[var(--serif)] text-sm text-[#4f754d]",
  userCopy: "flex min-w-0 flex-col gap-1",
  userName: "truncate text-[11px] font-bold text-[#3e5043]",
  userEmail: "truncate text-[9px] text-[#929b91]",
  nav: "grid gap-1 py-3 max-md:grid-cols-3 max-sm:grid-cols-1",
  navButton: "flex min-h-10 items-center gap-2 rounded-md px-2.5 text-left text-[11px] text-[#6d7b6e] transition-colors hover:bg-[#eef4eb] hover:text-[#356746] max-md:justify-center max-sm:justify-start",
  navActive: "bg-[#eef4eb] font-bold text-[#356746]",
  signout: "flex w-full items-center gap-2 border-t border-[#edf0eb] pt-3 text-left text-[11px] text-[#879187] hover:text-[#a1655d] max-md:w-auto max-md:border-0 max-md:pt-2 max-sm:w-full max-sm:border-t",
  content: "min-w-0 rounded-lg border border-[#e7ece4] bg-white p-[27px] shadow-[0_5px_20px_#263c2e06] max-md:p-5 max-sm:p-4",
  contentHead: "mb-5 flex items-end justify-between gap-3 max-sm:items-start max-sm:flex-col",
  sectionTitle: "mt-1.5 font-[var(--serif)] text-[28px] font-medium text-[#344638] max-sm:text-2xl",
  card: "rounded-[10px] border border-[#e6ebe4] bg-white p-[18px] shadow-[0_3px_15px_#263c2e05]",
  cardIntro: "mb-4 flex items-center justify-between gap-3",
  cardTitle: "m-0 font-[var(--serif)] text-[19px] font-medium text-[#405345]",
  quietCopy: "mt-1 text-[11px] text-[#89948a]",
  status: "inline-flex items-center gap-1.5 rounded-full bg-[#edf5ec] px-2 py-1 text-[9px] font-bold text-[#638060]",
  statusDot: "h-1.5 w-1.5 rounded-full bg-[#78a16d]",
  cardActions: "mt-4 flex justify-end border-t border-[#edf0eb] pt-4",
  toolbar: "mb-4 flex items-center justify-between gap-3 max-sm:items-start max-sm:flex-col",
  addressGrid: "grid grid-cols-2 gap-3 max-sm:grid-cols-1",
  addressCard: "min-w-0 rounded-lg border border-[#e8ede5] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#d8e4d4] hover:shadow-lg",
  addressHead: "mb-3 flex items-center gap-2",
  addressIcon: "grid h-[30px] w-[30px] place-items-center rounded-lg bg-[#eff4eb] text-[#688761]",
  default: "ml-auto whitespace-nowrap rounded-full bg-[#edf5ec] px-2 py-1 text-[9px] font-bold text-[#638060]",
  addressActions: "mt-3 flex flex-wrap gap-3 border-t border-[#eff1ed] pt-2.5 text-[10px] font-bold text-[#567958]",
  actionButton: "inline-flex min-h-6 items-center gap-1 hover:text-[#244f35]",
  deleteButton: "ml-auto inline-flex min-h-6 items-center gap-1 text-[#a1655d] hover:text-red-800",
  empty: "col-span-full flex flex-col items-center px-3 py-8 text-center text-[#829081]",
  emptyTitle: "mb-1 mt-3 font-[var(--serif)] text-lg font-medium text-[#465849]",
  orderRow: "flex w-full items-center gap-3 border-t border-[#edf0eb] py-3 text-left transition hover:bg-[#fafbf8]",
  orderIcon: "grid h-[34px] w-[34px] shrink-0 place-items-center rounded-lg bg-[#eff4eb] text-[#66855f]",
  orderMain: "flex min-w-0 flex-1 flex-col gap-1",
  orderName: "text-[11px] font-bold text-[#3f5344]",
  orderMeta: "text-[10px] text-[#89948a]",
  inlineBack: "mb-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#658064] hover:text-[#244f35]",
  orderDetail: "rounded-[10px] border border-[#e6ebe4] bg-white p-[18px]",
  detailGrid: "mt-3 grid grid-cols-2 gap-5 max-sm:grid-cols-1",
  detailTitle: "mb-2 mt-4 text-[11px] font-bold text-[#516451]",
  detailLine: "flex justify-between gap-3 border-b border-[#edf0eb] py-2 text-[11px] text-[#58695a]",
  total: "mt-4 flex justify-between border-t border-[#e9ede7] pt-3 text-xs text-[#526653]",
  modalBackdrop: "fixed inset-0 z-[130] flex items-center justify-center bg-[#1f302a]/75 p-4",
  modal: "max-h-[92vh] w-full max-w-[610px] overflow-auto rounded-xl border border-[#e7ece4] bg-white shadow-2xl",
  modalHead: "flex items-center justify-between border-b border-[#edf0eb] px-6 py-5 max-sm:px-4",
  modalActions: "flex justify-end gap-2 border-t border-[#edf0eb] px-6 py-4 max-sm:px-4",
  footer: "border-t border-[#e9ede6] bg-[#f4f5ef] py-4 text-[10px] text-[#899389]",
  footerInner: "flex items-center justify-between max-sm:gap-2 max-sm:text-[9px]",
  iconButton: "grid h-8 w-8 place-items-center rounded-md bg-[#f3f5f0] text-[#6c7a6d] hover:bg-[#e9eee6]",
  picker: "mb-3",
  eyebrow: "inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[1.4px] text-[#2f6943]",
  brand: "inline-flex shrink-0 items-center gap-2.5",
  brandMark: "grid h-10 w-10 place-items-center rounded-xl bg-[#2f6943] text-white",
  brandCopy: "flex flex-col leading-none",
  brandName: "font-[var(--serif)] text-2xl font-bold tracking-tight text-[#24352b]",
  brandSub: "mt-1 text-[8px] font-bold tracking-[1.5px] text-[#778279]",
  buttonPrimary: "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#2f6943] px-5 text-xs font-bold text-white shadow-[0_5px_12px_#294d371c] transition hover:-translate-y-px hover:bg-[#244f35] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b7cbaa]",
  buttonOutline: "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#d8e3d6] bg-white px-5 text-xs font-bold text-[#2f6943] transition hover:border-[#2f6943] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b7cbaa]",
  modalTitle: "m-0 font-[var(--serif)] text-[21px] font-medium text-[#344638]",
  focus: "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b7cbaa]"
} as const;

function AddressEditor({value,onClose,onSave}:{value:CustomerAddress;onClose:()=>void;onSave:(v:CustomerAddress)=>void}){
 const[v,setV]=useState(value),set=(k:keyof CustomerAddress,x:string|boolean)=>setV(a=>({...a,[k]:x}));
 const fields:[keyof CheckoutAddress,string,string][]=[["state","Estado","Estado"],["municipality","Municipio","Municipio o alcaldía"],["neighborhood","Colonia","Colonia"],["street","Calle y número","Calle, número exterior e interior"]];
 return <div className={ui.modalBackdrop+" "+ui.focus} onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><form className={ui.modal} onSubmit={e=>{e.preventDefault();onSave(v)}}><header className={ui.modalHead}><div><span className={ui.eyebrow}>Mis direcciones</span><h2 className={ui.modalTitle}>{v.id?"Editar dirección":"Agregar dirección"}</h2></div><button className={ui.iconButton+" "+ui.focus} type="button" onClick={onClose} aria-label="Cerrar"><X size={18}/></button></header><div className={ui.grid+" px-6 py-5 max-sm:px-4"}>
 <label className={ui.field}>Nombre identificador<input className={ui.input} required maxLength={40} value={v.label} onChange={e=>set("label",e.target.value)} placeholder="Casa, trabajo..."/></label><label className={ui.field}>Destinatario<input className={ui.input} required maxLength={90} value={v.recipient} onChange={e=>set("recipient",e.target.value)} placeholder="Nombre completo"/></label>
 <label className={ui.field}>Teléfono<input className={ui.input} required type="tel" pattern="[0-9]{10}" maxLength={10} value={v.phone} onChange={e=>set("phone",e.target.value.replace(/\D/g,""))} placeholder="10 dígitos"/></label><label className={ui.field}>Código postal<input className={ui.input} required pattern="[0-9]{5}" maxLength={5} value={v.postalCode} onChange={e=>set("postalCode",e.target.value.replace(/\D/g,""))} placeholder="00000"/></label>
 {fields.map(([k,l,p])=><label className={ui.field+(k==="street"?" col-span-full":"")} key={k}>{l}<input className={ui.input} required value={v[k]} onChange={e=>set(k,e.target.value)} placeholder={p}/></label>)}
 <label className={ui.field+" col-span-full"}>Referencias<textarea className={ui.textarea} rows={2} value={v.references} onChange={e=>set("references",e.target.value)} placeholder="Entre calles, fachada..."/></label><label className={ui.checkbox+" col-span-full"}><input className={ui.checkboxInput} type="checkbox" checked={v.isDefault} onChange={e=>set("isDefault",e.target.checked)}/> Dirección predeterminada</label></div><footer className={ui.modalActions}><button className={ui.buttonOutline} type="button" onClick={onClose}>Cancelar</button><button className={ui.buttonPrimary}><Check size={16}/> Guardar dirección</button></footer></form></div>;
}
export default function AccountPage(){
 const[data,setData]=useState<CustomerData>({customers:[],orders:[]}),[session,setSession]=useState<string|null>(null),[ready,setReady]=useState(false);
 const[mode,setMode]=useState<Mode>("login"),[panel,setPanel]=useState<Panel>("profile"),[profile,setProfile]=useState({firstName:"",lastName:"",email:"",phone:""}),[identifier,setIdentifier]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState("");
 const[notice,setNotice]=useState(""),[error,setError]=useState(""),[editing,setEditing]=useState<CustomerAddress|null>(null),[orderId,setOrderId]=useState<string|null>(null);
 // Browser storage hydrates after the server rendered the account shell.
 // eslint-disable-next-line react-hooks/set-state-in-effect
 useEffect(()=>{setData(loadCustomerData());setSession(loadCustomerSession());setReady(true)},[]);
 const customer=data.customers.find(c=>c.id===session)??null;
 // Keep the editable form in sync when the active mock account changes.
 // eslint-disable-next-line react-hooks/set-state-in-effect
 useEffect(()=>{if(customer)setProfile({firstName:customer.firstName,lastName:customer.lastName,email:customer.email,phone:customer.phone})},[customer]);
 const orders=useMemo(()=>customer?data.orders.filter(o=>o.customerId===customer.id||o.email.toLowerCase()===customer.email.toLowerCase()).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)):[],[data,customer]);
 const persist=(next:CustomerData)=>{setData(next);saveCustomerData(next)};
 const startSession=(id:string)=>{saveCustomerSession(id);setSession(id);setMode("login");setPanel("profile");setPassword("");setError("")};
 const submitLogin=(e:FormEvent)=>{e.preventDefault();setError("");if(password.length<8){setError("La contraseña debe tener al menos 8 caracteres.");return}const q=identifier.trim().toLowerCase(),found=data.customers.find(c=>c.email.toLowerCase()===q||c.phone===q.replace(/\D/g,""));if(!found){setError("No encontramos una cuenta con esos datos. Puedes crear una cuenta mock.");return}startSession(found.id)};
 const submitRegister=(e:FormEvent)=>{e.preventDefault();setError("");if(password.length<8){setError("Usa al menos 8 caracteres.");return}if(password!==confirm){setError("Las contraseñas no coinciden.");return}if(data.customers.some(c=>c.email.toLowerCase()===profile.email.trim().toLowerCase()||c.phone===profile.phone)){setError("Ya existe una cuenta con ese correo o teléfono.");return}const c:MockCustomer={...profile,email:profile.email.trim().toLowerCase(),id:makeCustomerId(),registeredAt:new Date().toISOString().slice(0,10),status:"Activo",addresses:[]};persist({...data,customers:[c,...data.customers]});startSession(c.id);setNotice("Tu cuenta mock quedó creada.")};
 const logout=()=>{saveCustomerSession(null);setSession(null);setMode("login");setNotice("Sesión de demostración cerrada.")};
 const saveProfile=(e:FormEvent)=>{e.preventDefault();if(!customer)return;const c={...customer,...profile,email:profile.email.trim().toLowerCase()};persist({...data,customers:data.customers.map(x=>x.id===c.id?c:x)});setNotice("Información personal guardada.")};
 const saveAddress=(value:CustomerAddress)=>{if(!customer)return;let list=customer.addresses.filter(a=>a.id!==value.id);const v={...value,id:value.id||"address-"+makeCustomerId()};if(v.isDefault)list=list.map(a=>({...a,isDefault:false}));if(!list.some(a=>a.isDefault))v.isDefault=true;list=[...list,v];persist({...data,customers:data.customers.map(c=>c.id===customer.id?{...c,addresses:list}:c)});setEditing(null);setNotice("Dirección guardada.")};
 const removeAddress=(id:string)=>{if(!customer)return;let list=customer.addresses.filter(a=>a.id!==id);if(list.length&&!list.some(a=>a.isDefault))list=list.map((a,i)=>i===0?{...a,isDefault:true}:a);persist({...data,customers:data.customers.map(c=>c.id===customer.id?{...c,addresses:list}:c)})};
 const field=(key:"firstName"|"lastName"|"email"|"phone",label:string,type="text")=><label className={ui.field} key={key}>{label}<input className={ui.input} required type={type} maxLength={key==="phone"?10:100} pattern={key==="phone"?"[0-9]{10}":undefined} value={profile[key]} onChange={e=>setProfile(p=>({...p,[key]:key==="phone"?e.target.value.replace(/\D/g,""):e.target.value}))} placeholder={key==="phone"?"10 dígitos":""}/></label>;
 if(!ready)return <main className={ui.page+" "+ui.focus}><p className={ui.loading}>Preparando tu cuenta...</p></main>;
 return <main className={ui.page+" "+ui.focus}><div className={ui.wrap}><header className={ui.topbar}><Link href="/" className={ui.brand}><span className={ui.brandMark}><UserRound size={20}/></span><span className={ui.brandCopy}><strong className={ui.brandName}>la huerta</strong><small className={ui.brandSub}>MI CUENTA</small></span></Link><Link href="/" className={ui.back}><ArrowLeft size={15}/> Volver a la tienda</Link></header>
 <section className={ui.intro}><span className={ui.eyebrow}>Tu espacio en La Huerta</span><h1 className={ui.title}>{customer?<>Hola, <em>{customer.firstName}</em></>:"Mi cuenta"}</h1><p className={ui.introCopy}>{customer?"Consulta tus datos, direcciones guardadas y pedidos recientes.":"Regístrate o inicia sesión para administrar tus datos y pedidos."}</p></section>
 {notice&&<div className={ui.notice}><Check size={16}/>{notice}<button className="ml-auto grid h-7 w-7 place-items-center rounded-md hover:bg-[#e4eee0]" onClick={()=>setNotice("")} aria-label="Cerrar"><X size={14}/></button></div>}
 {!customer?<section className={ui.authCard}><aside className={ui.authAside}><span className={ui.authIcon}><UserRound size={26}/></span><span className={ui.eyebrow}>La Huerta contigo</span><h2 className={ui.authTitle}>Todo lo que necesitas,<br/>en un mismo lugar.</h2><p className={ui.authCopy}>Guarda tus direcciones y encuentra fácilmente tus pedidos.</p><div className={ui.authPoints}><span className={ui.authPoint}><Check size={15}/> Compra más rápido</span><span className={ui.authPoint}><Check size={15}/> Sigue tus pedidos</span></div></aside><div className={ui.authContent}><nav className={ui.tabs}><button className={ui.tab+(mode==="login"?" "+ui.tabActive:"")} onClick={()=>{setMode("login");setError("")}}>Iniciar sesión</button><button className={ui.tab+(mode==="register"?" "+ui.tabActive:"")} onClick={()=>{setMode("register");setError("")}}>Crear cuenta</button></nav>
 {mode==="login"?<form className={ui.form} onSubmit={submitLogin}><span className={ui.eyebrow}>Qué gusto verte</span><h2 className={ui.formTitle}>Iniciar sesión</h2><p className={ui.formCopy}>Accede con tu correo o teléfono registrado.</p><label className={ui.field}>Correo o teléfono<input className={ui.input} required value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder="tu@correo.com o 10 dígitos"/></label><label className={ui.field}>Contraseña<input className={ui.input} required type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Tu contraseña"/></label>{error&&<p className={ui.error}>{error}</p>}<div className={ui.loginOptions}><label className={ui.checkbox}><input className={ui.checkboxInput} type="checkbox"/> Recordarme</label><button type="button" className={ui.textButton} onClick={()=>setMode("recover")}>¿Olvidaste tu contraseña?</button></div><button className={ui.buttonPrimary+" w-full"}>Iniciar sesión <ArrowRight size={16}/></button><small className={ui.mockNote}>Demo: lucia@lahuerta.mx · cualquier contraseña de 8 caracteres.</small></form>
 :mode==="register"?<form className={ui.form} onSubmit={submitRegister}><span className={ui.eyebrow}>Únete a la comunidad</span><h2 className={ui.formTitle}>Crear cuenta</h2><p className={ui.formCopy}>Completa tus datos para guardar tu perfil.</p><div className={ui.grid}>{field("firstName","Nombre")}{field("lastName","Apellidos")}{field("phone","Teléfono","tel")}{field("email","Correo electrónico","email")}<label className={ui.field}>Contraseña<input className={ui.input} required type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/></label><label className={ui.field}>Confirmar contraseña<input className={ui.input} required type="password" minLength={8} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label></div>{error&&<p className={ui.error}>{error}</p>}<button className={ui.buttonPrimary+" w-full"}>Crear mi cuenta <ArrowRight size={16}/></button><small className={ui.mockNote}>Interfaz local de demostración, sin autenticación real.</small></form>
 :<form className={ui.form} onSubmit={e=>{e.preventDefault();setMode("login");setNotice("Si el correo pertenece a una cuenta, recibirás instrucciones de recuperación.");}}><span className={ui.eyebrow}>Recuperación visual</span><h2 className={ui.formTitle}>¿Olvidaste tu contraseña?</h2><p className={ui.formCopy}>Esta demostración no enviará mensajes.</p>{field("email","Correo electrónico","email")}<button className={ui.buttonPrimary+" w-full"}>Continuar</button><button className={ui.textButton} type="button" onClick={()=>setMode("login")}>Volver al inicio de sesión</button></form>}</div></section>
 :<div className={ui.layout}><aside className={ui.sidebar}><div className={ui.userChip}><span className={ui.avatar}>{customer.firstName[0]}{customer.lastName[0]}</span><div className={ui.userCopy}><strong className={ui.userName}>{customer.firstName} {customer.lastName}</strong><small className={ui.userEmail}>{customer.email}</small></div></div><nav className={ui.nav}><button className={ui.navButton+(panel==="profile"?" "+ui.navActive:"")} onClick={()=>setPanel("profile")}><UserRound size={17}/>Información personal</button><button className={ui.navButton+(panel==="addresses"?" "+ui.navActive:"")} onClick={()=>setPanel("addresses")}><MapPin size={17}/>Mis direcciones <small>{customer.addresses.length}</small></button><button className={ui.navButton+(panel==="orders"?" "+ui.navActive:"")} onClick={()=>{setPanel("orders");setOrderId(null)}}><Package size={17}/>Mis pedidos <small className="ml-auto text-[10px] text-[#97a096]">{orders.length}</small></button></nav><button className={ui.signout+" "+ui.focus} onClick={logout}><LogOut size={16}/> Cerrar sesión</button></aside>
 <section className={ui.content}><header className={ui.contentHead}><div><span className={ui.eyebrow}>MI CUENTA</span><h2 className={ui.sectionTitle}>{panel==="profile"?"Información personal":panel==="addresses"?"Mis direcciones":orderId?"Detalle del pedido":"Mis pedidos"}</h2></div><small className="text-[10px] text-[#929b91]">Cliente desde {date(customer.registeredAt)}</small></header>
 {panel==="profile"&&<form className={ui.card} onSubmit={saveProfile}><div className={ui.cardIntro}><div><h3 className={ui.cardTitle}>Datos de contacto</h3><p className={ui.quietCopy}>Administra la información de tu perfil.</p></div><span className={ui.status}><i className={ui.statusDot}/> Cuenta activa</span></div><div className={ui.grid}>{field("firstName","Nombre")}{field("lastName","Apellidos")}{field("phone","Teléfono","tel")}{field("email","Correo electrónico","email")}</div><div className={ui.cardActions}><button className={ui.buttonPrimary}>Guardar cambios <Check size={16}/></button></div></form>}
 {panel==="addresses"&&<><div className={ui.toolbar}><p className={ui.quietCopy}>Guarda varias direcciones y elige una al finalizar tu compra.</p><button className={ui.buttonPrimary} onClick={()=>setEditing(blankAddress())}><Plus size={16}/> Agregar dirección</button></div><div className={ui.addressGrid}>{customer.addresses.map(a=><article className={ui.addressCard} key={a.id}><div className={ui.addressHead}><span className={ui.addressIcon}><Home size={18}/></span><b className="text-[11px] text-[#465849]">{a.label}</b>{a.isDefault&&<span className={ui.default}>Predeterminada</span>}</div><strong className="text-[11px] text-[#4b5e4e]">{a.recipient}</strong><p className="my-1.5 text-[10px] leading-relaxed text-[#778478]">{a.street}, {a.neighborhood}<br/>{a.municipality}, {a.state} · C.P. {a.postalCode}</p><small className="mt-1 block text-[10px] text-[#8b968b]">{a.phone}</small>{a.references&&<small className="mt-1 block text-[10px] text-[#8b968b]">Ref. {a.references}</small>}<div className={ui.addressActions}>{!a.isDefault&&<button className={ui.actionButton} onClick={()=>saveAddress({...a,isDefault:true})}>Hacer predeterminada</button>}<button className={ui.actionButton} onClick={()=>setEditing(a)}><Pencil size={14}/> Editar</button><button className={ui.deleteButton} onClick={()=>removeAddress(a.id)}><Trash2 size={14}/> Eliminar</button></div></article>)}{!customer.addresses.length&&<div className={ui.empty}><MapPin size={25}/><h3 className={ui.emptyTitle}>Aún no tienes direcciones</h3><p className="mb-4 text-[11px]">Agrega una dirección para agilizar tus compras.</p><button className={ui.buttonOutline} onClick={()=>setEditing(blankAddress())}>Agregar dirección</button></div>}</div></>}
 {panel==="orders"&&!orderId&&<div className={ui.card}><div className={ui.cardIntro}><div><h3 className={ui.cardTitle}>Tu historial de compras</h3><p className={ui.quietCopy}>Pedidos asociados a tu cuenta.</p></div><span className="text-[10px] text-[#8d998d]">{orders.length} pedidos</span></div>{orders.map(o=><button className={ui.orderRow+" "+ui.focus} key={o.id} onClick={()=>setOrderId(o.id)}><span className={ui.orderIcon}><Package size={18}/></span><span className={ui.orderMain}><b className={ui.orderName}>{o.orderNumber}</b><small className={ui.orderMeta}>{date(o.createdAt)} · {o.branchName}</small><small className={ui.orderMeta}>{o.items.length} productos · {o.status}</small></span><strong className="whitespace-nowrap text-[11px] text-[#4d654e]">{money(o.total)}</strong><ChevronRight size={16}/></button>)}{!orders.length&&<div className={ui.empty}><Package size={25}/><h3 className={ui.emptyTitle}>Todavía no hay pedidos</h3><p className="mb-4 text-[11px]">Cuando realices una compra, aparecerá aquí.</p><Link className={ui.buttonOutline} href="/">Explorar la tienda</Link></div>}</div>}
 {panel==="orders"&&orderId&&(()=>{const o=orders.find(x=>x.id===orderId);return o?<><button className={ui.inlineBack+" "+ui.focus} onClick={()=>setOrderId(null)}><ArrowLeft size={15}/> Volver a mis pedidos</button><article className={ui.orderDetail}><div className={ui.cardIntro}><div><span className={ui.eyebrow}>{date(o.createdAt)} · {o.branchName}</span><h3 className="my-1 font-[var(--serif)] text-xl font-medium">{o.orderNumber}</h3></div><span className="rounded-full bg-[#edf4eb] px-2 py-1 text-[10px] font-bold text-[#67815f]">{o.status}</span></div><div className={ui.detailGrid}><div><h4 className={ui.detailTitle}>Productos</h4>{o.items.map(i=><div className={ui.detailLine} key={i.id}><span>{i.name}<small className="mt-1 block text-[10px] text-[#929c92]">{i.quantity} × {i.unit}</small></span><b>{money(i.unitPrice*i.quantity)}</b></div>)}</div><div><h4 className={ui.detailTitle}>Dirección de entrega</h4><p className="text-[11px] leading-relaxed text-[#818d82]"><strong>{o.address.recipient}</strong> · {o.address.phone}</p><p className="text-[11px] leading-relaxed text-[#818d82]">{o.address.street}, {o.address.neighborhood}, {o.address.municipality}, {o.address.state}, C.P. {o.address.postalCode}</p>{o.address.references&&<small className="text-[11px] text-[#818d82]">Referencia: {o.address.references}</small>}<h4 className={ui.detailTitle}>Método de pago</h4><p className="text-[11px] text-[#818d82]">{o.paymentMethod}</p></div></div><div className={ui.total}><span>Total</span><strong>{money(o.total)}</strong></div></article></>:null})()}
 </section></div>}
 </div>{editing&&<AddressEditor value={editing} onClose={()=>setEditing(null)} onSave={saveAddress}/>}<footer className={ui.footer}><div className={ui.wrap+" "+ui.footerInner}><span>La Huerta · Datos de demostración</span><Link className="inline-flex items-center gap-1 font-bold text-[#678261] hover:text-[#244f35]" href="/">Volver al mercado <ArrowRight size={14}/></Link></div></footer></main>;
}
