import { CircleDollarSign } from 'lucide-react';
import { StatCard } from '@/components/shared/StatCard';
import type { ReconciliationResponse } from '@/interfaces/vcenterReconciliation';

export const ReconciliationBillingCard = ({ data }: { data: ReconciliationResponse }) => {
    const totalCost = new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0,
    }).format(data.summary.preinvoice_total);
    const globalCost = new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0,
    }).format(data.summary.preinvoice_global_total);

    return (
        <StatCard
            title='Prefactura del período'
            value={totalCost}
            subtitle={data.summary.preinvoice_without_vcenter + ' recursos facturados fuera de vCenter'}
            description={'Incluye ' + globalCost + ' en cargos globales sin servidor.'}
            icon={CircleDollarSign}
            color='green'
        />
    );
};
