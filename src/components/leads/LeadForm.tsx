import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { leadSchema, type LeadFormValues } from '../../schemas/lead';
import { PROPERTY_TYPES, SOURCES } from '../../constants/lead';
import { errorMessage, fieldErrors } from '../../api/http';
import type { Lead } from '../../types/lead';
export function LeadForm({ lead, onSave, onCancel }: {
    lead?: Lead;
    onSave: (input: LeadFormValues) => Promise<void>;
    onCancel: () => void;
}) {
    const [formError, setFormError] = useState('');
    const { register, control, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm<LeadFormValues>({ resolver: zodResolver(leadSchema), defaultValues: lead ? { name: lead.name, phone: lead.phone, email: lead.email ?? '', budget: lead.budget, location: lead.location, propertyType: lead.propertyType, source: lead.source } : { name: '', phone: '', email: '', location: '' } });
    // Reset once for the selected lead, not on background query refetches.
    const hydrated = useRef<string | undefined>(undefined);
    useEffect(() => {
        if (!lead || hydrated.current === lead._id)
            return;
        hydrated.current = lead._id;
        reset({ name: lead.name, phone: lead.phone, email: lead.email ?? '', budget: lead.budget, location: lead.location, propertyType: lead.propertyType, source: lead.source });
    }, [lead, reset]);
    // MUI TextField's ref points to the wrapper; attach RHF to the actual input.
    const input = (name: 'name' | 'phone' | 'email' | 'budget' | 'location') => {
        const { ref, ...props } = register(name, name === 'budget' ? { valueAsNumber: true } : undefined);
        return { ...props, inputRef: ref };
    };
    const submit = handleSubmit(async (values) => { setFormError(''); try {
        await onSave(values);
    }
    catch (e) {
        setFormError(errorMessage(e));
        for (const err of fieldErrors(e)) {
            if (Object.hasOwn(leadSchema.shape, err.field))
                setError(err.field as keyof LeadFormValues, { message: err.message });
        }
    } });
    return <Card component="form" onSubmit={submit} noValidate sx={{ maxWidth: 900 }}>
    <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
      <Typography variant="h6">Contact information</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>Fields marked with an asterisk are required.</Typography>
      {formError && <Alert severity="error" sx={{ mb: 2 }}>
        {formError}
      </Alert>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,minmax(0,1fr))' }, gap: 2.5 }}>
        <TextField required label="Full name" {...input('name')} error={!!errors.name} helperText={errors.name?.message} disabled={isSubmitting} autoComplete="off" slotProps={{ inputLabel: { shrink: true } }}/>
        <TextField required label="Phone number" {...input('phone')} error={!!errors.phone} helperText={errors.phone?.message || '10-digit Indian mobile number'} disabled={isSubmitting} slotProps={{ inputLabel: { shrink: true }, htmlInput: { inputMode: 'tel', maxLength: 10 } }}/>
        <TextField label="Email address" type="email" {...input('email')} error={!!errors.email} helperText={errors.email?.message || 'Optional'} disabled={isSubmitting} slotProps={{ inputLabel: { shrink: true } }}/>
      </Box>
      <Typography variant="h6" sx={{ mt: 4, mb: 2.5 }}>Property requirements</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,minmax(0,1fr))' }, gap: 2.5 }}>
        <TextField required label="Budget" type="number" {...input('budget')} error={!!errors.budget} helperText={errors.budget?.message || 'Enter the full amount in INR'} disabled={isSubmitting} slotProps={{ inputLabel: { shrink: true }, input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> }, htmlInput: { min: 1, step: 'any' } }}/>
        <TextField required label="Preferred location" {...input('location')} error={!!errors.location} helperText={errors.location?.message} disabled={isSubmitting} slotProps={{ inputLabel: { shrink: true } }}/>
        <Controller name="propertyType" control={control} render={({ field: { ref, ...field } }) => <TextField {...field} inputRef={ref} value={field.value ?? ''} required select label="Property type" error={!!errors.propertyType} helperText={errors.propertyType?.message} disabled={isSubmitting}>
          <MenuItem value="" disabled>Select property type</MenuItem>
          {PROPERTY_TYPES.map(t => <MenuItem key={t} value={t}>
            {t}
          </MenuItem>)}
        </TextField>}/>
        <Controller name="source" control={control} render={({ field: { ref, ...field } }) => <TextField {...field} inputRef={ref} value={field.value ?? ''} required select label="Lead source" error={!!errors.source} helperText={errors.source?.message} disabled={isSubmitting}>
          <MenuItem value="" disabled>Select source</MenuItem>
          {SOURCES.map(t => <MenuItem key={t} value={t}>
            {t}
          </MenuItem>)}
        </TextField>}/>
      </Box>
      {!lead && <Alert severity="info" sx={{ mt: 3 }}>New leads start with the status New.</Alert>}
      <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ mt: 4, pt: 2.5, borderTop: 1, borderColor: 'divider' }}>
        <Button onClick={onCancel} disabled={isSubmitting}>Cancel</Button>
        <Button variant="contained" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : lead ? 'Save changes' : 'Create lead'}
        </Button>
      </Stack>
    </CardContent>
  </Card>;
}
