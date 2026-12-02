import { MainViewAiFinopsMetricsComponent } from '@/components/ai-finops-metrics/MainViewAiFinopsMetricsComponent';
import { Suspense } from 'react';

export default function DashboardVcenterFinopsMetrics() {
    return (
        <div>
            <Suspense fallback={<div>Cargando...</div>}>
                <MainViewAiFinopsMetricsComponent cloud='vcenter'/>
            </Suspense>
        </div>
    )
}
