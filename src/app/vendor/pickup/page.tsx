'use client'

import {useCallback,useEffect,useMemo,useState} from 'react'
import {CheckCircle2,PackageCheck,RefreshCw} from 'lucide-react'
import {Button} from '@/components/ui/button'
import {Card,CardContent,CardHeader,CardTitle} from '@/components/ui/card'
import {apiJson} from '@/lib/api'

interface PickupOrder{id:string;order_number?:string;status:string;delivery_type:'pickup'|'delivery';store_name?:string;total?:number;total_amount?:number;created_at?:string}

export default function VendorPickupPage(){
 const [orders,setOrders]=useState<PickupOrder[]>([])
 const [orderId,setOrderId]=useState('')
 const [loading,setLoading]=useState(true)
 const [saving,setSaving]=useState(false)
 const [feedback,setFeedback]=useState('')
 const [error,setError]=useState('')
 const selectedOrder=useMemo(()=>orders.find(order=>order.id===orderId),[orders,orderId])
 const stage=selectedOrder?.status==='paid_held'?'awaiting_confirmation':selectedOrder?.status==='confirmed'?'confirmed':selectedOrder?.status==='processing'?'preparing':['shipped'].includes(selectedOrder?.status||'')?'ready_for_pickup':selectedOrder?.status==='delivered'?'collected':selectedOrder?.status||'unknown'
 const loadOrders=useCallback(async()=>{
  setLoading(true);setError('')
  try{const data=await apiJson<{orders:PickupOrder[]}>('/commerce/vendor/orders',{params:{limit:100,offset:0}});const rows=(data.orders||[]).filter(order=>order.delivery_type==='pickup');setOrders(rows);setOrderId(current=>rows.some(order=>order.id===current)?current:rows[0]?.id||'')}
  catch(e){setError(e instanceof Error?e.message:'Could not load pickup orders.')}finally{setLoading(false)}
 },[])
 useEffect(()=>{void loadOrders()},[loadOrders])
 const advance=async(next:'confirmed'|'processing'|'shipped')=>{
  if(!orderId)return
  setSaving(true);setError('');setFeedback('')
  try{const result=await apiJson<{status:string}>(`/commerce/vendor/orders/${encodeURIComponent(orderId)}`,{method:'PATCH',body:JSON.stringify({status:next})});setOrders(current=>current.map(order=>order.id===orderId?{...order,status:result.status}:order));setFeedback(next==='shipped'?'Pickup marked ready. The buyer can now view the private collection address. At handover, the buyer confirms receipt and gives you the generated code.':next==='confirmed'?'Order accepted.':'Order moved to preparation.')}
  catch(e){setError(e instanceof Error?e.message:'Could not update this pickup order.')}finally{setSaving(false)}
 }
 return <div className="container mx-auto max-w-3xl space-y-6 px-4 py-10">
  <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-wider text-primary">Vendor workspace</p><h1 className="mt-2 text-3xl font-bold text-text-primary">Pickup desk</h1><p className="mt-2 text-text-secondary">Prepare paid pickup orders. The buyer confirms receipt at handover and gives you the six-digit code to verify in Vendor Orders.</p></div><Button variant="outline" onClick={()=>void loadOrders()} disabled={loading}><RefreshCw className="mr-2 h-4 w-4"/>Refresh orders</Button></div>
  {error&&<p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
  {feedback&&<p role="status" className="rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">{feedback}</p>}
  <Card><CardHeader><CardTitle>Pickup orders</CardTitle></CardHeader><CardContent className="space-y-4">
   {loading?<p className="text-sm text-text-secondary">Loading pickup orders…</p>:orders.length===0?<div className="space-y-2 py-3"><PackageCheck className="h-7 w-7 text-text-tertiary"/><p className="font-medium text-text-primary">No pickup orders yet</p><p className="text-sm text-text-secondary">Paid orders placed with pickup will appear here.</p></div>:<>
    <label className="block text-sm font-medium text-text-secondary" htmlFor="pickup-order">Select order</label>
    <select id="pickup-order" value={orderId} onChange={event=>{setOrderId(event.target.value);setFeedback('');setError('')}} className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-text-primary">{orders.map(order=><option key={order.id} value={order.id}>{order.order_number||order.id} · {order.store_name||'Store'} · {order.status}</option>)}</select>
    <div className="flex items-center justify-between gap-3 rounded-lg bg-secondary p-3"><span className="text-sm text-secondary-foreground">Pickup stage</span><strong className="text-sm capitalize text-text-primary">{stage.replaceAll('_',' ')}</strong></div>
    <div className="flex flex-wrap gap-3"><Button variant="outline" onClick={()=>void advance('confirmed')} disabled={saving||stage!=='awaiting_confirmation'}>Accept order</Button><Button variant="outline" onClick={()=>void advance('processing')} disabled={saving||stage!=='confirmed'}>Start preparing</Button><Button onClick={()=>void advance('shipped')} disabled={saving||stage!=='preparing'}>Mark ready for pickup</Button></div>
   </>}
  </CardContent></Card>
  {selectedOrder&&stage==='ready_for_pickup'&&<Card><CardHeader><CardTitle>At handover</CardTitle></CardHeader><CardContent className="space-y-3"><div className="flex items-start gap-3"><CheckCircle2 className="mt-1 h-5 w-5 text-primary"/><div><p className="font-semibold text-text-primary">Wait for the buyer&apos;s confirmation code</p><p className="text-sm leading-6 text-text-secondary">When the buyer is physically collecting the order, ask them to open the order page and confirm receipt. Kamba generates a six-digit code and sends you a copy in order notifications. Enter that code in the handover section on Vendor Orders before handing over the item. If you cannot verify immediately, the midnight fallback applies once the buyer&apos;s confirmation is recorded.</p></div></div><Button variant="outline" onClick={()=>{window.location.href='/vendor/orders'}}>Open Vendor Orders</Button></CardContent></Card>}
  <p className="text-xs text-text-tertiary">Private pickup addresses are revealed only to the buyer on the ready order. The old pickup QR scan is no longer used to confirm handover or release payment.</p>
 </div>
}
