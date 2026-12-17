'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

type FormData = {
  name: string;
  email: string;
  message: string;
};

type FormErrors = {
  name?: string;
  email?: string;
  message?: string;
};

const ContactForm = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    message: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Email format is invalid';
    }
    
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    
    // Clear the error for this field when the user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSubmitStatus('success');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
      
      // Reset status after 5 seconds
      setTimeout(() => {
        setSubmitStatus('idle');
      }, 5000);
    }
  };
  const field = (hasError: boolean) =>
    `w-full border-0 border-b bg-transparent px-0 py-3 text-base font-light text-white placeholder-white/30 outline-none transition-colors duration-300 focus:ring-0 ${
      hasError ? 'border-signal' : 'border-white/25 focus:border-white'
    }`;

  return (
    <form className="w-full space-y-7" onSubmit={handleSubmit} noValidate>
      <p className="label !text-[9px] text-white/50">Send a message</p>

      {(['name', 'email'] as const).map((key) => (
        <div key={key}>
          <label htmlFor={key} className="sr-only">
            {key === 'name' ? 'Name' : 'Email'}
          </label>
          <input
            type={key === 'email' ? 'email' : 'text'}
            id={key}
            name={key}
            value={formData[key]}
            onChange={handleChange}
            className={field(!!errors[key])}
            placeholder={key === 'name' ? 'Your name' : 'your.email@example.com'}
            autoComplete={key}
          />
          {errors[key] && <p className="label mt-2 !text-[9px] !tracking-[0.18em] text-[#e0757a]">{errors[key]}</p>}
        </div>
      ))}

      <div>
        <label htmlFor="message" className="sr-only">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          rows={4}
          className={`${field(!!errors.message)} resize-none`}
          placeholder="Your message..."
        />
        {errors.message && (
          <p className="label mt-2 !text-[9px] !tracking-[0.18em] text-[#e0757a]">{errors.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn w-full !border-white bg-white !text-black transition-colors hover:bg-transparent hover:!text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? 'Sending…' : 'Send message'}
      </button>

      {submitStatus === 'success' && (
        <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="label !tracking-[0.18em] text-white/80">
          Message sent. I&apos;ll get back to you soon.
        </motion.p>
      )}
      {submitStatus === 'error' && (
        <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="label !tracking-[0.18em] text-[#e0757a]">
          Failed to send. Please try again later.
        </motion.p>
      )}
    </form>
  );
};

export default ContactForm;
