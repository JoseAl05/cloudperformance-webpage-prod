import { Suspense } from 'react';
import { MainViewVmResourcesComponent } from '@/components/vcenter/vista-recursos-vm/MainViewVmResourcesComponent';

export default function VcenterVirtualMachinesPage() {
    return <Suspense fallback={<div>Cargando...</div>}><MainViewVmResourcesComponent /></Suspense>;
}
