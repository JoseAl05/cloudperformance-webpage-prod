import { Database } from 'lucide-react';
import { FiltersComponent } from '@/components/general_vcenter/filters/FiltersComponent';
import { UnusedDatabaseComponent } from './UnusedDatabaseComponent';

export const MainViewUnusedDatabaseComponent = () => (
    <div className="w-full min-w-0 space-y-4">
        <div className="mb-8">
            <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100">
                    <Database className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                        Bases de Datos Infrautilizadas
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Combina la actividad del motor con el consumo de CPU, memoria y disco de la máquina virtual.
                    </p>
                </div>
            </div>
        </div>
        <div className="w-full min-w-0">
            <FiltersComponent
                Component={UnusedDatabaseComponent}
                cloud="vcenter"
                dateFilter
                databaseEngineFilter
                resourceFilter
                resourceService="database-unused"
                isResourceMultiSelect
            />
        </div>
    </div>
);
