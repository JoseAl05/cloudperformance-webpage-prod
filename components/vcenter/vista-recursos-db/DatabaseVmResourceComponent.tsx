'use client'

import { VmResourceComponent } from '@/components/vcenter/vista-recursos-vm/VmResourceComponent';
import type { DatabaseEngine } from '@/components/general_vcenter/filters/DatabaseEngineFilterComponent';

interface DatabaseVmResourceComponentProps {
    startDate?: Date;
    endDate?: Date;
    resourceIp?: string;
    databaseEngine?: DatabaseEngine;
}

export const DatabaseVmResourceComponent = (props: DatabaseVmResourceComponentProps) => (
    <VmResourceComponent {...props} metricMode="database" />
);
