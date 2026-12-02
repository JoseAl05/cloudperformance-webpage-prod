'use client'

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, Database, HardDrive, Receipt } from 'lucide-react';
import { BaseFiltersComponent } from '@/components/shared/filters/BaseFiltersComponent';
import { readFilterParam, setFilterDates, setFilterParam } from '@/lib/filters';
import { useRouter, useSearchParams } from 'next/navigation';

import { ResourcesFilterComponent, type VcenterResourceService } from './ResourcesFilterComponent';
import {
    BillingTypeFilterComponent,
    parseBillingType,
    type BillingType
} from './BillingTypeFilterComponent';
import {
    BusinessUnitFilterComponent,
    parseBusinessUnit,
    type BusinessUnit
} from './BusinessUnitFilterComponent';
import {
    DatabaseEngineFilterComponent,
    parseDatabaseEngine,
    type DatabaseEngine,
} from './DatabaseEngineFilterComponent';


interface FiltersComponentProps {
    Component: (params: {
        startDate?: Date;
        endDate?: Date;
        resourceIp?: string;
        billingType?: BillingType;
        businessUnit?: BusinessUnit;
        databaseEngine?: DatabaseEngine;
        cloud?: string;
    }) => React.JSX.Element;

    dateFilter?: boolean;
    resourceFilter?: boolean;
    isResourceMultiSelect?: boolean;
    resourceService?: VcenterResourceService;
    billingTypeFilter?: boolean;
    businessUnitFilter?: boolean;
    databaseEngineFilter?: boolean;
    cloud: string;
}

export const FiltersComponent = ({
    Component,
    dateFilter = true,
    resourceFilter = false,
    isResourceMultiSelect = false,
    resourceService = 'all',
    billingTypeFilter = false,
    businessUnitFilter = false,
    databaseEngineFilter = false,
    cloud
}: FiltersComponentProps) => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const yesterday = useMemo(() => {
        const date = new Date();
        date.setDate(date.getDate() - 1);
        return date;
    }, []);

    // const parseDate = (value: string | null): Date | undefined => {
    //     if (!value) return undefined;
    //     const date = new Date(value);
    //     return Number.isNaN(date.getTime()) ? undefined : date;
    // };

    const getInitialFilters = useCallback(() => {
        const startDateParam = readFilterParam(searchParams, 'dateFrom');
        const endDateParam = readFilterParam(searchParams, 'dateTo');

        const resourceParam = readFilterParam(searchParams, 'resourceIds');
        const billingTypeParam = searchParams.get('billingType');
        const businessUnitParam = searchParams.get('businessUnit');
        const databaseEngineParam = searchParams.get('databaseEngine');

        const startDate = startDateParam ? new Date(startDateParam) : yesterday;
        const endDate = endDateParam ? new Date(endDateParam) : new Date();

        return {
            startDate,
            endDate,
            resourceIp: resourceParam || 'all',
            billingType: parseBillingType(billingTypeParam),
            businessUnit: parseBusinessUnit(businessUnitParam),
            databaseEngine: parseDatabaseEngine(databaseEngineParam),
            databaseEngineExplicit: databaseEngineParam !== null,
        };
    }, [searchParams, yesterday]);

    const [filters, setFilters] = useState(getInitialFilters);

    const [tempRange, setTempRange] = useState<[Date | null, Date | null]>([filters.startDate ?? null, filters.endDate ?? null]);
    const [tempResourceIp, setTempResourceIp] = useState<string>(filters.resourceIp);
    const [tempBillingType, setTempBillingType] = useState<BillingType>(filters.billingType);
    const [tempBusinessUnit, setTempBusinessUnit] = useState<BusinessUnit>(filters.businessUnit);
    const [tempDatabaseEngine, setTempDatabaseEngine] = useState<DatabaseEngine | null>(
        databaseEngineFilter && !filters.databaseEngineExplicit ? null : filters.databaseEngine,
    );
    const [databaseEnginesReady, setDatabaseEnginesReady] = useState(!databaseEngineFilter);

    useEffect(() => {
        const newFilters = getInitialFilters();
        setFilters(newFilters);
        setTempRange([newFilters.startDate ?? null, newFilters.endDate ?? null]);
        setTempResourceIp(newFilters.resourceIp);
        setTempBillingType(newFilters.billingType);
        setTempBusinessUnit(newFilters.businessUnit);
        setTempDatabaseEngine(
            databaseEngineFilter && !newFilters.databaseEngineExplicit ? null : newFilters.databaseEngine,
        );
    }, [databaseEngineFilter, getInitialFilters]);

    const onChange = (dates: [Date | null, Date | null]) => {
        setTempRange(dates);
        if (databaseEngineFilter) {
            setTempDatabaseEngine(null);
            setTempResourceIp('');
        }
    };

    const tempStartDate = useMemo(
        () => databaseEngineFilter ? (tempRange[0] ?? undefined) : (tempRange[0] ?? filters.startDate),
        [databaseEngineFilter, tempRange, filters.startDate],
    );
    const tempEndDate = useMemo(
        () => databaseEngineFilter ? (tempRange[1] ?? undefined) : (tempRange[1] ?? filters.endDate),
        [databaseEngineFilter, tempRange, filters.endDate],
    );

    const handleDatabaseEngineChange = (databaseEngine: DatabaseEngine) => {
        setTempDatabaseEngine(databaseEngine);
        setTempResourceIp('');
    };

    const applyFilters = () => {
        const [start, end] = tempRange;
        if (!start || !end) return;
        if (databaseEngineFilter && tempDatabaseEngine === null) return;

        const newFilters = {
            startDate: start,
            endDate: end,
            resourceIp: tempResourceIp || 'all',
            billingType: tempBillingType,
            businessUnit: tempBusinessUnit,
            databaseEngine: tempDatabaseEngine ?? 'all',
            databaseEngineExplicit: tempDatabaseEngine !== null,
        };

        setFilters(newFilters);

        const query = new URLSearchParams();
        setFilterDates(query, newFilters.startDate, newFilters.endDate);
        setFilterParam(query, 'resourceIds', newFilters.resourceIp);
        if (newFilters.billingType !== 'all') query.set('billingType', newFilters.billingType);
        if (newFilters.businessUnit !== 'all') query.set('businessUnit', newFilters.businessUnit);
        if (databaseEngineFilter || newFilters.databaseEngine !== 'all') {
            query.set('databaseEngine', newFilters.databaseEngine);
        }

        router.push(`${window.location.pathname}?${query.toString()}`);
    };

    const clearFilters = () => {
        const defaultFilters = {
            startDate: yesterday,
            endDate: new Date(),
            resourceIp: 'all',
            billingType: 'all' as BillingType,
            businessUnit: 'all' as BusinessUnit,
            databaseEngine: 'all' as DatabaseEngine,
            databaseEngineExplicit: false,
        };

        setFilters(defaultFilters);
        setTempRange([defaultFilters.startDate, defaultFilters.endDate]);
        setTempResourceIp('all');
        setTempBillingType('all');
        setTempBusinessUnit('all');
        setTempDatabaseEngine(databaseEngineFilter ? null : 'all');

        router.push(window.location.pathname);
    };

    return (
        <BaseFiltersComponent
            dateRange={dateFilter ? { value: tempRange, onChange } : undefined}
            onApply={applyFilters}
            onClear={clearFilters}
            view={
                <Component
                    startDate={filters.startDate}
                    endDate={filters.endDate}
                    resourceIp={filters.resourceIp}
                    billingType={filters.billingType}
                    businessUnit={filters.businessUnit}
                    databaseEngine={filters.databaseEngine}
                    cloud={cloud}
                />
            }
        >
            {databaseEngineFilter && (
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <Database className="h-4 w-4" /> Motor
                    </label>
                    <DatabaseEngineFilterComponent
                        databaseEngine={tempDatabaseEngine}
                        setDatabaseEngine={handleDatabaseEngineChange}
                        startDate={tempStartDate}
                        endDate={tempEndDate}
                        onReadyChange={setDatabaseEnginesReady}
                    />
                </div>
            )}
            {resourceFilter && (
                <div className='space-y-2'>
                    <label className='text-sm font-medium text-foreground flex items-center gap-2'>
                        <HardDrive className='h-4 w-4' /> Recurso
                    </label>
                    <ResourcesFilterComponent
                        resourceIp={tempResourceIp}
                        setResourceIp={setTempResourceIp}
                        startDate={tempStartDate}
                        endDate={tempEndDate}
                        isResourceMultiSelect={isResourceMultiSelect}
                        service={resourceService}
                        databaseEngine={tempDatabaseEngine}
                        databaseEngineReady={databaseEnginesReady}
                    />
                </div>
            )}
            {billingTypeFilter && (
                <div className='space-y-2'>
                    <label className='text-sm font-medium text-foreground flex items-center gap-2'>
                        <Receipt className='h-4 w-4' /> Tipo de facturación
                    </label>
                    <BillingTypeFilterComponent
                        billingType={tempBillingType}
                        setBillingType={setTempBillingType}
                    />
                </div>
            )}
            {businessUnitFilter && (
                <div className='space-y-2'>
                    <label className='text-sm font-medium text-foreground flex items-center gap-2'>
                        <Building2 className='h-4 w-4' /> Unidad de negocio
                    </label>
                    <BusinessUnitFilterComponent
                        businessUnit={tempBusinessUnit}
                        setBusinessUnit={setTempBusinessUnit}
                    />
                </div>
            )}
        </BaseFiltersComponent>
    );
};
