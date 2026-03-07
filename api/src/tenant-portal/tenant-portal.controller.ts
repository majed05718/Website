
import { Controller, Post, Body, Get, Req, UnauthorizedException, UseGuards, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SupabaseService } from '../supabase/supabase.service';
import { JwtService } from '@nestjs/jwt';
import { MaintenanceService } from '../maintenance/maintenance.service';
import { PaymentsService } from '../payments/payments.service';

// DTO for Login
class TenantLoginDto {
    national_id: string; // Or phone
    contract_number: string; // Determine identity by contract number initially
}

@ApiTags('Tenant Portal')
@Controller('portal/tenant')
export class TenantPortalController {
    constructor(
        private readonly supabase: SupabaseService,
        private readonly jwtService: JwtService,
        private readonly maintenanceService: MaintenanceService,
        private readonly paymentsService: PaymentsService
    ) { }

    @Post('login')
    @ApiOperation({ summary: 'Tenant Login (via National ID & Contract)' })
    async login(@Body() body: TenantLoginDto) {
        // Simple auth for now: Verify Contract exists matching National ID
        const { data: contract, error } = await this.supabase.getClient()
            .from('rental_contracts')
            .select('id, tenant_id, contract_number, customers(id, full_name, national_id)')
            .eq('contract_number', body.contract_number)
            .single();

        if (error || !contract) throw new UnauthorizedException('Contract not found');

        // Check National ID (In a real app, use OTP to Phone)
        // @ts-ignore
        if (contract.customers?.national_id !== body.national_id) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Issue Token
        const payload = {
            sub: contract.tenant_id,
            role: 'tenant',
            contract_id: contract.id
        };

        return {
            access_token: this.jwtService.sign(payload),
            tenant_name: contract.customers['full_name']
        };
    }

    @Get('dashboard')
    @ApiOperation({ summary: 'Tenant Dashboard Info' })
    async getDashboard(@Req() req: any) {
        const decoded = this.validateToken(req);

        // Fetch Real Data
        const { data: contracts } = await this.supabase.getClient()
            .from('rental_contracts')
            .select('id, contract_number, status, total_amount, start_date, end_date, properties(title)')
            .eq('tenant_id', decoded.sub);

        return {
            welcome: `Start managing your ${contracts?.length || 0} contracts`,
            active_contracts: contracts,
            // Mock next payment for now
            next_payment: { amount: 5000, due_date: '2024-03-01' }
        };
    }

    @Get('contracts')
    @ApiOperation({ summary: 'List My Contracts' })
    async getContracts(@Req() req: any) {
        const decoded = this.validateToken(req);

        const { data } = await this.supabase.getClient()
            .from('rental_contracts')
            .select('*, properties(title, address_line_1)')
            .eq('tenant_id', decoded.sub);

        return data;
    }

    @Get('payments')
    @ApiOperation({ summary: 'List My Payments' })
    async getPayments(@Req() req: any) {
        const decoded = this.validateToken(req);

        // 1. Get Contract IDs
        const { data: contracts } = await this.supabase.getClient()
            .from('rental_contracts')
            .select('id')
            .eq('tenant_id', decoded.sub);

        const contractIds = contracts?.map(c => c.id) || [];

        if (contractIds.length === 0) return [];

        // 2. Get Payments
        const { data: payments } = await this.supabase.getClient()
            .from('rental_payments')
            .select('*, contract:rental_contracts(contract_number)')
            .in('contract_id', contractIds)
            .order('due_date', { ascending: true });

        return payments;
    }

    @Post('maintenance')
    @ApiOperation({ summary: 'Report a Maintenance Issue' })
    async reportIssue(@Req() req: any, @Body() body: { title: string, description: string, priority: string, issue_type: string, property_id?: string }) {
        const decoded = this.validateToken(req);

        let officeId: string = '';
        let officeCode: string = 'SYS';
        let propertyId: string = body.property_id || '';

        if (!propertyId) {
            // Try to infer property from active contract
            const { data: contract } = await this.supabase.getClient()
                .from('rental_contracts')
                .select('office_id, property_id, offices(office_code)')
                .eq('tenant_id', decoded.sub)
                .eq('status', 'active')
                .limit(1)
                .single();

            if (contract) {
                officeId = contract.office_id;
                propertyId = contract.property_id;
                officeCode = contract.offices['office_code'];
            }
        }

        if (!officeId || !propertyId) throw new UnauthorizedException('Active contract not found');

        return this.maintenanceService.createPublic(officeId, officeCode, {
            title: body.title,
            description: body.description,
            priority: body.priority as any || 'medium',
            issue_type: body.issue_type as any || 'other',
            property_id: propertyId,
            tenant_name: 'Tenant Portal User',
            tenant_phone: '0000000000'
        });
    }

    private validateToken(req: any) {
        const authHeader = req.headers.authorization;
        const token = authHeader ? authHeader.split(' ')[1] : null;
        const decoded: any = token ? this.jwtService.decode(token) : null;
        if (!decoded?.sub) throw new UnauthorizedException('Login required');
        return decoded;
    }
}
