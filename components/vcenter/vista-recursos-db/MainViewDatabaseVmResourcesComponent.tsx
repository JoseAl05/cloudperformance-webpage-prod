import { Database } from 'lucide-react';
import { FiltersComponent } from '@/components/general_vcenter/filters/FiltersComponent';
import { DatabaseVmResourceComponent } from './DatabaseVmResourceComponent';

export const MainViewDatabaseVmResourcesComponent = () => (
    <div className="w-full min-w-0 space-y-4">
        <div className="mb-8">
            <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                    <Database className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                        Bases de Datos vCenter
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Consulta únicamente las máquinas virtuales que reportan métricas de bases de datos.
                    </p>
                </div>
            </div>
        </div>
        <div className="w-full min-w-0">
            <FiltersComponent
                cloud="vcenter"
                Component={DatabaseVmResourceComponent}
                dateFilter
                resourceFilter
                resourceService="database"
                databaseEngineFilter
                tagsFilter
            />
        </div>
    </div>
);
