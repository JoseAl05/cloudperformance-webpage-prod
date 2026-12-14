'use client'

import { useMemo, useState } from 'react';
import {
    Boxes,
    CheckCircle2,
    MonitorOff,
    ReceiptText,
    ServerCog,
    Eye,
} from 'lucide-react';
import { StatCard } from '@/components/shared/StatCard';
import { Button } from '@/components/ui/button';
import type { ReconciliationResponse } from '@/interfaces/vcenterReconciliation';
import { ReconciliationClassificationModal } from './ReconciliationClassificationModal';

type Classification = 'vcenter-without-nagios' | 'vcenter-without-preinvoice' | 'nagios-without-vcenter' | 'preinvoice-only';

const CLASSIFICATION_COPY: Record<Classification, { title: string; description: string }> = {
    'vcenter-without-nagios': {
        title: 'vCenter sin Nagios',
        description: 'Máquinas virtuales presentes en vCenter que no tienen un host relacionado en Nagios.',
    },
    'vcenter-without-preinvoice': {
        title: 'vCenter sin prefactura',
        description: 'Máquinas virtuales presentes en vCenter sin registros de prefactura en el período.',
    },
    'nagios-without-vcenter': {
        title: 'Nagios fuera de vCenter',
        description: 'Hosts monitoreados en Nagios que no tienen una máquina virtual relacionada en vCenter.',
    },
    'preinvoice-only': {
        title: 'Solo en prefactura',
        description: 'Recursos facturados que no tienen una máquina virtual en vCenter ni un host relacionado en Nagios.',
    },
};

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

export const ReconciliationKpiCards = ({ data }: { data: ReconciliationResponse }) => {
    const [classification, setClassification] = useState<Classification | null>(null);
    const { summary } = data;
    const classifiedResources = useMemo(() => {
        if (classification === 'vcenter-without-nagios') {
            return data.resources.filter((resource) => resource.presence.vcenter && !resource.presence.nagios);
        }
        if (classification === 'vcenter-without-preinvoice') {
            return data.resources.filter((resource) => resource.presence.vcenter && !resource.presence.preinvoice);
        }
        if (classification === 'nagios-without-vcenter') {
            return data.resources.filter((resource) => resource.presence.nagios && !resource.presence.vcenter);
        }
        if (classification === 'preinvoice-only') {
            return data.resources.filter((resource) => (
                resource.presence.preinvoice
                && !resource.presence.vcenter
                && !resource.presence.nagios
            ));
        }
        return [];
    }, [classification, data.resources]);
    return (
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
            <StatCard
                title='Recursos lógicos'
                value={summary.total_resources}
                unit='recursos'
                description='Identidades consolidadas entre las tres fuentes.'
                icon={Boxes}
                color='blue'
            />
            <StatCard
                title='Cruce completo'
                value={summary.complete_match}
                unit='recursos'
                subtitle={summary.complete_match_percentage + '% del total'}
                description='Presentes en vCenter, Nagios y prefactura.'
                icon={CheckCircle2}
                color='green'
            />
            <StatCard
                title='vCenter sin Nagios'
                value={summary.vcenter_without_nagios}
                unit='recursos'
                description='Máquinas virtuales que requieren revisar monitoreo.'
                icon={MonitorOff}
                color='red'
                action={(
                    <DetailButton
                        label='Ver recursos vCenter sin Nagios'
                        onClick={() => setClassification('vcenter-without-nagios')}
                    />
                )}
            />
            <StatCard
                title='vCenter sin prefactura'
                value={summary.vcenter_without_preinvoice}
                unit='recursos'
                description='Máquinas virtuales sin registros facturados en el período.'
                icon={ReceiptText}
                color='amber'
                action={(
                    <DetailButton
                        label='Ver recursos vCenter sin prefactura'
                        onClick={() => setClassification('vcenter-without-preinvoice')}
                    />
                )}
            />
            <StatCard
                title='Nagios fuera de vCenter'
                value={summary.nagios_without_vcenter}
                unit='hosts'
                description='Hosts monitoreados sin una VM relacionada.'
                icon={ServerCog}
                color='purple'
                action={(
                    <DetailButton
                        label='Ver hosts Nagios fuera de vCenter'
                        onClick={() => setClassification('nagios-without-vcenter')}
                    />
                )}
            />
            <StatCard
                title='Solo en prefactura'
                value={data.presence_distribution.preinvoice ?? 0}
                unit='recursos'
                description='Recursos sin coincidencia en vCenter ni Nagios.'
                icon={ReceiptText}
                color='red'
                action={(
                    <DetailButton
                        label='Ver recursos presentes solo en prefactura'
                        onClick={() => setClassification('preinvoice-only')}
                    />
                )}
            />
            {classification && (
                <ReconciliationClassificationModal
                    isOpen
                    onClose={() => setClassification(null)}
                    title={CLASSIFICATION_COPY[classification].title}
                    description={CLASSIFICATION_COPY[classification].description}
                    resources={classifiedResources}
                />
            )}
        </div>
    );
};
