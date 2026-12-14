import { Scale } from 'lucide-react';
import { FiltersComponent } from '@/components/general_vcenter/filters/FiltersComponent';
import { ResourceReconciliationComponent } from './ResourceReconciliationComponent';

export const MainViewResourceReconciliationComponent = () => (
    <div className='w-full min-w-0 space-y-4'>
        <div className='mb-8'>
            <div className='flex items-center gap-3'>
                <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950/40'>
                    <Scale className='h-6 w-6 text-blue-600' />
                </div>
                <div>
                    <h1 className='text-3xl font-bold text-gray-900 dark:text-gray-100'>
                        Conciliación de Recursos vCenter
                    </h1>
                    <p className='text-gray-500 dark:text-gray-400'>
                        Compara mensualmente inventario vCenter, monitoreo Nagios y prefactura.
                    </p>
                </div>
            </div>
        </div>
        <div className='w-full min-w-0'>
            <FiltersComponent
                cloud='vcenter'
                Component={ResourceReconciliationComponent}
                monthYearFilter
            />
        </div>
    </div>
);
