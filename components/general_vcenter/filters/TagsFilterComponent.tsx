'use client'

import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import useSWR from 'swr';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { LoaderComponent } from '@/components/general_aws/LoaderComponent';
import { fetcher } from '@/lib/fetcher';
import { toApiDate } from '@/lib/consumption';
import { cn } from '@/lib/utils';
import type { DatabaseEngine } from './DatabaseEngineFilterComponent';
import type { VcenterResourceService } from './ResourcesFilterComponent';

interface LocalTagOption {
    key: string;
    values: string[];
}

const UNTAGGED_TAG_KEY = '__untagged__';

interface TagsFilterComponentProps {
    startDate?: Date;
    endDate?: Date;
    tagKey: string | null;
    tagValue: string | null;
    setTagKey: (tagKey: string | null) => void;
    setTagValue: (tagValue: string | null) => void;
    service?: VcenterResourceService;
    databaseEngine?: DatabaseEngine | null;
    databaseEngineReady?: boolean;
}

export const TagsFilterComponent = ({
    startDate,
    endDate,
    tagKey,
    tagValue,
    setTagKey,
    setTagValue,
    service = 'all',
    databaseEngine = 'all',
    databaseEngineReady = true,
}: TagsFilterComponentProps) => {
    const [openKey, setOpenKey] = useState(false);
    const [openValue, setOpenValue] = useState(false);
    const isDatabaseService = service === 'database';
    const waitingForDatabaseEngine = isDatabaseService
        && (!databaseEngineReady || databaseEngine === null);
    const url = startDate && endDate && !waitingForDatabaseEngine
        ? `/api/vcenter/bridge/mantenedor-tags/vcenter/local/options?${new URLSearchParams({
            date_from: toApiDate(startDate),
            date_to: toApiDate(endDate),
            ...(isDatabaseService ? {
                resource_service: 'database',
                engine: databaseEngine ?? 'all',
            } : {}),
        }).toString()}`
        : null;
    const { data, error, isLoading } = useSWR<LocalTagOption[]>(url, fetcher, {
        revalidateOnFocus: false,
        shouldRetryOnError: false,
    });
    const options = useMemo(
        () => new Map((data ?? []).map((option) => [option.key, option.values])),
        [data],
    );
    const keys = useMemo(() => Array.from(options.keys()), [options]);
    const values = useMemo(() => tagKey ? options.get(tagKey) ?? [] : [], [options, tagKey]);
    const isUntagged = tagKey === UNTAGGED_TAG_KEY;
    const validKey = Boolean(tagKey && options.has(tagKey));

    useEffect(() => {
        if (isLoading || !data) return;
        if (tagKey && !isUntagged && !options.has(tagKey)) {
            setTagKey(null);
            setTagValue(null);
            return;
        }
        if (tagValue && !values.includes(tagValue)) setTagValue(null);
    }, [data, isLoading, isUntagged, options, setTagKey, setTagValue, tagKey, tagValue, values]);

    return (
        <div className="space-y-2">
            <Popover open={openKey} onOpenChange={setOpenKey}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openKey}
                        className="w-full justify-between bg-transparent hover:bg-accent"
                        disabled={!url || isLoading || Boolean(error)}
                    >
                        {isLoading
                            ? <LoaderComponent size="small" />
                            : <span className="truncate text-left">
                                {waitingForDatabaseEngine
                                    ? 'Seleccione primero un motor'
                                    : error
                                    ? 'Error al consultar etiquetas'
                                    : isUntagged
                                        ? 'Sin Tags'
                                        : tagKey ?? 'Todas las claves'}
                            </span>}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                    <Command>
                        <CommandInput placeholder="Buscar clave..." />
                        <CommandList>
                            <CommandEmpty>No se encontró la clave.</CommandEmpty>
                            <CommandGroup className="max-h-[250px] overflow-y-auto">
                                <CommandItem
                                    value="all-local-tag-keys"
                                    onSelect={() => {
                                        setTagKey(null);
                                        setTagValue(null);
                                        setOpenKey(false);
                                    }}
                                >
                                    <Check className={cn('mr-2 h-4 w-4', !tagKey ? 'opacity-100' : 'opacity-0')} />
                                    Todas las claves
                                </CommandItem>
                                <CommandItem
                                    value="untagged-resources"
                                    onSelect={() => {
                                        setTagKey(UNTAGGED_TAG_KEY);
                                        setTagValue(null);
                                        setOpenKey(false);
                                    }}
                                >
                                    <Check className={cn('mr-2 h-4 w-4', isUntagged ? 'opacity-100' : 'opacity-0')} />
                                    Sin Tags
                                </CommandItem>
                                {keys.map((key) => (
                                    <CommandItem
                                        key={key}
                                        value={key}
                                        onSelect={() => {
                                            setTagKey(key);
                                            setTagValue(null);
                                            setOpenKey(false);
                                        }}
                                    >
                                        <Check className={cn('mr-2 h-4 w-4', tagKey === key ? 'opacity-100' : 'opacity-0')} />
                                        <span className="truncate">{key}</span>
                                        <span className="ml-auto pl-2 text-xs text-muted-foreground">
                                            {options.get(key)?.length ?? 0}
                                        </span>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            {validKey && (
                <Popover open={openValue} onOpenChange={setOpenValue}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openValue}
                            className="w-full justify-between bg-transparent hover:bg-accent"
                        >
                            <span className="truncate text-left">{tagValue ?? 'Todos los valores'}</span>
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                        <Command>
                            <CommandInput placeholder="Buscar valor..." />
                            <CommandList>
                                <CommandEmpty>No se encontró el valor.</CommandEmpty>
                                <CommandGroup className="max-h-[250px] overflow-y-auto">
                                    <CommandItem
                                        value="all-local-tag-values"
                                        onSelect={() => {
                                            setTagValue(null);
                                            setOpenValue(false);
                                        }}
                                    >
                                        <Check className={cn('mr-2 h-4 w-4', !tagValue ? 'opacity-100' : 'opacity-0')} />
                                        Todos los valores
                                    </CommandItem>
                                    {values.map((value) => (
                                        <CommandItem
                                            key={value}
                                            value={value}
                                            onSelect={() => {
                                                setTagValue(value);
                                                setOpenValue(false);
                                            }}
                                        >
                                            <Check className={cn('mr-2 h-4 w-4', tagValue === value ? 'opacity-100' : 'opacity-0')} />
                                            <span className="truncate">{value}</span>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
            )}
        </div>
    );
};
