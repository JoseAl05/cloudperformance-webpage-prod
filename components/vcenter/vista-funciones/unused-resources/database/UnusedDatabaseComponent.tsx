'use client'

import type { DatabaseEngine } from '@/components/general_vcenter/filters/DatabaseEngineFilterComponent';
import { UnusedView } from '@/components/shared/unused/UnusedView';
import { VCENTER_DATABASE_UNUSED } from '@/components/shared/unused/unusedConfigs';
import { toApiDate } from '@/lib/consumption';

interface UnusedDatabaseComponentProps {
    startDate?: Date;
    endDate?: Date;
    resourceIp?: string;
    databaseEngine?: DatabaseEngine;
}

export const UnusedDatabaseComponent = ({
    startDate,
    endDate,
    resourceIp,
    databaseEngine = 'all',
}: UnusedDatabaseComponentProps) => (
    <UnusedView
        config={VCENTER_DATABASE_UNUSED}
        enabled={!!startDate && !!endDate}
        disabledText="Selecciona un período y un motor para analizar las bases de datos."
        params={{
            date_from: startDate ? toApiDate(startDate) : undefined,
            date_to: endDate ? toApiDate(endDate) : undefined,
            resource_ip: resourceIp && resourceIp !== 'all' ? resourceIp : undefined,
            engine: databaseEngine,
        }}
    />
);
