import { Suspense } from 'react';
import { MainViewDatabaseWorkingHoursComponent } from '@/components/vcenter/vista-funciones/uso-horario-habil-no-habil/database/MainViewDatabaseWorkingHoursComponent';

export default function VcenterDatabaseWorkingHoursPage() {
    return (
        <Suspense fallback={<div>Cargando...</div>}>
            <MainViewDatabaseWorkingHoursComponent />
        </Suspense>
    );
}
