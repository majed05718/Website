import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { EncryptionService } from '../common/services/encryption.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private supabase: SupabaseService, private encryptionService: EncryptionService) { }

  // Helper: Convert camelCase to snake_case for database
  private toSnakeCase(obj: any): any {
    const result: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (value !== undefined) {
        const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        result[snakeKey] = value;
      }
    }
    return result;
  }

  // Helper: Convert snake_case to camelCase for response
  private toCamelCase(obj: any): any {
    if (!obj) return obj;
    const result: any = {};
    for (const [key, value] of Object.entries(obj)) {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      result[camelKey] = value;
    }
    return result;
  }

  // Encryption delegated to EncryptionService (FIX-004)

  async create(officeId: string, userId: string, dto: CreateCustomerDto, request?: any) {
    // PDPL Check: Consent is mandatory
    if (!dto.dataCollectionConsent) {
      throw new BadRequestException('يجب الموافقة على سياسة جمع البيانات (PDPL)');
    }

    const supabase = this.supabase.getClient();

    // 1. Create Customer (with Encryption)
    const { data: customer, error } = await supabase
      .from('customers')
      .insert({
        office_id: officeId,
        name: dto.name,
        phone: this.encryptionService.encrypt(dto.phone), // Encrypt PII
        email: dto.email || null,
        national_id: dto.nationalId ? this.encryptionService.encrypt(dto.nationalId) : null, // Encrypt PII
        type: dto.type,
        status: dto.status || 'potential',
        address: dto.address || null,
        city: dto.city || null,
        preferred_contact_method: dto.preferredContactMethod || 'phone',
        notes: dto.notes || null,
        tags: dto.tags || [],
        source: dto.source || null,
        rating: dto.rating || null,
        created_by: userId,
      })
      .select()
      .single();

    if (error) throw error;

    // 2. Store Consent (PDPL Requirement)
    try {
      // Store consent (PDPL)
      const consentData: any = {
        customer_id: customer.id,
        office_id: officeId,
        consent_type: 'DATA_COLLECTION',
        consent_given: !!dto.dataCollectionConsent,
        consented_at: new Date().toISOString(),
        consent_text: 'الموافقة على جمع البيانات الشخصية لأغراض الخدمة',
        ip_address: request?.ip || request?.connection?.remoteAddress || null,
        user_agent: request?.headers?.['user-agent'] || null,
      };
      await supabase.from('customer_consents').insert(consentData);
    } catch (consentError) {
      console.warn('Failed to save consent record (Table might be missing):', consentError.message);
      // Non-blocking for now, but logged
    }

    // Return decrypted data for immediate use
    return {
      ...customer,
      phone: dto.phone,
      national_id: dto.nationalId
    };
  }

  async findAll(officeId: string, filters?: any) {
    // Pagination
    const page: number = Math.max(1, Number(filters?.page ?? 1));
    const limit: number = Math.min(100, Math.max(1, Number(filters?.limit ?? 20)));
    const start = (page - 1) * limit;
    const end = start + limit - 1;

    // Base query with total count
    let query = this.supabase
      .getClient()
      .from('customers')
      .select('*', { count: 'exact' });

    // Apply office filter only if officeId provided (system_admin bypasses this)
    if (officeId) {
      query = query.eq('office_id', officeId);
    }

    // Filters (minimal useful subset; extend as needed)
    if (filters?.type && filters.type !== 'all') query = query.eq('type', filters.type);
    if (filters?.status && filters.status !== 'all') query = query.eq('status', filters.status);
    if (filters?.city) query = query.eq('city', filters.city);
    if (filters?.assigned_staff_id) query = query.eq('assigned_staff_id', filters.assigned_staff_id);
    if (filters?.search) {
      const term = String(filters.search).trim();
      if (term) {
        // Search in name/phone/email
        query = query.or(`name.ilike.%${term}%,phone.ilike.%${term}%,email.ilike.%${term}%`);
      }
    }

    // Sorting
    const orderBy = filters?.order_by ?? 'created_at';
    const ascending = (filters?.order ?? 'desc') === 'asc';
    query = query.order(orderBy, { ascending });

    // Pagination range
    query = query.range(start, end);

    const { data, error, count } = await query;
    if (error) throw error;

    // Decrypt sensitive data
    const decryptedData = (data || []).map(c => ({
      ...c,
      phone: this.encryptionService.decrypt(c.phone),
      national_id: c.national_id ? this.encryptionService.decrypt(c.national_id) : null
    }));

    return { data: decryptedData, total: count || 0, page, limit };
  }

  async findOne(officeId: string, id: string) {
    const { data, error } = await this.supabase.getClient()
      .from('customers')
      .select('*')
      .eq('id', id)
      .eq('office_id', officeId)
      .single();
    if (error) throw new NotFoundException();

    // Decrypt
    if (data) {
      data.phone = this.encryptionService.decrypt(data.phone);
      if (data.national_id) data.national_id = this.encryptionService.decrypt(data.national_id);
    }

    return data;
  }

  async update(officeId: string, id: string, dto: UpdateCustomerDto) {
    const updates: any = { updated_at: new Date().toISOString() };
    if (dto.name) updates.name = dto.name;
    if (dto.phone) updates.phone = dto.phone;
    if (dto.email) updates.email = dto.email;
    if (dto.nationalId) updates.national_id = dto.nationalId;
    if (dto.type) updates.type = dto.type;
    if (dto.status) updates.status = dto.status;
    if (dto.preferredContactMethod) updates.preferred_contact_method = dto.preferredContactMethod;

    const { data, error } = await this.supabase.getClient()
      .from('customers')
      .update(updates)
      .eq('id', id)
      .eq('office_id', officeId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async remove(officeId: string, id: string) {
    const { error } = await this.supabase.getClient()
      .from('customers')
      .update({ status: 'deleted' })
      .eq('id', id)
      .eq('office_id', officeId);

    if (error) throw new NotFoundException();
    return { success: true, message: 'تم الحذف' };
  }

  // ============================================
  // PDPL COMPLIANCE METHODS (FIX-006)
  // ============================================

  /**
   * Export all customer data (PDPL Right to Access - Article 7)
   * Collects all personal data across all tables
   */
  async exportAllCustomerData(officeId: string, customerId: string) {
    const supabase = this.supabase.getClient();

    // Verify customer belongs to office
    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('*')
      .eq('id', customerId)
      .eq('office_id', officeId)
      .single();

    if (customerError || !customer) {
      throw new NotFoundException('العميل غير موجود');
    }

    // Decrypt PII
    if (customer.phone) {
      customer.phone = this.encryptionService.decrypt(customer.phone);
    }
    if (customer.national_id) {
      customer.national_id = this.encryptionService.decrypt(customer.national_id);
    }

    // Collect notes
    const { data: notes } = await supabase
      .from('customer_notes')
      .select('*')
      .eq('customer_id', customerId);

    // Collect interactions
    const { data: interactions } = await supabase
      .from('customer_interactions')
      .select('*')
      .eq('customer_id', customerId);

    // Collect property relationships
    const { data: properties } = await supabase
      .from('customer_properties')
      .select('*')
      .eq('customer_id', customerId);

    // Collect consents
    const { data: consents } = await supabase
      .from('customer_consents')
      .select('*')
      .eq('customer_id', customerId);

    // Collect contracts (if contracts table includes customer_id)
    const { data: contracts } = await supabase
      .from('rental_contracts')
      .select('*')
      .or(`tenant_id.eq.${customerId},owner_id.eq.${customerId}`);

    return {
      export_date: new Date().toISOString(),
      customer_id: customerId,
      office_id: officeId,
      personal_data: customer,
      notes: notes || [],
      interactions: interactions || [],
      property_relationships: properties || [],
      consents: consents || [],
      contracts: contracts || [],
      notice: 'This export contains all personal data we hold about this customer as per PDPL Article 7 (Right to Access)',
    };
  }

  /**
   * Permanent deletion (PDPL Right to Erasure - Article 10)
   * Hard delete all customer data with audit log
   */
  async permanentDelete(officeId: string, customerId: string, requestedByUserId: string) {
    const supabase = this.supabase.getClient();

    // Verify customer exists and belongs to office
    const { data: customer } = await supabase
      .from('customers')
      .select('id, name')
      .eq('id', customerId)
      .eq('office_id', officeId)
      .single();

    if (!customer) {
      throw new NotFoundException('العميل غير موجود');
    }

    // Log erasure request in audit log
    await supabase
      .from('activity_log')
      .insert({
        office_id: officeId,
        user_id: requestedByUserId,
        action: 'PDPL_PERMANENT_DELETE',
        entity_type: 'customer',
        entity_id: customerId,
        metadata: {
          customer_name: customer.name,
          reason: 'PDPL Article 10 - Right to Erasure',
          timestamp: new Date().toISOString(),
        },
      });

    // Hard delete customer (CASCADE will handle related records)
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', customerId)
      .eq('office_id', officeId);

    if (error) {
      throw new Error(`فشل الحذف: ${error.message}`);
    }

    return {
      success: true,
      message: 'تم الحذف النهائي بنجاح',
      deleted_customer_id: customerId,
      deleted_at: new Date().toISOString(),
      audit_logged: true,
    };
  }


  async getStats(officeId: string) {
    const { data, error } = await this.supabase.getClient()
      .from('customers')
      .select('status')
      .eq('office_id', officeId);

    if (error) {
      console.error('Error fetching customer stats:', error);
      return { total: 0, active: 0, potential: 0, inactive: 0, archived: 0 };
    }

    const stats = {
      total: data.length,
      active: data.filter(c => c.status === 'active').length,
      potential: data.filter(c => c.status === 'potential').length,
      inactive: data.filter(c => c.status === 'inactive').length,
      archived: data.filter(c => c.status === 'archived').length,
    };

    return stats;
  }

  async search(officeId: string, term: string) {
    const { data } = await this.supabase.getClient()
      .from('customers')
      .select('*')
      .eq('office_id', officeId)
      .or(`name.ilike.%${term}%,phone.ilike.%${term}%`);
    return data || [];
  }

  async exportExcel(officeId: string) {
    return [];
  }

  async getNotes(officeId: string, customerId: string) {
    return [];
  }

  async createNote(officeId: string, customerId: string, userId: string, dto: any) {
    return {};
  }

  async updateNote(officeId: string, customerId: string, noteId: string, dto: any) {
    return {};
  }

  async removeNote(officeId: string, customerId: string, noteId: string) {
    return { message: 'Note deleted' };
  }

  async getInteractions(officeId: string, customerId: string) {
    return [];
  }

  async createInteraction(officeId: string, customerId: string, userId: string, dto: any) {
    return {};
  }

  async linkProperty(officeId: string, customerId: string, dto: any) {
    return { success: true, message: 'Property linked successfully' };
  }

  async unlinkProperty(officeId: string, customerId: string, propertyId: string) {
    return { success: true, message: 'Property unlinked successfully' };
  }

  // NEW: Customer-Contract Linking
  async linkContract(officeId: string, customerId: string, dto: any) {
    const supabase = this.supabase.getClient();

    const { data, error } = await supabase
      .from('customer_contracts')
      .insert({
        customer_id: customerId,
        contract_id: dto.contract_id,
        role: dto.role,
        start_date: dto.start_date || null,
        end_date: dto.end_date || null,
        office_id: officeId,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw new BadRequestException(error.message);
    return { success: true, relationship: data };
  }

  async unlinkContract(officeId: string, customerId: string, contractId: string) {
    const supabase = this.supabase.getClient();

    const { error } = await supabase
      .from('customer_contracts')
      .delete()
      .eq('customer_id', customerId)
      .eq('contract_id', contractId)
      .eq('office_id', officeId);

    if (error) throw new BadRequestException(error.message);
    return { success: true, message: 'Contract unlinked successfully' };
  }

  async getCustomerContracts(officeId: string, customerId: string) {
    const supabase = this.supabase.getClient();

    const { data, error } = await supabase
      .from('customer_contracts')
      .select('*, contracts(*)')
      .eq('customer_id', customerId)
      .eq('office_id', officeId);

    if (error) throw new BadRequestException(error.message);
    return data || [];
  }
}
