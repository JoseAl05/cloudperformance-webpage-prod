'use client'

import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import useSWR from 'swr';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { LoaderComponent } from '@/components/general_aws/LoaderComponent';
import { fetcher } from '@/lib/fetcher';
import { toApiDate } from '@/lib/consumption';
import { cn } from '@/lib/utils';

export type DatabaseEngine = 'all' | 'mysql' | 'sqlserver' | 'oracle' | 'postgresql' | 'unknown';

export const parseDatabaseEngine = (value: string | null): DatabaseEngine =>
    value === 'mysql'
        || value === 'sqlserver'
        || value === 'oracle'
        || value === 'postgresql'
        || value === 'unknown'
        ? value
        : 'all';

interface DatabaseEngineOption {
    value: Exclude<DatabaseEngine, 'all'>;
    label: string;
    resources: number;
}

interface DatabaseEngineFilterComponentProps {
    databaseEngine: DatabaseEngine | null;
    setDatabaseEngine: (databaseEngine: DatabaseEngine) => void;
    startDate?: Date;
    endDate?: Date;
    onReadyChange?: (ready: boolean) => void;
}

export const DatabaseEngineFilterComponent = ({
    databaseEngine,
    setDatabaseEngine,
    startDate,
    endDate,
    onReadyChange,
}: DatabaseEngineFilterComponentProps) => {
    const [open, setOpen] = useState(false);
    const url = startDate && endDate
        ? `/api/vcenter/bridge/vcenter/database-resources/vm/engines?date_from=${toApiDate(startDate)}&date_to=${toApiDate(endDate)}`
        : null;
    const { data, error, isLoading } = useSWR<DatabaseEngineOption[]>(url, fetcher, {
        revalidateOnFocus: false,
        shouldRetryOnError: false,
    });
    const options = useMemo(
        () => [{ value: 'all' as DatabaseEngine, label: 'Todos los motores', resources: null }, ...(data ?? [])],
        [data],
    );
    const selected = options.find((option) => option.value === databaseEngine);

    useEffect(() => {
        onReadyChange?.(Boolean(url && !isLoading && !error && Array.isArray(data)));
    }, [data, error, isLoading, onReadyChange, url]);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between bg-transparent hover:bg-accent"
                    disabled={isLoading}
                >
                    {isLoading
                        ? <LoaderComponent size="small" />
                        : <span className="truncate text-left">{selected?.label ?? 'Seleccionar motor...'}</span>}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                <Command>
                    <CommandInput placeholder="Buscar motor..." />
                    <CommandList>
                        <CommandEmpty>{error ? 'No fue posible consultar los motores.' : 'No se encontró el motor.'}</CommandEmpty>
                        <CommandGroup>
                            {options.map((option) => (
                                <CommandItem
                                    key={option.value}
                                    value={`${option.label} ${option.value}`}
                                    onSelect={() => {
                                        setDatabaseEngine(option.value);
                                        setOpen(false);
                                    }}
                                >
                                    <Check className={cn('mr-2 h-4 w-4', databaseEngine === option.value ? 'opacity-100' : 'opacity-0')} />
                                    <span>{option.label}</span>
                                    {option.resources !== null && (
                                        <span className="ml-auto text-xs text-muted-foreground">{option.resources} VM</span>
                                    )}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
};
