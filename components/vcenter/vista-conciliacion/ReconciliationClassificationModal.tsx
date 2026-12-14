'use client'

import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ReconciliationResource } from '@/interfaces/vcenterReconciliation';

const PresenceBadge = ({ enabled }: { enabled: boolean }) => enabled
    ? <Badge className='bg-green-500 text-[10px] text-white hover:bg-green-500'>Presente</Badge>
    : <Badge variant='outline' className='text-[10px] text-muted-foreground'>Ausente</Badge>;

interface ReconciliationClassificationModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    description: string;
    resources: ReconciliationResource[];
}

export const ReconciliationClassificationModal = ({
    isOpen,
    onClose,
    title,
    description,
    resources,
}: ReconciliationClassificationModalProps) => (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className='w-[calc(100vw-2rem)] overflow-hidden sm:max-w-5xl'>
            <DialogHeader className='pr-8'>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>
                    {description} Total: {resources.length}.
                </DialogDescription>
            </DialogHeader>

            <ScrollArea className='h-[65vh] max-h-[650px] w-full min-w-0 rounded-lg border'>
                <Table className='min-w-[900px]'>
                    <TableHeader className='sticky top-0 z-10 bg-background'>
                        <TableRow>
                            <TableHead className='w-[240px]'>Host / recurso</TableHead>
                            <TableHead className='w-[180px]'>Direcciones IP</TableHead>
                            <TableHead className='w-[100px]'>vCenter</TableHead>
                            <TableHead className='w-[100px]'>Nagios</TableHead>
                            <TableHead className='w-[110px]'>Prefactura</TableHead>
                            <TableHead className='w-[150px] text-right'>Costo</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {resources.map((resource) => (
                            <TableRow key={resource.resource_id}>
                                <TableCell className='max-w-[240px]'>
                                    <p className='font-semibold'>{resource.display_name}</p>
                                    <p className='font-mono text-[10px] text-muted-foreground'>{resource.resource_id}</p>
                                </TableCell>
                                <TableCell className='max-w-[220px] text-xs text-muted-foreground'>
                                    {resource.ips.join(', ') || '—'}
                                </TableCell>
                                <TableCell className='whitespace-nowrap'><PresenceBadge enabled={resource.presence.vcenter} /></TableCell>
                                <TableCell className='whitespace-nowrap'><PresenceBadge enabled={resource.presence.nagios} /></TableCell>
                                <TableCell className='whitespace-nowrap'><PresenceBadge enabled={resource.presence.preinvoice} /></TableCell>
                                <TableCell className='whitespace-nowrap text-right text-xs font-semibold'>
                                    {resource.preinvoice_cost.toLocaleString('es-CO', {
                                        style: 'currency',
                                        currency: 'COP',
                                        maximumFractionDigits: 0,
                                    })}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <ScrollBar orientation='horizontal' />
            </ScrollArea>
        </DialogContent>
    </Dialog>
);
