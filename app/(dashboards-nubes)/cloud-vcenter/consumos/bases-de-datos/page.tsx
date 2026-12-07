import { Suspense } from 'react';
import { MainViewDatabaseConsumptionComponent } from '@/components/vcenter/vista-consumo-db/MainViewDatabaseConsumptionComponent';

export default function VcenterDatabaseConsumptionPage() {
    return (
        <Suspense fallback={<div>Cargando...</div>}>
            <MainViewDatabaseConsumptionComponent />
        </Suspense>
    );
}
