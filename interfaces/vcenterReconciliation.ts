export interface ReconciliationPresence {
    vcenter: boolean;
    nagios: boolean;
    preinvoice: boolean;
}

export interface ReconciliationResource {
    resource_id: string;
    display_name: string;
    presence: ReconciliationPresence;
    presence_key: string;
    match_rules: string[];
    ips: string[];
    preinvoice_cost: number;
    vcenter: Array<Record<string, unknown>>;
    nagios: Array<Record<string, unknown>>;
    preinvoice: Array<Record<string, unknown>>;
}

export interface ReconciliationSource {
    available: boolean;
    resources: number;
    snapshot_used?: string | null;
    snapshot_from?: string | null;
    snapshot_to?: string | null;
    snapshots_count?: number;
    latest_snapshot_resources?: number;
    morefs?: number;
    date_from?: string | null;
    date_to?: string | null;
    date_to_exclusive?: string | null;
    last_load?: string | null;
    collections?: string[];
    total_cost?: number;
    attributed_cost?: number;
    global_cost?: number;
}

export interface ReconciliationResponse {
    period: string;
    window: {
        date_from: string;
        date_to_exclusive: string;
    };
    sources: {
        vcenter: ReconciliationSource;
        nagios: ReconciliationSource;
        preinvoice: ReconciliationSource;
    };
    summary: {
        total_resources: number;
        complete_match: number;
        complete_match_percentage: number;
        vcenter_without_nagios: number;
        vcenter_without_preinvoice: number;
        nagios_without_vcenter: number;
        preinvoice_without_vcenter: number;
        preinvoice_total: number;
        preinvoice_attributed_total: number;
        preinvoice_global_total: number;
    };
    presence_distribution: Record<string, number>;
    quality: {
        normalized_links: number;
        manual_alias_links: number;
        ip_similar_links: number;
        multiple_preinvoice_names: number;
        ip_conflicts: number;
    };
    warnings: string[];
    resources: ReconciliationResource[];
}
