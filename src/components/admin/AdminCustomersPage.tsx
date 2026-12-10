"use client";
import {useEffect,useMemo,useState} from "react";import Link from "next/link";
import {ArrowLeft,ChevronRight,Filter,Leaf,Mail,Package,Phone,Search,Store,UserRound,X} from "lucide-react";
import type {Branch,BranchId} from "@/src/lib/products";import {branches} from "@/src/lib/products";
import {loadCustomerData,type CustomerAddress,type CustomerData,type CustomerOrder} from "@/src/lib/customers";
import type {CheckoutAddress} from "@/src/lib/checkout";
const money=(n:number)=>"$"+n.toFixed(2),date=(s:string)=>new Date(s).toLocaleDateString("es-MX",{day:"2-digit",month:"short",year:"numeric"});\nconst cu = {
 summary: "mb-5 grid grid-cols-3 gap-3 max-sm:grid-cols-1",
 summaryCard: "flex min-h-[91px] flex-col gap-1.5 rounded-lg border border-[#e8ede5] bg-white p-3.5 max-sm:min-h-[75px]",
 summaryLabel: "text-[10px] text-[#7c897d]",
 summaryValue: "font-[var(--serif)] text-2xl font-medium text-[#405544]",
 summaryNote: "text-[9px] text-[#9aa399]",
 list: "mt-4",
 listHead: "mb-3 flex items-end justify-between",
 listTitle: "mt-1 font-[var(--serif)] text-[21px] font-medium text-[#3a4c3f]",
 listCount: "text-[10px] text-[#849085]",
 filters: "mb-3 flex gap-2 max-sm:flex-wrap",
 search: "flex min-h-[37px] min-w-0 flex-1 items-center gap-2 rounded-md border border-[#e4e9e2] bg-white px-3 text-[#869387] max-sm:basis-full",
 searchInput: "w-full min-w-0 border-0 bg-transparent text-[11px] text-[#435548] outline-none placeholder:text-[#a0a99f]",
 filter: "flex min-h-[37px] items-center gap-2 rounded-md border border-[#e4e9e2] bg-white px-3 text-[#869387]",
 filterSelect: "max-w-[180px] bg-transparent text-[10px] text-[#6f7d70] outline-none",
 table: "w-full min-w-[770px] border-collapse",
 tableHead: "whitespace-nowrap bg-[#f8f9f6] px-3 py-3 text-left text-[9px] font-bold uppercase tracking-wide text-[#849084]",
 tableCell: "border-t border-[#edf0eb] px-3 py-3 text-[10px] text-[#738074]",
 tableName: "text-[11px] font-bold text-[#435647]",
 tableCount: "font-bold text-[#556f54]",
 status: "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[9px] font-bold",
 statusActive: "bg-[#edf5ed] text-[#638360]",
 statusSuspended: "bg-[#fbefed] text-[#a46058]",
 dot: "h-1.5 w-1.5 rounded-full bg-current",
 backdrop: "fixed inset-0 z-[130] flex items-center justify-end bg-[#1f302a]/75",
 panel: "h-full w-full max-w-[480px] overflow-auto bg-white p-[22px] shadow-2xl max-sm:p-[17px]",
 panelHead: "flex justify-between gap-3 border-b border-[#e9ede7] pb-4",
 panelTitle: "my-1 font-[var(--serif)] text-[23px] font-medium text-[#374b3d]",
 quiet: "text-[10px] text-[#929b92]",
 close: "grid h-8 w-8 place-items-center rounded-md bg-[#f1f4ef] text-[#667667] hover:bg-[#e6ece4]",
 contact: "grid gap-2.5 border-b border-[#edf0eb] py-4",
 contactLine: "flex items-center gap-2 text-[11px] text-[#657567]",
 panelSection: "border-b border-[#edf0eb] py-4",
 sectionHead: "mb-2.5 flex items-center justify-between",
 sectionTitle: "m-0 font-[var(--serif)] text-base font-medium text-[#485c4a]",
 sectionCount: "text-[10px] text-[#8d998d]",
 address: "mb-2 rounded-md border border-[#e9eee7] bg-[#fbfcfa] p-2.5",
 addressTitle: "text-[10px] font-bold text-[#526653]",
 addressCopy: "mb-0 mt-1.5 text-[10px] leading-relaxed text-[#7c897d]",
 historyRow: "flex w-full items-center gap-2.5 border-t border-[#f0f2ee] py-3 text-left hover:bg-[#fafbf8]",
 historyCopy: "flex min-w-0 flex-1 flex-col gap-1",
 historyNumber: "text-[10px] font-bold text-[#526653]",
 historyMeta: "text-[9px] text-[#8a958a]",
 historyTotal: "text-[10px] font-bold text-[#526b52]",
 empty: "text-[10px] text-[#929c92]",
 orderBack: "inline-flex items-center gap-1.5 pt-3 text-[10px] font-bold text-[#557853] hover:text-[#244f35]",
 orderDetail: "pt-4",
 orderTitle: "my-1.5 font-[var(--serif)] text-xl font-medium text-[#415444]",
 orderState: "inline-flex rounded-full bg-[#edf4eb] px-2 py-1 text-[9px] text-[#67815f]",
 detailHead: "mb-2 mt-4 text-[11px] font-bold text-[#516551]",
 itemLine: "flex justify-between gap-3 border-b border-[#edf0eb] py-2.5 text-[10px] text-[#526253]",
 itemMeta: "mt-1 block text-[9px] text-[#939d93]",
 orderTotal: "flex justify-between border-t border-[#e8ede5] pt-3 text-xs text-[#526751]"
} as const;

export default function AdminCustomersPage({fixedBranch}:{fixedBranch?:Branch}){
 const[data,setData]=useState<CustomerData>({customers:[],orders:[]}),[ready,setReady]=useState(false),[branchChoice,setBranchChoice]=useState<BranchId|"all">(fixedBranch?.id??"all"),[query,setQuery]=useState(""),[accountFilter,setAccountFilter]=useState("all"),[orderFilter,setOrderFilter]=useState("all"),[selectedId,setSelectedId]=useState<string|null>(null),[orderDetail,setOrderDetail]=useState<CustomerOrder|null>(null);
 // Read persisted customer records after hydration to keep server and browser markup aligned.
 // eslint-disable-next-line react-hooks/set-state-in-effect
 useEffect(()=>{setData(loadCustomerData());setReady(true)},[]);
 const branchId=fixedBranch?.id??branchChoice,branchName=fixedBranch?.shortName??(branchId==="all"?"Todas las sucursales":branches.find(b=>b.id===branchId)?.shortName??"");
 const orders=useMemo(()=>data.orders.filter(o=>branchId==="all"||o.branchId===branchId),[data,branchId]),q=query.trim().toLowerCase();
 const records=data.customers.map(customer=>({customer,orders:orders.filter(o=>o.customerId===customer.id||o.email.toLowerCase()===customer.email.toLowerCase())})).filter(r=>(!q||[r.customer.firstName+" "+r.customer.lastName,r.customer.email,r.customer.phone].some(v=>v.toLowerCase().includes(q)))&&(accountFilter==="all"||r.customer.status===accountFilter)&&(orderFilter==="all"||(orderFilter==="orders"?r.orders.length>0:r.orders.length===0))&&(branchId==="all"||r.orders.length>0)).sort((a,b)=>a.customer.lastName.localeCompare(b.customer.lastName,"es-MX"));
 const selected=records.find(r=>r.customer.id===selectedId);const addresses:(Partial<CustomerAddress>&CheckoutAddress)[]=selected?(branchId==="all"?selected.customer.addresses:[...new Map(selected.orders.map(o=>[o.address.street,o.address])).values()]):[];
 if(!ready)return <div className="admin-app"><main className="admin-page-content"><p className="p-8 text-sm text-[#849085]">Preparando clientes...</p></main></div>;
 return <div className="admin-app"><aside className="admin-sidebar"><Link href="/" className="admin-brand"><span className="admin-brand-mark"><Leaf size={21}/></span><span><strong>la huerta</strong><small>ADMINISTRACIÓN</small></span></Link><div className="admin-nav-label">CLIENTES</div><nav className="admin-nav"><Link className="admin-nav-item no-underline" href={fixedBranch?"/admin/"+fixedBranch.id:"/admin"}><ArrowLeft size={17}/> Volver al panel</Link><span className="admin-nav-item is-active"><UserRound size={17}/> Clientes</span></nav><div className="admin-sidebar-bottom"><div className="admin-sidebar-branch"><span className="sidebar-branch-icon"><Store size={17}/></span><span><small>{fixedBranch?"SUCURSAL":"ALCANCE"}</small><strong>{branchName}</strong></span></div><Link href="/" className="admin-store-link">La Huerta · Panel mock</Link></div></aside>
 <div className="admin-main-column"><header className="admin-topbar"><div className="admin-breadcrumb"><span>La Huerta</span><ChevronRight size={14}/><strong>Clientes</strong>{fixedBranch&&<><ChevronRight size={14}/><span>{fixedBranch.shortName}</span></>}</div><div className="admin-topbar-actions"><span className="admin-online-pill"><i/> Datos mock</span>{!fixedBranch&&<label className="admin-branch-picker"><span>Alcance de pedidos</span><select value={branchChoice} onChange={e=>setBranchChoice(e.target.value as BranchId|"all")}><option value="all">Todas las sucursales</option>{branches.map(b=><option value={b.id} key={b.id}>{b.shortName}</option>)}</select></label>}</div></header>
 <main className="admin-page-content"><section className="admin-page-heading"><div><span className="admin-eyebrow">{fixedBranch?"CLIENTES CON PEDIDOS EN "+fixedBranch.shortName.toUpperCase():"ADMINISTRACIÓN GENERAL · CLIENTES"}</span><h1 className="mt-1.5">Clientes registrados</h1><p className="text-xs text-[#849085]">{fixedBranch?"Consulta los perfiles relacionados con pedidos de esta sucursal.":"Consulta perfiles registrados y pedidos de la plataforma."}</p></div></section>
 <section className={cu.summary}><article className={cu.summaryCard}><span className={cu.summaryLabel}>Clientes visibles</span><strong className={cu.summaryValue}>{records.length}</strong><small className={cu.summaryNote}>{branchName}</small></article><article className={cu.summaryCard}><span className={cu.summaryLabel}>Pedidos asociados</span><strong className={cu.summaryValue}>{records.reduce((n,r)=>n+r.orders.length,0)}</strong><small className={cu.summaryNote}>En este alcance</small></article><article className={cu.summaryCard}><span className={cu.summaryLabel}>Con pedidos</span><strong className={cu.summaryValue}>{records.filter(r=>r.orders.length>0).length}</strong><small className={cu.summaryNote}>Clientes con historial</small></article></section>
 <section className={cu.list}><div className={cu.listHead}><div><span className="admin-eyebrow">DIRECTORIO</span><h2 className={cu.listTitle}>Información de clientes</h2></div><span className={cu.listCount}>{records.length} resultados</span></div>
 <div className={cu.filters}><label className={cu.search}><Search size={17}/><input className={cu.searchInput} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar nombre, correo o teléfono"/></label><label className={cu.filter}><Filter size={15}/><select className={cu.filterSelect} value={accountFilter} onChange={e=>setAccountFilter(e.target.value)} aria-label="Estado de cuenta"><option value="all">Todos los estados</option><option value="Activo">Activa</option><option value="Suspendido">Suspendida</option></select></label><label className={cu.filter}><Package size={15}/><select className={cu.filterSelect} value={orderFilter} onChange={e=>setOrderFilter(e.target.value)} aria-label="Filtrar por pedidos"><option value="all">Todos los clientes</option><option value="orders">Con pedidos</option><option value="none">Sin pedidos</option></select></label></div>
 <div className="admin-table-card"><div className="admin-table-scroll"><table className={cu.table}><thead><tr><th className={cu.tableHead}>Cliente</th><th className={cu.tableHead}>Correo</th><th className={cu.tableHead}>Teléfono</th><th className={cu.tableHead}>Registro</th><th className={cu.tableHead}>Pedidos</th><th className={cu.tableHead}>Estado de cuenta</th><th className={cu.tableHead}></th></tr></thead><tbody>{records.map(({customer,orders:customerOrders})=><tr key={customer.id}><td className={cu.tableCell}><strong className={cu.tableName}>{customer.firstName} {customer.lastName}</strong></td><td className={cu.tableCell}>{customer.email}</td><td className={cu.tableCell}>{customer.phone}</td><td className={cu.tableCell}>{date(customer.registeredAt)}</td><td className={cu.tableCell}><b className={cu.tableCount}>{customerOrders.length}</b></td><td className={cu.tableCell}><span className={cu.status+" "+(customer.status==="Activo"?cu.statusActive:cu.statusSuspended)}><i className={cu.dot}/>{customer.status}</span></td><td className={cu.tableCell}><button className="admin-detail-button" onClick={()=>{setSelectedId(customer.id);setOrderDetail(null)}} aria-label={"Consultar "+customer.firstName}><ChevronRight size={17}/></button></td></tr>)}{!records.length&&<tr><td className={cu.tableCell} colSpan={7}><div className="admin-table-empty"><span><Search size={20}/></span><strong>No hay clientes con esos filtros</strong><small>Prueba otra búsqueda o modifica los filtros.</small><button onClick={()=>{setQuery("");setAccountFilter("all");setOrderFilter("all")}}>Limpiar filtros</button></div></td></tr>}</tbody></table></div><div className="admin-table-footer"><span>Mostrando <strong>{records.length}</strong> clientes</span><span>Información de demostración</span></div></div></section><footer className="admin-page-footer">La Huerta · Gestión de clientes <span>Los datos se guardan localmente en este navegador.</span></footer></main></div>
 {selected&&<div className={cu.backdrop}  onMouseDown={e=>{if(e.target===e.currentTarget){setSelectedId(null);setOrderDetail(null)}}}><aside className={cu.panel}><header className={cu.panelHead}><div><span className="admin-eyebrow">PERFIL DE CLIENTE</span><h2 className={cu.panelTitle}>{selected.customer.firstName} {selected.customer.lastName}</h2><small className={cu.quiet}>Cliente desde {date(selected.customer.registeredAt)}</small></div><button className={cu.close} onClick={()=>{setSelectedId(null);setOrderDetail(null)}} aria-label="Cerrar"><X size={19}/></button></header>
 {!orderDetail?<><div className={cu.contact}><span className={cu.contactLine}><Mail size={15}/>{selected.customer.email}</span><span className={cu.contactLine}><Phone size={15}/>{selected.customer.phone}</span><span className={cu.status+" "+(selected.customer.status==="Activo"?cu.statusActive:cu.statusSuspended)}><i className={cu.dot}/>{selected.customer.status}</span></div><section className={cu.panelSection}><div className={cu.sectionHead}><h3 className={cu.sectionTitle}>Direcciones {branchId==="all"?"guardadas":"de pedidos de esta sucursal"}</h3><span className={cu.sectionCount}>{addresses.length}</span></div>{addresses.map((a,i)=><article className={cu.address} key={a.id??a.street}><b className={cu.addressTitle}>{a.label??"Dirección de pedido"}{i===0&&branchId==="all"?" · Predeterminada":""}</b><p className={cu.addressCopy}>{a.recipient} · {a.phone}<br/>{a.street}, {a.neighborhood}, {a.municipality}, {a.state} · C.P. {a.postalCode}</p>{a.references&&<small className={cu.quiet}>Ref. {a.references}</small>}</article>)}{!addresses.length&&<p className={cu.empty}>No hay direcciones para mostrar.</p>}</section><section className={cu.panelSection}><div className={cu.sectionHead}><h3 className={cu.sectionTitle}>Historial de pedidos</h3><span className={cu.sectionCount}>{selected.orders.length}</span></div>{selected.orders.map(o=><button className={cu.historyRow} key={o.id} onClick={()=>setOrderDetail(o)}><span><b className={cu.historyNumber}>{o.orderNumber}</b><small className={cu.historyMeta}>{date(o.createdAt)} · {o.branchName} · {o.status}</small></span><strong className={cu.historyTotal}>{money(o.total)}</strong><ChevronRight size={15}/></button>)}{!selected.orders.length&&<p className={cu.empty}>Sin pedidos en este alcance.</p>}</section></>
 :<><button className={cu.orderBack} onClick={()=>setOrderDetail(null)}><ArrowLeft size={15}/> Volver al perfil</button><section className={cu.orderDetail}><span className="admin-eyebrow">{date(orderDetail.createdAt)} · {orderDetail.branchName}</span><h3 className={cu.orderTitle}>{orderDetail.orderNumber}</h3><span className={cu.orderState}>{orderDetail.status}</span><h4 className={cu.detailHead}>Productos</h4>{orderDetail.items.map(i=><div className={cu.itemLine} key={i.id}><span>{i.name}<small className={cu.itemMeta}>{i.quantity} × {i.unit}</small></span><b>{money(i.unitPrice*i.quantity)}</b></div>)}<h4 className={cu.detailHead}>Dirección de entrega</h4><p className="text-[10px] leading-relaxed text-[#7c897d]">{orderDetail.address.recipient} · {orderDetail.address.phone}<br/>{orderDetail.address.street}, {orderDetail.address.neighborhood}, {orderDetail.address.municipality}, {orderDetail.address.state} · C.P. {orderDetail.address.postalCode}</p><h4 className={cu.detailHead}>Método de pago</h4><p className="text-[10px] text-[#7c897d]">{orderDetail.paymentMethod}</p><div className={cu.orderTotal}><span>Total</span><b>{money(orderDetail.total)}</b></div></section></>}</aside></div>}
 </div>;
}