import { Server } from 'lucide-react';
import { FiltersComponent } from '@/components/general_vcenter/filters/FiltersComponent';
import { VmResourceComponent } from './VmResourceComponent';

export const MainViewVmResourcesComponent = () => (
    <div className="w-full min-w-0 space-y-4">
        <div className="mb-8"><div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100"><Server className="h-6 w-6 text-blue-600" /></div>
            <div><h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Máquinas Virtuales vCenter</h1>
                <p className="text-sm text-muted-foreground">Consulta el inventario, capacidad, monitoreo, facturación y tags locales de cada máquina virtual.</p></div>
        </div></div>
        <div className="w-full min-w-0">
            <FiltersComponent
                cloud="vcenter"
                Component={VmResourceComponent}
                dateFilter
                tagsFilter
                resourceFilter
            />
        </div>
    </div>
);
