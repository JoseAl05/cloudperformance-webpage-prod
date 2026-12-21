import { Database } from 'lucide-react';
import { FiltersComponent } from '@/components/general_vcenter/filters/FiltersComponent';
import { DatabaseConsumptionComponent } from './DatabaseConsumptionComponent';

export const MainViewDatabaseConsumptionComponent = () => (
    <div className="w-full min-w-0 space-y-4">
        <div className="mb-8">
            <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                    <Database className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                        Consumo de Bases de Datos vCenter
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Relaciona el consumo de infraestructura de la VM con las métricas de su motor de base de datos.
                    </p>
                </div>
            </div>
        </div>
        <div className="w-full min-w-0">
            <FiltersComponent
                cloud="vcenter"
                Component={DatabaseConsumptionComponent}
                dateFilter
                databaseEngineFilter
                tagsFilter
                resourceFilter
                resourceService="database"
                isResourceMultiSelect
            />
        </div>
    </div>
);
