'use client'

import { useMemo, useState } from 'react';
import { Eye, Link2, Network, RefreshCw, Tags } from 'lucide-react';
import { StatCard } from '@/components/shared/StatCard';
import { Button } from '@/components/ui/button';
import type { ReconciliationResource, ReconciliationResponse } from '@/interfaces/vcenterReconciliation';
import {
    ReconciliationQualityModal,
    type ReconciliationIpConflict,
    type ReconciliationQualityMode,
} from './ReconciliationQualityModal';

const DetailButton = ({ onClick, label }: { onClick: () => void; label: string }) => (
    <Button
        type='button'
        variant='ghost'
        size='sm'
        className='h-9 w-9 rounded-full border p-0'
        onClick={onClick}
        aria-label={label}
        title={label}
    >
        <Eye className='h-4 w-4' />
    </Button>
);

const preinvoiceNames = (resource: ReconciliationResource) => new Set(
    resource.preinvoice.flatMap((row) => Array.isArray(row.hosts) ? row.hosts.map(String) : []),
);

export const ReconciliationQualityCards = ({ data }: { data: ReconciliationResponse }) => {
    const [mode, setMode] = useState<ReconciliationQualityMode | null>(null);

    const normalized = useMemo(
        () => data.resources.filter((resource) => resource.match_rules.includes('normalized_name')),
        [data.resources],
    );
    const ipAndName = useMemo(
        () => data.resources.filter((resource) => resource.match_rules.includes('same_ip_similar_name')),
        [data.resources],
    );
    const alternateNames = useMemo(
        () => data.resources.filter((resource) => preinvoiceNames(resource).size > 1),
        [data.resources],
    );
    const conflicts = useMemo<ReconciliationIpConflict[]>(() => {
        const byIp = new Map<string, ReconciliationResource[]>();
        data.resources.forEach((resource) => resource.ips.forEach((ip) => {
            const current = byIp.get(ip) ?? [];
            current.push(resource);
            byIp.set(ip, current);
        }));
        return Array.from(byIp.entries())
            .filter(([, resources]) => resources.length > 1)
            .map(([ip, resources]) => ({ ip, resources }))
            .sort((left, right) => left.ip.localeCompare(right.ip, undefined, { numeric: true }));
    }, [data.resources]);

    const selectedResources = mode === 'normalized'
        ? normalized
        : mode === 'ip-name'
            ? ipAndName
            : mode === 'alternate-names'
                ? alternateNames
                : [];

    return (
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4'>
            <StatCard
                title='Enlaces normalizados'
                value={data.quality.normalized_links}
                unit='recursos'
                description='Nombres consolidados eliminando separadores y ceros iniciales.'
                icon={Link2}
                color='blue'
                action={<DetailButton label='Ver enlaces normalizados' onClick={() => setMode('normalized')} />}
            />
            <StatCard
                title='Enlaces por IP y nombre'
                value={data.quality.ip_similar_links}
                unit='recursos'
                description='Coincidencias confirmadas por IP y similitud de nombre.'
                icon={Network}
                color='green'
                action={<DetailButton label='Ver enlaces por IP y nombre' onClick={() => setMode('ip-name')} />}
            />
            <StatCard
                title='Nombres facturados alternos'
                value={data.quality.multiple_preinvoice_names}
                unit='casos'
                description='Recursos con más de un nombre en prefactura.'
                icon={Tags}
                color='purple'
                action={<DetailButton label='Ver nombres facturados alternos' onClick={() => setMode('alternate-names')} />}
            />
            <StatCard
                title='Conflictos de IP'
                value={data.quality.ip_conflicts}
                unit='direcciones'
                description='IPs asociadas a más de un recurso lógico.'
                icon={RefreshCw}
                color='amber'
                action={<DetailButton label='Ver conflictos de IP' onClick={() => setMode('ip-conflicts')} />}
            />

            {mode && (
                <ReconciliationQualityModal
                    isOpen
                    onClose={() => setMode(null)}
                    mode={mode}
                    resources={selectedResources}
                    conflicts={conflicts}
                />
            )}
        </div>
    );
};
