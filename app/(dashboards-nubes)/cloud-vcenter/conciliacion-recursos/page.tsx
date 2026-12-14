import { Suspense } from 'react';
import { MainViewResourceReconciliationComponent } from '@/components/vcenter/vista-conciliacion/MainViewResourceReconciliationComponent';

export default function VcenterResourceReconciliationPage() {
    return (
        <Suspense fallback={<div className='p-6 text-center text-muted-foreground'>Cargando conciliación...</div>}>
            <MainViewResourceReconciliationComponent />
        </Suspense>
    );
}
