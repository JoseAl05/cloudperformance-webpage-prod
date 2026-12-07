'use client'

import { useMemo, useState } from 'react';
import useSWR from 'swr';
import { Check, ChevronsUpDown, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DataStateComponent } from '@/components/shared/DataStateComponent';
import { WorkingHoursView } from '@/components/shared/working-hours/WorkingHoursView';
import { VCENTER_DATABASE_WH } from '@/components/shared/working-hours/workingHoursConfigs';
import { fetcher } from '@/lib/fetcher';
import { cn } from '@/lib/utils';
import { definitionFromUnit, metricKey, toApiDate } from '@/lib/consumption';
import { workingHoursUrl } from '@/lib/workingHours';
import type { WorkingHoursFamily } from '@/interfaces/workingHours';
import type { WorkingHoursViewConfig } from '@/components/shared/working-hours/types';

const DATABASE_CATEGORY = 'Base de datos';

interface DatabaseWorkingHoursComponentProps {
    startDate?: Date;
    endDate?: Date;
    resourceIp?: string;
}

export const DatabaseWorkingHoursComponent = ({
    startDate,
    endDate,
    resourceIp,
}: DatabaseWorkingHoursComponentProps) => {
    const [selected, setSelected] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const hasResource = Boolean(resourceIp && resourceIp !== 'all');
    const enabled = Boolean(startDate && endDate && hasResource);

    const params = useMemo(() => ({
        date_from: startDate ? toApiDate(startDate) : undefined,
        date_to: endDate ? toApiDate(endDate) : undefined,
        resource_ip: hasResource ? resourceIp : undefined,
    }), [endDate, hasResource, resourceIp, startDate]);

    const families = useSWR<WorkingHoursFamily[]>(
        enabled ? workingHoursUrl('vcenter', 'vm', 'families', params) : null,
        fetcher,
        { revalidateOnFocus: false, shouldRetryOnError: false },
    );
    const list = useMemo(
        () => (families.data ?? []).filter((family) => family.category === DATABASE_CATEGORY),
        [families.data],
    );
    const active = list.find((family) => family.family === selected) ?? list[0] ?? null;
    const config = useMemo<WorkingHoursViewConfig>(() => ({
        ...VCENTER_DATABASE_WH,
        metricOverrides: Object.fromEntries(
            (active?.metrics ?? []).map((metric) => [
                metricKey(metric.metric),
                definitionFromUnit(metric.metric, metric.unit),
            ]),
        ),
    }), [active]);

    if (!enabled) {
        return (
            <DataStateComponent
                isEmpty
                emptyTitle="Sin información para la máquina virtual"
                emptyDescription="Selecciona una máquina virtual disponible en el período y aplica los filtros."
            >
                <></>
            </DataStateComponent>
        );
    }

    return (
        <DataStateComponent
            isLoading={families.isLoading}
            error={families.error}
            isEmpty={list.length === 0}
            emptyDescription="No encontramos métricas de bases de datos para la VM y el período seleccionados."
        >
            <div className="flex flex-col gap-3 px-4 pt-6 md:flex-row md:items-center md:justify-between">
                <div>
                    <h4 className="flex items-center gap-2 text-sm font-semibold">
                        <Database className="h-4 w-4 text-blue-500" /> Familia de métricas de base de datos
                    </h4>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {active
                            ? `${active.metrics.length} métricas en ${active.family}; tarjetas, gráficos y tabla muestran únicamente esta familia.`
                            : ''}
                    </p>
                </div>
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={open}
                            className="w-full justify-between bg-transparent hover:bg-accent md:w-80"
                        >
                            <span className="truncate text-left">
                                {active?.family ?? 'Seleccionar familia...'}
                            </span>
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="end">
                        <Command>
                            <CommandInput placeholder="Buscar familia..." />
                            <CommandList>
                                <CommandEmpty>No se encontró la familia.</CommandEmpty>
                                <CommandGroup heading={DATABASE_CATEGORY}>
                                    {list.map((family) => (
                                        <CommandItem
                                            key={family.family}
                                            value={family.family}
                                            onSelect={() => {
                                                setSelected(family.family);
                                                setOpen(false);
                                            }}
                                        >
                                            <Check className={cn(
                                                'mr-2 h-4 w-4',
                                                active?.family === family.family ? 'opacity-100' : 'opacity-0',
                                            )} />
                                            <span className="truncate">{family.family}</span>
                                            <span className="ml-auto pl-2 text-xs text-muted-foreground">
                                                {family.metrics.length}
                                            </span>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
            </div>
            {active && (
                <WorkingHoursView
                    config={config}
                    params={{ ...params, family: active.family }}
                    enabled
                    disabledText=""
                />
            )}
        </DataStateComponent>
    );
};
