import { Suspense } from 'react';
import { MainViewUnusedDatabaseComponent } from '@/components/vcenter/vista-funciones/unused-resources/database/MainViewUnusedDatabaseComponent';

export default function VcenterUnusedDatabasePage() {
    return (
        <Suspense fallback={<div>Cargando...</div>}>
            <MainViewUnusedDatabaseComponent />
        </Suspense>
    );
}
