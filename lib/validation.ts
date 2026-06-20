import { z } from 'zod';

const phoneRegex = /^\+?[0-9\s().-]{7,20}$/;

export const campDirectionSchema = z.enum([
  'football',
  'hockey',
  'tennis',
  'swimming',
  'martial-arts',
  'dance',
  'fitness'
]);

export const leadStatusSchema = z.enum(['new', 'contacted', 'paid', 'closed']);

export const campFiltersSchema = z.object({
  query: z.string().trim().max(100).optional(),
  city: z.string().trim().max(80).optional(),
  direction: z.union([campDirectionSchema, z.literal('all')]).optional()
});

export const leadCreateSchema = z.object({
  name: z.string().trim().min(2, 'Укажите имя').max(80, 'Имя слишком длинное'),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Укажите корректный телефон')
    .max(20, 'Телефон слишком длинный'),
  email: z
    .union([z.string().trim().email('Укажите корректный email'), z.literal('')])
    .optional()
    .transform((value) => (value ? value : null)),
  campId: z.string().trim().min(1, 'Не выбран лагерь'),
  comment: z
    .string()
    .trim()
    .max(1000, 'Комментарий слишком длинный')
    .optional()
    .transform((value) => (value ? value : null)),
  captchaAnswer: z.string().trim().min(1, 'Ответьте на проверочный вопрос'),
  website: z.string().max(0, 'Похоже, форму заполнил бот').optional().default('')
});

export const leadUpdateSchema = z.object({
  status: leadStatusSchema
});

export const campCreateSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9-]+$/),
  city: z.string().trim().min(2).max(80),
  direction: campDirectionSchema,
  shortDescription: z.string().trim().min(20).max(240),
  fullDescription: z.string().trim().min(40).max(5000),
  price: z.coerce.number().int().positive().max(10_000_000),
  ageFrom: z.coerce.number().int().min(3).max(21),
  ageTo: z.coerce.number().int().min(3).max(21),
  dates: z.string().trim().min(3).max(120),
  address: z.string().trim().min(3).max(240),
  imageUrl: z.string().trim().min(1).max(500),
  gallery: z.array(z.string().trim().min(1).max(500)).default([]),
  paymentUrl: z.union([z.string().trim().url(), z.literal('')]).nullable().optional(),
  isActive: z.coerce.boolean().default(true)
});

export const campUpdateSchema = campCreateSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'Нужно передать хотя бы одно поле для обновления'
);

export type LeadCreatePayload = z.infer<typeof leadCreateSchema>;
export type LeadUpdatePayload = z.infer<typeof leadUpdateSchema>;
export type CampCreatePayload = z.infer<typeof campCreateSchema>;
export type CampUpdatePayload = z.infer<typeof campUpdateSchema>;
