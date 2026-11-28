import React from 'react';
import FormBuilder from '../FormBuilder';
import { showToast } from '../../common/Toast';
import {
  sendEmail
} from '../../../utils';
import { createLeadApi } from '../../../api/leadApi';

const DEFAULT_CONTACT_FIELDS = [
    {
        name: 'name',
        label: 'Name',
        type: 'text',
        placeholder: 'Enter your name',
        validation: { required: true }
    },
    {
        name: 'email',
        label: 'Email',
        type: 'email',
        placeholder: 'Enter your email',
        validation: { required: true, email: true }
    },
    {
        name: 'phone',
        label: 'Phone Number',
        type: 'tel',
        placeholder: 'Enter your phone number',
        validation: { required: true }
    },
    {
        name: 'message',
        label: 'Your message',
        type: 'textarea',
        placeholder: 'Tell us about your project or inquiry...',
        style: { width: '97%' }
    }
];

const ContactForm = ({
    fields = DEFAULT_CONTACT_FIELDS,
    onSubmit,
    onSuccess,
    submitText = 'Submit Now',
    buttonVersion = 'v1',
    buttonBg = 'dark',
    buttonClassName = 'flex items-center justify-start mt-20',
    subject = 'New Contact Enquiry',
    className = ''
}) => {
    const [formKey, setFormKey] = React.useState(0);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const handleFormSubmit = React.useCallback(async (data) => {
        setIsSubmitting(true);

        if (onSubmit) {
            try {
                await onSubmit(data);
                setFormKey((prev) => prev + 1);
                onSuccess?.(data);
            } catch (err) {
                console.error('Contact form submission error:', err);
            } finally {
                setIsSubmitting(false);
            }
            return;
        }

        const messageLines = (fields || DEFAULT_CONTACT_FIELDS)
            .map((field) => {
                const val = data[field.name];
                return val ? `${field.label}: ${val}` : null;
            })
            .filter(Boolean)
            .join('\n');

        const leadPayload = {
            name: (data.name || '').trim(),
            mobile: (data.phone || data.mobile || '').trim(),
            email: (data.email || '').trim().toLowerCase(),
            location: (data.location || data.city || '').trim(),
            description: (data.message || data.description || messageLines || '').trim(),
            severity: 'pending',
            source: 'Website Contact Form',
            ...data,
        };

        try {
            await createLeadApi(leadPayload);

            // Optional email notification backup
            try {
                await sendEmail(data, subject, messageLines);
            } catch (emailErr) {
                console.warn('Contact form email delivery skipped/failed:', emailErr?.message || emailErr);
            }

            showToast('Thank you! Your enquiry has been submitted successfully.', 'success');
            setFormKey((prev) => prev + 1);
            onSuccess?.(data);
        } catch (err) {
            console.error('Contact form lead creation error:', err);
            const errorMessage =
                err?.response?.data?.message ||
                err?.message ||
                'Failed to submit enquiry. Please try again.';
            showToast(errorMessage, 'error');
        } finally {
            setIsSubmitting(false);
        }
    }, [fields, onSubmit, onSuccess, subject]);

    return (
        <div className={className}>
            <FormBuilder
                key={formKey}
                version="2"
                fields={fields}
                onSubmit={handleFormSubmit}
                submitType="json"
                col="1"
                submitText={isSubmitting ? 'Submitting...' : submitText}
                buttonVersion={buttonVersion}
                buttonBg={buttonBg}
                buttonClassName={buttonClassName}
                isSubmitting={isSubmitting}
            />
        </div>
    );
};

export default React.memo(ContactForm);
