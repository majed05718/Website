import { CallHandler, ExecutionContext, Injectable, NestInterceptor, ForbiddenException } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        // Skip for public routes (where user might be undefined)
        // But if user IS defined (authenticated), they MUST have an office_id unless they are SuperAdmin
        if (user) {
            const officeId = user.office_id || user.officeId;

            if (!officeId && user.role !== 'super_admin' && user.role !== 'system_admin') {
                throw new ForbiddenException('Access denied: No Office ID associated with this user.');
            }

            // Enforce that the office_id in the body (if present) matches the user's office_id
            // This prevents a user from trying to create data for another office
            if (request.body && request.body.office_id && officeId && request.body.office_id !== officeId) {
                // Silently overwrite or throw? Overwriting is safer to ensure consistency.
                request.body.office_id = officeId;
            }
        }

        return next.handle();
    }
}
