import { Suspense } from 'react';
import { MainViewDatabaseVmResourcesComponent } from '@/components/vcenter/vista-recursos-db/MainViewDatabaseVmResourcesComponent';

export default function VcenterDatabaseResourcesPage() {
    return (
        <Suspense fallback={<div>Cargando...</div>}>
            <MainViewDatabaseVmResourcesComponent />
        </Suspense>
    );
}
