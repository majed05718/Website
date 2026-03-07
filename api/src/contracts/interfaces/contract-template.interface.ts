
export interface ContractTemplate {
    id: string;
    office_id: string;
    name: string;
    type: 'residential' | 'commercial' | 'management';
    content: string;
    is_active: boolean;
    is_default: boolean;
    created_at: Date;
    updated_at: Date;
    created_by?: string;
}
