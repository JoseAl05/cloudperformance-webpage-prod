'use client'

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, Database, HardDrive, Receipt, Tags } from 'lucide-react';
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
import { TagsFilterComponent } from './TagsFilterComponent';


interface FiltersComponentProps {
    Component: (params: {
        startDate?: Date;
        endDate?: Date;
        resourceIp?: string;
        billingType?: BillingType;
        businessUnit?: BusinessUnit;
        databaseEngine?: DatabaseEngine;
        tagKey?: string | null;
        tagValue?: string | null;
        cloud?: string;
    }) => React.JSX.Element;

    dateFilter?: boolean;
    monthYearFilter?: boolean;
    resourceFilter?: boolean;
    isResourceMultiSelect?: boolean;
    resourceService?: VcenterResourceService;
    billingTypeFilter?: boolean;
    businessUnitFilter?: boolean;
    databaseEngineFilter?: boolean;
    tagsFilter?: boolean;
    cloud: string;
}

export const FiltersComponent = ({
    Component,
    dateFilter = true,
    monthYearFilter = false,
    resourceFilter = false,
    isResourceMultiSelect = false,
    resourceService = 'all',
    billingTypeFilter = false,
    businessUnitFilter = false,
    databaseEngineFilter = false,
    tagsFilter = false,
    cloud
}: FiltersComponentProps) => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const yesterday = useMemo(() => {
        const date = new Date();
        date.setDate(date.getDate() - 1);
        return date;
    }, []);

    const previousMonth = useMemo(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth() - 1, 1);
    }, []);

    const monthYearToRange = useCallback((date: Date): [Date, Date] => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return [
            new Date(year, month, 1, 0, 0, 0, 0),
            new Date(year, month + 1, 0, 0, 0, 0),
        ];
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
        const tagKeyParam = readFilterParam(searchParams, 'tagKey');
        const tagValueParam = readFilterParam(searchParams, 'tagValue');

        let startDate = startDateParam ? new Date(startDateParam) : yesterday;
        let endDate = endDateParam ? new Date(endDateParam) : new Date();
        let monthYearDate: Date | null = null;

        if (monthYearFilter) {
            const monthParam = Number(searchParams.get('month'));
            const yearParam = Number(searchParams.get('year'));
            const parsedStart = startDateParam ? new Date(startDateParam) : null;
            const hasMonthParams = (
                Number.isInteger(monthParam)
                && monthParam >= 1
                && monthParam <= 12
                && Number.isInteger(yearParam)
                && yearParam >= 1970
            );

            if (hasMonthParams) {
                monthYearDate = new Date(yearParam, monthParam - 1, 1);
            } else if (parsedStart && !Number.isNaN(parsedStart.getTime())) {
                monthYearDate = new Date(parsedStart.getFullYear(), parsedStart.getMonth(), 1);
            } else {
                monthYearDate = previousMonth;
            }

            [startDate, endDate] = monthYearToRange(monthYearDate);
        }

        return {
            startDate,
            endDate,
            monthYearDate,
            resourceIp: resourceParam || 'all',
            billingType: parseBillingType(billingTypeParam),
            businessUnit: parseBusinessUnit(businessUnitParam),
            databaseEngine: parseDatabaseEngine(databaseEngineParam),
            databaseEngineExplicit: databaseEngineParam !== null,
            tagKey: tagsFilter ? tagKeyParam : null,
            tagValue: tagsFilter && tagKeyParam ? tagValueParam : null,
        };
    }, [monthYearFilter, monthYearToRange, previousMonth, searchParams, tagsFilter, yesterday]);

    const [filters, setFilters] = useState(getInitialFilters);

    const [tempRange, setTempRange] = useState<[Date | null, Date | null]>([filters.startDate ?? null, filters.endDate ?? null]);
    const [tempMonthYearDate, setTempMonthYearDate] = useState<Date | null>(filters.monthYearDate);
    const [tempResourceIp, setTempResourceIp] = useState<string>(filters.resourceIp);
    const [tempBillingType, setTempBillingType] = useState<BillingType>(filters.billingType);
    const [tempBusinessUnit, setTempBusinessUnit] = useState<BusinessUnit>(filters.businessUnit);
    const [tempDatabaseEngine, setTempDatabaseEngine] = useState<DatabaseEngine | null>(
        databaseEngineFilter && !filters.databaseEngineExplicit ? null : filters.databaseEngine,
    );
    const [databaseEnginesReady, setDatabaseEnginesReady] = useState(!databaseEngineFilter);
    const [tempTagKey, setTempTagKey] = useState<string | null>(filters.tagKey);
    const [tempTagValue, setTempTagValue] = useState<string | null>(filters.tagValue);

    useEffect(() => {
        const newFilters = getInitialFilters();
        setFilters(newFilters);
        setTempRange([newFilters.startDate ?? null, newFilters.endDate ?? null]);
        setTempMonthYearDate(newFilters.monthYearDate);
        setTempResourceIp(newFilters.resourceIp);
        setTempBillingType(newFilters.billingType);
        setTempBusinessUnit(newFilters.businessUnit);
        setTempDatabaseEngine(
            databaseEngineFilter && !newFilters.databaseEngineExplicit ? null : newFilters.databaseEngine,
        );
        setTempTagKey(newFilters.tagKey);
        setTempTagValue(newFilters.tagValue);
    }, [databaseEngineFilter, getInitialFilters]);

    const onChange = (dates: [Date | null, Date | null]) => {
        setTempRange(dates);
        if (tagsFilter) {
            setTempTagKey(null);
            setTempTagValue(null);
        }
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
        if (tagsFilter) {
            setTempTagKey(null);
            setTempTagValue(null);
        }
    };

    const handleTagKeyChange = (tagKey: string | null) => {
        setTempTagKey(tagKey);
        setTempResourceIp('');
    };

    const handleTagValueChange = (tagValue: string | null) => {
        setTempTagValue(tagValue);
        setTempResourceIp('');
    };

    const handleMonthYearChange = (date: Date | null) => {
        setTempMonthYearDate(date);
        setTempRange(date ? monthYearToRange(date) : [null, null]);
        if (tagsFilter) {
            setTempTagKey(null);
            setTempTagValue(null);
        }
    };

    const applyFilters = () => {
        let [start, end] = tempRange;
        if (monthYearFilter) {
            if (!tempMonthYearDate) return;
            [start, end] = monthYearToRange(tempMonthYearDate);
        }
        if (!start || !end) return;
        if (databaseEngineFilter && tempDatabaseEngine === null) return;

        const newFilters = {
            startDate: start,
            endDate: end,
            monthYearDate: monthYearFilter ? tempMonthYearDate : null,
            resourceIp: tempResourceIp || 'all',
            billingType: tempBillingType,
            businessUnit: tempBusinessUnit,
            databaseEngine: tempDatabaseEngine ?? 'all',
            databaseEngineExplicit: tempDatabaseEngine !== null,
            tagKey: tagsFilter ? tempTagKey : null,
            tagValue: tagsFilter && tempTagKey ? tempTagValue : null,
        };

        setFilters(newFilters);

        const query = new URLSearchParams();
        setFilterDates(query, newFilters.startDate, newFilters.endDate);
        if (monthYearFilter && tempMonthYearDate) {
            query.set('month', String(tempMonthYearDate.getMonth() + 1));
            query.set('year', String(tempMonthYearDate.getFullYear()));
        }
        setFilterParam(query, 'resourceIds', newFilters.resourceIp);
        if (newFilters.billingType !== 'all') query.set('billingType', newFilters.billingType);
        if (newFilters.businessUnit !== 'all') query.set('businessUnit', newFilters.businessUnit);
        if (databaseEngineFilter || newFilters.databaseEngine !== 'all') {
            query.set('databaseEngine', newFilters.databaseEngine);
        }
        if (tagsFilter) {
            setFilterParam(query, 'tagKey', newFilters.tagKey);
            setFilterParam(query, 'tagValue', newFilters.tagValue);
        }

        router.push(`${window.location.pathname}?${query.toString()}`);
    };

    const clearFilters = () => {
        const defaultMonthYearDate = monthYearFilter ? previousMonth : null;
        const [defaultStartDate, defaultEndDate] = defaultMonthYearDate
            ? monthYearToRange(defaultMonthYearDate)
            : [yesterday, new Date()];
        const defaultFilters = {
            startDate: defaultStartDate,
            endDate: defaultEndDate,
            monthYearDate: defaultMonthYearDate,
            resourceIp: 'all',
            billingType: 'all' as BillingType,
            businessUnit: 'all' as BusinessUnit,
            databaseEngine: 'all' as DatabaseEngine,
            databaseEngineExplicit: false,
            tagKey: null,
            tagValue: null,
        };

        setFilters(defaultFilters);
        setTempRange([defaultFilters.startDate, defaultFilters.endDate]);
        setTempMonthYearDate(defaultFilters.monthYearDate);
        setTempResourceIp('all');
        setTempBillingType('all');
        setTempBusinessUnit('all');
        setTempDatabaseEngine(databaseEngineFilter ? null : 'all');
        setTempTagKey(null);
        setTempTagValue(null);

        router.push(window.location.pathname);
    };

    return (
        <BaseFiltersComponent
            dateRange={dateFilter && !monthYearFilter ? { value: tempRange, onChange } : undefined}
            monthYear={monthYearFilter ? { value: tempMonthYearDate, onChange: handleMonthYearChange, label: 'Período' } : undefined}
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
                    tagKey={filters.tagKey}
                    tagValue={filters.tagValue}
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
            {tagsFilter && (
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <Tags className="h-4 w-4" /> Tags
                    </label>
                    <TagsFilterComponent
                        startDate={tempStartDate}
                        endDate={tempEndDate}
                        tagKey={tempTagKey}
                        tagValue={tempTagValue}
                        setTagKey={handleTagKeyChange}
                        setTagValue={handleTagValueChange}
                        service={resourceService}
                        databaseEngine={tempDatabaseEngine}
                        databaseEngineReady={databaseEnginesReady}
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
                        tagKey={tempTagKey}
                        tagValue={tempTagValue}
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
