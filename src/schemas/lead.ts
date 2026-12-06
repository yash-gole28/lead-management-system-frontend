import { z } from 'zod';
import { PROPERTY_TYPES, SOURCES } from '../constants/lead';
export const leadSchema = z.object({
    name: z.string().trim().min(2, 'Enter at least 2 characters').max(100),
    phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
    email: z.string().trim().max(254).email('Enter a valid email').or(z.literal('')),
    budget: z.number({ invalid_type_error: 'Enter a valid budget' }).finite().min(1, 'Budget must be positive').max(1e12, 'Budget is too large'),
    location: z.string().trim().min(2, 'Enter a location').max(150),
    propertyType: z.enum(PROPERTY_TYPES, { errorMap: () => ({ message: 'Select a property type' }) }),
    source: z.enum(SOURCES, { errorMap: () => ({ message: 'Select a lead source' }) }),
});
export type LeadFormValues = z.infer<typeof leadSchema>;
export const noteSchema = z.object({ content: z.string().trim().min(1, 'Enter a note').max(2000, 'Maximum 2,000 characters') });
