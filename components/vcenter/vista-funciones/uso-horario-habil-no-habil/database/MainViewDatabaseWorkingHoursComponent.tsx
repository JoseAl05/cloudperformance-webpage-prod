import { Database } from 'lucide-react';
import { FiltersComponent } from '@/components/general_vcenter/filters/FiltersComponent';
import { DatabaseWorkingHoursComponent } from './DatabaseWorkingHoursComponent';

export const MainViewDatabaseWorkingHoursComponent = () => (
    <div className="w-full min-w-0 space-y-4">
        <div className="mb-8">
            <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                    <Database className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                        Bases de Datos en horario hábil y no hábil
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Compara las métricas de las VM con bases de datos según el horario de operación.
                    </p>
                </div>
            </div>
        </div>
        <div className="w-full min-w-0">
            <FiltersComponent
                Component={DatabaseWorkingHoursComponent}
                cloud="vcenter"
                dateFilter
                databaseEngineFilter
                tagsFilter
                resourceFilter
                resourceService="database"
            />
        </div>
    </div>
);
