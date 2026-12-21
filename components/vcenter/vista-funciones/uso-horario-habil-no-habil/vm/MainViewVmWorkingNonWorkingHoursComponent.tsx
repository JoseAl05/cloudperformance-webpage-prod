import { PieChart } from 'lucide-react';
import { FiltersComponent } from '@/components/general_vcenter/filters/FiltersComponent';
import { VmWorkingNonWorkingHoursComponent } from '@/components/vcenter/vista-funciones/uso-horario-habil-no-habil/vm/VmWorkingNonWorkingHoursComponent';

export const MainViewVmWorkingNonWorkingHoursComponent = () => (
    <div className='w-full min-w-0 space-y-4'>
        <div className='mb-8'>
            <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4'>
                <div>
                    <div className='flex items-center gap-3 mb-2'>
                        <div className='h-12 w-12 bg-emerald-100 rounded-lg flex items-center justify-center'>
                            <PieChart className='h-6 w-6 text-emerald-600' />
                        </div>
                        <div>
                            <h1 className='text-3xl font-bold text-gray-900 dark:text-gray-100'>
                                Análisis uso de Máquinas Virtuales en horario hábil y no hábil
                            </h1>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div className='w-full min-w-0'>
            <FiltersComponent
                Component={VmWorkingNonWorkingHoursComponent}
                cloud='vcenter'
                dateFilter
                tagsFilter
                resourceFilter
                isResourceMultiSelect
            />
        </div>
    </div>
);
